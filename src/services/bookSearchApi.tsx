import axios from 'axios';
import { canonicalIsbn, canonicalEdition } from './bookDraft';
import { coverCandidates } from './bookCovers';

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
}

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
// These edition identifiers are used ONLY for the thumbnail of the suggested
// work (verified catalog pages); they never pre-fill the chosen book's edition.
const suggestionThumbnails: Record<string,string> = {
  'sug-3':'OL51694392M', // Open Library: Dom Casmurro, Machado de Assis
  'sug-7':'OL23269355M', // Open Library: Animal Farm, George Orwell
};
export const SUGGESTED_BOOKS: BookSearchResult[] = suggestions.map(([id,title,author,,year,isbn])=>({
  id,title,author,coverUrl:coverCandidates({editionKey:suggestionThumbnails[id],isbn:safeIsbn(isbn)})[0]??null,
  totalPages:0,firstPublishYear:year,isbn:null,key:'',suggestion:true,
}));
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
      editionCount:Number.isSafeInteger(doc.edition_count)&&doc.edition_count>0?doc.edition_count:undefined});
  }
  return results;
}
const fields='key,title,author_name,cover_i,first_publish_year,edition_count';
export async function searchBooks(query:string,limit=10,signal?:AbortSignal):Promise<BookSearchResult[]>{
  const q=query.trim();if(!q)return [];
  const count=Math.max(1,Math.min(30,limit));
  return cached('search:'+q.toLowerCase()+':'+count,async()=>{
    const response=await openLibrary.get('/search.json',{signal,params:{q,limit:count,fields}});
    return docsToBooks(response.data);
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
      const r=await openLibrary.get('/search.json',{signal,params:{title,author:seed[2],limit:15,fields}});
      return docsToBooks(r.data);
    },signal);
    const match=candidates.filter(c=>expected.includes(titleBase(c.title))&&authorMatches(c.author,seed[2]))
      .sort((a,b)=>(b.editionCount??0)-(a.editionCount??0))[0];
    if(match&&(!best||(match.editionCount??0)>(best.editionCount??0)))best=match;
    // Avoid needless requests when the matching work is already well indexed.
    if(best&&(best.editionCount===undefined||best.editionCount>=5))return best;
  }
  return best;
}

export function getCoverWithFallback(coverUrl:string|null,_title:string):{uri:string}|null {
  const uri=coverCandidates({coverUrl})[0];return uri?{uri}:null;
}
export const searchByAuthor=(author:string,limit=10)=>searchBooks(author,limit);
export async function getBookByISBN(isbn:string,signal?:AbortSignal):Promise<BookSearchResult|null>{
  const valid=safeIsbn(isbn);if(!valid)return null;
  const works=await searchBooks('isbn:'+valid,5,signal);
  for(const work of works){
    const edition=(await searchBookEditions(work,signal)).find(e=>e.isbn===valid);
    if(edition)return edition;
  }
  return null;
}
export async function getPopularBySubject(subject:string,limit=10):Promise<BookSearchResult[]>{
  const r=await openLibrary.get('/subjects/'+encodeURIComponent(subject.toLowerCase())+'.json',{params:{limit}});
  if(!Array.isArray(r.data?.works))throw new Error('Resposta inválida do catálogo');
  return docsToBooks({docs:r.data.works.map((w:any)=>({...w,author_name:w.authors?.map((a:any)=>a.name),cover_i:w.cover_id}))});
}
export default openLibrary;
export async function searchBookEditions(work:BookSearchResult,signal?:AbortSignal):Promise<BookSearchResult[]>{
  const resolved=work.suggestion?await resolveSuggestion(work,signal):work;
  const key=safeWork(resolved?.key);
  if(!resolved||!key)return [];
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
        publishDate:typeof item.publish_date==='string'?item.publish_date:undefined,coverUrl});
    }
    return results;
  },signal);
}
