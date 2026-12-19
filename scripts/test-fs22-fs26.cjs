const assert=require('node:assert/strict'),{test}=require('node:test'),fs=require('node:fs'),ts=require('typescript');
require.extensions['.ts']=(m,f)=>m._compile(ts.transpileModule(fs.readFileSync(f,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022,esModuleInterop:true}}).outputText,f);
const {OfflineQueue,mergeCommands,retryableStatus}=require('../src/offline/queue.ts');
const {appendPage}=require('../src/services/pagination.ts');
const {rememberBook,knownBook,rememberSessions,knownSession,canUseOffline}=require('../src/offline/readingCache.ts');
const db=()=>{const data=new Map();return {getItem:async k=>data.get(k)||null,setItem:async(k,v)=>{data.set(k,v);}};};
const cmd=(key='one')=>({kind:'session',key,payload:{bookId:1,startPage:1,endPage:3,durationMinutes:0,readAt:'2026-12-19'}});
test('durable write ahead and restart, ambiguous acknowledgement retains original key',async()=>{
 const store=db(),q=new OfflineQueue(store,'a');await q.enqueue(cmd());await q.enqueue(cmd());
 assert.equal((await q.list()).length,1);
 const sends=[];await q.flush(()=>true,async c=>{sends.push(c);throw Error('offline');});
 const restarted=new OfflineQueue(store,'a');assert.deepEqual(await restarted.list(),[cmd()]);
 await restarted.flush(()=>true,async c=>sends.push(c));assert.deepEqual(sends,[cmd(),cmd()]);assert.deepEqual(await restarted.list(),[]);
});
test('same idempotency key cannot be reused for different payload',()=>assert.throws(()=>mergeCommands([cmd()],{...cmd(),payload:{...cmd().payload,endPage:7}})));
test('account isolation and cancellation between requests',async()=>{
 const store=db(),a=new OfflineQueue(store,'a'),b=new OfflineQueue(store,'b');await a.enqueue(cmd());await a.enqueue(cmd('two'));assert.deepEqual(await b.list(),[]);
 let active=true;await a.flush(()=>active,async()=>{active=false;});assert.deepEqual(await a.list(),[cmd('two')]);assert.deepEqual(await b.list(),[]);
});
test('permanent conflict is retained and can be retried or discarded; temporary failures wait',async()=>{
 const q=new OfflineQueue(db(),'a');await q.enqueue(cmd());await q.enqueue(cmd('two'));
 await q.flush(()=>true,async item=>{if(item.key==='one')throw {response:{status:409}};else throw {response:{status:429}};});
 const [a,b]=await q.list();assert.equal(a.blocked,409);assert.equal(b.blocked,undefined);
 await q.retry('one');assert.equal((await q.list())[0].blocked,undefined);await q.discard('one');assert.equal((await q.list()).length,1);
 assert.equal(retryableStatus(401),true);assert.equal(retryableStatus(409),false);
});
test('storage failure leaves item unsent, no reliance on network to persist',async()=>{
 const store=db(),q=new OfflineQueue(store,'a');store.setItem=async()=>{throw Error('disk full');};await assert.rejects(q.enqueue(cmd()));assert.deepEqual(await q.list(),[]);
});
test('merge pages eliminates duplicates without mutating prior list',()=>{
 const first=[{id:4},{id:3}];assert.deepEqual(appendPage(first,[{id:3},{id:2},{id:2}]),[{id:4},{id:3},{id:2}]);assert.equal(first.length,2);
});
test('memory metadata separated by account and book; deny fallback on authorization errors',()=>{
 rememberBook(10,{id:5,totalPages:100});rememberSessions(10,5,[{id:7,startPage:1,endPage:5,readAt:'2026-12-19'}]);
 assert.equal(knownBook(11,5),undefined);assert.equal(knownSession(10,6,7),undefined);assert.equal(knownSession(10,5,7).id,7);
 assert.equal(canUseOffline({response:{status:404}}),false);assert.equal(canUseOffline({response:{status:401}}),false);assert.equal(canUseOffline(new Error()),true);
});

test('confirmed account deletion clears only its own outbox',async()=>{const store=db(),a=new OfflineQueue(store,'a'),b=new OfflineQueue(store,'b');await a.enqueue(cmd());await b.enqueue(cmd());await a.clear();assert.deepEqual(await a.list(),[]);assert.equal((await b.list()).length,1);});
