const {test}=require('node:test');
const assert=require('node:assert/strict');
const ts=require('typescript'),fs=require('node:fs');
for(const ext of ['.ts','.tsx'])require.extensions[ext]=(mod,file)=>mod._compile(ts.transpileModule(fs.readFileSync(file,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022,esModuleInterop:true,jsx:ts.JsxEmit.ReactJSX}}).outputText,file);
const {validateInsight,validateReview,reviewDraft,reviewRequest,deletionNotice,contentError}=require('../src/services/contentRules.ts');
test('insight trims valid text and accepts optional page explicitly as null',()=>{
  assert.deepEqual(validateInsight('  uma nota  ','',100),{content:'uma nota',page:null});
  assert.deepEqual(validateInsight('😀😀😀','100',100),{content:'😀😀😀',page:100});
});
test('invalid pages and empty/short/oversized notes fail without dropping supplied page',()=>{
  for(const page of ['0','-1','2.5','12x','101'])assert.throws(()=>validateInsight('Valid note',page,100));
  for(const content of ['','  ','ab','x'.repeat(10001)])assert.throws(()=>validateInsight(content,'',100));
});
test('review rules match backend: rating integer 1-5 and minimum 10 characters',()=>{
  assert.deepEqual(validateReview('  Uma boa leitura  ',5),{rating:5,content:'Uma boa leitura'});
  for(const value of [0,6,2.5])assert.throws(()=>validateReview('Uma boa leitura',value));
  assert.throws(()=>validateReview('curta',3));
});
test('existing review prepopulates exact data and saves PATCH of same ID; new review POST is complete',()=>{
  const existing=reviewDraft({id:42,rating:4,content:'Resenha persistida'});
  assert.deepEqual(existing,{rating:4,content:'Resenha persistida',reviewId:42});
  assert.deepEqual(reviewRequest(10,existing.reviewId,{rating:5,content:existing.content}),{method:'PATCH',path:'/reviews/42',body:{rating:5,content:'Resenha persistida'}});
  assert.deepEqual(reviewRequest(10,reviewDraft(null).reviewId,{rating:4,content:'Nova resenha válida'}),{method:'POST',path:'/reviews',body:{bookId:10,rating:4,content:'Nova resenha válida'}});
});
test('destructive warnings distinguish session preservation from book cascade',()=>{
  assert.match(deletionNotice('session').message,/preservadas/);
  assert.match(deletionNotice('book').message,/anotações.*apagadas/);
  assert.match(deletionNotice('insight').message,/permanentemente/);
  assert.equal(contentError({response:{status:400,data:{message:['Página inválida']}}}),'Página inválida');
});
