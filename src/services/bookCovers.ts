import { canonicalEdition, canonicalIsbn } from './bookDraft';

type CoverMetadata = { coverUrl?: string | null; isbn?: string | null; editionKey?: string | null };

/** Prefer the supplied cover, then identifiers belonging to this same edition. */
export function coverCandidates(book: CoverMetadata, size: 'S' | 'M' | 'L' = 'M'): string[] {
  const urls: string[] = [];
  const push=(url:string)=>{if(!urls.includes(url))urls.push(url);};
  if(book.coverUrl){
    try{
      const url=new URL(book.coverUrl);
      if(url.hostname==='covers.openlibrary.org'){
        url.protocol='https:';
        url.pathname=url.pathname.replace(/-[SML]\.jpg$/i,'-'+size+'.jpg');
        url.searchParams.set('default','false');
      }
      if(url.protocol==='https:'||url.protocol==='http:')push(url.toString());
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
