const assert=require('node:assert/strict'),{test}=require('node:test'),fs=require('node:fs'),path=require('node:path'),ts=require('typescript');
require.extensions['.ts']=(m,f)=>m._compile(ts.transpileModule(fs.readFileSync(f,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText,f);
const {motion,motionDuration,boundedProgress}=require('../src/theme/motion.ts');
const {palettes,fonts}=require('../src/theme/tokens.ts');
const read=f=>fs.readFileSync(path.join(__dirname,'..',f),'utf8');
test('DS-08 motion tokens are bounded and reduced-motion policy is instantaneous',()=>{
 assert.deepEqual([motion.press,motion.tab,motion.entry,motion.modal,motion.calendar,motion.progress,motion.shimmer],[120,200,250,250,300,600,1400]);
 for(const duration of [motion.press,motion.tab,motion.entry,motion.modal,motion.calendar,motion.progress]){assert.equal(motionDuration(true,duration),0);assert.equal(motionDuration(false,duration),duration);}
 assert.deepEqual([boundedProgress(-4),boundedProgress(56.5),boundedProgress(Infinity),boundedProgress(NaN),boundedProgress(120)],[0,56.5,0,0,100]);
});
test('Penpot palette and real font family names are retained across light and dark modes',()=>{
 assert.equal(palettes.light.accent,'#263E66');assert.equal(palettes.dark.accent,'#A8BFE7');assert.equal(palettes.light.success,'#286348');assert.equal(palettes.dark.success,'#A8D5BF');
 assert.equal(fonts.heading,'Manrope_700Bold');assert.equal(fonts.body,'Inter_400Regular');
 const root=read('app/_layout.tsx');assert.match(root,/useFonts\(\{Inter_400Regular,Inter_600SemiBold,Inter_700Bold,Manrope_700Bold\}/);
});
test('Home V3 uses confirmed calendar dates with distinct success/empty/today states and no synthetic data',()=>{
 const s=read('components/StreakWidget.tsx');assert.match(s,/getWeekStreakStatus\(streakData,today\)/);assert.match(s,/day\.read\?'checkmark':'remove-outline'/);assert.match(s,/day\.read\?p\.success:p\.muted/);assert.match(s,/day\.isToday&&styles\.today/);assert.match(s,/SelectionMarker active=\{day\.read\}/);
 const home=read('src/screens/Home/index.tsx');assert.match(home,/loadCurrentReading/);assert.match(home,/loadReadingDates/);assert.match(home,/create-session/);assert.match(home,/mode="daily"/);
});
test('shared progress and skeleton keep actual semantic state while motion can be disabled',()=>{
 const ui=read('components/ui/index.tsx');assert.match(ui,/accessibilityValue=\{\{min:0,max:100,now:n\}\}/);assert.match(ui,/duration:motion\.progress/);assert.match(ui,/if\(reduced\|\|!width\)return/);assert.match(ui,/return\(\)=>loop\.stop\(\)/);
 const motionView=read('src/theme/MotionView.tsx');assert.match(motionView,/reduced\?undefined:entering/);assert.match(motionView,/ReduceMotion\.System/);
});
