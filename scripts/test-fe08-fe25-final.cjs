const assert=require('node:assert/strict'),{test}=require('node:test'),fs=require('node:fs'),path=require('node:path'),ts=require('typescript');
require.extensions['.ts']=(m,f)=>m._compile(ts.transpileModule(fs.readFileSync(f,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022,esModuleInterop:true}}).outputText,f);
const {layoutMetrics,cardWidth,progressValue,MAX_CONTENT,MAX_FORM}=require('../src/theme/responsive.ts');
const {calendarDates,shiftMonth}=require('../src/theme/calendar.ts');
const {palette,TOUCH_TARGET}=require('../src/theme/tokens.ts');
test('FE24 responsive matrix: all widths/font scales use bounded gutters and columns',()=>{
 for(const width of [280,320,360,393,412,600,768,1024,1440]){
  for(const fontScale of [1,1.3,1.5,2]){
   const m=layoutMetrics(width,fontScale);
   assert.ok(m.content<=width&&m.content<=MAX_CONTENT);
   assert.ok(m.available>0&&m.available<=m.content-2*m.padding);
   assert.ok(cardWidth(m.available,m.columns)*m.columns+12*(m.columns-1)<=m.available+0.001);
   if(fontScale>=1.3){assert.equal(m.columns,1);assert.equal(m.calendarGrid,false);}
   if(m.calendarGrid)assert.ok(m.available>=TOUCH_TARGET*7);
   const f=layoutMetrics(width,fontScale,MAX_FORM);assert.ok(f.content<=MAX_FORM);
  }
 }
 assert.equal(layoutMetrics(320,1).calendarGrid,false);
 assert.equal(layoutMetrics(393,1).calendarGrid,true);
 assert.equal(layoutMetrics(768,1).columns,3);
 assert.equal(layoutMetrics(NaN,NaN).content,320);
});
test('FE08 critical foreground/background pairs meet contrast targets',()=>{
 const lum=(hex)=>{const vals=hex.slice(1).match(/../g).map(x=>parseInt(x,16)/255).map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4);return .2126*vals[0]+.7152*vals[1]+.0722*vals[2];};
 const ratio=(a,b)=>(Math.max(lum(a),lum(b))+.05)/(Math.min(lum(a),lum(b))+.05);
 for(const bg of [palette.background,palette.surface,palette.surfaceRaised])for(const fg of [palette.text,palette.secondary,palette.muted,palette.accent,palette.danger,palette.success])assert.ok(ratio(fg,bg)>=4.5,`${fg}/${bg}`);
 assert.ok(ratio(palette.accent,palette.accentText)>=4.5);
 for(const bg of [palette.background,palette.surface,palette.surfaceRaised])assert.ok(ratio(palette.controlBorder,bg)>=3);
 assert.equal(TOUCH_TARGET,48);
});
test('FE24 calendar leap dates, weekday positions, boundaries, and future disabled',()=>{
 assert.equal(calendarDates('2024-02','2024-02-15',true).days.length,29);
 assert.equal(calendarDates('2024-02','2024-02-15',true).first,4);
 assert.equal(calendarDates('2026-02','2026-02-15',true).days.length,28);
 const dates=calendarDates('2026-12','2026-12-20',true).days;
 assert.equal(dates.filter(d=>!d.disabled).length,20);assert.equal(dates[20].date,'2026-12-21');
 assert.equal(shiftMonth('2026-12',1),'2027-01');assert.equal(shiftMonth('2026-01',-1),'2025-12');
 assert.equal(shiftMonth('1000-01',-1),'1000-01');assert.equal(shiftMonth('9999-12',1),'9999-12');
});
test('FE22 progress value stays safe for a11y',()=>{assert.deepEqual([progressValue(NaN),progressValue(-10),progressValue(49.6),progressValue(150)],[0,0,50,100]);});
test('FE21 brand assets have valid PNG dimensions and distinct launcher/foreground',()=>{
 const dir=path.join(__dirname,'../assets/images'),assets={'icon.png':1024,'android-icon-background.png':512,'android-icon-foreground.png':512,'android-icon-monochrome.png':432,'splash-icon.png':1024,'favicon.png':48};
 for(const [file,size] of Object.entries(assets)){const b=fs.readFileSync(path.join(dir,file));assert.equal(b.subarray(1,4).toString(),'PNG');assert.equal(b.readUInt32BE(16),size);assert.equal(b.readUInt32BE(20),size);}
 assert.notDeepEqual(fs.readFileSync(path.join(dir,'android-icon-background.png')),fs.readFileSync(path.join(dir,'android-icon-foreground.png')));
});
