const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),ts=require('typescript');
require.extensions['.ts']=(m,f)=>m._compile(ts.transpileModule(fs.readFileSync(f,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText,f);
const {nextRecoveryEvent}=require('../src/services/recoveryEvent.ts');
const {palettes,TOUCH_TARGET}=require('../src/theme/tokens.ts');
const {OfflineQueue}=require('../src/offline/queue.ts');
test('HL46 render diagnostic is bounded and drops arbitrary private content',()=>{
 const event=nextRecoveryEvent(JSON.stringify({event:'react_render_failure',count:5,token:'private',stack:'private'}),3600001);
 assert.deepEqual(event,{event:'react_render_failure',count:6,lastHour:1});
 assert.equal(nextRecoveryEvent('invalid').count,1);assert.equal(nextRecoveryEvent(JSON.stringify({...event,count:1000000})).count,1000000);
 const boundary=fs.readFileSync(require.resolve('../components/RecoveryBoundary.tsx'),'utf8');assert.match(boundary,/getDerivedStateFromError/);assert.match(boundary,/SplashScreen\.hideAsync/);assert.doesNotMatch(boundary,/AsyncStorage\.clear|error\.stack/);
});
test('HL44/45 both themes retain readable core text and touch targets',()=>{
 const lum=hex=>hex.slice(1).match(/../g).map(v=>parseInt(v,16)/255).map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4).reduce((s,v,i)=>s+v*[.2126,.7152,.0722][i],0);
 const contrast=(a,b)=>(Math.max(lum(a),lum(b))+.05)/(Math.min(lum(a),lum(b))+.05);
 for(const p of [palettes.light,palettes.dark]){for(const bg of [p.background,p.surface,p.surfaceRaised])assert.ok(contrast(p.text,bg)>=4.5);assert.ok(contrast(p.accent,p.accentText)>=4.5);}
 assert.ok(TOUCH_TARGET>=48);
});
test('HL42/51 transient 503 keeps queued reading after restart and retries once',async()=>{
 const data=new Map(),storage={getItem:async k=>data.get(k)??null,setItem:async(k,v)=>{data.set(k,v);}};
 const payload={bookId:1,startPage:1,endPage:5,readAt:'2026-12-23'};
 const q=new OfflineQueue(storage,'qa-A');await q.enqueue({key:'same-key',kind:'session',payload});
 await q.flush(()=>true,async()=>{throw {response:{status:503}};});
 assert.equal((await q.list()).length,1);
 const restarted=new OfflineQueue(storage,'qa-A'),other=new OfflineQueue(storage,'qa-B');assert.equal((await other.list()).length,0);
 let sends=0;await restarted.flush(()=>true,async c=>{assert.equal(c.key,'same-key');sends++;});assert.equal(sends,1);assert.deepEqual(await restarted.list(),[]);
});
