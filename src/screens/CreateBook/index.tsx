import { Ionicons } from '@expo/vector-icons';
import React, { useState, useCallback, useRef } from 'react';
import {
  View, useWindowDimensions,
  Text,
  TextInput,
  TouchableOpacity,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StatusBar,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { backOrReplace } from '../../services/navigation';
import { useRouter, useFocusEffect } from 'expo-router';
import { searchBooks, getBookByISBN, searchBookEditions, SUGGESTED_BOOKS, findSuggestedBooks, BookSearchResult } from '../../services/bookSearchApi';
import api from '../../services/api';
import { LatestRequest, RequestState } from '../../services/latestRequest';
import { RequestError } from '../../../components/RequestError';
import { BookCover as SharedBookCover } from '../../../components/BookCover';
import { BookForm } from '../../../components/BookForm';
import { blankBook, BookDraft, canonicalIsbn } from '../../services/bookDraft';
import { Button,Skeleton,Notice } from '@/components/ui';
import { styles, Colors } from './styles';

// === COMPONENTE: CAPA DO LIVRO COM FALLBACK ===
const BookCover = ({ book, size = 'medium' }: { book: BookSearchResult; size?: 'small' | 'medium' | 'large' }) => {
  const dim = { small: 60, medium: 80, large: 120 }[size];
  return <SharedBookCover book={book} size={size==='small'?'S':'M'} style={[styles.coverImage,{width:dim,height:dim*1.4}]}/>;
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
const SuggestedBookCard = ({ book, onSelect,wide }: { book: BookSearchResult; onSelect: (book: BookSearchResult) => void;wide:boolean }) => (
  <TouchableOpacity accessibilityRole="button" accessibilityLabel={book.title+", "+book.author} style={[styles.suggestedCard,{width:wide?"100%":"47%"}]} onPress={() => onSelect(book)} activeOpacity={0.85}>
    <BookCover book={book} size="small" />
    <Text style={styles.suggestedTitle} numberOfLines={2}>{book.title}</Text>
    <Text style={styles.suggestedAuthor} numberOfLines={1}>{book.author}</Text>
  </TouchableOpacity>
);

const looksIsbn=(q:string)=>/^[0-9Xx -]{10,20}$/.test(q.trim());
async function findBooks(q:string,signal:AbortSignal){
 if(!looksIsbn(q))return searchBooks(q,15,signal);
 let isbn:string|null;try{isbn=canonicalIsbn(q);}catch{return [];}if(!isbn)return [];
 const edition=await getBookByISBN(isbn,signal);return edition?[edition]:[];
}
export function CreateBookScreen({embedded=false}:{embedded?:boolean}={}) {
  const router = useRouter();
  const {width,fontScale}=useWindowDimensions();
  const [query, setQuery] = useState('');
  let invalidIsbn=false;if(looksIsbn(query)){try{canonicalIsbn(query);}catch{invalidIsbn=true;}}
  const [suggestionLimit,setSuggestionLimit]=useState(8);
  const [editionLimit,setEditionLimit]=useState(10);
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
      gate.run(signal => findBooks(searchInput.current,signal), setSearch, 350);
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
    gate.run(signal => findBooks(text,signal), setSearch, 350);
  };

  const handleSelectBook = (book: BookSearchResult) => {
    if(looksIsbn(query)&&book.editionKey){openDraft(book,true);return;}
    gate.cancel();
    selected.current = true;
    searchInput.current = book.title;
    workRef.current = book;
    setEditionLimit(10);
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
      gate.run(signal=>findBooks(searchInput.current,signal),setSearch,350);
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
          <View style={{paddingHorizontal:20,marginBottom:12}}><Button label="Cadastrar livro manualmente" variant="secondary" onPress={()=>openDraft()}/></View>
          {/* Search Input */}
          <View style={styles.searchContainer}>
            <View style={styles.searchInputWrapper}>
              <Ionicons name="search" size={22} color={Colors.textSecondary}/>
              <TextInput
                style={styles.searchInput}
                placeholder="Título, autor ou ISBN"
                placeholderTextColor={Colors.textSecondary}
                value={query}
                onChangeText={handleSearch}
                accessibilityLabel="Buscar por título, autor ou ISBN"
                autoFocus={false}
                returnKeyType="search"
              />
              {query.length > 0 && (
                <TouchableOpacity accessibilityRole="button" accessibilityLabel="Limpar busca" style={{minHeight:48,minWidth:48,justifyContent:'center',alignItems:'center'}} onPress={() => handleSearch('')}>
                  <Ionicons name="close-circle-outline" size={22} color={Colors.textSecondary}/>
                </TouchableOpacity>
              )}
            </View>
          </View>

          {/* Resultados da busca */}
          {invalidIsbn?<View style={styles.resultsSection}><Notice error text="ISBN inválido. Confira os dígitos."/></View>:search?.status === 'loading' ? (
            <View style={styles.loadingContainer}>
              <Skeleton rows={2} label="Buscando livros"/>
              <Text style={styles.loadingText}>Buscando livros...</Text>
            </View>
          ) : search?.status === 'error' ? (
            <View style={styles.resultsSection}>
              <RequestError message={'Catálogo online: '+search.message} retry={() => handleSearch(query)} />
              {findSuggestedBooks(query).length>0&&<>
                <Text style={styles.sectionLabel}>Sugestões locais (sem consulta online)</Text>
                {findSuggestedBooks(query).map(item=><SearchResultCard key={item.id} book={item} onSelect={handleSelectBook}/>)}
              </>}
            </View>
          ) : search?.status === 'success' && search.data.length > 0 ? (
            <View style={styles.resultsSection}>
              <Text style={styles.sectionLabel}>Resultados da busca</Text>
              {search.data.map(item=><SearchResultCard key={item.id} book={item} onSelect={handleSelectBook}/>)}
            </View>
          ) : search?.status === 'success' && search.data.length === 0 ? (
            <View style={styles.emptySearch}>
              <Ionicons name="search-outline" size={36} color={Colors.textSecondary}/>
              <Text style={styles.emptyTitle}>Nenhum livro encontrado</Text>
              <Text style={styles.emptySubtitle}>Tente outro título, autor ou ISBN</Text>
              {findSuggestedBooks(query).map(item=><SearchResultCard key={item.id} book={item} onSelect={handleSelectBook}/>)}
            </View>
          ) : null}

          {selectedBook && (
            <View style={styles.selectedPreview}>
              <Text style={styles.sectionLabel}>Escolha sua edição</Text>
              <Text style={styles.previewTitle}>{selectedBook.title}</Text>
              {editions?.status === 'loading' && <Skeleton rows={2} label="Carregando edições"/>}
              {editions?.status === 'error' && <RequestError message={'Catálogo online: '+editions.message} retry={()=>editionGate.run(signal=>searchBookEditions(selectedBook,signal),setEditions)} />}
              {editions?.status === 'success' && editions.data.slice(0,editionLimit).map(edition=><TouchableOpacity key={edition.id} accessibilityRole="button" accessibilityLabel={edition.title+", edição "+(edition.publishDate||edition.editionKey||"sem data")} style={styles.searchCard} onPress={()=>openDraft(edition,true)}>
                <BookCover book={edition} size="small"/>
                <View style={styles.searchCardInfo}>
                  <Text style={styles.searchCardTitle}>{edition.title}</Text>
                  <Text style={styles.searchCardAuthor}>{[edition.publisher,edition.publishDate].filter(Boolean).join(' · ')||edition.editionKey}</Text>
                  <Text style={styles.searchCardAuthor}>{edition.isbn?'ISBN '+edition.isbn:'ISBN não informado'}</Text>
                  <Text style={styles.searchCardPages}>{edition.totalPages>0?edition.totalPages+' páginas':'Informe o total de páginas'}</Text>
                </View>
              </TouchableOpacity>)}
              {editions?.status === 'success' && editions.data.length>editionLimit && <TouchableOpacity accessibilityRole="button" style={styles.confirmButton} onPress={()=>setEditionLimit(n=>n+10)}><Text style={styles.confirmButtonText}>Ver mais edições</Text></TouchableOpacity>}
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
                {SUGGESTED_BOOKS.slice(0,suggestionLimit).map((book) => (
                  <SuggestedBookCard wide={width<350||fontScale>1.3} key={book.id} book={book} onSelect={handleSelectBook} />
                ))}
              </View>
              {suggestionLimit<SUGGESTED_BOOKS.length&&<TouchableOpacity accessibilityRole="button" style={styles.confirmButton} onPress={()=>setSuggestionLimit(n=>n+8)}>
                <Text style={styles.confirmButtonText}>Ver mais sugestões</Text>
              </TouchableOpacity>}
            </View>
          )}
          </>}
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
