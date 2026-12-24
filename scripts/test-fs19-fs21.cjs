const assert=require('node:assert/strict'),{test}=require('node:test');
const fs=require('node:fs'),Module=require('node:module'),ts=require('typescript');
let testMode='dark';
const load=Module._load;const jsx=(type,props)=>({type,props});
Module._load=function(id,...args){
 if(id==='@/src/theme/AppThemeProvider'){const current=()=>require('../src/theme/tokens.ts').palettes[testMode];return {usePalette:current,useThemedStyles:factory=>factory(current())};}
 if(id==='react-native')return {View:'View',Text:'Text',StyleSheet:{create:x=>x}};
 if(id==='react-native-svg')return {__esModule:true,default:'Svg',Circle:'Circle'};
 if(id==='react')return {...load.call(this,id,...args),useEffect:fn=>fn()};
 if(id==='react-native-reanimated')return {__esModule:true,default:{createAnimatedComponent:c=>c},cancelAnimation:()=>{},useSharedValue:value=>({value}),useAnimatedProps:fn=>fn(),withTiming:value=>value,Easing:{out:x=>x,cubic:()=>{}},ReduceMotion:{System:'system'}};
 if(id==='@/src/theme/useMotion')return {useReducedMotion:()=>true};
 if(id==='@/src/theme/motion')return require('../src/theme/motion.ts');
 if(id==='react/jsx-runtime')return {jsx,jsxs:jsx};
 if(id==='./api')return {};
 return load.call(this,id,...args);
};
for(const ext of ['.ts','.tsx'])require.extensions[ext]=(m,f)=>m._compile(ts.transpileModule(fs.readFileSync(f,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022,jsx:ts.JsxEmit.ReactJSX,esModuleInterop:true}}).outputText,f);
const {readingProgress,ringGeometry,shelfStats}=require('../src/services/progressPresentation.ts');
const {ProgressRing}=require('../components/ProgressRing.tsx');
const {calculateStreak,streakMilestone,getWeekStreakStatus}=require('../src/services/streakService.tsx');
const {orderSessions,orderInsights,filterSessions,filterInsights,sessionForInsight,validateHistoryFilters}=require('../src/services/historyPresentation.ts');
const {backOrReplace,bookRoute}=require('../src/services/navigation.ts');
test('ring geometry and actual SVG element properties at 0,25,50,75,100',()=>{
 for(const p of [0,25,50,75,100]){
  const g=ringGeometry(p,56,5),view=ProgressRing({percentage:p});
  assert.ok(Math.abs(g.offset-g.circumference*(1-p/100))<1e-9);
  assert.equal(view.props.accessibilityValue.now,p);
  assert.equal(view.props.accessibilityRole,'progressbar');
  const circles=view.props.children[0].props.children.filter(Boolean);
  assert.equal(circles.length,2);
  assert.equal(circles[1].props.animatedProps.strokeDashoffset,g.offset);
  assert.equal(circles[1].props.strokeLinecap,'butt');
 }
});
test('ring consumes the selected palette in light and dark themes',()=>{
 for(const mode of ['light','dark']){testMode=mode;const p=require('../src/theme/tokens.ts').palettes[mode];const circles=ProgressRing({percentage:50}).props.children[0].props.children.filter(Boolean);assert.equal(circles[0].props.stroke,p.track);assert.equal(circles[1].props.stroke,p.accent);}
 testMode='dark';
});
test('bounds, incomplete progress and zero total',()=>{
 for(const p of [NaN,-1,Infinity])assert.equal(ringGeometry(p,56,5).percent,0);
 assert.equal(ringGeometry(150,56,5).percent,100);
 assert.equal(readingProgress(1000,999).displayPercent,99);
 assert.equal(readingProgress(0,999).percentage,0);
});
test('distinct position, rereading, unique and unread metrics',()=>{
 const readingMetrics={position:80,pagesRead:160,uniquePagesRead:70,unreadPages:30};
 assert.deepEqual(readingProgress(100,99,readingMetrics),{total:100,position:80,remaining:20,percentage:80,displayPercent:80,pagesRead:160,uniquePagesRead:70,unreadPages:30});
 assert.deepEqual(shelfStats([{status:'reading',currentPage:80,totalPages:100,readingMetrics}]),{books:1,reading:1,pagesRead:160,uniquePagesRead:70});
});
test('streak record, tie, gap, reset and future dates',()=>{
 const dates=['2026-12-01','2026-12-02','2026-12-10','2026-12-11','2026-12-12','2026-12-30'];
 assert.match(streakMilestone(calculateStreak(dates,'2026-12-12')),/Novo recorde: 3/);
 assert.match(streakMilestone(calculateStreak(dates,'2026-12-11')),/igualou/);
 assert.match(streakMilestone(calculateStreak(dates,'2026-12-10')),/Faltam 2/);
 assert.match(streakMilestone(calculateStreak(dates,'2026-12-14')),/Retome/);
 assert.match(streakMilestone(calculateStreak([],'2026-12-14')),/primeira/);
 const week=getWeekStreakStatus(calculateStreak(dates,'2026-12-13'),'2026-12-13');
 assert.equal(week.length,7);assert.equal(week.at(-1).isToday,true);assert.equal(week.at(-1).read,false);assert.equal(week.filter(d=>d.read).length,3);
});
const sessions=[{id:1,readAt:'2026-12-18',startPage:1,endPage:10},{id:2,readAt:'2026-12-17',startPage:11,endPage:20},{id:3,readAt:'2026-12-18',startPage:21,endPage:30}];
const notes=[{id:1,sessionId:1,page:5,createdAt:'2026-12-17T18:00:00Z'},{id:2,sessionId:null,page:5,createdAt:'2026-12-17T18:00:00Z'},{id:3,sessionId:3,page:null,createdAt:'2026-12-16T18:00:00Z'},{id:4,sessionId:999,page:2,createdAt:'2026-12-15T18:00:00Z'}];
const ids=x=>x.map(n=>n.id);
test('shuffled data and tie breaks are deterministic, original untouched',()=>{
 assert.deepEqual(ids(orderSessions([sessions[1],sessions[2],sessions[0]])),[3,1,2]);
 assert.deepEqual(ids(orderInsights([notes[3],notes[0],notes[2],notes[1]])),[2,1,3,4]);
 assert.deepEqual(ids(orderInsights(notes,'page')),[4,2,1,3]);
 assert.deepEqual(ids(sessions),[1,2,3]);
});
test('history date and page filters; association by actual ID, never page',()=>{
 assert.deepEqual(ids(filterSessions(sessions,'2026-12-18',5)),[1]);
 assert.equal(sessionForInsight(notes[1],sessions),undefined);
 assert.equal(sessionForInsight(notes[3],sessions),undefined);
 assert.equal(sessionForInsight(notes[0],sessions).id,1);
 const f=(session,date=null,page=null)=>ids(filterInsights(notes,sessions,{session,date,page,order:'recent'}));
 assert.deepEqual(f('all','2026-12-18'),[1,3]);
 assert.deepEqual(f('all','2026-12-17',5),[2]);
 assert.deepEqual(f('unlinked'),[2]);assert.deepEqual(f(3),[3]);assert.deepEqual(f(1,null,5),[1]);
});
test('invalid filters and clearing',()=>{
 assert.equal(validateHistoryFilters('2026-02-30','',100).ok,false);
 for(const page of ['0','101','1.5','-1'])assert.equal(validateHistoryFilters('',page,100).ok,false);
 assert.deepEqual(validateHistoryFilters('','',100),{ok:true,date:null,page:null});
});
test('navigation back and deep link fallback',()=>{
 const calls=[];const router={back:()=>calls.push('back'),replace:x=>calls.push(x),canGoBack:()=>true};
 backOrReplace(router);router.canGoBack=()=>false;backOrReplace(router,bookRoute(19));
 assert.deepEqual(calls,['back',{pathname:'/book/[id]',params:{id:'19'}}]);
});
