import {CatalogSource} from '@/components/CatalogSource';
import {layoutMetrics} from '@/src/theme/responsive';
import {catalogGridMetrics} from './catalogGrid';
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
  } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { backOrReplace } from '../../services/navigation';
import { useRouter, useFocusEffect } from 'expo-router';
import { searchBooks, getBookByISBN, searchBookEditions, SUGGESTED_BOOKS, findSuggestedBooks, isConcreteCatalogBook, BookSearchResult } from '../../services/bookSearchApi';
import api from '../../services/api';
import { LatestRequest, RequestState } from '../../services/latestRequest';
import { RequestError } from '../../../components/RequestError';
import { BookCover as SharedBookCover } from '../../../components/BookCover';
import { BookForm } from '../../../components/BookForm';
import { blankBook, BookDraft, canonicalIsbn } from '../../services/bookDraft';
import { Button,Skeleton,Notice,Header,SearchField,SectionHeading } from '@/components/ui';
import { useStyles, useColors } from './styles';


// === COMPONENTE: CAPA DO LIVRO COM FALLBACK ===
const BookCover = ({ book, size = 'medium' }: { book: BookSearchResult; size?: 'small' | 'medium' | 'large' }) => {
  const styles=useStyles();

  const dim = { small: 60, medium: 80, large: 120 }[size];
  return <SharedBookCover book={book} size='M' style={[styles.coverImage,{width:dim,height:dim*1.4}]}/>;
};

// === COMPONENTE: CARD DE LIVRO NA BUSCA ===
const SearchResultCard = React.memo(function SearchResultCard({ book, onSelect,cardSize,columns,largeText }: { book: BookSearchResult; onSelect: (book: BookSearchResult) => void;cardSize:number;columns:number;largeText:boolean }) {
  const styles=useStyles();
  const single=columns===1;
  const coverWidth=Math.min(140,Math.max(64,cardSize-28));
  return (
    <TouchableOpacity accessibilityRole="button" accessibilityLabel={book.title+", "+book.author}
      style={[single?styles.searchCard:styles.catalogCard,{width:cardSize},single&&styles.catalogSingle]} onPress={() => onSelect(book)} activeOpacity={0.85}>
      {single?<BookCover book={book} size="medium"/>:<SharedBookCover book={book} size="M" style={{width:coverWidth,height:coverWidth*1.4,borderRadius:8}}/>}
      <View style={single?styles.searchCardInfo:styles.catalogInfo}>
        <Text style={styles.searchCardTitle} numberOfLines={largeText?undefined:3}>{book.title}</Text>
        <Text style={styles.searchCardAuthor} numberOfLines={largeText?undefined:2}>{book.author}</Text>
        <CatalogSource book={book}/>{book.totalPages>0&&<Text style={styles.searchCardPages}>{book.totalPages} páginas</Text>}
      </View>
    </TouchableOpacity>
  );
});

/** Use the same measured grid for search, fallback and suggestions. */
function CatalogGrid({books,onSelect,initialWidth}:{books:BookSearchResult[];onSelect:(book:BookSearchResult)=>void;initialWidth:number}){
  const styles=useStyles();
  const {fontScale}=useWindowDimensions();
  const [measured,setMeasured]=useState(0);
  const {cardSize,columns,gap,largeText}=catalogGridMetrics(measured||initialWidth,fontScale);
  return <View style={[styles.catalogGrid,{gap}]} onLayout={event=>{
    const width=event.nativeEvent.layout.width;
    setMeasured(previous=>Math.abs(previous-width)>.5?width:previous);
  }}>
    {books.map(book=><SearchResultCard key={book.id} book={book} onSelect={onSelect} cardSize={cardSize} columns={columns} largeText={largeText}/>)}
  </View>;
}

const looksIsbn=(q:string)=>/^[0-9Xx -]{10,20}$/.test(q.trim());
async function findBooks(q:string,signal:AbortSignal){
 if(!looksIsbn(q))return searchBooks(q,15,signal);
 let isbn:string|null;try{isbn=canonicalIsbn(q);}catch{return [];}if(!isbn)return [];
 const edition=await getBookByISBN(isbn,signal);return edition?[edition]:[];
}
export function CreateBookScreen({embedded=false}:{embedded?:boolean}={}) {
  const styles=useStyles();
  const Colors=useColors();

  const router = useRouter();
  const {width,fontScale}=useWindowDimensions();
  const metrics=layoutMetrics(width,fontScale), catalogWidth=metrics.available;
  const [query, setQuery] = useState('');
  let invalidIsbn=false;if(looksIsbn(query)){try{canonicalIsbn(query);}catch{invalidIsbn=true;}}
  const [suggestionLimit,setSuggestionLimit]=useState(8);
  const [editionLimit,setEditionLimit]=useState(10);
  const [search, setSearch] = useState<RequestState<BookSearchResult[]> | null>(null);
  const [visibleResults,setVisibleResults]=useState<BookSearchResult[]>([]);
  const publishSearch=useCallback((state:RequestState<BookSearchResult[]>)=>{setSearch(state);if(state.status==='success')setVisibleResults(state.data);},[]);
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
      gate.run(signal => findBooks(searchInput.current,signal), publishSearch, 350);
    const work=workRef.current;
    if(work) editionGate.run(signal=>searchBookEditions(work,signal),setEditions);
    return () => { gate.cancel(); editionGate.cancel(); };
  }, [gate,editionGate,publishSearch]));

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
      setVisibleResults([]);
      return;
    }
    gate.run(signal => findBooks(text,signal), publishSearch, 350);
  };

  const handleSelectBook = useCallback((book: BookSearchResult) => {
    if(isConcreteCatalogBook(book)){openDraft(book,true);return;}
    gate.cancel();
    selected.current = true;
    searchInput.current = book.title;
    workRef.current = book;
    setEditionLimit(10);
    setSelectedBook(book);
    setQuery(book.title);
    setSearch(null);
    setVisibleResults([]);
    editionGate.run(signal => searchBookEditions(book, signal), setEditions);
  // openDraft only closes stable request gates and sets state.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  },[gate,editionGate]);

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
      setDraft(null);setSelectedBook(null);setQuery('');setSearch(null);setVisibleResults([]);setEditions(null);
    }
    router.navigate({pathname:'/shelf',params:{status:'',resetSearch:String(Date.now())}});
  };
  const closeDraft = () => {
    setDraft(null);
    if (workRef.current) {
      const work=workRef.current;
      editionGate.run(signal=>searchBookEditions(work,signal),setEditions);
    } else if (searchInput.current.trim().length>=3) {
      gate.run(signal=>findBooks(searchInput.current,signal),publishSearch,350);
    }
  };

  return (
    <SafeAreaView style={styles.container} edges={embedded?['top','left','right']:['top','bottom','left','right']}>
      

      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={{ flex: 1 }}
      >
        <ScrollView
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          removeClippedSubviews={false}
          contentContainerStyle={{ paddingBottom: 40,width:'100%',maxWidth:760,alignSelf:'center' }}
        >
          {/* Header */}
          <View style={{paddingHorizontal:metrics.padding,paddingTop:12,marginBottom:20}}>
            <Header title={embedded?'Explorar':'Adicionar livro'} subtitle={draft?undefined:'Encontre sua próxima leitura.'} onBack={embedded?undefined:()=>backOrReplace(router)}/>
          </View>

          {draft ? <View style={{paddingHorizontal:20}}>
            <BookForm initial={draft} submitLabel="Adicionar à estante" onSave={payload=>api.post('/books',payload)}
              onSuccess={finish} onCancel={closeDraft}/>
          </View> : <>
          <View style={[styles.searchContainer,{paddingHorizontal:metrics.padding}]}>
            <SearchField label="Buscar no catálogo" placeholder="Título, autor ou ISBN" value={query} onChangeText={handleSearch}/>
            <View style={{marginTop:6}}><Button label="Cadastrar manualmente" icon="add-outline" variant="ghost" onPress={()=>openDraft()}/></View>
          </View>

          {/* Resultados da busca */}
          {query.trim().length>=3&&!selectedBook&&<View style={{minHeight:300}}>
          <View style={{height:42,flexDirection:'row',alignItems:'center',justifyContent:'center',gap:8}}>{search?.status==='loading'&&<><ActivityIndicator color={Colors.textSecondary}/><Text style={styles.loadingText}>Buscando livros...</Text></>}</View>
          {invalidIsbn?<View style={[styles.resultsSection,{paddingHorizontal:metrics.padding}]}><Notice error text="ISBN inválido. Confira os dígitos."/></View>:search?.status === 'error' ? (
            <View style={[styles.resultsSection,{paddingHorizontal:metrics.padding}]}>
              <RequestError message={'Catálogo online: '+search.message} retry={() => handleSearch(query)} />
              {findSuggestedBooks(query).length>0&&<>
                <Text style={styles.sectionLabel}>Sugestões locais (sem consulta online)</Text>
                <CatalogGrid books={findSuggestedBooks(query)} onSelect={handleSelectBook} initialWidth={catalogWidth}/>
              </>}
            </View>
          ) : visibleResults.length > 0 ? (
            <View style={[styles.resultsSection,{paddingHorizontal:metrics.padding}]} pointerEvents={search?.status==='loading'?'none':'auto'} accessibilityElementsHidden={search?.status==='loading'} importantForAccessibility={search?.status==='loading'?'no-hide-descendants':'auto'}>
              <SectionHeading title="Resultados da busca"/>
              <CatalogGrid books={visibleResults} onSelect={handleSelectBook} initialWidth={catalogWidth}/>
            </View>
          ) : search?.status === 'success' && search.data.length === 0 ? (
            <View style={[styles.emptySearch,{paddingHorizontal:metrics.padding}]}>
              <Ionicons name="search-outline" size={36} color={Colors.textSecondary}/>
              <Text style={styles.emptyTitle}>Nenhum livro encontrado</Text>
              <Text style={styles.emptySubtitle}>Tente outro título, autor ou ISBN</Text>
              <CatalogGrid books={findSuggestedBooks(query)} onSelect={handleSelectBook} initialWidth={catalogWidth}/>
            </View>
          ) : null}</View>}

          {selectedBook && (
            <View style={styles.selectedPreview}>
              <Text style={styles.sectionLabel}>Escolha sua edição</Text>
              <Text style={styles.previewTitle}>{selectedBook.title}</Text>
              {editions?.status === 'loading' && <Skeleton rows={2} label="Carregando edições"/>}
              {editions?.status === 'error' && <RequestError message={'Catálogo online: '+editions.message} retry={()=>editionGate.run(signal=>searchBookEditions(selectedBook,signal),setEditions)} />}
              {editions?.status === 'success' && editions.data.slice(0,editionLimit).map(edition=><TouchableOpacity key={edition.id} accessibilityRole="button" accessibilityLabel={edition.title+", edição "+(edition.publishDate||edition.editionKey||"sem data")} style={styles.searchCard} onPress={()=>openDraft(edition,true)}>
                <BookCover book={edition} size="small"/>
                <View style={styles.searchCardInfo}>
                  <Text style={styles.searchCardTitle}>{edition.title}</Text><CatalogSource book={edition}/>
                  <Text style={styles.searchCardAuthor}>{[edition.publisher,edition.publishDate].filter(Boolean).join(' · ')||edition.editionKey}</Text>
                  <Text style={styles.searchCardAuthor}>{edition.isbn?'ISBN '+edition.isbn:'ISBN não informado'}</Text>
                  <Text style={styles.searchCardPages}>{edition.totalPages>0?edition.totalPages+' páginas':'Informe o total de páginas'}</Text>
                </View>
              </TouchableOpacity>)}
              {editions?.status === 'success' && editions.data.length>editionLimit && <Button label="Ver mais edições" variant="secondary" onPress={()=>setEditionLimit(n=>n+10)}/>}
              {editions?.status === 'success' && editions.data.length===0 && <Text style={styles.emptySubtitle}>Nenhuma edição disponível.</Text>}
              <Button label="Minha edição não está na lista" variant="secondary" onPress={()=>openDraft(selectedBook)}/>
            </View>
          )}

          {/* Livros sugeridos (só mostra se não estiver buscando) */}
          {query.trim().length < 3 && !selectedBook && (
            <View style={[styles.suggestedSection,{paddingHorizontal:metrics.padding}]}>
              <SectionHeading title="Sugestões para você"/>
              <CatalogGrid books={SUGGESTED_BOOKS.slice(0,suggestionLimit)} onSelect={handleSelectBook} initialWidth={catalogWidth}/>
              {suggestionLimit<SUGGESTED_BOOKS.length&&<Button label="Ver mais sugestões" variant="secondary" onPress={()=>setSuggestionLimit(n=>n+8)}/>}
            </View>
          )}
          </>}
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
