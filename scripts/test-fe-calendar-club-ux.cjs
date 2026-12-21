const assert=require('node:assert/strict'),{test}=require('node:test'),fs=require('node:fs'),path=require('node:path'),ts=require('typescript');
require.extensions['.ts']=(m,f)=>m._compile(ts.transpileModule(fs.readFileSync(f,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText,f);
const {calendarWeeks,calendarPanelMetrics,canSelectCalendarDate,initialCalendarDate,calendarMonthEnabled}=require('../src/theme/calendar.ts');
const read=f=>fs.readFileSync(path.join(__dirname,'..',f),'utf8');
test('editorial date picker fits 48dp targets on ordinary phones and falls back for large text/narrow widths',()=>{
 for(const width of [280,320,360,375,393,412,600,1024])for(const scale of [1,1.2,1.3,2]){
  const m=calendarPanelMetrics(width,scale);assert.ok(m.panelWidth+2*m.gutter<=width);
  if(m.grid)assert.ok(m.gridWidth/7>=48);if(scale>=1.3)assert.equal(m.grid,false);
 }
 assert.equal(calendarPanelMetrics(360,1).grid,true);assert.equal(calendarPanelMetrics(393,1).grid,true);assert.equal(calendarPanelMetrics(320,1).grid,false);
});
test('Monday-first fixed six-week calendar has correct dates on month boundaries, leap years and disabled future days',()=>{
 const weeks=calendarWeeks('2026-12','2026-12-21',true);
 assert.equal(weeks.length,6);assert.ok(weeks.every(w=>w.length===7));assert.equal(weeks[0][0],null);assert.equal(weeks[0][1].date,'2026-12-01');
 assert.equal(weeks[3][0].date,'2026-12-21');assert.equal(weeks[3][1].disabled,true);
 assert.equal(calendarWeeks('2028-02','2028-03-01',true).flat().filter(Boolean).length,29);
});
test('date picker validates draft selections and future months without preventing club future meetings',()=>{
 const today='2026-12-21';assert.equal(initialCalendarDate('',today,true),today);assert.equal(initialCalendarDate('2027-01-01',today,true),today);
 assert.equal(initialCalendarDate('2026-01-01',today,true),'2026-01-01');assert.equal(canSelectCalendarDate('2027-01-01',today,true),false);assert.equal(canSelectCalendarDate('2027-01-01',today,false),true);
 assert.equal(calendarMonthEnabled('2027-01',today,true),false);assert.equal(calendarMonthEnabled('2027-01',today,false),true);
 assert.equal(calendarMonthEnabled('1000-01',today,true),true);assert.equal(calendarMonthEnabled('999-01',today,false),false);
 assert.equal(canSelectCalendarDate('2026-02-30',today,false),false);
 const field=read('components/DateField.tsx');assert.match(field,/label="Confirmar data"/);assert.match(field,/function close\(\)\{setOpen\(false\);\}/);assert.match(field,/onChange\(pending\)/);
});
test('club detail organizes all features into retained, accessible panels and exposes conversations',()=>{
 const detail=read('app/(private)/club/[id]/index.tsx');
 for(const panel of ['reading','goals','meetings','members'])assert.match(detail,new RegExp("panel\\('"+panel+"'"));
 assert.match(detail,/accessibilityRole="tab"/);assert.match(detail,/no-hide-descendants/);assert.match(detail,/Conversas do clube/);
 const goals=read('src/features/social/components/ClubManagementPanel.tsx'),meetings=read('src/features/social/components/ClubMeetingsPanel.tsx');assert.match(goals,/<DateField/);assert.match(meetings,/<DateField/);
});
test('feed keeps original endpoint and post contents, chat paginates earlier messages with a gated composer',()=>{
 const feed=read('app/(private)/feed.tsx');assert.match(feed,/\/feed\/page/);assert.match(feed,/<BookCover/);assert.match(feed,/item\.content/);assert.match(feed,/Ler mais/);
 const messages=read('app/(private)/club/[id]/messages.tsx');assert.match(messages,/messages\/page/);assert.match(messages,/Carregar mensagens anteriores/);assert.match(messages,/!page\.error&&<View style=\{styles\.composer\}/);
 const tabs=read('app/(private)/(tabs)/_layout.tsx');assert.match(tabs,/href:socialEnabled\?undefined:null/);
});
