import AsyncStorage from '@react-native-async-storage/async-storage';
import api,{getAccessToken} from './api';
const CONSENT='lethe:metrics-consent:v1', QUEUE='lethe:metrics-queue:v1';
type Kind='screen_ready'|'render_failure'|'js_fatal';
type Event={id:string;kind:Kind;screen:string;durationMs:number|null};
let enabled=false, initialized=false, flushing=false;
let chain:Promise<unknown>=Promise.resolve();
const serial=<T,>(fn:()=>Promise<T>):Promise<T>=>{const p=chain.then(fn,fn);chain=p.catch(()=>{});return p;};
const uuid=()=> 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g,c=>{const r=Math.floor(Math.random()*16);return (c==='x'?r:(r&3)|8).toString(16);});
export function screenCategory(path:string){
 const parts=path.split('/').filter(Boolean);const last=parts[parts.length-1];
 if(!last||last==='index')return 'home';
 if(['explore','shelf','profile','clubs','goals'].includes(last))return last;
 if(last==='clubs-tab')return 'clubs';
 if(last==='reading-goals')return 'goals';
 if(parts.includes('book')||parts.includes('books'))return 'book';
 if(parts.includes('club')||parts.includes('clubs'))return 'club';
 return 'other';
}
async function readQueue():Promise<Event[]>{try{const a=JSON.parse(await AsyncStorage.getItem(QUEUE)||'[]');return Array.isArray(a)?a.slice(-64):[];}catch{return [];}}
export async function initMetrics(){if(!initialized){await serial(async()=>{if(!initialized){enabled=(await AsyncStorage.getItem(CONSENT))==='yes';initialized=true;}});}return enabled;}
export async function setMetricsConsent(value:boolean){await serial(async()=>{await AsyncStorage.setItem(CONSENT,value?'yes':'no');enabled=value;initialized=true;if(!value)await AsyncStorage.removeItem(QUEUE);});}
export async function recordMetric(kind:Kind,screen='other',durationMs:number|null=null){
 try{await initMetrics();await serial(async()=>{if(!enabled)return;const queue=await readQueue();queue.push({id:uuid(),kind,screen,durationMs});await AsyncStorage.setItem(QUEUE,JSON.stringify(queue.slice(-64)));});}catch{/* Diagnostics never block reading. */}
}
export async function flushMetrics(){
 if(flushing||!getAccessToken())return;flushing=true;
 try{await initMetrics();for(let i=0;i<10;i++){
  const event=await serial(async()=>enabled?(await readQueue())[0]:undefined);
  if(!event||!enabled||!getAccessToken())break;
  await api.post('/observability/mobile',event);
  await serial(async()=>{if(enabled){const a=await readQueue();await AsyncStorage.setItem(QUEUE,JSON.stringify(a.filter(x=>x.id!==event.id)));}});
 }}catch{/* Retry on next navigation; bounded queue. */}finally{flushing=false;}
}
export function installFatalDiagnostics(){
 const errorUtils=(globalThis as unknown as {ErrorUtils?:{getGlobalHandler:()=>((error:unknown,isFatal?:boolean)=>void);setGlobalHandler:(handler:(error:unknown,isFatal?:boolean)=>void)=>void}}).ErrorUtils;
 if(!errorUtils)return ()=>{};
 const previous=errorUtils.getGlobalHandler();const handler=(error:unknown,isFatal?:boolean)=>{if(isFatal&&enabled)void recordMetric('js_fatal');previous(error,isFatal);};errorUtils.setGlobalHandler(handler);
 return ()=>{if(errorUtils.getGlobalHandler()===handler)errorUtils.setGlobalHandler(previous);};
}
