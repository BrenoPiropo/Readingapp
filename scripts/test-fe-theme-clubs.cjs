const assert=require('node:assert/strict'),{test}=require('node:test'),fs=require('node:fs'),ts=require('typescript');
require.extensions['.ts']=(m,f)=>m._compile(ts.transpileModule(fs.readFileSync(f,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022,esModuleInterop:true}}).outputText,f);
const {resolveTheme,parseThemePreference,THEME_STORAGE_KEY}=require('../src/theme/appearance.ts');
const {palettes,TOUCH_TARGET}=require('../src/theme/tokens.ts');
const lum=hex=>{const c=hex.slice(1).match(/.{2}/g).map(x=>parseInt(x,16)/255).map(x=>x<=.04045?x/12.92:((x+.055)/1.055)**2.4);return c[0]*.2126+c[1]*.7152+c[2]*.0722;};
const contrast=(a,b)=>(Math.max(lum(a),lum(b))+.05)/(Math.min(lum(a),lum(b))+.05);
test('appearance preference accepts only supported values; system changes are respected',()=>{
 for(const value of ['system','light','dark'])assert.equal(parseThemePreference(value),value);
 for(const value of [null,undefined,'invalid',true,123])assert.equal(parseThemePreference(value),'system');
 for(const mode of ['light','dark']){assert.equal(resolveTheme('system',mode),mode);assert.equal(resolveTheme('light',mode),'light');assert.equal(resolveTheme('dark',mode),'dark');}
 assert.equal(resolveTheme('system',null),'dark');
 assert.equal(THEME_STORAGE_KEY,'readingapp.appearance.v1');
});
test('light and dark palettes meet text/control contrast including club states',()=>{
 for(const p of Object.values(palettes)){
  for(const bg of [p.background,p.surface,p.surfaceRaised])for(const fg of [p.text,p.secondary,p.muted,p.accent,p.danger,p.success,p.warning])assert.ok(contrast(fg,bg)>=4.5,p.mode+' '+fg+' on '+bg);
  for(const bg of [p.background,p.surface,p.surfaceRaised])assert.ok(contrast(p.controlBorder,bg)>=3);
  for(const [fg,bg] of [[p.accentText,p.accent],[p.accent,p.accentSoft],[p.text,p.accentSoft],[p.secondary,p.accentSoft],[p.danger,p.dangerSoft],[p.success,p.successSoft]])assert.ok(contrast(fg,bg)>=4.5,p.mode+' '+fg+' on '+bg);
 }
 assert.equal(TOUCH_TARGET,48);
});
// Render component elements without a native renderer to verify props and style states.
const Module=require('node:module'),originalLoad=Module._load;
let currentMode='light';
const element=(type,props)=>({type,props});
Module._load=function(id,...args){
 if(id==='react')return {...originalLoad.call(this,id,...args),useState:x=>[x,()=>{}]};
 if(id==='expo-haptics')return {};
 if(id==='@/src/theme/useMotion')return {useReducedMotion:()=>true};
 if(id==='@/src/theme/MotionView')return {PressFeedback:'PressFeedback'};
 if(id==='@/src/theme/tokens')return require('../src/theme/tokens.ts');
 if(id==='@/src/theme/responsive')return require('../src/theme/responsive.ts');
 if(id==='react-native')return {View:'View',Text:'Text',Pressable:'Pressable',TextInput:'TextInput',ActivityIndicator:'ActivityIndicator',Platform:{select:x=>x.android??x.default},StyleSheet:{create:x=>x,hairlineWidth:1}};
 if(id==='@expo/vector-icons')return {Ionicons:'Ionicons'};
 if(id==='react/jsx-runtime')return {jsx:element,jsxs:element};
 if(id==='@/src/theme/AppThemeProvider'){
  const usePalette=()=>palettes[currentMode];
  return {usePalette,useThemedStyles:fn=>fn(usePalette()),useAppTheme:()=>({palette:usePalette(),preference:currentMode,setPreference:()=>{},storageError:false})};
 }
 return originalLoad.call(this,id,...args);
};
require.extensions['.tsx']=(m,f)=>m._compile(ts.transpileModule(fs.readFileSync(f,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022,jsx:ts.JsxEmit.ReactJSX,esModuleInterop:true}}).outputText,f);
const {ClubAction,ClubSegment}=require('../src/features/social/components/ClubUI.tsx');
const {AppearanceSettings}=require('../src/theme/AppearanceSettings.tsx');
test('club primary, secondary and destructive buttons use the current palette and honor disabled state',()=>{
 for(const mode of ['light','dark']){
  currentMode=mode;
  const p=palettes[mode];
  for(const [variant,bg] of [['primary',p.accent],['secondary',p.surfaceRaised],['danger',p.dangerSoft]]){
   const button=ClubAction({label:'Ação',onPress:()=>{},variant,disabled:true,icon:'checkmark'});
   assert.equal(button.props.accessibilityRole,'button');
   assert.equal(button.props.accessibilityState.disabled,true);
   assert.equal(button.props.style({pressed:false})[1].backgroundColor,bg);
   assert.equal(button.props.style({pressed:false})[0].minHeight,48);
  }
 }
});
test('club segmented controls and theme settings expose actual selected radio state',()=>{
 const segment=ClubSegment({value:'mine',options:[{value:'explore',label:'Explorar'},{value:'mine',label:'Meus clubes'}],onChange:()=>{},label:'Clubes'});
 assert.deepEqual(segment.props.children.map(c=>c.props.accessibilityState.checked),[false,true]);
 for(const mode of ['light','dark']){
  currentMode=mode;
  const settings=AppearanceSettings();
  const choices=settings.props.children[0];
  assert.equal(choices.length,3);
  assert.deepEqual(choices.map(c=>c.props.accessibilityState.checked),mode==='light'?[false,true,false]:[false,false,true]);
 }
});

const {SettingsRow,SearchField}=require('../components/ui/index.tsx');
test('settings row has a clear accessible action, touch area and themed pressed state',()=>{
 for(const mode of ['light','dark']){
  currentMode=mode;
  const p=palettes[mode];let invoked=0;
  const row=SettingsRow({label:'Privacidade',icon:'shield-checkmark-outline',onPress:()=>invoked++});
  assert.equal(row.props.accessibilityRole,'button');
  assert.equal(row.props.accessibilityLabel,'Privacidade');
  assert.ok(row.props.style({pressed:false})[0].minHeight>=48);
  assert.equal(row.props.style({pressed:true})[1].backgroundColor,p.surfaceRaised);
  row.props.onPress();assert.equal(invoked,1);
 }
});
test('shared search provides a visible label and accessible clear button',()=>{
 let value='Hobbit';
 const view=SearchField({label:'Buscar no catálogo',value,onChangeText:v=>value=v});
 const [label,field]=view.props.children;
 assert.equal(label.props.children,'Buscar no catálogo');
 const [icon,input,clear]=field.props.children;
 assert.equal(input.props.accessibilityLabel,'Buscar no catálogo');
 assert.equal(input.props.value,'Hobbit');
 assert.ok(input.props.style.minHeight>=48);
 assert.equal(clear.props.accessibilityLabel,'Limpar busca');
 assert.ok(clear.props.style.width>=48);
 clear.props.onPress();assert.equal(value,'');
});
