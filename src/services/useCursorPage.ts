import React,{useState,useRef,useCallback} from 'react';
import {useFocusEffect} from 'expo-router';
import {CursorPage,appendPage} from './pagination';
import {requestError} from './latestRequest';
import api from './api';
import {getCurrentUser} from '../auth/SessionProvider';
import {cacheRead,cacheWrite} from '../offline/persistentCache';
import {canUseOffline} from '../offline/readingCache';
/** One request at a time, abort on blur, reject stale completions, keep old page on a next-page error. */
export function useCursorPage<T extends {id:string|number}>(path:string,enabled=true,confirmedRevision=0){
 const [items,setItems]=useState<T[]>([]),[cursor,setCursor]=useState<string|null>(null),[loading,setLoading]=useState(true),[error,setError]=useState<string|null>(null);
 const active=useRef<AbortController|null>(null),next=useRef<string|null>(null),previousPath=useRef<string|null>(null);
 const load=useCallback(async(reset:boolean)=>{
  if(!enabled)return;
  if(reset&&previousPath.current!==path){previousPath.current=path;setItems([]);next.current=null;setCursor(null);}
  if(!reset&&(!next.current||active.current))return;
  if(reset)active.current?.abort();
  const controller=new AbortController();active.current=controller;setLoading(true);setError(null);
  const userId=getCurrentUser()?.id,cacheable=path==='/books/page'||/^\/sessions\/book\/\d+\/page$/.test(path);
  try{
   const result=(await api.get<CursorPage<T>>(path,{signal:controller.signal,params:{limit:25,...(!reset&&next.current?{cursor:next.current}:{})}})).data;
   if(active.current!==controller||controller.signal.aborted||getCurrentUser()?.id!==userId)return;
   if(reset&&userId!==undefined&&cacheable)void cacheWrite(userId,path,result).catch(()=>{});
   if(!reset&&next.current===result.nextCursor)throw new Error('Cursor nao avancou');
   next.current=result.nextCursor;setCursor(next.current);setItems(old=>appendPage(reset?[]:old,result.items));
  }catch(e){
   if(reset&&userId!==undefined&&cacheable&&canUseOffline(e)){
    const cached=await cacheRead<CursorPage<T>>(userId,path).catch(()=>null);
    if(cached&&active.current===controller&&!controller.signal.aborted&&getCurrentUser()?.id===userId){setItems(cached.items);next.current=null;setCursor(null);}
   }
   if(active.current===controller&&!controller.signal.aborted)setError(requestError(e));
  }
  finally{if(active.current===controller){active.current=null;setLoading(false);}}
 },[path,enabled]);
 useFocusEffect(useCallback(()=>{void load(true);return()=>{active.current?.abort();active.current=null;};},[load,confirmedRevision]));
 const matches=previousPath.current===path;
 return {items:enabled&&matches?items:[],cursor:enabled&&matches?cursor:null,loading:enabled&&(!matches||loading),error:matches?error:null,refresh:()=>void load(true),more:()=>void load(false)};
}
