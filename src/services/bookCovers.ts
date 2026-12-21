import { canonicalEdition, canonicalIsbn } from './bookDraft';

type CoverMetadata = { coverUrl?: string | null; isbn?: string | null; editionKey?: string | null };

/** Prefer the supplied cover, then identifiers belonging to this same edition. */
export function coverCandidates(book: CoverMetadata, size: 'S' | 'M' | 'L' = 'M'): string[] {
  const urls: string[] = [];
  const push=(url:string)=>{if(!urls.includes(url))urls.push(url);};
  if(book.coverUrl){
    try{
      const value=book.coverUrl.trim();
      const raw=/^\/\/covers\.openlibrary\.org\//i.test(value)?'https:'+value:value;
      // React Native's URL implementation has read-only protocol/pathname and
      // does not serialize searchParams like the browser. Build the known
      // provider URL directly, without mutating a URL object.
      const ol=/^https?:\/\/covers\.openlibrary\.org\/b\/(id|olid|isbn|oclc|lccn)\/([a-z0-9-]+?)(?:-[SML]\.jpg)?\/?(?:[?#].*)?$/i.exec(raw);
      if(ol){
        push('https://covers.openlibrary.org/b/'+ol[1].toLowerCase()+'/'+ol[2]+'-'+size+'.jpg?default=false');
      }else{
        const url=new URL(raw);
        if(/^https?:\/\/[^\s]+$/i.test(raw)&&url.hostname)push(raw);
      }
    }catch{/* Invalid URL is not an image source. */}
  }
  try{
    const edition=canonicalEdition(book.editionKey??'');
    if(edition)push('https://covers.openlibrary.org/b/olid/'+edition+'-'+size+'.jpg?default=false');
  }catch{/* Invalid edition is ignored. */}
  try{
    const isbn=canonicalIsbn(book.isbn??'');
    if(isbn)push('https://covers.openlibrary.org/b/isbn/'+isbn+'-'+size+'.jpg?default=false');
  }catch{/* Invalid ISBN is ignored. */}
  return urls;
}
