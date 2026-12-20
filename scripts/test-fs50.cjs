const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),ts=require('typescript');
require.extensions['.ts']=(mod,file)=>mod._compile(ts.transpileModule(fs.readFileSync(file,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText,file);
const {palette,TOUCH_TARGET}=require('../src/theme/tokens.ts');
const luminance=(hex)=> {
 const rgb=hex.slice(1).match(/../g).map(v=>parseInt(v,16)/255).map(v=>v<=0.04045?v/12.92:((v+0.055)/1.055)**2.4);
 return rgb[0]*0.2126+rgb[1]*0.7152+rgb[2]*0.0722;
};
const ratio=(a,b)=>{const x=luminance(a),y=luminance(b);return (Math.max(x,y)+0.05)/(Math.min(x,y)+0.05)};
test('FS50 text palette has readable contrast on core dark surfaces',()=>{
 for(const bg of [palette.background,palette.surface,palette.surfaceRaised])
  for(const fg of [palette.text,palette.secondary,palette.muted,palette.accent,palette.danger,palette.success,palette.warning])
   assert.ok(ratio(bg,fg)>=4.5,bg+' '+fg+' '+ratio(bg,fg));
 assert.ok(ratio(palette.accent,palette.accentText)>=4.5);
 assert.ok(TOUCH_TARGET>=48);
});
