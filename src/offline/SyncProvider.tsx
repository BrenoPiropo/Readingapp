import React,{createContext,useCallback,useContext,useEffect,useMemo,useRef,useState,PropsWithChildren} from 'react';
import {AppState} from 'react-native';
import {protectedStorage} from './protectedStorage';
import {useSession,getCurrentUser} from '../auth/SessionProvider';
import {apiBaseUrl,getAccessToken} from '../services/api';
import api from '../services/api';
import {clearAccountCache} from './persistentCache';
import {forgetAccount} from './readingCache';
import {OfflineQueue,Command} from './queue';
const queues=new Map<string,OfflineQueue>();
const keyFor=(id:number)=>'readingapp:outbox:v1:'+encodeURIComponent(apiBaseUrl)+':'+id;
function queueFor(id:number){const key=keyFor(id);let q=queues.get(key);if(!q){q=new OfflineQueue(protectedStorage,key);queues.set(key,q);}return q;}
interface SyncState {confirmedRevision:number;items:Command[];busy:boolean;error:boolean;enqueue:(item:Command)=>Promise<void>;flush:()=>Promise<void>;discard:(key:string)=>Promise<void>;retry:(key:string)=>Promise<void>;purge:()=>Promise<void>}
const SyncContext=createContext<SyncState|null>(null);
export function SyncProvider({children}:PropsWithChildren){
 const {user}=useSession(),id=user?.id;
 const q=useMemo(()=>id===undefined?null:queueFor(id),[id]);
 const [confirmedRevision,setConfirmedRevision]=useState(0);
 const [items,setItems]=useState<Command[]>([]),[busy,setBusy]=useState(false),[error,setError]=useState(false);
 const running=useRef<number|null>(null),epoch=useRef(0);
 const flush=useCallback(async()=>{
  if(!q||running.current===epoch.current)return;const token=getAccessToken();if(!token)return;
  const current=epoch.current,active=()=>epoch.current===current&&getCurrentUser()?.id===id&&!!getAccessToken();
  if(!active())return;
  running.current=current;setBusy(true);setError(false);
  try{const next=await q.flush(active,c=>api.post(c.kind==='session'?'/sessions':'/insights',c.payload,{headers:{'Idempotency-Key':c.key}}),()=>{if(active())setConfirmedRevision(v=>v+1);});if(active())setItems(next);}
  catch{if(active())setError(true);}
  finally{if(running.current===current)running.current=null;if(epoch.current===current)setBusy(false);}
 },[q,id]);
 useEffect(()=>{
  const current=++epoch.current;setItems([]);setBusy(false);setError(false);
  if(!q)return;
  void q.list().then(v=>{if(epoch.current===current)setItems(v);}).catch(()=>{if(epoch.current===current)setError(true);});
  void flush();
  const timer=setInterval(()=>{if(AppState.currentState==='active')void flush();},30000);
  const app=AppState.addEventListener('change',state=>{if(state==='active')void flush();});
  return()=>{++epoch.current;clearInterval(timer);app.remove();};
 },[q,flush]);
 const enqueue=async(item:Command)=>{if(!q||getCurrentUser()?.id!==id)throw new Error('Conta indisponivel');const next=await q.enqueue(item);if(getCurrentUser()?.id===id)setItems(next);void flush();};
 const discard=async(key:string)=>{if(q&&getCurrentUser()?.id===id)setItems(await q.discard(key));};
 const retry=async(key:string)=>{if(q&&getCurrentUser()?.id===id){setItems(await q.retry(key));void flush();}};
 const purge=async()=>{if(q&&id!==undefined){forgetAccount(id);await clearAccountCache(id);await q.clear();setItems([]);}};
 return <SyncContext.Provider value={{confirmedRevision,items,busy,error,enqueue,flush,discard,retry,purge}}>{children}</SyncContext.Provider>;
}
export function useSync(){const value=useContext(SyncContext);if(!value)throw new Error('SyncProvider ausente');return value;}
