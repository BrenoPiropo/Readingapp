const assert=require('node:assert/strict'),{test}=require('node:test');
const fs=require('node:fs'),Module=require('node:module'),ts=require('typescript');
for(const ext of ['.ts','.tsx'])require.extensions[ext]=(m,f)=>m._compile(ts.transpileModule(fs.readFileSync(f,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022,jsx:ts.JsxEmit.ReactJSX,esModuleInterop:true}}).outputText,f);
const {palettes}=require('../src/theme/tokens.ts');
let mode='light',reduced=true;
const jsx=(type,props)=>({type,props});
const load=Module._load;
Module._load=function(id,...args){
 if(id==='@/src/theme/AppThemeProvider')return {usePalette:()=>palettes[mode],useThemedStyles:f=>f(palettes[mode])};
 if(id==='@/src/services/contentRules')return require('../src/services/contentRules.ts');
 if(id==='@/src/theme/useMotion')return {useReducedMotion:()=>reduced};
 if(id==='react-native')return {Modal:'Modal',Pressable:'Pressable',ScrollView:'ScrollView',Text:'Text',View:'View',StyleSheet:{create:x=>x,absoluteFill:{position:'absolute'}}};
 if(id==='react-native-safe-area-context')return {SafeAreaView:'SafeAreaView'};
 if(id==='@expo/vector-icons')return {Ionicons:'Ionicons'};
 if(id==='./ui')return {Button:'Button',Notice:'Notice'};
 if(id==='react/jsx-runtime')return {jsx,jsxs:jsx,Fragment:'Fragment'};
 return load.call(this,id,...args);
};
const {BookOptions}=require('../components/BookOptions.tsx');
function nodes(node,type){if(!node)return [];if(Array.isArray(node))return node.flatMap(n=>nodes(n,type));if(typeof node!=='object')return [];return [...(node.type===type?[node]:[]),...nodes(node.props?.children,type)];}
function render(state='options',busy=false,error=null){const calls=[];const props={title:'Meu livro de teste',mode:state,busy,error};for(const action of ['Close','Edit','AskDelete','ConfirmDelete','Back'])props['on'+action]=()=>calls.push(action);return {tree:BookOptions(props),calls};}
test('book options displays themed edit, delete and cancel actions without confirming deletion',()=>{
 const {tree,calls}=render();const buttons=nodes(tree,'Button');
 assert.deepEqual(buttons.map(b=>[b.props.label,b.props.variant]),[['Editar livro','secondary'],['Excluir livro','danger'],['Cancelar','ghost']]);
 buttons.forEach(b=>b.props.onPress());assert.deepEqual(calls,['Edit','AskDelete','Close']);
 tree.props.onRequestClose();assert.equal(calls.at(-1),'Close');
});
test('book deletion is confirmed separately; back/cancel returns without deleting',()=>{
 const {tree,calls}=render('confirm');const buttons=nodes(tree,'Button');assert.deepEqual(buttons.map(b=>b.props.label),['Excluir','Cancelar']);
 assert.ok(nodes(tree,'Text').some(n=>typeof n.props.children==='string'&&n.props.children.includes('apagadas')));
 tree.props.onRequestClose();buttons[1].props.onPress();assert.deepEqual(calls,['Back','Back']);
 buttons[0].props.onPress();assert.equal(calls.at(-1),'ConfirmDelete');
});
test('pending deletion blocks dismissal and errors are shown in themed confirmation',()=>{
 const {tree,calls}=render('confirm',true);const buttons=nodes(tree,'Button');
 assert.equal(buttons[0].props.busy,true);assert.equal(buttons[1].props.disabled,true);
 tree.props.onRequestClose();nodes(tree,'Pressable')[0].props.onPress();assert.deepEqual(calls,[]);
 const failure=render('confirm',false,'Falha ao excluir').tree;
 assert.equal(nodes(failure,'Notice')[0].props.text,'Falha ao excluir');
});
test('modal uses active light and dark palette, scrollable content and modal accessibility',()=>{
 for(mode of ['light','dark']){const {tree}=render();const p=palettes[mode];
 assert.equal(nodes(tree,'SafeAreaView')[0].props.style.backgroundColor,p.overlay);
 const sheet=nodes(tree,'View').find(n=>n.props.accessibilityViewIsModal);assert.equal(sheet.props.style.backgroundColor,p.surface);
 assert.equal(nodes(tree,'ScrollView').length,1);assert.equal(nodes(tree,'Text')[0].props.style.color,p.text);
 }
});
test('book modal animates only if the system permits motion',()=>{reduced=true;assert.equal(render().tree.props.animationType,'none');reduced=false;assert.equal(render().tree.props.animationType,'fade');reduced=true;});
