import type {SessionPayload} from '../services/sessionSubmission';
export type InsightPayload={bookId:number;content:string;page:number|null;sessionId?:number};
export type Command=({kind:'session';payload:SessionPayload}|{kind:'insight';payload:InsightPayload})&{key:string;blocked?:number};
export interface QueueStorage{getItem(key:string):Promise<string|null>;setItem(key:string,value:string):Promise<void>}
export const commandKey=()=>Date.now().toString(36)+'-'+Math.random().toString(36).slice(2)+'-'+Math.random().toString(36).slice(2);
export function mergeCommands(items:Command[],next:Command){const existing=items.find(i=>i.key===next.key);if(existing){if(existing.kind!==next.kind||JSON.stringify(existing.payload)!==JSON.stringify(next.payload))throw new Error('Chave local em conflito.');return items;}return [...items,next];}
export function retryableStatus(status?:number){return !status||status===401||status===408||status===429||status>=500;}
export class OfflineQueue{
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
 retry(key:string){return this.run(async()=>{const items=(await this.read()).map(i=>i.key===key?{...i,blocked:undefined}:i);await this.write(items);return items;});}
 flush(active:()=>boolean,send:(command:Command)=>Promise<unknown>){
  return this.run(async()=>{
   let items=await this.read();
   for(const item of [...items]){
    if(!active())break;if(item.blocked)continue;
    try{await send(item);}catch(e){
     const status=(e as {response?:{status?:number}})?.response?.status;
     if(retryableStatus(status))break;
     items=items.map(i=>i.key===item.key?{...i,blocked:status}:i);await this.write(items);continue;
    }
    // If local acknowledgement cannot be persisted, the same key is retried safely.
    items=items.filter(i=>i.key!==item.key);await this.write(items);
   }
   return items;
  });
 }
}
