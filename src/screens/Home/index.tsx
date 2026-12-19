import React,{useState,useCallback,useRef} from 'react';
import { View,Text,FlatList,TouchableOpacity,Image,ActivityIndicator,RefreshControl,StatusBar,AppState,useWindowDimensions } from 'react-native';
import { useRouter,useFocusEffect } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import api from '../../services/api';
import { LatestRequest } from '../../services/latestRequest';
import { RequestError } from '../../../components/RequestError';
import { ProgressRing } from '../../../components/ProgressRing';
import { useSession } from '../../auth/SessionProvider';
import { civilToday,ReadingMetrics } from '../../services/readingRules';
import { calculateStreak } from '../../services/streakService';
import { readingProgress } from '../../services/progressPresentation';
import { StreakWidget } from '../../../components/StreakWidget';
import { useCursorPage } from '../../services/useCursorPage';
import { SyncStatus } from '../../offline/SyncStatus';
import { useSync } from '../../offline/SyncProvider';
import { styles,getCoverGradient,Colors } from './styles';

interface Book {id:number;title:string;author:string;totalPages:number;currentPage:number;readingMetrics:ReadingMetrics;status:string;coverUrl:string|null;sessions?:{readAt:string}[]}
function Cover({book}:{book:Book}){
  const [failed,setFailed]=useState(false);
  return book.coverUrl&&!failed?<Image source={{uri:book.coverUrl}} style={styles.cover} onError={()=>setFailed(true)} accessibilityIgnoresInvertColors accessible={false}/>
    :<View style={[styles.cover,{backgroundColor:getCoverGradient(book.title)[0],alignItems:'center',justifyContent:'center'}]}><Ionicons name="book-outline" size={28} color={Colors.textSecondary}/></View>;
}
function statusLabel(status:string){return status==='finished'||status==='finalizado'?'Finalizado':status==='reading'||status==='lendo'?'Lendo':status==='paused'?'Pausado':'Na fila';}
export function HomeScreen(){
  const router=useRouter(),{user,signOut}=useSession(),{width,fontScale}=useWindowDimensions();
  const page=useCursorPage<Book>('/books/page'),books=page.items,{items:pending}=useSync();
  const [today,setToday]=useState(civilToday),[overview,setOverview]=useState<{stats:{books:number;reading:number;pagesRead:number;uniquePagesRead:number};dates:string[]}|null>(null),[overviewError,setOverviewError]=useState<string|null>(null);
  const gate=useRef(new LatestRequest<{stats:{books:number;reading:number;pagesRead:number;uniquePagesRead:number};dates:string[]}>()).current;
  const refreshOverview=useCallback(()=>gate.run(async signal=>{
    const [stats,streak]=await Promise.all([api.get<{books:number;reading:number;pagesRead:number;uniquePagesRead:number}>('/books/stats',{signal}),api.get<{readDates:string[]}>('/sessions/streak',{signal})]);
    return {stats:stats.data,dates:streak.data.readDates};
  },state=>{if(state.status==='success'){setOverview(state.data);setOverviewError(null);}else if(state.status==='error')setOverviewError(state.message);}),[gate]);
  useFocusEffect(useCallback(()=>{
    setToday(civilToday());refreshOverview();
    const timer=setInterval(()=>setToday(civilToday()),60000);
    const sub=AppState.addEventListener('change',state=>{if(state==='active'){setToday(civilToday());refreshOverview();}});
    return()=>{gate.cancel();clearInterval(timer);sub.remove();};
  },[gate,refreshOverview]));
  // After the queue drains, refresh server-confirmed metrics and shelf page.
  const prior=useRef(pending.length);
  React.useEffect(()=>{if(prior.current>pending.length){page.refresh();refreshOverview();}prior.current=pending.length;},[pending.length]);
  const streak=calculateStreak(overview?.dates??[],today),stats=overview?.stats,compact=width<360||fontScale>=1.3;
  const fetchBooks=()=>{page.refresh();refreshOverview();};
  return <SafeAreaView edges={['top','left','right']} style={styles.container}>
    <StatusBar barStyle="light-content"/>
    {page.loading&&!books.length?<View style={styles.loadingScreen}><ActivityIndicator accessibilityLabel="Carregando estante" size="large" color={Colors.accent}/></View>
    :page.error&&!books.length?<View style={styles.loadingScreen}><RequestError message={page.error} retry={fetchBooks} back={()=>void signOut()} backLabel="Sair da conta"/></View>
    :<FlatList data={books} keyExtractor={b=>String(b.id)} showsVerticalScrollIndicator={false}
      contentContainerStyle={styles.list} refreshControl={<RefreshControl refreshing={page.loading&&books.length>0} onRefresh={fetchBooks} tintColor={Colors.accent} colors={[Colors.accent]}/>}
      ListHeaderComponent={<View>
        <View style={styles.heading}><View style={{flex:1,minWidth:0}}><Text style={styles.greeting}>Olá, {user?.name||'leitor'}</Text><Text accessibilityRole="header" style={styles.title}>Sua estante</Text></View>
          <TouchableOpacity accessibilityRole="button" accessibilityLabel="Adicionar livro" onPress={()=>router.push('/create-book')} style={styles.add}><Ionicons name="add" size={24} color={Colors.background}/><Text style={styles.addText}>Livro</Text></TouchableOpacity>
        </View>
        <SyncStatus/>{page.error&&books.length>0&&<Text style={{color:Colors.textSecondary}}>Dados anteriores. {page.error}</Text>}
        {overviewError?<RequestError message={overviewError} retry={refreshOverview}/>:overview?<StreakWidget streakData={streak} today={today}/>:<ActivityIndicator color={Colors.accent}/> }
        {stats&&<View style={styles.stats}>
          {[{label:'Livros',value:stats.books},{label:'Lendo',value:stats.reading},{label:'Páginas lidas',value:stats.pagesRead},{label:'Páginas únicas',value:stats.uniquePagesRead}].map(stat=><View key={stat.label} style={[styles.statCard,compact&&{flexBasis:'100%'}]}><Text style={styles.statValue}>{stat.value}</Text><Text style={styles.statLabel}>{stat.label}</Text></View>)}
        </View>}
        <Text accessibilityRole="header" style={styles.sectionTitle}>Seus livros</Text>
      </View>}
      renderItem={({item})=>{
        const m=readingProgress(item.totalPages,item.currentPage,item.readingMetrics),status=statusLabel(item.status);
        return <TouchableOpacity activeOpacity={0.85} style={styles.card} accessibilityRole="button"
          accessibilityLabel={item.title+', '+item.author+', '+status+', '+m.displayPercent+' por cento da posição de leitura'} accessibilityHint="Abre detalhes do livro"
          onPress={()=>router.push({pathname:'/book/[id]',params:{id:String(item.id)}})}>
          <Cover key={item.coverUrl??item.id} book={item}/>
          <View style={styles.bookInfo}><Text style={styles.bookTitle}>{item.title}</Text><Text style={styles.bookAuthor}>{item.author}</Text>
            <Text style={[styles.status,item.status==='finished'&&{color:Colors.success}]}>{status}</Text><Text style={styles.progressText}>{m.position} de {m.total} páginas</Text></View>
          <ProgressRing percentage={m.percentage} size={52}/>
        </TouchableOpacity>;
      }}
      ListFooterComponent={page.cursor?<View>{page.error&&<Text style={{color:Colors.textSecondary}}>{page.error}</Text>}<TouchableOpacity accessibilityRole="button" disabled={page.loading} onPress={page.more} style={[styles.add,{alignSelf:'center'}]}><Text style={styles.addText}>{page.loading?'Carregando...':'Carregar mais livros'}</Text></TouchableOpacity></View>:null}
      ListEmptyComponent={<View style={styles.empty}><Ionicons name="book-outline" size={42} color={Colors.textSecondary}/><Text style={styles.emptyTitle}>Sua estante está vazia</Text><Text style={styles.emptySubtitle}>Adicione seu primeiro livro pelo catálogo ou cadastro manual.</Text></View>}
    />}
  </SafeAreaView>;
}
