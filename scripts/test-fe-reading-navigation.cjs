const assert=require('node:assert/strict'),{test}=require('node:test'),fs=require('node:fs'),path=require('node:path'),Module=require('node:module'),ts=require('typescript');
require.extensions['.ts']=(m,f)=>m._compile(ts.transpileModule(fs.readFileSync(f,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022,esModuleInterop:true}}).outputText,f);
const getCalls=[],responses={'/books/page':{items:[{id:12,title:'Livro atual'}]},'/sessions/streak':{readDates:['2026-12-21']},'/books/stats':{books:3,reading:1,pagesRead:9,uniquePagesRead:9}};
const load=Module._load;Module._load=function(id,...args){if(id==='./api')return {__esModule:true,default:{get:async(url,config)=>{getCalls.push([url,config]);return {data:responses[url]};}}};return load.call(this,id,...args);};
const {loadCurrentReading,loadReadingDates,loadReadingStats}=require('../src/services/readingDashboard.ts');
const {goalsForMode}=require('../src/services/readingGoals.ts');
const {shelfStatus,shelfPath}=require('../src/services/readingUX.ts');
const read=file=>fs.readFileSync(path.join(__dirname,'..',file),'utf8');
test('five tab navigation separates start, shelf, discovery, clubs and profile; production clubs remain gated',()=>{
 const tabs=read('app/(private)/(tabs)/_layout.tsx');
 assert.deepEqual([...tabs.matchAll(/<Tabs\.Screen name="([^"]+)"/g)].map(m=>m[1]),['index','shelf','explore','clubs-tab','profile']);
 assert.match(tabs,/initialRouteName="index"/);assert.match(tabs,/href:socialEnabled\?undefined:null/);
 const shelf=read('src/screens/Shelf/index.tsx');assert.doesNotMatch(shelf,/ReadingGoals|StreakWidget|loadReadingStats|Continuar lendo/);assert.match(shelf,/shelfFilters/);
 const home=read('src/screens/Home/index.tsx');assert.match(home,/mode="daily"/);assert.match(home,/StreakWidget/);assert.doesNotMatch(home,/loadReadingStats|shelfFilters/);
 const profile=read('app/(private)/(tabs)/profile.tsx');assert.match(profile,/\/reading-goals/);assert.match(profile,/\/reading-stats/);
});
test('daily dashboard only shows daily target; full goal screen keeps all values',()=>{
 const summary={goals:['daily','weekly','monthly'].map(period=>({period,target:20}))};
 assert.deepEqual(goalsForMode(summary,'daily').map(g=>g.period),['daily']);assert.equal(goalsForMode(summary,'full').length,3);
});
test('reading requests are independent and preserve ownership-scoped endpoints',async()=>{
 const signal=new AbortController().signal;
 assert.equal((await loadCurrentReading(signal)).id,12);assert.deepEqual(getCalls.map(c=>c[0]),['/books/page']);
 assert.deepEqual(getCalls[0][1],{signal,params:{status:'reading',limit:1}});
 assert.deepEqual(await loadReadingDates(signal),['2026-12-21']);assert.equal((await loadReadingStats(signal)).books,3);
 assert.deepEqual(getCalls.map(c=>c[0]),['/books/page','/sessions/streak','/books/stats']);
});
test('finished books link maps to valid shelf filter and invalid parameters are ignored',()=>{
 assert.equal(shelfStatus('finished'),'finished');assert.equal(shelfPath('',shelfStatus('finished')),'/books/page?status=finished');
 for(const invalid of [undefined,'unknown',['finished'],'../profile'])assert.equal(shelfStatus(invalid),'');
});
