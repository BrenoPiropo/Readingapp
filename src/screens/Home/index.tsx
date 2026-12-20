import React,{useState,useCallback,useRef} from 'react';
import { View, Text, FlatList, Pressable, RefreshControl, AppState, StyleSheet, useWindowDimensions } from 'react-native';
import { useRouter,useFocusEffect } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import api from '../../services/api';
import { LatestRequest } from '../../services/latestRequest';
import { RequestError } from '../../../components/RequestError';
import { BookCover } from '../../../components/BookCover';
import { useSession } from '../../auth/SessionProvider';
import { civilToday,ReadingMetrics } from '../../services/readingRules';
import { calculateStreak } from '../../services/streakService';
import { readingProgress } from '../../services/progressPresentation';
import { StreakWidget } from '../../../components/StreakWidget';
import { useCursorPage } from '../../services/useCursorPage';
import { SyncStatus } from '../../offline/SyncStatus';
import { useSync } from '../../offline/SyncProvider';
import { Button,Card,Chip,EmptyState,Field,Header,Notice,ProgressBar,Skeleton,ui } from '@/components/ui';
import { palette } from '@/src/theme/tokens';
import { shelfFilters,shelfPath } from '../../services/readingUX';
import {useDebounced} from '../../services/useDebounced';
interface Book {id:number;title:string;author:string;totalPages:number;currentPage:number;readingMetrics:ReadingMetrics;status:string;coverUrl:string|null;isbn?:string|null;editionKey?:string|null}
type Stats={books:number;reading:number;pagesRead:number;uniquePagesRead:number};
type Overview={stats:Stats;dates:string[];current:Book|null};
function label(status:string){return status==='finished'?'Finalizado':status==='reading'?'Lendo':status==='paused'?'Pausado':'Quero ler';}
const ShelfRow=React.memo(function ShelfRow({book,onOpen}:{book:Book;onOpen:(id:number)=>void}){
 const p=readingProgress(book.totalPages,book.currentPage,book.readingMetrics);
 return <Pressable accessibilityRole="button" accessibilityLabel={book.title+', '+book.author+', '+label(book.status)+', '+p.displayPercent+'%'} accessibilityHint="Abre os detalhes" onPress={()=>onOpen(book.id)} style={({pressed})=>[styles.row,pressed&&{opacity:.7}]}>
 <BookCover book={book} size="S" style={styles.cover}/>
 <View style={{flex:1,minWidth:0,gap:7}}><Text style={styles.bookTitle}>{book.title}</Text><Text style={ui.muted}>{book.author}</Text><ProgressBar value={p.percentage}/><Text style={styles.meta}>{label(book.status)} · {p.position}/{p.total} páginas</Text></View>
 </Pressable>;
});
export function HomeScreen(){
 const router=useRouter(),{user,signOut}=useSession(),{width,fontScale}=useWindowDimensions(),{confirmedRevision}=useSync();
 const [search,setSearch]=useState(''),[status,setStatus]=useState(''),[today,setToday]=useState(civilToday),[overview,setOverview]=useState<Overview|null>(null),[overviewError,setOverviewError]=useState<string|null>(null);
 const settled=useDebounced(search),page=useCursorPage<Book>(shelfPath(settled,status),true,confirmedRevision);
 const gate=useRef(new LatestRequest<Overview>()).current;
 const refreshOverview=useCallback(()=>gate.run(async signal=>{
  const [stats,streak,current]=await Promise.all([api.get<Stats>('/books/stats',{signal}),api.get<{readDates:string[]}>('/sessions/streak',{signal}),api.get<{items:Book[]}>('/books/page',{signal,params:{status:'reading',limit:1}})]);
  return {stats:stats.data,dates:streak.data.readDates,current:current.data.items[0]??null};
 },state=>{if(state.status==='success'){setOverview(state.data);setOverviewError(null);}else if(state.status==='error')setOverviewError(state.message);}),[gate]);
 useFocusEffect(useCallback(()=>{setToday(civilToday());refreshOverview();const timer=setInterval(()=>setToday(civilToday()),60000);const sub=AppState.addEventListener('change',state=>{if(state==='active'){setToday(civilToday());refreshOverview();}});return()=>{gate.cancel();clearInterval(timer);sub.remove();};},[gate,refreshOverview,confirmedRevision]));
 const open=useCallback((id:number)=>router.push({pathname:'/book/[id]',params:{id:String(id)}}),[router]);
 const add=()=>router.push('/create-book');
 const compact=width<360||fontScale>=1.3,current=overview?.current,m=current?readingProgress(current.totalPages,current.currentPage,current.readingMetrics):null;
 const refresh=()=>{page.refresh();refreshOverview();};
 const render=useCallback(({item}:{item:Book})=><ShelfRow book={item} onOpen={open}/>,[open]);
 const header=<View style={{gap:16,marginBottom:14}}>
  <Header title="Minha estante" subtitle={'Olá, '+(user?.name??'leitor')}/>
  <SyncStatus/>
  {current&&m?<Card><Text accessibilityRole="header" style={styles.section}>Continuar lendo</Text><View style={[styles.hero,compact&&{flexDirection:'column'}]}><BookCover book={current} size="M" style={styles.heroCover}/><View style={{flex:1,minWidth:0,width:compact?'100%':undefined,gap:8}}><Text style={styles.bookTitle}>{current.title}</Text><Text style={ui.muted}>{current.author}</Text><Text style={styles.meta}>{m.position} de {m.total} páginas · {m.displayPercent}%</Text><ProgressBar value={m.percentage}/></View></View>
  <Button label="Registrar leitura" icon="bookmark-outline" onPress={()=>router.push({pathname:'/create-session',params:{bookId:String(current.id),totalPages:String(current.totalPages),currentPage:String(m.position),title:current.title}})}/><Button label="Ver detalhes" variant="ghost" onPress={()=>open(current.id)}/></Card>:!overview&&!overviewError?<Skeleton label="Carregando resumo" rows={1}/>:null}
  {overviewError&&<RequestError retry={refreshOverview} message={'Não foi possível atualizar o resumo. '+overviewError}/>}
  {overview&&<><View style={ui.row}><View style={styles.stat}><Text style={styles.statValue}>{overview.stats.reading}</Text><Text style={ui.muted}>Em leitura</Text></View><View style={styles.stat}><Text style={styles.statValue}>{overview.stats.pagesRead}</Text><Text style={ui.muted}>Páginas lidas</Text></View></View><Text style={ui.muted}>{overview.stats.books} livros · {overview.stats.uniquePagesRead} páginas únicas</Text><StreakWidget streakData={calculateStreak(overview.dates,today)} today={today}/></>}
  {compact?<><Header title="Seus livros"/><Button label="Adicionar" icon="add" onPress={add}/></>:<Header title="Seus livros" right={<Button label="Adicionar" icon="add" onPress={add}/>}/>}
  <Field label="Buscar na estante" placeholder="Título ou autor" value={search} onChangeText={setSearch} maxLength={120}/>
  <View style={ui.row}>{shelfFilters.map(([name,value])=><Chip key={value} label={name} selected={status===value} onPress={()=>setStatus(value)}/>)}</View>
  {page.error&&page.items.length>0&&<Notice error text={'Dados anteriores. '+page.error}/>}
 </View>;
 return <SafeAreaView edges={['top','left','right']} style={ui.screen}><FlatList data={page.items} keyExtractor={b=>String(b.id)} renderItem={render} contentContainerStyle={ui.body} keyboardShouldPersistTaps="handled"
 initialNumToRender={8} maxToRenderPerBatch={8} windowSize={7} refreshControl={<RefreshControl refreshing={page.loading&&page.items.length>0} onRefresh={refresh} tintColor={palette.accent} colors={[palette.accent]}/>}
 ListHeaderComponent={header} ListEmptyComponent={page.loading?<Skeleton label="Carregando estante"/>:page.error?<RequestError message={page.error} retry={refresh} back={()=>void signOut()} backLabel="Sair da conta"/>:<EmptyState title={search||status?'Nenhum livro encontrado':'Sua estante está vazia'} description={search||status?'Tente outro filtro ou pesquisa.':'Adicione um livro para começar.'} action={<Button label={search||status?'Limpar filtros':'Adicionar livro'} onPress={search||status?()=>{setSearch('');setStatus('');}:add}/>} />}
 ListFooterComponent={page.cursor?<Button label="Carregar mais livros" variant="secondary" busy={page.loading} onPress={page.more}/>:null}/></SafeAreaView>;
}
const styles=StyleSheet.create({hero:{flexDirection:'row',gap:16,alignItems:'center'},heroCover:{width:94,height:134,borderRadius:10},row:{flexDirection:'row',padding:14,gap:14,marginBottom:12,alignItems:'center',backgroundColor:palette.surface,borderRadius:16},cover:{width:64,height:92,borderRadius:9},bookTitle:{color:palette.text,fontSize:17,fontWeight:'700'},meta:{color:palette.secondary,fontSize:13},section:{color:palette.text,fontSize:19,fontWeight:'700'},stat:{flexGrow:1,flexBasis:'44%',minWidth:110,padding:13,backgroundColor:palette.surface,borderRadius:14},statValue:{fontSize:24,color:palette.accent,fontWeight:'800'}});
