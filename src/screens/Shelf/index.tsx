import React,{useCallback,useEffect,useRef,useState} from 'react';
import {FlatList,Pressable,RefreshControl,StyleSheet,Text,View} from 'react-native';
import {useLocalSearchParams,useRouter} from 'expo-router';
import {SafeAreaView} from 'react-native-safe-area-context';
import {BookCover} from '@/components/BookCover';
import {RequestError} from '@/components/RequestError';
import {Button,Chip,EmptyState,Header,Notice,ProgressBar,SearchField,Skeleton,useBody,useUI} from '@/components/ui';
import {usePalette,useThemedStyles} from '@/src/theme/AppThemeProvider';
import type {Palette} from '@/src/theme/tokens';
import {fonts} from '@/src/theme/tokens';
import {useSession} from '@/src/auth/SessionProvider';
import {useSync} from '@/src/offline/SyncProvider';
import {useCursorPage} from '@/src/services/useCursorPage';
import {useDebounced} from '@/src/services/useDebounced';
import {shelfFilters,shelfPath,shelfStatus} from '@/src/services/readingUX';
import {readingProgress} from '@/src/services/progressPresentation';
import type {ReadingBook} from '@/src/services/readingDashboard';
import {MotionView} from '@/src/theme/MotionView';

const label=(status:string)=>status==='finished'?'Finalizado':status==='reading'?'Lendo':status==='paused'?'Pausado':'Quero ler';
const ShelfRow=React.memo(function ShelfRow({book,onOpen}:{book:ReadingBook;onOpen:(id:number)=>void}){
  const styles=useThemedStyles(makeStyles),ui=useUI(),p=readingProgress(book.totalPages,book.currentPage,book.readingMetrics);
  return <MotionView duration={250}><Pressable accessibilityRole="button" accessibilityLabel={book.title+', '+book.author+', '+label(book.status)+', '+p.displayPercent+'%'} accessibilityHint="Abre os detalhes" onPress={()=>onOpen(book.id)} style={({pressed})=>[styles.row,pressed&&{opacity:.7}]}>
    <BookCover book={book} size="M" style={styles.cover}/>
    <View style={{flex:1,minWidth:0,gap:7}}><Text style={styles.bookTitle}>{book.title}</Text><Text style={ui.muted}>{book.author}</Text><ProgressBar value={p.percentage}/><Text style={styles.meta}>{label(book.status)} · {p.position}/{p.total} páginas</Text></View>
  </Pressable></MotionView>;
});

export function ShelfScreen(){
  const palette=usePalette(),ui=useUI(),body=useBody(),router=useRouter(),{status:requested,resetSearch}=useLocalSearchParams<{status?:string;resetSearch?:string}>(),{signOut}=useSession(),{confirmedRevision}=useSync();
  const [search,setSearch]=useState(''),[status,setStatus]=useState(shelfStatus(requested));
  const lastReset=useRef<string|undefined>(undefined);
  useEffect(()=>{if(requested!==undefined)setStatus(shelfStatus(requested));},[requested]);
  useEffect(()=>{if(resetSearch!==undefined&&lastReset.current!==resetSearch){lastReset.current=resetSearch;setSearch('');setStatus(shelfStatus(requested));}},[resetSearch,requested]);
  const changeStatus=(value:string)=>{setStatus(value);if(requested!==undefined)router.setParams({status:value});};
  const settled=useDebounced(search),page=useCursorPage<ReadingBook>(shelfPath(settled,status),true,confirmedRevision);
  const open=useCallback((id:number)=>router.push({pathname:'/book/[id]',params:{id:String(id)}}),[router]);
  const add=()=>router.push('/create-book');
  const render=useCallback(({item}:{item:ReadingBook})=><ShelfRow book={item} onOpen={open}/>,[open]);
  const header=<View style={{gap:16,marginBottom:14}}>
    <Header title="Minha estante" right={<Button label="Adicionar" variant="secondary" icon="add" onPress={add}/>}/>
    <SearchField label="Buscar na estante" placeholder="Título ou autor" value={search} onChangeText={setSearch} maxLength={120}/>
    <View style={ui.row}>{shelfFilters.map(([name,value])=><Chip key={value} label={name} selected={status===value} onPress={()=>changeStatus(value)}/>)}</View>
    {page.error&&page.items.length>0&&<Notice error text={'Dados anteriores. '+page.error}/>}
  </View>;
  return <SafeAreaView edges={['top','left','right']} style={ui.screen}><FlatList data={page.items} keyExtractor={b=>String(b.id)} renderItem={render} contentContainerStyle={body} keyboardShouldPersistTaps="handled"
    initialNumToRender={8} maxToRenderPerBatch={8} windowSize={7} refreshControl={<RefreshControl refreshing={page.loading&&page.items.length>0} onRefresh={page.refresh} tintColor={palette.accent} colors={[palette.accent]}/>}
    ListHeaderComponent={header} ListEmptyComponent={page.loading?<Skeleton label="Carregando estante"/>:page.error?<RequestError message={page.error} retry={page.refresh} back={()=>void signOut()} backLabel="Sair da conta"/>:<EmptyState title={search||status?'Nenhum livro encontrado':'Sua estante está vazia'} description={search||status?'Tente outro filtro ou pesquisa.':'Adicione um livro para começar.'} action={<Button label={search||status?'Limpar filtros':'Adicionar livro'} onPress={search||status?()=>{setSearch('');changeStatus('');}:add}/>}/>}
    ListFooterComponent={page.cursor?<Button label="Carregar mais livros" variant="secondary" busy={page.loading} onPress={page.more}/>:null}/></SafeAreaView>;
}
const makeStyles=(p:Palette)=>StyleSheet.create({row:{flexDirection:'row',padding:14,gap:14,marginBottom:12,alignItems:'center',backgroundColor:p.surface,borderRadius:16,borderWidth:1,borderColor:p.border},cover:{width:64,height:92,borderRadius:9},bookTitle:{color:p.text,fontSize:17,fontFamily:fonts.strong},meta:{color:p.secondary,fontSize:13}});
