const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),ts=require('typescript');
require.extensions['.ts']=(m,f)=>m._compile(ts.transpileModule(fs.readFileSync(f,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022,esModuleInterop:true}}).outputText,f);
const {blankBook,normalizeCatalogDraft,validateBookDraft}=require('../src/services/bookDraft.ts');
test('book form exposes only reader-facing fields and cover search, no technical metadata controls',()=>{
 const form=fs.readFileSync(require('node:path').join(__dirname,'../components/BookForm.tsx'),'utf8');
 assert.match(form,/Buscar capa online/);assert.match(form,/input\('title'/);assert.match(form,/input\('author'/);assert.match(form,/input\('totalPages'/);
 assert.doesNotMatch(form,/Detalhes da edição e capa|Informar URL ou ISBN|setAdvanced|input\('(isbn|editionKey|coverUrl)'/);
});
test('valid catalog identity and cover remain in save payload after hiding controls',()=>{
 const initial={...blankBook,title:'Livro',author:'Autor',totalPages:'200',isbn:'0-306-40615-2',editionKey:'/books/OL123M',coverUrl:'https://covers.openlibrary.org/b/id/42-M.jpg'};
 assert.deepEqual(validateBookDraft(normalizeCatalogDraft(initial)),{title:'Livro',author:'Autor',totalPages:200,isbn:'9780306406157',editionKey:'OL123M',coverUrl:initial.coverUrl});
});
test('invalid optional catalog metadata does not trap the user in a form without editing controls',()=>{
 const initial={...blankBook,title:'Livro',author:'Autor',totalPages:'200',isbn:'invalid',editionKey:'wrong',coverUrl:'invalid'};
 assert.deepEqual(validateBookDraft(normalizeCatalogDraft(initial)),{title:'Livro',author:'Autor',totalPages:200,isbn:null,editionKey:null,coverUrl:null});
 assert.throws(()=>validateBookDraft(normalizeCatalogDraft({...initial,totalPages:'0'})));
});
