import axios from 'axios';
import { canonicalIsbn, canonicalEdition } from './bookDraft';

// === OPEN LIBRARY API CLIENT ===
// Gratuita, sem API key necessária
// Documentação: https://openlibrary.org/developers/api
const openLibrary = axios.create({
  baseURL: 'https://openlibrary.org',
  timeout: 10000,
  headers: {
    'User-Agent': 'BrenoPiropo-ReadingApp/1.0 (brenopiropo@example.com)',
  },
});

// === TIPAGEM ===
export interface BookSearchResult {
  id: string;
  title: string;
  author: string;
  coverUrl: string | null;
  totalPages: number;
  firstPublishYear: number | null;
  isbn: string | null;
  key: string; // Open Library work key
  editionKey?: string;
  publisher?: string;
  publishDate?: string;
}

// === LISTA PRÉ-DEFINIDA DE LIVROS POPULARES ===
// O usuário pode escolher daqui ou buscar livros específicos
export const SUGGESTED_BOOKS: BookSearchResult[] = [
  {
    id: 'sug-1',
    title: 'O Hobbit',
    author: 'J.R.R. Tolkien',
    coverUrl: 'https://covers.openlibrary.org/b/isbn/9780547928227-M.jpg',
    totalPages: 310,
    firstPublishYear: 1937,
    isbn: '9780547928227',
    key: '/works/OL27448W',
  },
  {
    id: 'sug-2',
    title: '1984',
    author: 'George Orwell',
    coverUrl: 'https://covers.openlibrary.org/b/isbn/9780451524935-M.jpg',
    totalPages: 328,
    firstPublishYear: 1949,
    isbn: '9780451524935',
    key: '/works/OL1168083W',
  },
  {
    id: 'sug-3',
    title: 'Dom Casmurro',
    author: 'Machado de Assis',
    coverUrl: 'https://covers.openlibrary.org/b/isbn/9788572326852-M.jpg',
    totalPages: 256,
    firstPublishYear: 1899,
    isbn: '9788572326852',
    key: '/works/OL1168084W',
  },
  {
    id: 'sug-4',
    title: 'O Pequeno Príncipe',
    author: 'Antoine de Saint-Exupéry',
    coverUrl: 'https://covers.openlibrary.org/b/isbn/9788595081512-M.jpg',
    totalPages: 96,
    firstPublishYear: 1943,
    isbn: '9788595081512',
    key: '/works/OL1168085W',
  },
  {
    id: 'sug-5',
    title: 'Sapiens: Uma Breve História da Humanidade',
    author: 'Yuval Noah Harari',
    coverUrl: 'https://covers.openlibrary.org/b/isbn/9780062316097-M.jpg',
    totalPages: 443,
    firstPublishYear: 2011,
    isbn: '9780062316097',
    key: '/works/OL16807080W',
  },
  {
    id: 'sug-6',
    title: 'O Senhor dos Anéis: A Sociedade do Anel',
    author: 'J.R.R. Tolkien',
    coverUrl: 'https://covers.openlibrary.org/b/isbn/9780547928210-M.jpg',
    totalPages: 423,
    firstPublishYear: 1954,
    isbn: '9780547928210',
    key: '/works/OL27448W',
  },
  {
    id: 'sug-7',
    title: 'A Revolução dos Bichos',
    author: 'George Orwell',
    coverUrl: 'https://covers.openlibrary.org/b/isbn/9788535909555-M.jpg',
    totalPages: 112,
    firstPublishYear: 1945,
    isbn: '9788535909555',
    key: '/works/OL1168086W',
  },
  {
    id: 'sug-8',
    title: 'O Alquimista',
    author: 'Paulo Coelho',
    coverUrl: 'https://covers.openlibrary.org/b/isbn/9780062502186-M.jpg',
    totalPages: 208,
    firstPublishYear: 1988,
    isbn: '9780062502186',
    key: '/works/OL1168087W',
  },
  {
    id: 'sug-9',
    title: 'Harry Potter e a Pedra Filosofal',
    author: 'J.K. Rowling',
    coverUrl: 'https://covers.openlibrary.org/b/isbn/9788532511010-M.jpg',
    totalPages: 309,
    firstPublishYear: 1997,
    isbn: '9788532511010',
    key: '/works/OL82563W',
  },
  {
    id: 'sug-10',
    title: 'A Menina que Roubava Livros',
    author: 'Markus Zusak',
    coverUrl: 'https://covers.openlibrary.org/b/isbn/9788580575394-M.jpg',
    totalPages: 480,
    firstPublishYear: 2005,
    isbn: '9788580575394',
    key: '/works/OL1168088W',
  },
  {
    id: 'sug-11',
    title: 'O Código Da Vinci',
    author: 'Dan Brown',
    coverUrl: 'https://covers.openlibrary.org/b/isbn/9780307474278-M.jpg',
    totalPages: 489,
    firstPublishYear: 2003,
    isbn: '9780307474278',
    key: '/works/OL1168089W',
  },
  {
    id: 'sug-12',
    title: 'O Morro dos Ventos Uivantes',
    author: 'Emily Brontë',
    coverUrl: 'https://covers.openlibrary.org/b/isbn/9780141439556-M.jpg',
    totalPages: 416,
    firstPublishYear: 1847,
    isbn: '9780141439556',
    key: '/works/OL1168090W',
  },
  {
    id: 'sug-13',
    title: 'Crime e Castigo',
    author: 'Fiódor Dostoiévski',
    coverUrl: 'https://covers.openlibrary.org/b/isbn/9788573266461-M.jpg',
    totalPages: 608,
    firstPublishYear: 1866,
    isbn: '9788573266461',
    key: '/works/OL1168091W',
  },
  {
    id: 'sug-14',
    title: 'Orgulho e Preconceito',
    author: 'Jane Austen',
    coverUrl: 'https://covers.openlibrary.org/b/isbn/9780141439518-M.jpg',
    totalPages: 432,
    firstPublishYear: 1813,
    isbn: '9780141439518',
    key: '/works/OL1168092W',
  },
  {
    id: 'sug-15',
    title: 'O Nome da Rosa',
    author: 'Umberto Eco',
    coverUrl: 'https://covers.openlibrary.org/b/isbn/9780156001311-M.jpg',
    totalPages: 512,
    firstPublishYear: 1980,
    isbn: '9780156001311',
    key: '/works/OL1168093W',
  },
  {
    id: 'sug-16',
    title: 'Cem Anos de Solidão',
    author: 'Gabriel García Márquez',
    coverUrl: 'https://covers.openlibrary.org/b/isbn/9780060883287-M.jpg',
    totalPages: 417,
    firstPublishYear: 1967,
    isbn: '9780060883287',
    key: '/works/OL1168094W',
  },
  {
    id: 'sug-17',
    title: 'A Metamorfose',
    author: 'Franz Kafka',
    coverUrl: 'https://covers.openlibrary.org/b/isbn/9780141182902-M.jpg',
    totalPages: 201,
    firstPublishYear: 1915,
    isbn: '9780141182902',
    key: '/works/OL1168095W',
  },
  {
    id: 'sug-18',
    title: 'O Primo Basílio',
    author: 'José Maria de Eça de Queirós',
    coverUrl: 'https://covers.openlibrary.org/b/isbn/9789720047617-M.jpg',
    totalPages: 384,
    firstPublishYear: 1878,
    isbn: '9789720047617',
    key: '/works/OL1168096W',
  },
  {
    id: 'sug-19',
    title: 'O Cortiço',
    author: 'Aluísio Azevedo',
    coverUrl: 'https://covers.openlibrary.org/b/isbn/9788572326853-M.jpg',
    totalPages: 320,
    firstPublishYear: 1890,
    isbn: '9788572326853',
    key: '/works/OL1168097W',
  },
  {
    id: 'sug-20',
    title: 'Memórias Póstumas de Brás Cubas',
    author: 'Machado de Assis',
    coverUrl: 'https://covers.openlibrary.org/b/isbn/9788572326854-M.jpg',
    totalPages: 288,
    firstPublishYear: 1881,
    isbn: '9788572326854',
    key: '/works/OL1168098W',
  },
];

// === FUNÇÃO: BUSCAR LIVROS POR TÍTULO/AUTOR ===
export async function searchBooks(query: string, limit: number = 10, signal?: AbortSignal): Promise<BookSearchResult[]> {
  if (!query.trim()) return [];

    const response = await openLibrary.get('/search.json', {
      signal,
      params: {
        q: query.trim(),
        limit,
        fields: 'title,author_name,cover_i,first_publish_year,key',
      },
    });

    const docs = response.data?.docs;
    if (!Array.isArray(docs)) throw new Error("Resposta inválida da busca");

    return docs.map((doc: any, index: number) => {
      const isbn = null; // Work-level ISBNs are not paired with a particular edition.
      const coverId = doc.cover_i;

      // Monta a URL da capa (prioriza ISBN, fallback para cover_id)
      let coverUrl: string | null = null;
      if (coverId) {
        coverUrl = `https://covers.openlibrary.org/b/id/${coverId}-M.jpg`;
      }

      return {
        id: `search-${index}`,
        title: doc.title || 'Título desconhecido',
        author: doc.author_name?.[0] || 'Autor desconhecido',
        coverUrl,
        totalPages: 0,
        firstPublishYear: doc.first_publish_year || null,
        isbn,
        key: doc.key || '',
      };
    });
}

// === FUNÇÃO: VERIFICAR SE A CAPA EXISTE ===
// Útil para mostrar placeholder quando a capa não carrega
export function getCoverWithFallback(
  coverUrl: string | null,
  title: string
): { uri: string } | null {
  if (coverUrl) {
    return { uri: coverUrl };
  }
  return null;
}

// === FUNÇÃO: BUSCAR DETALHES DE UM LIVRO POR ISBN ===
export async function getBookByISBN(isbn: string): Promise<BookSearchResult | null> {
  try {
    const response = await openLibrary.get(`/api/books`, {
      params: {
        bibkeys: `ISBN:${isbn}`,
        format: 'json',
        jscmd: 'data',
      },
    });

    const book = response.data?.[`ISBN:${isbn}`];
    if (!book) return null;

    return {
      id: `isbn-${isbn}`,
      title: book.title || 'Título desconhecido',
      author: book.authors?.[0]?.name || 'Autor desconhecido',
      coverUrl: book.cover?.medium || `https://covers.openlibrary.org/b/isbn/${isbn}-M.jpg`,
      totalPages: book.number_of_pages || 0,
      firstPublishYear: book.publish_date ? parseInt(book.publish_date) : null,
      isbn,
      key: book.key || '',
    };
  } catch (error) {
    console.error('Erro ao buscar por ISBN:', error);
    return null;
  }
}

// === FUNÇÃO: BUSCAR LIVROS POR AUTOR ===
export async function searchByAuthor(author: string, limit: number = 10): Promise<BookSearchResult[]> {
  try {
    const response = await openLibrary.get('/search.json', {
      params: {
        author: author.trim(),
        limit,
        fields: 'title,author_name,number_of_pages_median,cover_i,first_publish_year,isbn,key',
      },
    });

    const docs = response.data?.docs || [];

    return docs.map((doc: any, index: number) => {
      const isbn = doc.isbn?.[0] || null;
      const coverId = doc.cover_i;

      let coverUrl: string | null = null;
      if (isbn) {
        coverUrl = `https://covers.openlibrary.org/b/isbn/${isbn}-M.jpg`;
      } else if (coverId) {
        coverUrl = `https://covers.openlibrary.org/b/id/${coverId}-M.jpg`;
      }

      return {
        id: `author-${index}`,
        title: doc.title || 'Título desconhecido',
        author: doc.author_name?.[0] || 'Autor desconhecido',
        coverUrl,
        totalPages: doc.number_of_pages_median || 0,
        firstPublishYear: doc.first_publish_year || null,
        isbn,
        key: doc.key || '',
      };
    });
  } catch (error) {
    console.error('Erro na busca por autor:', error);
    return [];
  }
}

// === FUNÇÃO: BUSCAR LIVROS POPULARES POR ASSUNTO ===
export async function getPopularBySubject(subject: string, limit: number = 10): Promise<BookSearchResult[]> {
  try {
    const response = await openLibrary.get(`/subjects/${encodeURIComponent(subject.toLowerCase())}.json`, {
      params: { limit },
    });

    const works = response.data?.works || [];

    return works.map((work: any, index: number) => {
      const coverId = work.cover_id;
      const coverUrl = coverId
        ? `https://covers.openlibrary.org/b/id/${coverId}-M.jpg`
        : null;

      return {
        id: `subject-${index}`,
        title: work.title || 'Título desconhecido',
        author: work.authors?.[0]?.name || 'Autor desconhecido',
        coverUrl,
        totalPages: 0, // Subject API não retorna páginas
        firstPublishYear: work.first_publish_year || null,
        isbn: null,
        key: work.key || '',
      };
    });
  } catch (error) {
    console.error('Erro ao buscar por assunto:', error);
    return [];
  }
}

export default openLibrary;
// Discover concrete editions of the chosen work; never pair a work-level median with an arbitrary ISBN.
export async function searchBookEditions(work: BookSearchResult, signal?: AbortSignal): Promise<BookSearchResult[]> {
  const workId = work.key.trim().replace(/^\/works\//i, '').toUpperCase();
  if (!/^OL\d{1,20}W$/.test(workId)) return [];
  const response = await openLibrary.get('/works/' + workId + '/editions.json', { params: { limit: 50 }, signal });
  if (!Array.isArray(response.data?.entries)) throw new Error('Resposta inválida de edições.');
  const results: BookSearchResult[] = [];
  const seen = new Set<string>();
  for (const item of response.data.entries) {
    let editionKey: string | null;
    try { editionKey = canonicalEdition(String(item.key ?? '')); } catch { continue; }
    if (!editionKey || seen.has(editionKey)) continue;
    seen.add(editionKey);
    let isbn: string | null = null;
    for (const value of [...(Array.isArray(item.isbn_13) ? item.isbn_13 : []), ...(Array.isArray(item.isbn_10) ? item.isbn_10 : [])]) {
      try { isbn = canonicalIsbn(String(value)); if (isbn) break; } catch { /* Try another identifier. */ }
    }
    const coverId=Array.isArray(item.covers)?item.covers.find((c:unknown)=>typeof c==='number'&&c>0):null;
    results.push({ id:editionKey, key:work.key, editionKey, isbn, title:typeof item.title==='string'?item.title:work.title,
      author:work.author, totalPages:Number.isInteger(item.number_of_pages)&&item.number_of_pages>0?item.number_of_pages:0,
      firstPublishYear:null, publisher:Array.isArray(item.publishers)?item.publishers.filter((p:unknown)=>typeof p==='string').join(', '):undefined,
      publishDate:typeof item.publish_date==='string'?item.publish_date:undefined,
      coverUrl:coverId?'https://covers.openlibrary.org/b/id/'+coverId+'-M.jpg':isbn?'https://covers.openlibrary.org/b/isbn/'+isbn+'-M.jpg':null });
  }
  return results;
}
