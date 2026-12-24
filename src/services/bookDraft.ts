import { parsePage } from './readingRules';

export interface BookDraft {
  title: string;
  author: string;
  totalPages: string;
  isbn: string;
  editionKey: string;
  coverUrl: string;
}
export interface BookPayload {
  title: string; author: string; totalPages: number;
  isbn: string | null; editionKey: string | null; coverUrl: string | null;
}

export const blankBook: BookDraft = { title: '', author: '', totalPages: '', isbn: '', editionKey: '', coverUrl: '' };

export function canonicalIsbn(input: string): string | null {
  const isbn = input.replace(/[\s-]/g, '').toUpperCase();
  if (!isbn) return null;
  if (/^\d{9}[\dX]$/.test(isbn) && [...isbn].reduce((n,c,i)=>n+(c==='X'?10:Number(c))*(10-i),0)%11===0) {
    const prefix='978'+isbn.slice(0,9);
    return prefix+((10-[...prefix].reduce((n,c,i)=>n+Number(c)*(i%2?3:1),0)%10)%10);
  }
  if (/^97[89]\d{10}$/.test(isbn) && [...isbn].reduce((n,c,i)=>n+Number(c)*(i%2?3:1),0)%10===0) return isbn;
  throw new Error('ISBN inválido. Confira os dígitos.');
}
export function canonicalEdition(input: string): string | null {
  const value=input.trim().toUpperCase().replace(/^\/BOOKS\//,'');
  if (!value) return null;
  if (!/^OL\d{1,20}M$/.test(value)) throw new Error('Chave de edição inválida. Use OL...M.');
  return value;
}
// Hidden catalog metadata is optional. Keep valid identifiers, but an invalid
// legacy/provider value must not prevent the reader from saving a basic book.
export function normalizeCatalogDraft(draft:BookDraft):BookDraft {
  let isbn='',editionKey='';
  try { isbn=canonicalIsbn(draft.isbn)??''; } catch { /* Ignore invalid optional value. */ }
  try { editionKey=canonicalEdition(draft.editionKey)??''; } catch { /* Ignore invalid optional value. */ }
  const url=draft.coverUrl.trim();
  const coverUrl=/^https?:\/\/[^\s]+$/i.test(url)&&url.length<=255?url:'';
  return {...draft,isbn,editionKey,coverUrl};
}
export function validateBookDraft(draft: BookDraft, minimumPages = 1): BookPayload {
  const normalize = (s:string)=>s.normalize('NFKC').trim().replace(/\s+/gu,' ');
  const title=normalize(draft.title),author=normalize(draft.author);
  if (!title || !author || title.length>255 || author.length>255) throw new Error('Informe título e autor, com até 255 caracteres.');
  const totalPages=parsePage(draft.totalPages);
  if (totalPages===null || totalPages<minimumPages) throw new Error('Informe um total inteiro de páginas, no mínimo '+minimumPages+'.');
  const coverUrl=draft.coverUrl.trim()||null;
  if (coverUrl && (!/^https?:\/\/[^\s]+$/i.test(coverUrl) || coverUrl.length>255)) throw new Error('Informe uma URL de capa válida (HTTP ou HTTPS).');
  return {title,author,totalPages,isbn:canonicalIsbn(draft.isbn),editionKey:canonicalEdition(draft.editionKey),coverUrl};
}

// UI-side synchronous guard; the API also enforces uniqueness.
export class BookSave {
  private busy=false;
  async run(payload:BookPayload,send:(payload:BookPayload)=>Promise<unknown>):Promise<boolean>{
    if(this.busy)return false;
    this.busy=true;
    try{await send(payload);return true;}finally{this.busy=false;}
  }
}
