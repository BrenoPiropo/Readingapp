const { test }=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const Module=require('node:module');
const ts=require('typescript');
for(const ext of ['.ts','.tsx'])require.extensions[ext]=(mod,file)=>mod._compile(ts.transpileModule(fs.readFileSync(file,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022,esModuleInterop:true,jsx:ts.JsxEmit.ReactJSX}}).outputText,file);
let searchResponse;
const original=Module._load;
Module._load=function(id,...args){
  if(id==='axios')return {create:()=>({get: (...params)=>searchResponse(...params)})};
  if(id==='./api')return {get:async()=>({data:{readDates:[]}})};
  return original.call(this,id,...args);
};
const {civilToday,displayCivilDate,parsePage,sessionPages,isCivilDate}=require('../src/services/readingRules.ts');
const {calculateStreak}=require('../src/services/streakService.tsx');
const {LatestRequest,requestError}=require('../src/services/latestRequest.ts');
const {searchBooks}=require('../src/services/bookSearchApi.tsx');
const {SessionSubmission}=require('../src/services/sessionSubmission.ts');
const tick=()=>new Promise(resolve=>setImmediate(resolve));

test('civil dates preserve local day at midnight in Brazil and positive offset',()=>{
  const previous=process.env.TZ;
  try{
    process.env.TZ='America/Sao_Paulo';
    assert.equal(civilToday(new Date('2026-12-19T02:59:00Z')),'2026-12-18');
    assert.equal(civilToday(new Date('2026-12-19T03:00:00Z')),'2026-12-19');
    process.env.TZ='Asia/Tokyo';
    assert.equal(civilToday(new Date('2026-12-18T15:00:00Z')),'2026-12-19');
    assert.equal(displayCivilDate('2026-12-19'),'19/12/2026');
    assert.equal(isCivilDate('2026-02-29'),false);
    assert.equal(calculateStreak(['2026-02-30','2026-03-01'],'2026-03-01').currentStreak,1);
  }finally{if(previous===undefined)delete process.env.TZ;else process.env.TZ=previous;}
});
test('strict complete integer inputs and one-page intervals',()=>{
  for(const invalid of ['0','2x','2.5','1e2','-1','0x10','','  ','2147483648'])assert.equal(parsePage(invalid),null);
  assert.equal(parsePage(' 1 '),1);assert.equal(sessionPages(10,10,100),1);
  assert.equal(sessionPages(0,10,100),10);
});
test('submission uses local civil day and preserves retry payload',async()=>{
  const submission=new SessionSubmission();
  await submission.submit(1,1,1,async payload=>assert.equal(payload.readAt,civilToday()));
});
test('debounce starts only latest request; clearing cancels pending timer',async()=>{
  const gate=new LatestRequest();let calls=0;const states=[];
  gate.run(async()=>{calls++;return 'old';},s=>states.push(s),25);
  gate.run(async()=>{calls++;return 'new';},s=>states.push(s),25);
  await new Promise(r=>setTimeout(r,70));
  assert.equal(calls,1);assert.deepEqual(states.at(-1),{status:'success',data:'new'});
  gate.run(async()=>{calls++;return 'cleared';},s=>states.push(s),25);
  gate.cancel();await new Promise(r=>setTimeout(r,70));assert.equal(calls,1);
});
test('late success or error cannot replace latest response; signal aborts',async()=>{
  const gate=new LatestRequest();let oldResolve,oldSignal;const states=[];
  gate.run(signal=>{oldSignal=signal;return new Promise(r=>{oldResolve=r;});},s=>states.push(s));
  gate.run(async()=>['latest'],s=>states.push(s));
  await tick();assert.equal(oldSignal.aborted,true);oldResolve(['stale']);await tick();
  assert.deepEqual(states.at(-1),{status:'success',data:['latest']});
  let oldReject;
  gate.run(()=>new Promise((_r,j)=>{oldReject=j;}),s=>states.push(s));
  gate.run(async()=>[],s=>states.push(s));
  await tick();oldReject(new Error('network'));await tick();
  assert.deepEqual(states.at(-1),{status:'success',data:[]});
});
test('HTTP timeout and network failure differ from valid empty results; retry works',async()=>{
  const gate=new LatestRequest();const states=[];
  gate.run(async()=>{throw {code:'ECONNABORTED'};},s=>states.push(s));await tick();
  assert.equal(states.at(-1).status,'error');assert.match(states.at(-1).message,/tempo/);
  gate.run(async()=>[],s=>states.push(s));await tick();
  assert.deepEqual(states.at(-1),{status:'success',data:[]});
  assert.match(requestError({response:{status:503}}),/indisponível/);
  assert.match(requestError(new Error('offline')),/internet/);
});
test('Open Library transport passes signal, preserves empty result, propagates errors',async()=>{
  const controller=new AbortController();
  searchResponse=async(route,config)=>{assert.equal(route,'/search.json');assert.equal(config.signal,controller.signal);return {data:{docs:[]}};};
  assert.deepEqual(await searchBooks('abc',15,controller.signal),[]);
  searchResponse=async()=>{throw new Error('offline');};
  await assert.rejects(searchBooks('abc'),/offline/);
  searchResponse=async()=>({data:{}});
  await assert.rejects(searchBooks('abc'),/inválida/);
});
