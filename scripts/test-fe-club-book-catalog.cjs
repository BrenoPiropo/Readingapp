const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs'), ts=require('typescript'), Module=require('node:module');
for(const extension of ['.ts','.tsx'])require.extensions[extension]=(m,f)=>m._compile(ts.transpileModule(fs.readFileSync(f,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022,esModuleInterop:true,jsx:ts.JsxEmit.ReactJSX}}).outputText,f);
let calls=[];
const original=Module._load;
Module._load=function(id,...args){if(id==='axios')return {create:()=>({get:async(route,config)=>{
  calls.push({route,config});
  if(route==='/search.json')return {data:{docs:[{key:'/works/OL111W',title:'A work',author_name:['Author'],language:['eng']},{key:'/works/OL222W',title:'Uma obra',author_name:['Autor'],cover_i:77,language:['por']}]}};
  assert.equal(route,'/works/OL222W/editions.json');
  return {data:{entries:[{key:'/books/OL333M',title:'Uma obra',number_of_pages:213,language:['por'],covers:[88],isbn_13:['9780306406157']},{key:'/books/OL444M',title:'Outra edição'}]}};
}})};return original.call(this,id,...args);};
const {searchBooks,searchBookEditions}=require('../src/services/bookSearchApi.tsx');
const {clubDraftFromCatalog,clubBookPayload,emptyClubBookDraft}=require('../src/features/social/clubBookDraft.ts');

test('club catalog prioritizes Portuguese and the selected edition sends its own cover and page count',async()=>{
  const controller=new AbortController();
  const works=await searchBooks('Uma obra',15,controller.signal);
  assert.equal(works[0].title,'Uma obra');
  assert.equal(calls[0].config.signal,controller.signal);
  const editions=await searchBookEditions(works[0],controller.signal);
  const draft=clubDraftFromCatalog(editions[0]);
  assert.deepEqual(clubBookPayload(draft),{title:'Uma obra',author:'Autor',totalPages:213,coverUrl:'https://covers.openlibrary.org/b/id/88-M.jpg?default=false'});
  assert.equal(clubDraftFromCatalog(editions[1]).total,'');
});
test('work fallback keeps its own cover but does not assume the edition page count',()=>{
  const draft=clubDraftFromCatalog({id:'work',title:'Livro',author:'Autor',totalPages:500,coverUrl:'https://covers.openlibrary.org/b/id/77-M.jpg',key:'/works/OL222W'});
  assert.equal(draft.total,'');
  assert.throws(()=>clubBookPayload(draft),/páginas/);
  assert.equal(clubBookPayload({...draft,total:'200'}).coverUrl,'https://covers.openlibrary.org/b/id/77-M.jpg?default=false');
});
test('manual entry has no stale catalog cover, and invalid payloads never reach the API',()=>{
  const manual={...emptyClubBookDraft(),title:'Livro',author:'',total:'123'};
  assert.deepEqual(clubBookPayload(manual),{title:'Livro',author:undefined,totalPages:123});
  for(const invalid of [{title:' '},{title:'x'.repeat(181)},{author:'a'.repeat(151)},{total:'0'},{total:'12.3'},{coverUrl:'http://invalid.example/book.jpg'}])assert.throws(()=>clubBookPayload({...manual,...invalid}));
});
