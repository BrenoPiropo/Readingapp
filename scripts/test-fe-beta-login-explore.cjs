const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),ts=require('typescript');
require.extensions['.ts']=(m,f)=>m._compile(ts.transpileModule(fs.readFileSync(f,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText,f);
const {catalogGridMetrics}=require('../src/screens/CreateBook/catalogGrid.ts');
const {layoutMetrics}=require('../src/theme/responsive.ts');
const read=p=>fs.readFileSync(path.join(__dirname,'..',p),'utf8');
test('catalog displays two columns on ordinary Android and iOS phone widths, three on tablet',()=>{
 for(const width of [320,360,375,393,412,430]){
  const available=layoutMetrics(width).available,grid=catalogGridMetrics(available);
  assert.equal(grid.columns,2);assert.ok(grid.cardSize*2+grid.gap<=available+.001);assert.ok(available-(grid.cardSize*2+grid.gap)<1);
 }
 assert.equal(catalogGridMetrics(layoutMetrics(768).available).columns,3);
});
test('large text and exceptionally narrow containers have a single full-width row',()=>{
 for(const [available,scale] of [[240,1],[300,1.3],[350,2],[700,1.5]]){
  const grid=catalogGridMetrics(available,scale);assert.equal(grid.columns,1);assert.equal(grid.cardSize,available);
 }
});
test('search, offline suggestions and regular suggestions all share the measured catalog grid',()=>{
 const content=read('src/screens/CreateBook/index.tsx'),style=read('src/screens/CreateBook/styles.ts');
 assert.match(content,/<CatalogGrid books=\{visibleResults\}/);
 assert.match(content,/<CatalogGrid books=\{findSuggestedBooks\(query\)\}/);
 assert.match(content,/<CatalogGrid books=\{SUGGESTED_BOOKS.slice/);
 assert.match(content,/event.nativeEvent.layout.width/);assert.match(content,/catalogGridMetrics\(measured\|\|initialWidth,fontScale\)/);
 assert.match(style,/catalogGrid:\{ width:'100%'.*flexWrap:'wrap'/);
 assert.match(content,/searchBookEditions\(book, signal\)/);
});
test('login emphasizes brand and preserves account verification in privacy settings only',()=>{
 const login=read('app/sign-in.tsx'),brand=read('components/LetheBrand.tsx'),verification=read('components/AccountEmailVerification.tsx');
 assert.doesNotMatch(login,/Verificar meu e-mail|\/auth\/verify-email|\/auth\/request-verification/);
 assert.match(login,/Esqueci minha senha/);assert.match(login,/\/auth\/reset-password/);assert.match(login,/<LetheBrand\/>/);
 assert.match(brand,/logoSize=compact\?104:144/);assert.match(brand,/fontSize:compact\?38:44/);
 assert.match(read('app/(private)/account-data.tsx'),/<AccountEmailVerification\/>/);
 assert.match(verification,/\/auth\/request-verification/);assert.match(verification,/\/auth\/verify-email/);
});
