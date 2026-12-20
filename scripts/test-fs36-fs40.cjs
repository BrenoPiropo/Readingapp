const assert=require('node:assert/strict'),{test}=require('node:test'),fs=require('node:fs'),ts=require('typescript'),Module=require('node:module');
const old=Module._load,secure=new Map(),legacy=new Map();
Module._load=function(id,...args){
 if(id==='react-native')return {Platform:{OS:'android'}};
 if(id==='expo-secure-store')return {getItemAsync:async k=>secure.get(k)??null,setItemAsync:async(k,v)=>secure.set(k,v),deleteItemAsync:async k=>secure.delete(k)};
 if(id==='@react-native-async-storage/async-storage')return {getItem:async k=>legacy.get(k)??null,removeItem:async k=>legacy.delete(k)};
 return old.call(this,id,...args);
};
require.extensions['.ts']=(m,f)=>m._compile(ts.transpileModule(fs.readFileSync(f,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022,esModuleInterop:true}}).outputText,f);
const {OfflineQueue}=require('../src/offline/queue.ts'),{protectedStorage}=require('../src/offline/protectedStorage.ts');
const cmd=key=>({kind:'insight',key,payload:{bookId:1,content:'private note',page:null}});
test('slow network never blocks durable enqueue; acknowledgement does not erase newly enqueued records',async()=>{
 const q=new OfflineQueue(protectedStorage,'test:slow');await q.enqueue(cmd('a'));let release,started;const start=new Promise(r=>started=r);
 const sending=q.flush(()=>true,async()=>{started();await new Promise(r=>release=r);});await start;
 await q.enqueue(cmd('b'));assert.equal((await q.list()).length,2);release();await sending;assert.deepEqual(await q.list(),[cmd('b')]);
});
test('legacy plaintext migrated only after protected copy exists; Unicode survives chunking',async()=>{
 const key='readingapp:outbox:v1:test:21',value=JSON.stringify([cmd('a'),{...cmd('b'),payload:{bookId:1,content:'📖ç'.repeat(900),page:null}}]);legacy.set(key,value);
 assert.equal(await protectedStorage.getItem(key),value);assert.equal(legacy.has(key),false);
 assert.equal(await protectedStorage.getItem('readingapp:outbox:v1:test:22'),null);
 assert.equal(await protectedStorage.getItem(key),value);await protectedStorage.removeItem(key);assert.equal(await protectedStorage.getItem(key),null);
});
test('temporary 429 throttles worker; new enqueue remains immediate',async()=>{
 const q=new OfflineQueue(protectedStorage,'test:backoff');await q.enqueue(cmd('a'));let count=0;
 await q.flush(()=>true,async()=>{count++;throw {response:{status:429}};});await q.enqueue(cmd('b'));
 await q.flush(()=>true,async()=>{count++;});assert.equal(count,1);assert.equal((await q.list()).length,2);
});
