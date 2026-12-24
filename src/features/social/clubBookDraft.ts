import { coverCandidates } from '../../services/bookCovers';
import type { BookSearchResult } from '../../services/bookSearchApi';
import { wholeNumber } from './clubContracts';

export type ClubBookDraft = { title: string; author: string; total: string; coverUrl: string | null };

export const emptyClubBookDraft = (): ClubBookDraft => ({ title: '', author: '', total: '', coverUrl: null });

/** A chosen edition supplies its own metadata; never infer the page count from a work. */
export function clubDraftFromCatalog(book: BookSearchResult): ClubBookDraft {
  const concrete = !!(book.editionKey||book.concrete);
  return {
    title: book.title,
    author: book.author,
    total: concrete && wholeNumber(String(book.totalPages), 1, 2147483647) !== null ? String(book.totalPages) : '',
    coverUrl: coverCandidates(book)[0] ?? null,
  };
}

export function clubBookPayload(draft: ClubBookDraft) {
  const title = draft.title.trim(), author = draft.author.trim();
  const totalPages = wholeNumber(draft.total, 1, 2147483647);
  if (!title || title.length > 180 || author.length > 150 || totalPages === null) {
    throw new Error('Informe título (até 180 caracteres), autor (até 150) e total de páginas válido.');
  }
  const coverUrl = draft.coverUrl?.trim();
  if (coverUrl && (!/^https:\/\/[^\s]+$/i.test(coverUrl) || coverUrl.length > 255)) {
    throw new Error('A capa selecionada não é válida. Escolha outro livro ou use o cadastro manual.');
  }
  return { title, author: author || undefined, totalPages, ...(coverUrl ? { coverUrl } : {}) };
}
