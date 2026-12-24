import axios from 'axios';
import { canonicalIsbn, canonicalEdition } from './bookDraft';
import { coverCandidates } from './bookCovers';
import { suggestionThumbnails } from './suggestionCovers';

const openLibrary = axios.create({
  baseURL: 'https://openlibrary.org',
  timeout: 20000,
  headers: { Accept: 'application/json' },
});

export interface BookSearchResult {
  id: string;
  title: string;
  author: string;
  coverUrl: string | null;
  totalPages: number;
  firstPublishYear: number | null;
  isbn: string | null;
  key: string;
  editionKey?: string;
  publisher?: string;
  publishDate?: string;
  suggestion?: boolean;
  editionCount?: number;
  languages?: string[];
  source?: "openLibrary" | "googleBooks" | "brasilApi"; sourceUrl?: string; concrete?: boolean;
}

 
// Initialized by the application root. Legacy direct calls remain available for
// old clients/test harnesses only; a deployed gateway failure is not bypassed.
type Gateway = <T>(route:string,params?:Record<string,unknown>,signal?:AbortSignal)=>Promise<T>;
let gateway:Gateway|undefined;
export function configureCatalogGateway(client:Gateway){gateway=client;}
export function isConcreteCatalogBook(book:BookSearchResult){return !!(book.editionKey||book.concrete);}
export function languagePriority(languages:unknown):number{
  const values=(Array.isArray(languages)?languages:[languages]).map(v=>typeof v==='string'?v:typeof v?.key==='string'?v.key:'').map(v=>v.toLowerCase().replace(/^\/languages\//,'').replace(/_/g,'-'));
  return values.some(v=>['pt-br','pob'].includes(v))?0:values.some(v=>['pt','por','pt-pt'].includes(v))?1:2;
}
export function prioritizePortuguese<T extends {languages?:string[]}>(items:T[]):T[]{return items.map((item,index)=>({item,index})).sort((a,b)=>languagePriority(a.item.languages)-languagePriority(b.item.languages)||a.index-b.index).map(x=>x.item);}

type Suggestion = [string,string,string,string,number,string,string[]];
const suggestions: Suggestion[] = [
  ["sug-1", "O Hobbit", "J.R.R. Tolkien", "The Hobbit", 1937, "9780547928227", []],
  ["sug-2", "1984", "George Orwell", "1984", 1949, "9780451524935", ["Nineteen Eighty-Four", "Nineteen Eighty Four"]],
  ["sug-3", "Dom Casmurro", "Machado de Assis", "Dom Casmurro", 1899, "9788572326852", []],
  ["sug-4", "O Pequeno Príncipe", "Antoine de Saint-Exupéry", "Le Petit Prince", 1943, "9781946963147", ["The Little Prince"]],
  ["sug-5", "Sapiens: Uma Breve História da Humanidade", "Yuval Noah Harari", "Sapiens", 2011, "9780062316097", ["Sapiens: A Brief History of Humankind"]],
  ["sug-6", "O Senhor dos Anéis: A Sociedade do Anel", "J.R.R. Tolkien", "The Fellowship of the Ring", 1954, "9780547928210", []],
  ["sug-7", "A Revolução dos Bichos", "George Orwell", "Animal Farm", 1945, "9788535909555", []],
  ["sug-8", "O Alquimista", "Paulo Coelho", "O Alquimista", 1988, "9780062502186", ["The Alchemist"]],
  ["sug-9", "Harry Potter e a Pedra Filosofal", "J.K. Rowling", "Harry Potter and the Philosopher's Stone", 1997, "9788532511010", ["Harry Potter and the Sorcerer's Stone"]],
  ["sug-10", "A Menina que Roubava Livros", "Markus Zusak", "The Book Thief", 2005, "9788580575394", []],
  ["sug-11", "O Código Da Vinci", "Dan Brown", "The Da Vinci Code", 2003, "9780307474278", []],
  ["sug-12", "O Morro dos Ventos Uivantes", "Emily Brontë", "Wuthering Heights", 1847, "9780141439556", []],
  ["sug-13", "Crime e Castigo", "Fiódor Dostoiévski", "Crime and Punishment", 1866, "9788573266461", []],
  ["sug-14", "Orgulho e Preconceito", "Jane Austen", "Pride and Prejudice", 1813, "9780141439518", []],
  ["sug-15", "O Nome da Rosa", "Umberto Eco", "Il nome della rosa", 1980, "9780156001311", ["The Name of the Rose"]],
  ["sug-16", "Cem Anos de Solidão", "Gabriel García Márquez", "Cien años de soledad", 1967, "9780060883287", ["One Hundred Years of Solitude"]],
  ["sug-17", "A Metamorfose", "Franz Kafka", "Die Verwandlung", 1915, "9780141182902", ["The Metamorphosis"]],
  ["sug-18", "O Primo Basílio", "José Maria de Eça de Queirós", "O Primo Basílio", 1878, "9789720047617", []],
  ["sug-19", "O Cortiço", "Aluísio Azevedo", "O Cortiço", 1890, "9788572326853", []],
  ["sug-20", "Memórias Póstumas de Brás Cubas", "Machado de Assis", "Memórias Póstumas de Brás Cubas", 1881, "", ["The Posthumous Memoirs of Brás Cubas", "Epitaph of a Small Winner"]],
];

function safeIsbn(raw: unknown): string | null {
  try { return typeof raw === 'string' ? canonicalIsbn(raw) : null; } catch { return null; }
}
function safeWork(raw: unknown): string | null {
  if (typeof raw !== 'string') return null;
  const key=raw.trim().replace(/^\/works\//i,'').toUpperCase();
  return /^OL\d{1,20}W$/.test(key) ? '/works/'+key : null;
}
const normalize=(s:string)=>s.normalize('NFKD').replace(/\p{M}/gu,'').toLowerCase().replace(/[^\p{L}\p{N}]+/gu,' ').trim();
const titleBase=(s:string)=>normalize(s.split(':')[0]);
const authorMatches=(actual:string,expected:string)=>{
  const a=normalize(actual).split(' '), b=normalize(expected).split(' ');
  return normalize(actual)===normalize(expected) || (a.length>1&&b.length>1&&a.at(-1)===b.at(-1)&&a[0][0]===b[0][0]);
};
export function suggestionCoverCandidates(id:string,size:'S'|'M'|'L'='M'):string[]{
  const seed=suggestions.find(s=>s[0]===id),thumbnail=suggestionThumbnails[id];
  if(!seed)return [];
  return coverCandidates({
    coverUrl:thumbnail?.coverId?'https://covers.openlibrary.org/b/id/'+thumbnail.coverId+'-M.jpg':null,
    editionKey:thumbnail?.editionKey,isbn:safeIsbn(seed[5]),
  },size);
}
export const SUGGESTED_BOOKS: BookSearchResult[] = suggestions.map(([id,title,author,,year])=>({
  id,title,author,coverUrl:suggestionCoverCandidates(id)[0]??null,
  totalPages:0,firstPublishYear:year,isbn:null,key:'',suggestion:true,
}));
/** A local, exact title/author match for books that have no edition metadata. */
export function matchingSuggestionId(title:string,author:string):string|undefined{
  const t=normalize(title),a=normalize(author).replace(/ /g,'');
  if(!t||!a)return undefined;
  const matches=suggestions.filter(seed=>[seed[1],seed[3],...seed[6]].some(name=>normalize(name)===t)&&normalize(seed[2]).replace(/ /g,'')===a);
  return matches.length===1?matches[0][0]:undefined;
}
export function findSuggestedBooks(query:string):BookSearchResult[]{
  const q=normalize(query);if(!q)return [];
  return SUGGESTED_BOOKS.filter((b,i)=>[b.title,b.author,suggestions[i][3],...suggestions[i][6]].some(v=>normalize(v).includes(q)));
}
type CacheEntry={expires:number;data:BookSearchResult[]};
const cache=new Map<string,CacheEntry>();
async function cached(key:string,load:()=>Promise<BookSearchResult[]>,signal?:AbortSignal){
  if(signal?.aborted)throw new Error('Request cancelled');
  const hit=cache.get(key);if(hit&&hit.expires>Date.now())return hit.data;
  const data=await load();
  if(signal?.aborted)throw new Error('Request cancelled');
  if(cache.size>=32)cache.delete(cache.keys().next().value!);
  cache.set(key,{expires:Date.now()+5*60*1000,data});
  return data;
}
function docsToBooks(data: any):BookSearchResult[]{
  if(!Array.isArray(data?.docs))throw new Error('Resposta inválida da busca');
  const seen=new Set<string>(),results:BookSearchResult[]=[];
  for(const doc of data.docs){
    const key=safeWork(doc?.key);
    if(!key||seen.has(key)||typeof doc.title!=='string'||!doc.title.trim())continue;
    seen.add(key);
    const cover=Number.isSafeInteger(doc.cover_i)&&doc.cover_i>0?doc.cover_i:null;
    results.push({id:key,title:doc.title,author:Array.isArray(doc.author_name)&&typeof doc.author_name[0]==='string'?doc.author_name[0]:'Autor desconhecido',
      coverUrl:cover?'https://covers.openlibrary.org/b/id/'+cover+'-M.jpg?default=false':null,
      totalPages:0,firstPublishYear:Number.isInteger(doc.first_publish_year)?doc.first_publish_year:null,isbn:null,key,
      editionCount:Number.isSafeInteger(doc.edition_count)&&doc.edition_count>0?doc.edition_count:undefined,
      languages:Array.isArray(doc.language)?doc.language.filter((v:unknown)=>typeof v==='string'):[]});
  }
  return results;
}
const fields='key,title,author_name,cover_i,first_publish_year,edition_count,language';
export async function searchBooks(query:string,limit=10,signal?:AbortSignal):Promise<BookSearchResult[]>{
  const q=query.trim();if(!q)return [];
  const count=Math.max(1,Math.min(30,limit));
  if(gateway)return gateway<BookSearchResult[]>('/catalog/search',{q,limit:count},signal);
  return cached('search:'+q.toLowerCase()+':'+count,async()=>{
    const response=await openLibrary.get('/search.json',{signal,params:{q,limit:Math.min(60,count*2),fields,lang:'pt'}});
    return prioritizePortuguese(docsToBooks(response.data)).slice(0,count);
  },signal);
}

// A suggestion is a title/author pair, not a provider work. Resolve the
// canonical work on demand and reject close but incorrect matches.
async function resolveSuggestion(book:BookSearchResult,signal?:AbortSignal):Promise<BookSearchResult|null>{
  const seed=suggestions.find(s=>s[0]===book.id);
  if(!seed)return null;
  const names=[...new Set([seed[3],seed[1],...seed[6]])];
  const expected=names.map(titleBase);
  let best:BookSearchResult|null=null;
  for(const title of names.slice(0,2)){
    const candidates=await cached('suggestion:'+book.id+':'+title,async()=>{
      if(gateway)return (await gateway<BookSearchResult[]>('/catalog/search',{q:title+" "+seed[2],limit:15},signal)).filter(b=>b.source!=='googleBooks');
      const r=await openLibrary.get('/search.json',{signal,params:{title,author:seed[2],limit:15,fields}});
      return docsToBooks(r.data);
    },signal);
    const match=candidates.filter(c=>c.source!=='googleBooks'&&expected.includes(titleBase(c.title))&&authorMatches(c.author,seed[2]))
      .sort((a,b)=>(b.editionCount??0)-(a.editionCount??0))[0];
    if(match&&(!best||(match.editionCount??0)>(best.editionCount??0)))best=match;
    // Avoid needless requests when the matching work is already well indexed.
    if(best&&(best.editionCount===undefined||best.editionCount>=5))return best;
  }
  return best;
}

// Only curated suggestions are sent to the catalog for thumbnail recovery.
 // Keep requests serial, deduplicate simultaneous cards and back off on outage.
const thumbnailCache=new Map<string,{expires:number;value:string|null}>();
const thumbnailPending=new Map<string,Promise<string|null>>();
let thumbnailQueue:Promise<unknown>=Promise.resolve();
let thumbnailBackoff=0;
export function resolveSuggestedCover(id:string):Promise<string|null>{
  const book=SUGGESTED_BOOKS.find(b=>b.id===id);
  if(!book)return Promise.resolve(null);
  const cached=thumbnailCache.get(id);
  if(cached&&cached.expires>Date.now())return Promise.resolve(cached.value);
  const pending=thumbnailPending.get(id);
  if(pending)return pending;
  const load=thumbnailQueue.then(async()=>{
    if(Date.now()<thumbnailBackoff)return null;
    try{
      const work=await resolveSuggestion(book);
      const value=work?.coverUrl??null;
      thumbnailCache.set(id,{value,expires:Date.now()+(value?3600000:300000)});
      return value;
    }catch{
      thumbnailBackoff=Date.now()+30000;
      return null;
    }
  });
  thumbnailPending.set(id,load);
  thumbnailQueue=load.then(()=>new Promise<void>(resolve=>setTimeout(resolve,1000)));
  void load.finally(()=>thumbnailPending.delete(id));
  return load;
}

type CoverIdentity={editionKey?:string|null;isbn?:string|null;key?:string|null};
function safeEdition(raw:unknown):string|null {try{return typeof raw==='string'?canonicalEdition(raw):null;}catch{return null;}}
const identityCache=new Map<string,{expires:number;value:string|null}>();
const identityPending=new Map<string,Promise<string|null>>();
function coverFromRecord(record:any):string|null {
  const cover=Array.isArray(record?.covers)?record.covers.find((v:unknown)=>typeof v==='number'&&Number.isSafeInteger(v)&&v>0):null;
  return cover?'https://covers.openlibrary.org/b/id/'+cover+'-M.jpg?default=false':null;
}
async function fetchIdentityCover(identity:CoverIdentity):Promise<string|null>{
  const edition=safeEdition(identity.editionKey),isbn=safeIsbn(identity.isbn),work=safeWork(identity.key);
  if(gateway)return (await gateway<{coverUrl:string|null}>('/catalog/cover',{editionKey:edition??undefined,isbn:isbn??undefined,key:work??undefined})).coverUrl;
  // Never substitute another edition when a concrete identifier was selected.
  if(edition){
    const {data}=await openLibrary.get('/books/'+edition+'.json');
    return safeEdition(data?.key)===edition?coverFromRecord(data):null;
  }
  if(isbn){
    const {data}=await openLibrary.get('/isbn/'+isbn+'.json');
    const values=[...(Array.isArray(data?.isbn_13)?data.isbn_13:[]),...(Array.isArray(data?.isbn_10)?data.isbn_10:[])];
    return values.some(v=>safeIsbn(v)===isbn)?coverFromRecord(data):null;
  }
  if(work){
    const {data}=await openLibrary.get(work+'.json');
    return safeWork(data?.key)===work?coverFromRecord(data):null;
  }
  return null;
}
let identityQueue:Promise<unknown>=Promise.resolve();
let identityBackoff=0;
export function resolveCatalogCover(identity:CoverIdentity):Promise<string|null>{
  const edition=safeEdition(identity.editionKey),isbn=safeIsbn(identity.isbn),work=safeWork(identity.key);
  const key=edition?'edition:'+edition:isbn?'isbn:'+isbn:work?'work:'+work:'';
  if(!key)return Promise.resolve(null);
  const hit=identityCache.get(key);
  if(hit&&hit.expires>Date.now())return Promise.resolve(hit.value);
  const pending=identityPending.get(key);if(pending)return pending;
  const resolve=async()=>{
    if(!gateway&&Date.now()<identityBackoff)return null;
    try{
      const value=await fetchIdentityCover({editionKey:edition,isbn,key:work});
      if(gateway&&value&&/https:\/\/(books\.google\.com|books\.googleusercontent\.com)\//i.test(value))return value;
      if(identityCache.size>=128)identityCache.delete(identityCache.keys().next().value!);
      identityCache.set(key,{value,expires:Date.now()+(value?3600000:300000)});
      return value;
    }catch(e){
      const status=(e as {response?:{status?:number}})?.response?.status;
      if(status===404){identityCache.set(key,{value:null,expires:Date.now()+300000});}
      else if(!gateway)identityBackoff=Date.now()+30000;
      return null;
    }
  };
  const task=gateway?resolve():identityQueue.then(resolve);
  identityPending.set(key,task);if(!gateway)identityQueue=task.then(()=>new Promise<void>(resolve=>setTimeout(resolve,1000)));
  void task.finally(()=>identityPending.delete(key));return task;
}
/** Explicit user action from the book form; no automatic title/author search. */
export async function lookupBookCover(book:{title:string;author:string;isbn?:string|null;editionKey?:string|null}):Promise<string|null>{
  if(book.editionKey?.trim()||book.isbn?.trim()){
    const edition=book.editionKey?.trim()?canonicalEdition(book.editionKey):null;
    const isbn=book.isbn?.trim()?canonicalIsbn(book.isbn):null;
    const resolved=await fetchIdentityCover({editionKey:edition,isbn});
    return resolved??coverCandidates({editionKey:edition,isbn})[0]??null;
  }
  const title=book.title.trim(),author=book.author.trim();
  if(!title||!author)throw new Error('Informe o título e o autor para buscar a capa.');
  if(gateway){const matches=await gateway<BookSearchResult[]>('/catalog/search',{q:title+' '+author,limit:12});return matches.find(c=>c.source!=='googleBooks'&&normalize(c.title)===normalize(title)&&normalize(c.author).replace(/ /g,'')===normalize(author).replace(/ /g,'')&&c.coverUrl)?.coverUrl??null;}
  const response=await openLibrary.get('/search.json',{params:{title,author,limit:12,fields}});
  const exact=docsToBooks(response.data).filter(candidate=>normalize(candidate.title)===normalize(title)&&normalize(candidate.author).replace(/ /g,'')===normalize(author).replace(/ /g,'')&&candidate.coverUrl);
  return exact.sort((a,b)=>(b.editionCount??0)-(a.editionCount??0))[0]?.coverUrl??null;
}

export function getCoverWithFallback(coverUrl:string|null,_title:string):{uri:string}|null {
  const uri=coverCandidates({coverUrl})[0];return uri?{uri}:null;
}
export const searchByAuthor=(author:string,limit=10)=>searchBooks(author,limit);
export async function getBookByISBN(isbn:string,signal?:AbortSignal):Promise<BookSearchResult|null>{
  const valid=safeIsbn(isbn);if(!valid)return null;
  if(gateway)return gateway<BookSearchResult|null>('/catalog/isbn/'+valid,undefined,signal);
  const works=await searchBooks('isbn:'+valid,5,signal);
  for(const work of works){
    const edition=(await searchBookEditions(work,signal)).find(e=>e.isbn===valid);
    if(edition)return edition;
  }
  return null;
}
export async function getPopularBySubject(subject:string,limit=10):Promise<BookSearchResult[]>{
  if(gateway)return gateway<BookSearchResult[]>('/catalog/search',{q:'subject:'+subject,limit});
  const r=await openLibrary.get('/subjects/'+encodeURIComponent(subject.toLowerCase())+'.json',{params:{limit}});
  if(!Array.isArray(r.data?.works))throw new Error('Resposta inválida do catálogo');
  return docsToBooks({docs:r.data.works.map((w:any)=>({...w,author_name:w.authors?.map((a:any)=>a.name),cover_i:w.cover_id}))});
}
export default openLibrary;
export async function searchBookEditions(work:BookSearchResult,signal?:AbortSignal):Promise<BookSearchResult[]>{
  if(isConcreteCatalogBook(work))return [work];
  const resolved=work.suggestion?await resolveSuggestion(work,signal):work;
  if(resolved&&isConcreteCatalogBook(resolved))return [resolved];
  const key=safeWork(resolved?.key);
  if(!resolved||!key)return [];
  if(gateway)return gateway<BookSearchResult[]>('/catalog/editions',{key,author:resolved.author},signal);
  return cached('editions:'+key,async()=>{
    const response=await openLibrary.get(key+'/editions.json',{params:{limit:50},signal});
    if(!Array.isArray(response.data?.entries))throw new Error('Resposta inválida de edições.');
    const results:BookSearchResult[]=[],seen=new Set<string>();
    for(const item of response.data.entries){
      if(!item||typeof item!=='object')continue;
      let editionKey:string|null;
      try{editionKey=canonicalEdition(String(item.key??''));}catch{continue;}
      if(!editionKey||seen.has(editionKey))continue;
      if(Array.isArray(item.works)&&item.works.length&&!item.works.some((w:any)=>safeWork(w?.key)===key))continue;
      seen.add(editionKey);
      let isbn:string|null=null;
      for(const value of [...(Array.isArray(item.isbn_13)?item.isbn_13:[]),...(Array.isArray(item.isbn_10)?item.isbn_10:[])]){
        isbn=safeIsbn(value);if(isbn)break;
      }
      const coverId=Array.isArray(item.covers)?item.covers.find((c:unknown)=>typeof c==='number'&&Number.isSafeInteger(c)&&c>0):null;
      const coverUrl=coverCandidates({coverUrl:coverId?'https://covers.openlibrary.org/b/id/'+coverId+'-M.jpg':null,editionKey,isbn})[0]??null;
      results.push({id:editionKey,key,editionKey,isbn,title:typeof item.title==='string'?item.title:resolved.title,
        author:resolved.author,totalPages:Number.isInteger(item.number_of_pages)&&item.number_of_pages>0?item.number_of_pages:0,
        firstPublishYear:null,publisher:Array.isArray(item.publishers)?item.publishers.filter((p:unknown)=>typeof p==='string').join(', '):undefined,
        publishDate:typeof item.publish_date==='string'?item.publish_date:undefined,coverUrl,
        languages:Array.isArray(item.languages)?item.languages.map((v:any)=>typeof v==='string'?v:v?.key).filter((v:unknown)=>typeof v==='string'):[]});
    }
    return prioritizePortuguese(results);
  },signal);
}
