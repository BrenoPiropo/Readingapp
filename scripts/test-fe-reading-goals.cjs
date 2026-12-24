const assert=require('node:assert/strict'),{test}=require('node:test'),fs=require('node:fs'),ts=require('typescript');
require.extensions['.ts']=(m,f)=>m._compile(ts.transpileModule(fs.readFileSync(f,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText,f);
const {validateGoals,draftFromGoals,goalPercent,goalRequestError}=require('../src/services/readingGoals.ts');
const {LatestRequest}=require('../src/services/latestRequest.ts');
test('reading goals allow independent targets and clearing optional goals',()=>{
 assert.deepEqual(validateGoals({daily:'20',weekly:'120',monthly:'500'}),{ok:true,targets:{daily:20,weekly:120,monthly:500}});
 assert.deepEqual(validateGoals({daily:'20',weekly:'',monthly:' '}),{ok:true,targets:{daily:20,weekly:null,monthly:null}});
});
test('reading goals reject empty daily, negative, fractional and excessive targets',()=>{
 for(const daily of ['','0','-1','1.4','501','1e2'])assert.equal(validateGoals({daily,weekly:'100',monthly:'400'}).ok,false);
 assert.equal(validateGoals({daily:'10',weekly:'3501',monthly:'15501'}).ok,false);
});
test('editing existing goals and progress above 100 percent',()=>{
 assert.deepEqual(draftFromGoals({goals:[{period:'daily',target:20},{period:'weekly',target:null},{period:'monthly',target:100}]}),{daily:'20',weekly:'',monthly:'100'});
 assert.equal(goalPercent({target:20,pagesRead:25}),100);assert.equal(goalPercent({target:20,pagesRead:10}),50);assert.equal(goalPercent({target:null,pagesRead:20}),0);
});
test('outdated backend is identified and retry publishes successful fresh data',async()=>{
 const gate=new LatestRequest(),states=[];const publish=state=>states.push(state);
 gate.run(async()=>{throw {response:{status:404}};},publish,0,goalRequestError);
 await new Promise(resolve=>setImmediate(resolve));
 assert.deepEqual(states.map(s=>s.status),['loading','error']);assert.match(states[1].message,/reinicie o backend/);
 gate.run(async()=>({goals:[{pagesRead:25}]}),publish,0,goalRequestError);
 await new Promise(resolve=>setImmediate(resolve));
 assert.deepEqual(states.map(s=>s.status),['loading','error','loading','success']);assert.equal(states[3].data.goals[0].pagesRead,25);
 assert.match(goalRequestError({response:{status:500}}),/indisponível/);
});
