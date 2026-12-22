const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const Module=require('node:module');
const ts=require('typescript');
for(const ext of ['.ts','.tsx'])require.extensions[ext]=(mod,file)=>mod._compile(ts.transpileModule(fs.readFileSync(file,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022,esModuleInterop:true}}).outputText,file);
let respond;
const load=Module._load;Module._load=function(id,...args){if(id==='axios')return {create:()=>({get:(...args)=>respond(...args)})};return load.call(this,id,...args);};
const {searchBooks,searchBookEditions,SUGGESTED_BOOKS,findSuggestedBooks,resolveSuggestedCover,suggestionCoverCandidates,matchingSuggestionId,resolveCatalogCover,lookupBookCover}=require('../src/services/bookSearchApi.tsx');
const {coverCandidates}=require('../src/services/bookCovers.ts');

test('suggestions no longer contain fabricated work or edition metadata',()=>{
  assert.equal(SUGGESTED_BOOKS.length,20);
  for(const s of SUGGESTED_BOOKS){assert.equal(s.key,'');assert.equal(s.isbn,null);assert.equal(s.totalPages,0);assert.equal(s.suggestion,true);}
  assert.deepEqual(findSuggestedBooks('1984').map(b=>b.id),['sug-2']);
  assert.equal(findSuggestedBooks('alquimista')[0].id,'sug-8');
});
test('Hobbit resolves the right title and author; reject editions explicitly linked to a different work',async()=>{
  const signal=new AbortController().signal;
  const routes=[];
  respond=async(route,config)=>{
    assert.equal(config.signal,signal);routes.push(route);
    if(route==='/search.json')return {data:{docs:[
      {key:'OL27448W',title:'The Lord of the Rings',author_name:['J.R.R. Tolkien']},
      {key:'OL123W',title:'The Hobbit',author_name:['Charles Dixon']},
      {key:'OL999W',title:'The Hobbit',author_name:['J.R.R. Tolkien']},
    ]}};
    assert.equal(route,'/works/OL999W/editions.json');
    return {data:{entries:[
      {key:'/books/OL111M',title:'The Hobbit',works:[{key:'/works/OL999W'}],covers:[101],isbn_13:['9780547928227'],number_of_pages:310},
      {key:'/books/OL112M',title:'Other work',works:[{key:'/works/OL27448W'}]},
    ]}};
  };
  const result=await searchBookEditions(SUGGESTED_BOOKS[0],signal);
  assert.deepEqual(routes,['/search.json','/works/OL999W/editions.json']);
  assert.equal(result.length,1);assert.equal(result[0].title,'The Hobbit');assert.equal(result[0].key,'/works/OL999W');assert.equal(result[0].totalPages,310);
  assert.match(result[0].coverUrl,/\/id\/101-M\.jpg\?default=false$/);
  await searchBookEditions(SUGGESTED_BOOKS[0],signal);assert.equal(routes.length,2);
});
test('Alquimista resolves translated title, ignores invalid IDs, and supports edition without cover ID',async()=>{
  respond=async(route)=>route==='/search.json'?{data:{docs:[{key:'bad',title:'The Alchemist',author_name:['Paulo Coelho']},{key:'OL888W',title:'The Alchemist',author_name:['Paulo Coelho']}]}}:{data:{entries:[{key:'/books/OL7288233M',title:'The Alchemist',isbn_13:['9780062502186']}]}};
  const [edition]=await searchBookEditions(SUGGESTED_BOOKS[7]);
  assert.equal(edition.key,'/works/OL888W');assert.match(edition.coverUrl,/\/olid\/OL7288233M-M\.jpg\?default=false$/);
});
test('1984 chooses the matching work with more indexed editions rather than isolated duplicates',async()=>{
  respond=async(route)=>{
    if(route==='/search.json')return {data:{docs:[{key:'OL222W',title:'Nineteen Eighty-Four',author_name:['George Orwell'],edition_count:1},{key:'OL223W',title:'1984',author_name:['George Orwell'],edition_count:400}]}};
    assert.equal(route,'/works/OL223W/editions.json');return {data:{entries:[{key:'/books/OL333M',title:'1984'}]}};
  };
  const [edition]=await searchBookEditions(SUGGESTED_BOOKS[1]);assert.equal(edition.key,'/works/OL223W');
});
test('search rejects invalid work keys and deduplicates; API outage is not reported as zero results',async()=>{
  respond=async()=>({data:{docs:[{key:'OL77W',title:'Book',cover_i:42},{key:'/works/OL77W',title:'Duplicate'},{key:'/books/OL1M',title:'Invalid'}]}});
  const results=await searchBooks('unique query');assert.equal(results.length,1);assert.equal(results[0].key,'/works/OL77W');
  respond=async()=>{throw Error('network down');};await assert.rejects(searchBooks('another query'),/network down/);
});
test('Portuguese is preferred without excluding foreign works, preserving provider relevance within each group',async()=>{
  respond=async(route,{params})=>{assert.equal(route,'/search.json');assert.equal(params.lang,'pt');assert.match(params.fields,/language/);assert.equal(params.q,'mixed language title');return {data:{docs:[
    {key:'OL100W',title:'English first',language:['eng']},{key:'OL101W',title:'Portuguese one',language:['por']},
    {key:'OL102W',title:'Unknown language'},{key:'OL103W',title:'Brazil',language:['pt-BR']},{key:'OL104W',title:'Portuguese two',language:['pt','eng']},
  ]}};};
  const results=await searchBooks('mixed language title');assert.deepEqual(results.map(x=>x.title),['Brazil','Portuguese one','Portuguese two','English first','Unknown language']);
  respond=async()=>({data:{entries:[{key:'/books/OL100M',title:'English',languages:[{key:'/languages/eng'}]},{key:'/books/OL101M',title:'Portuguese',languages:[{key:'/languages/por'}]}]}});
  assert.deepEqual((await searchBookEditions(results[0])).map(x=>x.title),['Portuguese','English']);
});
test('cover candidates request 404 for missing images, retain edition identity, ignore invalid IDs and deduplicate',()=>{
  assert.deepEqual(coverCandidates({coverUrl:'https://covers.openlibrary.org/b/isbn/9780547928227-M.jpg',isbn:'9780547928227',editionKey:'OL123M'},'S'),[
    'https://covers.openlibrary.org/b/isbn/9780547928227-S.jpg?default=false',
    'https://covers.openlibrary.org/b/olid/OL123M-S.jpg?default=false',
  ]);
  assert.deepEqual(coverCandidates({coverUrl:'javascript:bad',editionKey:'OL10W',isbn:'INVALID'}),[]);
});

test('native React Native URL read-only setters cannot discard direct cover IDs',()=>{
 const original=global.URL;
 class NativeURL {
   constructor(s){this.raw=s;this.parsed=new original(s);}
   get protocol(){return this.parsed.protocol;}
   get pathname(){return this.parsed.pathname;}
   get hostname(){return this.parsed.hostname;}
 }
 global.URL=NativeURL;
 try{
   assert.deepEqual(coverCandidates({coverUrl:'http://covers.openlibrary.org/b/id/42-L.jpg?default=true'},'M'),['https://covers.openlibrary.org/b/id/42-M.jpg?default=false']);
   assert.deepEqual(coverCandidates({coverUrl:'https://example.com/cover.jpg?token=abc'}),['https://example.com/cover.jpg?token=abc']);
   assert.deepEqual(coverCandidates({coverUrl:'https://covers.openlibrary.org/b/id/42-M.jpg?default=false'},'S'),['https://covers.openlibrary.org/b/id/42-S.jpg?default=false']);
 }finally{global.URL=original;}
});
test('missing suggestion thumbnail resolves matching work only, deduplicates and caches',async()=>{
 let calls=0;
 respond=async()=>{calls++;return {data:{docs:[
   {key:'OL123W',title:'Dom Casmurro',author_name:['Other Author'],cover_i:11},
   {key:'OL456W',title:'Dom Casmurro',author_name:['Machado de Assis'],cover_i:222,edition_count:10}
 ]}};};
 const first=resolveSuggestedCover('sug-3'),second=resolveSuggestedCover('sug-3');
 assert.equal(first,second);
 assert.equal(await first,'https://covers.openlibrary.org/b/id/222-M.jpg?default=false');
 assert.equal(await resolveSuggestedCover('sug-3'),'https://covers.openlibrary.org/b/id/222-M.jpg?default=false');
 assert.equal(await resolveSuggestedCover('unlisted'),null);
 assert.equal(calls,1);
});

test('all 20 curated thumbnails prioritize verified cover ID and retain edition fallback without preselecting edition',()=>{
 for(const book of SUGGESTED_BOOKS){
   const urls=suggestionCoverCandidates(book.id);
   assert.match(urls[0],/^https:\/\/covers\.openlibrary\.org\/b\/id\/\d+-M\.jpg\?default=false$/);
   assert.match(urls[1],/\/olid\/OL\d+M-M\.jpg\?default=false$/);
   assert.equal(book.coverUrl,urls[0]);
   assert.equal(book.editionKey,undefined);
   assert.equal(book.isbn,null);
 }
 assert.equal(matchingSuggestionId('O Hobbit','J. R. R. Tolkien'),'sug-1');
 assert.equal(matchingSuggestionId('O Hobbit','Outro autor'),undefined);
});
test('legacy Open Library URLs with no size or protocol are normalized, with no mutation of URL objects',()=>{
 assert.deepEqual(coverCandidates({coverUrl:'//covers.openlibrary.org/b/id/42'}),['https://covers.openlibrary.org/b/id/42-M.jpg?default=false']);
 assert.deepEqual(coverCandidates({coverUrl:'http://covers.openlibrary.org/b/olid/OL123M-L.jpg?default=true'},'M'),['https://covers.openlibrary.org/b/olid/OL123M-M.jpg?default=false']);
});
test('recover direct cover from exact catalog edition and deduplicate the automatic request',async()=>{
 let calls=0;
 respond=async(route)=>{calls++;assert.equal(route,'/books/OL301M.json');return {data:{key:'/books/OL301M',covers:[-1,701]}};};
 const a=resolveCatalogCover({editionKey:'OL301M'}),b=resolveCatalogCover({editionKey:'OL301M'});
 assert.equal(a,b);
 assert.equal(await a,'https://covers.openlibrary.org/b/id/701-M.jpg?default=false');
 assert.equal(await resolveCatalogCover({editionKey:'OL301M'}),await a);
 assert.equal(calls,1);
});
test('catalog rejects unrelated edition metadata and explicit title lookup rejects wrong authors',async()=>{
 respond=async(route)=>{assert.equal(route,'/books/OL302M.json');return {data:{key:'/books/OL999M',covers:[888]}};};
 assert.equal(await resolveCatalogCover({editionKey:'OL302M'}),null);
 respond=async(route,cfg)=>{assert.equal(route,'/search.json');assert.equal(cfg.params.title,'Dom Casmurro');return {data:{docs:[{key:'OL123W',title:'Dom Casmurro',author_name:['Someone Else'],cover_i:42},{key:'OL456W',title:'Dom Casmurro',author_name:['Machado de Assis'],cover_i:43}]}};};
 assert.equal(await lookupBookCover({title:'Dom Casmurro',author:'Machado de Assis'}),'https://covers.openlibrary.org/b/id/43-M.jpg?default=false');
 assert.equal(await lookupBookCover({title:'Dom Casmurro',author:'Another Person'}),null);
});
