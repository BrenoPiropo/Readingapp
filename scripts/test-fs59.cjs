const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),ts=require('typescript');
require.extensions['.ts']=(mod,file)=>mod._compile(ts.transpileModule(fs.readFileSync(file,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText,file);
const {OfflineQueue}=require('../src/offline/queue.ts');
test('FS59 only actual confirmation invalidates reading data',async()=>{
 let raw;const storage={getItem:async()=>raw??null,setItem:async(_,v)=>{raw=v}};
 const q=new OfflineQueue(storage,'test'),events=[];
 const item=(key)=>({kind:'insight',key,payload:{bookId:1,content:'test annotation',page:1}});
 await q.enqueue(item('a'));await q.enqueue(item('discard'));
 await q.discard('discard');
 await q.enqueue(item('blocked'));
 let release;const gate=new Promise(r=>release=r);
 const run=q.flush(()=>true,async c=>{if(c.key==='a')await gate;else throw {response:{status:400}}},c=>events.push(c.key));
 await q.enqueue(item('new'));release();await run;
 assert.deepEqual(events,['a']);
 assert.deepEqual((await q.list()).map(c=>c.key),['blocked','new']);
 await q.flush(()=>true,async()=>{},c=>events.push(c.key));
 assert.deepEqual(events,['a','new']);
 assert.equal((await q.list()).length,1);
});
