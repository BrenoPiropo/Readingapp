import {protectedStorage} from './protectedStorage';
import {apiBaseUrl} from '../services/api';
const ttl=7*86400000;
const scope=(id:number)=>'readingapp:cache:v2:'+apiBaseUrl+':'+id;
type Entry={path:string;at:number;data:unknown};
const operations=new Map<number,Promise<unknown>>();
function serial<T>(id:number,work:()=>Promise<T>){const next=(operations.get(id)??Promise.resolve()).then(work,work);operations.set(id,next);return next.finally(()=>{if(operations.get(id)===next)operations.delete(id);});}
async function entries(id:number):Promise<Entry[]>{const raw=await protectedStorage.getItem(scope(id));return raw?JSON.parse(raw):[];}
export function cacheRead<T>(id:number,path:string):Promise<T|null>{return serial(id,async()=>{
 const all=await entries(id),live=all.filter(e=>Date.now()-e.at<=ttl);
 if(live.length!==all.length)await protectedStorage.setItem(scope(id),JSON.stringify(live));
 return (live.find(e=>e.path===path)?.data as T)??null;
});}
export function cacheWrite<T>(id:number,path:string,data:T){return serial(id,async()=>{
 const all=(await entries(id)).filter(e=>e.path!==path&&Date.now()-e.at<=ttl);
 const next=[{path,at:Date.now(),data},...all].slice(0,24);
 while(next.length&&JSON.stringify(next).length>70000)next.pop();
 await protectedStorage.setItem(scope(id),JSON.stringify(next));
});}
export function clearAccountCache(id:number){return serial(id,()=>protectedStorage.removeItem(scope(id)));}
