import type {SessionPayload} from '../services/sessionSubmission';
export type InsightPayload={bookId:number;content:string;page:number|null;sessionId?:number};
export type Command=({kind:'session';payload:SessionPayload}|{kind:'insight';payload:InsightPayload})&{key:string;blocked?:number};
export interface QueueStorage{getItem(key:string):Promise<string|null>;setItem(key:string,value:string):Promise<void>}
export const commandKey=()=>Date.now().toString(36)+'-'+Math.random().toString(36).slice(2)+'-'+Math.random().toString(36).slice(2);
export function mergeCommands(items:Command[],next:Command){const existing=items.find(i=>i.key===next.key);if(existing){if(existing.kind!==next.kind||JSON.stringify(existing.payload)!==JSON.stringify(next.payload))throw new Error('Chave local em conflito.');return items;}return [...items,next];}
export function retryableStatus(status?:number){return !status||status===401||status===408||status===429||status>=500;}
export class OfflineQueue{
 private retryAt=0;private failures=0;
 private worker:Promise<Command[]>|null=null;
 private chain:Promise<unknown>=Promise.resolve();
 constructor(private readonly storage:QueueStorage,private readonly scope:string){}
 private run<T>(op:()=>Promise<T>):Promise<T>{const next=this.chain.then(op,op);this.chain=next.catch(()=>{});return next;}
 private async read():Promise<Command[]>{
  const raw=await this.storage.getItem(this.scope);if(!raw)return [];
  const items:unknown=JSON.parse(raw);if(!Array.isArray(items)||items.some(i=>!i||!['session','insight'].includes(i.kind)||typeof i.key!=='string'||!i.payload))throw new Error('Fila local invalida; dados preservados.');
  return items as Command[];
 }
 private write(items:Command[]){return this.storage.setItem(this.scope,JSON.stringify(items));}
 list(){return this.run(()=>this.read());}
 clear(){return this.run(()=>this.write([]));}
 enqueue(command:Command){return this.run(async()=>{const items=mergeCommands(await this.read(),command);await this.write(items);return items;});}
 discard(key:string){return this.run(async()=>{const items=(await this.read()).filter(i=>i.key!==key);await this.write(items);return items;});}
 retry(key:string){this.retryAt=0;return this.run(async()=>{const items=(await this.read()).map(i=>i.key===key?{...i,blocked:undefined}:i);await this.write(items);return items;});}
 flush(active:()=>boolean,send:(command:Command)=>Promise<unknown>,confirmed?:(command:Command)=>void){
  if(this.worker)return this.worker;
  const work=async()=>{
   if(Date.now()<this.retryAt)return this.list();
   const snapshot=await this.list();
   for(const item of snapshot){
    if(!active())break;if(item.blocked)continue;
    if(!(await this.list()).some(c=>c.key===item.key&&!c.blocked))continue;
    if(!active())break;
    try{await send(item);}catch(e){
     const status=(e as {response?:{status?:number}})?.response?.status;
     if(retryableStatus(status)){this.failures++;this.retryAt=Date.now()+Math.min(300000,1000*2**Math.min(8,this.failures));break;}
     await this.run(async()=>{const items=(await this.read()).map(i=>i.key===item.key?{...i,blocked:status}:i);await this.write(items);});continue;
    }
    this.failures=0;this.retryAt=0;await this.discard(item.key);if(active())confirmed?.(item);
   }
   return this.list();
  };
  this.worker=work().finally(()=>{this.worker=null;});return this.worker;
 }
}
