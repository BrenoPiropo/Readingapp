import {CatalogSource} from '@/components/CatalogSource';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { BookCover } from '@/components/BookCover';
import { getBookByISBN, searchBookEditions, searchBooks, isConcreteCatalogBook, type BookSearchResult } from '@/src/services/bookSearchApi';
import { canonicalIsbn } from '@/src/services/bookDraft';
import { LatestRequest, type RequestState } from '@/src/services/latestRequest';
import { usePalette, useThemedStyles } from '@/src/theme/AppThemeProvider';
import type { Palette } from '@/src/theme/tokens';
import { ClubAction, ClubError, ClubField, ClubText } from './ClubUI';

const looksIsbn = (value: string) => /^[0-9Xx -]{10,20}$/.test(value.trim());

const ResultRow = React.memo(function ResultRow({ book, onSelect }: {
  book: BookSearchResult; onSelect: (book: BookSearchResult) => void;
}) {
  const p = usePalette(), styles = useThemedStyles(makeStyles);
  return <Pressable accessibilityRole="button" accessibilityLabel={[book.title, book.author, book.publisher, book.publishDate, book.isbn].filter(Boolean).join(', ')}
    onPress={() => onSelect(book)} style={({pressed}) => [styles.row, pressed && {opacity: .7}]}>
    <BookCover book={book} style={styles.cover}/>
    <View style={styles.details}>
      <Text style={styles.title}>{book.title}</Text>
      <ClubText>{book.author}</ClubText><CatalogSource book={book}/>
      {!!(book.publisher || book.publishDate) && <Text style={styles.meta}>{[book.publisher, book.publishDate].filter(Boolean).join(' · ')}</Text>}
      {isConcreteCatalogBook(book) && <Text style={styles.meta}>{[book.isbn ? `ISBN ${book.isbn}` : null, book.totalPages > 0 ? `${book.totalPages} páginas` : 'Páginas não informadas'].filter(Boolean).join(' · ')}</Text>}
    </View>
    <Ionicons name="chevron-forward" color={p.secondary} size={18} accessible={false}/>
  </Pressable>;
});

/** Uses the same catalog, Portuguese ordering and cancellation as Explorar. */
export function ClubBookSearch({onSelect, onManual}: {onSelect: (book: BookSearchResult) => void; onManual: () => void}) {
  const palette = usePalette();
  const [query, setQuery] = useState('');
  const [work, setWork] = useState<BookSearchResult | null>(null);
  const [search, setSearch] = useState<RequestState<BookSearchResult[]> | null>(null);
  const [editions, setEditions] = useState<RequestState<BookSearchResult[]> | null>(null);
  const [invalid, setInvalid] = useState(false);
  const [limit, setLimit] = useState(8);
  const gate = useRef(new LatestRequest<BookSearchResult[]>()).current;
  const editionGate = useRef(new LatestRequest<BookSearchResult[]>()).current;
  useEffect(() => () => {gate.cancel(); editionGate.cancel();}, [gate, editionGate]);

  const find = useCallback((value: string) => {
    gate.cancel(); editionGate.cancel();
    setQuery(value); setWork(null); setEditions(null); setSearch(null); setInvalid(false); setLimit(8);
    if (value.trim().length < 3) return;
    let isbn: string | null = null;
    if (looksIsbn(value)) {
      try { isbn = canonicalIsbn(value); } catch { setInvalid(true); return; }
    }
    gate.run(async signal => {
      if (isbn) {const match = await getBookByISBN(isbn, signal); return match ? [match] : [];}
      return searchBooks(value, 15, signal);
    }, setSearch, 350);
  }, [gate, editionGate]);

  const choose = useCallback((book: BookSearchResult) => {
    if (isConcreteCatalogBook(book)) {onSelect(book); return;}
    gate.cancel(); setWork(book); setLimit(8);
    editionGate.run(signal => searchBookEditions(book, signal), setEditions);
  }, [gate, editionGate, onSelect]);

  const state = work ? editions : search;
  return <View style={{gap: 10}}>
    <ClubField label="Buscar no catálogo" placeholder="Título, autor ou ISBN" value={query} onChangeText={find} autoCorrect={false} maxLength={180}/>
    {invalid && <ClubError message="ISBN inválido. Confira os dígitos."/>}
    {work && <>
      <ClubAction label="Voltar aos resultados" variant="ghost" icon="arrow-back" onPress={() => find(query)}/>
      <ClubText>Escolha a edição de {work.title}.</ClubText>
    </>}
    {state?.status === 'loading' && <View accessibilityLiveRegion="polite" style={{flexDirection:'row', alignItems:'center', gap:8}}><ActivityIndicator color={palette.accent}/><ClubText>{work ? 'Buscando edições...' : 'Buscando livros...'}</ClubText></View>}
    {state?.status === 'error' && <><ClubError message={'Catálogo online: ' + state.message}/><ClubAction label="Tentar novamente" icon="refresh" onPress={() => work ? editionGate.run(signal => searchBookEditions(work, signal), setEditions) : find(query)}/></>}
    {state?.status === 'success' && <>
      {state.data.length === 0 ? <ClubText>{work ? 'Nenhuma edição encontrada.' : 'Nenhum livro encontrado. Tente outro título, autor ou ISBN.'}</ClubText> : state.data.slice(0,limit).map(book => <ResultRow key={book.id} book={book} onSelect={work ? onSelect : choose}/>)}
      {state.data.length > limit && <ClubAction label={work ? 'Ver mais edições' : 'Ver mais livros'} onPress={() => setLimit(n => n + 8)}/>}
    </>}
    {work && <ClubAction label="Usar dados da obra" variant="secondary" onPress={() => onSelect(work)}/>}
    <ClubAction label="Cadastrar manualmente" variant="ghost" icon="create-outline" onPress={onManual}/>
  </View>;
}

const makeStyles = (p: Palette) => StyleSheet.create({
  row: {flexDirection:'row', alignItems:'center', gap:12, padding:10, backgroundColor:p.background, borderWidth:1, borderColor:p.border, borderRadius:12, minHeight:76},
  cover: {width:48, height:70, borderRadius:5},
  details: {flex:1, minWidth:0, gap:2},
  title: {color:p.text, fontSize:15, fontWeight:'700'},
  meta: {color:p.secondary, fontSize:12},
});
