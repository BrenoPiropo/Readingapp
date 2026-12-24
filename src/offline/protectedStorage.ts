import * as SecureStore from 'expo-secure-store';
import {Platform} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
const memory=new Map<string,string>();
const queues=new Map<string,Promise<unknown>>();
const encode=(key:string)=>'readingapp.protected.'+key.replace(/[^a-zA-Z0-9.-]/g,c=>'_'+c.charCodeAt(0).toString(16)+'_');
type Manifest={generation:string;count:number};
const get=(key:string)=>Platform.OS==='web'?Promise.resolve(memory.get(key)??null):SecureStore.getItemAsync(key);
const set=async(key:string,value:string)=>{if(Platform.OS==='web')memory.set(key,value);else await SecureStore.setItemAsync(key,value);};
const remove=async(key:string)=>{if(Platform.OS==='web')memory.delete(key);else await SecureStore.deleteItemAsync(key);};
function serial<T>(key:string,work:()=>Promise<T>){const next=(queues.get(key)??Promise.resolve()).then(work,work);queues.set(key,next);return next.finally(()=>{if(queues.get(key)===next)queues.delete(key);});}
async function manifest(key:string):Promise<Manifest|null>{const raw=await get(key);if(!raw)return null;const m=JSON.parse(raw);if(!/^[a-z0-9-]+$/.test(m.generation)||!Number.isInteger(m.count)||m.count<0||m.count>1000)throw Error('Manifesto local invalido');return m;}
const part=(key:string,m:Manifest,i:number)=>key+'.'+m.generation+'.'+i;
async function read(key:string){const m=await manifest(key);if(!m)return null;let value='';for(let i=0;i<m.count;i++){const piece=await get(part(key,m,i));if(piece===null)throw Error('Dados locais incompletos');value+=piece;}return value;}
async function write(key:string,value:string){
 const old=await manifest(key),chunks=value.match(/[\s\S]{1,300}/gu)??[],m={generation:Date.now().toString(36)+'-'+Math.random().toString(36).slice(2),count:chunks.length};
 if(m.count>1000)throw Error('Limite de armazenamento protegido atingido.');
 try{for(let i=0;i<chunks.length;i++)await set(part(key,m,i),chunks[i]);await set(key,JSON.stringify(m));}
 catch(e){for(let i=0;i<chunks.length;i++)await remove(part(key,m,i)).catch(()=>{});throw e;}
 if(old)for(let i=0;i<old.count;i++)await remove(part(key,old,i)).catch(()=>{});
}
export const protectedStorage={
 getItem(scope:string){const key=encode(scope);return serial(key,async()=>{
  const current=await read(key);if(current!==null)return current;
  // Migrate only the known legacy outbox, then remove its plaintext copy.
  if(Platform.OS==='web'||!scope.startsWith('readingapp:outbox:v1:'))return null;
  const legacy=await AsyncStorage.getItem(scope);if(legacy!==null){await write(key,legacy);if(await read(key)!==legacy)throw Error('Migracao local incompleta');await AsyncStorage.removeItem(scope);}return legacy;
 });},
 setItem(scope:string,value:string){const key=encode(scope);return serial(key,()=>write(key,value));},
 removeItem(scope:string){const key=encode(scope);return serial(key,async()=>{const m=await manifest(key);if(m){await remove(key);for(let i=0;i<m.count;i++)await remove(part(key,m,i));}if(scope.startsWith('readingapp:outbox:v1:'))await AsyncStorage.removeItem(scope);});}
};
