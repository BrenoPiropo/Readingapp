const assert=require('node:assert/strict'),{test}=require('node:test'),Module=require('node:module'),fs=require('node:fs'),ts=require('typescript');
for(const ext of ['.ts','.tsx'])require.extensions[ext]=(m,f)=>m._compile(ts.transpileModule(fs.readFileSync(f,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022,esModuleInterop:true}}).outputText,f);
const original=Module._load;
Module._load=function(id,...args){if(id==='axios')return {create:()=>({get:()=>{throw Error('Mobile must not bypass gateway')}})};return original.call(this,id,...args);};
const catalog=require('../src/services/bookSearchApi.tsx');
const google={id:'google:g1',key:'google:g1',title:'Livro',author:'Autor',isbn:'9780306406157',totalPages:201,concrete:true,source:'googleBooks',coverUrl:'https://books.google.com/books?id=g1'};
test('all active search and edition flows send gateway calls with cancellation and preserve concrete provider editions',async()=>{
 const calls=[];catalog.configureCatalogGateway(async(route,params,signal)=>{calls.push({route,params,signal});if(route.includes('/isbn/'))return google;if(route.endsWith('/cover'))return {coverUrl:'https://covers.openlibrary.org/b/id/123-M.jpg?default=false'};return [google];});
 const signal=new AbortController().signal;assert.deepEqual(await catalog.searchBooks('Livro',15,signal),[google]);assert.equal(calls[0].signal,signal);
 assert.deepEqual(await catalog.getBookByISBN('0-306-40615-2',signal),google);assert.equal(calls[1].route,'/catalog/isbn/9780306406157');
 assert.deepEqual(await catalog.searchBookEditions(google,signal),[google]);assert.equal(calls.length,2);
 assert.equal(await catalog.resolveCatalogCover({editionKey:'OL123M'}),'https://covers.openlibrary.org/b/id/123-M.jpg?default=false');assert.equal(calls[2].route,'/catalog/cover');
});
test('backend failures are not masked by direct third party calls',async()=>{catalog.configureCatalogGateway(async()=>{throw Error('Gateway unavailable')});await assert.rejects(catalog.searchBooks('Brazil'),/Gateway unavailable/);});
