import React, { useState, useCallback, useRef } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Image,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StatusBar,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { backOrReplace } from '../../services/navigation';
import { useRouter, useFocusEffect } from 'expo-router';
import { searchBooks, searchBookEditions, SUGGESTED_BOOKS, BookSearchResult } from '../../services/bookSearchApi';
import api from '../../services/api';
import { LatestRequest, RequestState } from '../../services/latestRequest';
import { RequestError } from '../../../components/RequestError';
import { BookForm } from '../../../components/BookForm';
import { blankBook, BookDraft } from '../../services/bookDraft';
import { styles, getCoverGradient, Colors } from './styles';

// === COMPONENTE: CAPA DO LIVRO COM FALLBACK ===
const BookCover = ({ book, size = 'medium' }: { book: BookSearchResult; size?: 'small' | 'medium' | 'large' }) => {
  const [hasError, setHasError] = useState(false);
  const gradient = getCoverGradient(book.title);
  const sizes = { small: 60, medium: 80, large: 120 };
  const dim = sizes[size];

  if (hasError || !book.coverUrl) {
    return (
      <View style={[styles.coverFallback, { width: dim, height: dim * 1.4, backgroundColor: gradient[1] }]}>
        <View style={styles.coverSpine} />
        <Text style={styles.coverEmoji}>📖</Text>
      </View>
    );
  }

  return (
    <Image
      source={{ uri: book.coverUrl }}
      style={[styles.coverImage, { width: dim, height: dim * 1.4 }]}
      onError={() => setHasError(true)}
      resizeMode="cover"
    />
  );
};

// === COMPONENTE: CARD DE LIVRO NA BUSCA ===
const SearchResultCard = ({ book, onSelect }: { book: BookSearchResult; onSelect: (book: BookSearchResult) => void }) => (
  <TouchableOpacity accessibilityRole="button" accessibilityLabel={book.title+", "+book.author} style={styles.searchCard} onPress={() => onSelect(book)} activeOpacity={0.85}>
    <BookCover book={book} size="medium" />
    <View style={styles.searchCardInfo}>
      <Text style={styles.searchCardTitle} numberOfLines={2}>{book.title}</Text>
      <Text style={styles.searchCardAuthor}>{book.author}</Text>
      {book.totalPages > 0 && (
        <Text style={styles.searchCardPages}>{book.totalPages} páginas</Text>
      )}
    </View>
  </TouchableOpacity>
);

// === COMPONENTE: CARD DE LIVRO SUGERIDO ===
const SuggestedBookCard = ({ book, onSelect }: { book: BookSearchResult; onSelect: (book: BookSearchResult) => void }) => (
  <TouchableOpacity accessibilityRole="button" accessibilityLabel={book.title+", "+book.author} style={styles.suggestedCard} onPress={() => onSelect(book)} activeOpacity={0.85}>
    <BookCover book={book} size="small" />
    <Text style={styles.suggestedTitle} numberOfLines={2}>{book.title}</Text>
    <Text style={styles.suggestedAuthor} numberOfLines={1}>{book.author}</Text>
  </TouchableOpacity>
);

export function CreateBookScreen({embedded=false}:{embedded?:boolean}={}) {
  const router = useRouter();
  const [query, setQuery] = useState('');
  const [search, setSearch] = useState<RequestState<BookSearchResult[]> | null>(null);
  const [selectedBook, setSelectedBook] = useState<BookSearchResult | null>(null);
  const gate = useRef(new LatestRequest<BookSearchResult[]>()).current;
  const editionGate = useRef(new LatestRequest<BookSearchResult[]>()).current;
  const [editions, setEditions] = useState<RequestState<BookSearchResult[]> | null>(null);
  const [draft, setDraft] = useState<BookDraft | null>(null);
  const workRef = useRef<BookSearchResult | null>(null);
  const searchInput = useRef('');
  const selected = useRef(false);
  useFocusEffect(useCallback(() => {
    if (!selected.current && searchInput.current.trim().length >= 3)
      gate.run(signal => searchBooks(searchInput.current, 15, signal), setSearch, 350);
    const work=workRef.current;
    if(work) editionGate.run(signal=>searchBookEditions(work,signal),setEditions);
    return () => { gate.cancel(); editionGate.cancel(); };
  }, [gate,editionGate]));

  const handleSearch = (text: string) => {
    searchInput.current = text;
    selected.current = false;
    workRef.current = null;
    editionGate.cancel();
    setEditions(null);
    setQuery(text);
    setSelectedBook(null);
    if (text.trim().length < 3) {
      gate.cancel();
      setSearch(null);
      return;
    }
    gate.run(signal => searchBooks(text, 15, signal), setSearch, 350);
  };

  const handleSelectBook = (book: BookSearchResult) => {
    gate.cancel();
    selected.current = true;
    searchInput.current = book.title;
    workRef.current = book;
    setSelectedBook(book);
    setQuery(book.title);
    setSearch(null);
    editionGate.run(signal => searchBookEditions(book, signal), setEditions);
  };

  const openDraft = (book?: BookSearchResult, concrete = false) => {
    gate.cancel(); editionGate.cancel();
    setDraft(book ? {
      title:book.title, author:book.author,
      totalPages:concrete && book.totalPages>0?String(book.totalPages):'',
      isbn:concrete?(book.isbn??''):'',
      editionKey:concrete?(book.editionKey??''):'',
      coverUrl:concrete?(book.coverUrl??''):'',
    } : {...blankBook});
  };
  const finish = () => {
    if (embedded) {
      gate.cancel(); editionGate.cancel(); selected.current=false; workRef.current=null; searchInput.current='';
      setDraft(null);setSelectedBook(null);setQuery('');setSearch(null);setEditions(null);router.navigate('/');
    } else backOrReplace(router);
  };
  const closeDraft = () => {
    setDraft(null);
    if (workRef.current) {
      const work=workRef.current;
      editionGate.run(signal=>searchBookEditions(work,signal),setEditions);
    } else if (searchInput.current.trim().length>=3) {
      gate.run(signal=>searchBooks(searchInput.current,15,signal),setSearch,350);
    }
  };

  return (
    <SafeAreaView style={styles.container} edges={embedded?['top','left','right']:['top','bottom','left','right']}>
      <StatusBar barStyle="light-content" backgroundColor="transparent" translucent />

      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={{ flex: 1 }}
      >
        <ScrollView
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={{ paddingBottom: 40 }}
        >
          {/* Header */}
          <View style={styles.header}>
            {!embedded&&<TouchableOpacity accessibilityRole="button" accessibilityLabel="Voltar" onPress={() => backOrReplace(router)} style={styles.backButton}>
              <Text style={styles.backIcon}>{String.fromCodePoint(8592)}</Text>
            </TouchableOpacity>}
            <Text accessibilityRole="header" style={styles.headerTitle}>{embedded?'Explorar livros':'Adicionar livro'}</Text>
          </View>

          {draft ? <View style={{paddingHorizontal:20}}>
            <BookForm initial={draft} submitLabel="Adicionar à estante" onSave={payload=>api.post('/books',payload)}
              onSuccess={finish} onCancel={closeDraft}/>
          </View> : <>
          <View style={{paddingHorizontal:20,marginBottom:12}}>
            <TouchableOpacity accessibilityRole="button" style={styles.confirmButton} onPress={()=>openDraft()}>
              <Text style={styles.confirmButtonText}>Cadastrar livro manualmente</Text>
            </TouchableOpacity>
          </View>
          {/* Search Input */}
          <View style={styles.searchContainer}>
            <View style={styles.searchInputWrapper}>
              <Text style={styles.searchIcon}>🔍</Text>
              <TextInput
                style={styles.searchInput}
                placeholder="Busque por título ou autor..."
                placeholderTextColor={Colors.textSecondary}
                value={query}
                onChangeText={handleSearch}
                accessibilityLabel="Buscar por título ou autor"
                autoFocus={false}
                returnKeyType="search"
              />
              {query.length > 0 && (
                <TouchableOpacity accessibilityRole="button" accessibilityLabel="Limpar busca" style={{minHeight:48,minWidth:48,justifyContent:'center',alignItems:'center'}} onPress={() => handleSearch('')}>
                  <Text style={styles.clearIcon}>✕</Text>
                </TouchableOpacity>
              )}
            </View>
          </View>

          {/* Resultados da busca */}
          {search?.status === 'loading' ? (
            <View style={styles.loadingContainer}>
              <ActivityIndicator size="small" color={Colors.accent} />
              <Text style={styles.loadingText}>Buscando livros...</Text>
            </View>
          ) : search?.status === 'error' ? (
            <RequestError message={search.message} retry={() => handleSearch(query)} />
          ) : search?.status === 'success' && search.data.length > 0 ? (
            <View style={styles.resultsSection}>
              <Text style={styles.sectionLabel}>Resultados da busca</Text>
              {search.data.map(item=><SearchResultCard key={item.id} book={item} onSelect={handleSelectBook}/>)}
            </View>
          ) : search?.status === 'success' && search.data.length === 0 ? (
            <View style={styles.emptySearch}>
              <Text style={styles.emptyIcon}>📚</Text>
              <Text style={styles.emptyTitle}>Nenhum livro encontrado</Text>
              <Text style={styles.emptySubtitle}>Tente outro título ou autor</Text>
            </View>
          ) : null}

          {selectedBook && (
            <View style={styles.selectedPreview}>
              <Text style={styles.sectionLabel}>Escolha sua edição</Text>
              <Text style={styles.previewTitle}>{selectedBook.title}</Text>
              {editions?.status === 'loading' && <ActivityIndicator color={Colors.accent} style={{margin:16}} />}
              {editions?.status === 'error' && <RequestError message={editions.message} retry={()=>editionGate.run(signal=>searchBookEditions(selectedBook,signal),setEditions)} />}
              {editions?.status === 'success' && editions.data.map(edition=><TouchableOpacity key={edition.id} accessibilityRole="button" accessibilityLabel={edition.title+", edição "+(edition.publishDate||edition.editionKey||"sem data")} style={styles.searchCard} onPress={()=>openDraft(edition,true)}>
                <BookCover book={edition} size="small"/>
                <View style={styles.searchCardInfo}>
                  <Text style={styles.searchCardTitle}>{edition.title}</Text>
                  <Text style={styles.searchCardAuthor}>{[edition.publisher,edition.publishDate].filter(Boolean).join(' · ')||edition.editionKey}</Text>
                  <Text style={styles.searchCardAuthor}>{edition.isbn?'ISBN '+edition.isbn:'ISBN não informado'}</Text>
                  <Text style={styles.searchCardPages}>{edition.totalPages>0?edition.totalPages+' páginas':'Informe o total de páginas'}</Text>
                </View>
              </TouchableOpacity>)}
              {editions?.status === 'success' && editions.data.length===0 && <Text style={styles.emptySubtitle}>Nenhuma edição disponível.</Text>}
              <TouchableOpacity accessibilityRole="button" style={styles.confirmButton} onPress={()=>openDraft(selectedBook)}>
                <Text style={styles.confirmButtonText}>Minha edição não está na lista</Text>
              </TouchableOpacity>
            </View>
          )}

          {/* Livros sugeridos (só mostra se não estiver buscando) */}
          {query.trim().length < 3 && !selectedBook && (
            <View style={styles.suggestedSection}>
              <Text style={styles.sectionLabel}>Sugestões para você</Text>
              <View style={styles.suggestedGrid}>
                {SUGGESTED_BOOKS.map((book) => (
                  <SuggestedBookCard key={book.id} book={book} onSelect={handleSelectBook} />
                ))}
              </View>
            </View>
          )}
          </>}
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
