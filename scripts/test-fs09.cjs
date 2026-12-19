const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const Module=require('node:module');
const ts=require('typescript');
for(const ext of ['.ts','.tsx'])require.extensions[ext]=(mod,file)=>mod._compile(ts.transpileModule(fs.readFileSync(file,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022,esModuleInterop:true,jsx:ts.JsxEmit.ReactJSX}}).outputText,file);
let response;
const original=Module._load;Module._load=function(id,...args){if(id==='axios')return {create:()=>({get:(...p)=>response(...p)})};return original.call(this,id,...args);};
const {blankBook,validateBookDraft,canonicalIsbn,canonicalEdition,BookSave}=require('../src/services/bookDraft.ts');
const {searchBooks,searchBookEditions}=require('../src/services/bookSearchApi.tsx');
const draft={...blankBook,title:'  My   Book ',author:'Author',totalPages:'120',isbn:'0-306-40615-2'};
test('manual and selected metadata use the same validated payload',()=>{
  assert.deepEqual(validateBookDraft(draft),{title:'My Book',author:'Author',totalPages:120,isbn:'9780306406157',editionKey:null,coverUrl:null});
  assert.equal(canonicalIsbn('978-0-306-40615-7'),'9780306406157');
  assert.equal(canonicalEdition('/books/ol123m'),'OL123M');
});
test('unknown pages, blank names, invalid ISBN/work ID and reductions below progress are rejected',()=>{
  for(const invalid of [{totalPages:''},{totalPages:'0'},{totalPages:'20x'},{totalPages:'1.5'},{title:'   '},{author:''},{editionKey:'OL123W'},{isbn:'9780306406158'},{coverUrl:'javascript:alert(1)'}])assert.throws(()=>validateBookDraft({...draft,...invalid}));
  assert.throws(()=>validateBookDraft(draft,121));
});
test('two simultaneous taps send only once; rejected request permits retry',async()=>{
  const guard=new BookSave(),payload=validateBookDraft(draft);let count=0,release;
  const pending=guard.run(payload,async()=>{count++;await new Promise(r=>release=r);});
  assert.equal(await guard.run(payload,async()=>count++),false);release();assert.equal(await pending,true);assert.equal(count,1);
  await assert.rejects(guard.run(payload,async()=>{throw Error('offline');}));
  assert.equal(await guard.run(payload,async()=>count++),true);assert.equal(count,2);
});
test('search work does not infer ISBN or pages from median; edition uses own metadata',async()=>{
  const ctrl=new AbortController();
  response=async(route,config)=>{assert.equal(route,'/search.json');assert.equal(config.signal,ctrl.signal);return {data:{docs:[{title:'Work',author_name:['Author'],number_of_pages_median:123,isbn:['9780306406157'],key:'/works/OL456W'}]}};};
  const [work]=await searchBooks('Work',15,ctrl.signal);assert.equal(work.isbn,null);assert.equal(work.totalPages,0);
  response=async(route,config)=>{assert.equal(route,'/works/OL456W/editions.json');assert.equal(config.signal,ctrl.signal);return {data:{entries:[
    {key:'/books/OL123M',title:'Edition A',isbn_10:['0306406152'],number_of_pages:100,publishers:['Publisher'],publish_date:'2020'},
    {key:'/books/OL124M',title:'Edition B',isbn_13:['9780804429573']},
    {key:'/books/OL124M',title:'Duplicate'},
    {key:'/works/OL999W',title:'Not edition'},
  ]}};};
  const editions=await searchBookEditions(work,ctrl.signal);
  assert.equal(editions.length,2);assert.equal(editions[0].editionKey,'OL123M');assert.equal(editions[0].isbn,'9780306406157');assert.equal(editions[0].totalPages,100);assert.equal(editions[1].totalPages,0);assert.equal(editions[1].isbn,'9780804429573');
});
test('edition request propagates service failures; invalid work key does not call provider',async()=>{
  response=async()=>{throw Error('offline');};
  const work={key:'/works/OL456W',title:'Work',author:'Author'};
  await assert.rejects(searchBookEditions(work),/offline/);
  assert.deepEqual(await searchBookEditions({...work,key:'https://bad.example'}),[]);
});
