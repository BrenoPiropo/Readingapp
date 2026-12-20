import {Button,Header,Skeleton,ProgressBar} from '@/components/ui';
import { socialEnabled } from '@/src/features/social/scope';
import React,{useState,useCallback,useRef} from 'react';
import { View,Text,Pressable,ScrollView,ActivityIndicator,RefreshControl,Alert,StatusBar,StyleSheet,useWindowDimensions } from 'react-native';
import { useLocalSearchParams,useRouter,useFocusEffect } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import api from '../../services/api';
import { LatestRequest } from '../../services/latestRequest';
import { contentError,deletionNotice } from '../../services/contentRules';
import { ReadingMetrics,displayCivilDate,sessionPages,parsePage } from '../../services/readingRules';
import { readingProgress } from '../../services/progressPresentation';
import { HistorySession,HistoryInsight,orderInsights,validateHistoryFilters,insightSessionLabel } from '../../services/historyPresentation';
import { backOrReplace } from '../../services/navigation';
import { RequestError } from '../../../components/RequestError';
import { BookCover } from '../../../components/BookCover';
import { ProgressRing } from '../../../components/ProgressRing';
import { HistoryFilterFields } from '../../../components/HistoryFilterFields';
import { useCursorPage } from '../../services/useCursorPage';
import { useSession } from '../../auth/SessionProvider';
import { rememberBook,rememberSessions,canUseOffline } from '../../offline/readingCache';
import {cacheRead,cacheWrite} from '../../offline/persistentCache';
import { useSync } from '../../offline/SyncProvider';
import { SyncStatus } from '../../offline/SyncStatus';
import { palette,TOUCH_TARGET } from '../../theme/tokens';

interface BookDetails {id:number;title:string;author:string;totalPages:number;currentPage:number;readingMetrics:ReadingMetrics;status:string;coverUrl:string|null;isbn?:string|null;editionKey?:string|null;sessionCount:number;insightCount:number;review:{id:number;rating:number;content:string;isPublic?:boolean}|null}
type Tab='overview'|'review'|'insights'|'sessions';
function Cover({book}:{book:BookDetails}){
  return <BookCover book={book} style={styles.cover} size="M"/>;
}
function Action({label,onPress,danger=false,disabled=false}:{label:string;onPress:()=>void;danger?:boolean;disabled?:boolean}){
  return <Pressable accessibilityRole="button" accessibilityState={{disabled}} disabled={disabled} onPress={onPress} style={[styles.action,disabled&&{opacity:0.5},danger&&{borderColor:'#7F1D1D'}]}>
    <Text style={[styles.actionText,danger&&{color:palette.danger}]}>{label}</Text>
  </Pressable>;
}
export function BookDetailsScreen(){
  const params=useLocalSearchParams(),id=parsePage(params.id),router=useRouter(),{width,fontScale}=useWindowDimensions(),{user}=useSession();
  const {confirmedRevision}=useSync();
  const [book,setBook]=useState<BookDetails|null>(null),[loading,setLoading]=useState(true),[refreshing,setRefreshing]=useState(false),[error,setError]=useState<string|null>(null);
  const [activeTab,setActiveTab]=useState<Tab>(params.tab==='sessions'?'sessions':params.tab==='insights'?'insights':params.tab==='review'?'review':'overview');
  const [date,setDate]=useState(''),[page,setPage]=useState(''),[deletingData,setDeletingData]=useState(false);
  const gate=useRef(new LatestRequest<BookDetails>()).current,deleting=useRef(false),loadedId=useRef<number|null>(null);
  const filters=validateHistoryFilters(date,page,book?.totalPages??0);
  const valid=!!book&&filters.ok;
  const query=filters.ok?[(filters.date?'date='+encodeURIComponent(filters.date):''),(filters.page?'page='+filters.page:'')].filter(Boolean).join('&'):'';
  const sessionPage=useCursorPage<HistorySession>('/sessions/book/'+id+'/page'+(query?'?'+query:''),valid&&activeTab==='sessions',confirmedRevision);
  const notePage=useCursorPage<HistoryInsight>('/insights/book/'+id+'/page',!!book&&activeTab==='insights',confirmedRevision);
  React.useEffect(()=>{if(user&&book){rememberBook(user.id,book);rememberSessions(user.id,book.id,sessionPage.items);}},[user,book,sessionPage.items]);
  const back=()=>backOrReplace(router);
  const fetchDetails=useCallback(()=>{
    if(id===null){setError('Identificador do livro inválido.');setLoading(false);return;}
    gate.run(async signal=>{try{const result=(await api.get<BookDetails>('/books/'+id+'/summary',{signal})).data;if(user&&!signal.aborted)void cacheWrite(user.id,'book:'+id,result).catch(()=>{});return result;}catch(e){if(user&&!signal.aborted&&canUseOffline(e)){const cached=await cacheRead<BookDetails>(user.id,'book:'+id).catch(()=>null);if(cached&&!signal.aborted){setBook(cached);loadedId.current=id;}}if(!signal.aborted&&!canUseOffline(e))setBook(null);throw e;}},state=>{
      if(state.status==='loading'){setError(null);if(loadedId.current!==id){setLoading(true);setBook(null);}else setRefreshing(true);return;}
      setLoading(false);setRefreshing(false);
      if(state.status==='error'){setError(state.message);return;}
      if(state.data.id!==id){setBook(null);setError('O livro retornado não corresponde ao solicitado.');return;}
      loadedId.current=id;setBook(state.data);
    });
  },[id,gate,user]);
  useFocusEffect(useCallback(()=>{fetchDetails();return()=>gate.cancel();},[fetchDetails,gate,confirmedRevision]));
  const remove=(path:string,kind:'book'|'session'|'review',exit=false)=>{
    if(deleting.current)return;
    const {title,message}=deletionNotice(kind);
    Alert.alert(title,message,[{text:'Cancelar',style:'cancel'},{text:'Excluir',style:'destructive',onPress:async()=>{
      if(deleting.current)return;deleting.current=true;setDeletingData(true);
      try{await api.delete(path);if(exit)back();else {fetchDetails();sessionPage.refresh();notePage.refresh();}}
      catch(e){Alert.alert('Erro ao excluir',contentError(e));}
      finally{deleting.current=false;setDeletingData(false);}
    }}]);
  };
  const shareReview=(review:{id:number;isPublic?:boolean})=>{
    const publish=!review.isPublic;
    Alert.alert(publish?'Publicar resenha?':'Tornar privada?',publish?'Seu nome, livro e resenha ficarao visiveis na comunidade.':'A resenha sera retirada da comunidade.',[{text:'Cancelar'},{text:'Confirmar',onPress:async()=>{try{await api.patch('/reviews/'+review.id+'/visibility',{isPublic:publish});fetchDetails();}catch(e){Alert.alert('Erro',contentError(e));}}}]);
  };
  const tabLabels:{key:Tab;label:string}[]=[{key:'overview',label:'Visão geral'},{key:'sessions',label:'Histórico'},{key:'insights',label:'Anotações'},{key:'review',label:'Resenha'}];
  const compact=width<360||fontScale>=1.3;
  return <SafeAreaView style={styles.screen} edges={['top','bottom','left','right']}>
    <StatusBar barStyle="light-content"/>
    <View style={{padding:16}}><Header title="Meu livro" onBack={back} right={book&&!error?<Button label="Opções" variant="ghost" onPress={()=>Alert.alert('Opções do livro',book.title,[{text:'Editar livro',onPress:()=>router.push({pathname:'/edit-book',params:{id:String(book.id)}})},{text:'Excluir livro',style:'destructive',onPress:()=>remove('/books/'+book.id,'book',true)},{text:'Cancelar',style:'cancel'}])}/>:undefined}/></View>
    {loading?<Skeleton label="Carregando livro"/>
      :!book?<View style={styles.center}><RequestError message={error??'Livro não encontrado.'} retry={fetchDetails} back={back}/></View>
      :(()=>{
      const m=readingProgress(book.totalPages,book.currentPage,book.readingMetrics),sessions=sessionPage.items,insights=notePage.items;
      const filtered=filters.ok?sessions:[];
      const toInsights=(sessionId?:number)=>router.push({pathname:'/book-insights',params:{bookId:String(book.id),...(sessionId!==undefined?{sessionId:String(sessionId)}:{})}});
      const addInsight=(sessionId?:number)=>router.push({pathname:'/create-insight',params:{bookId:String(book.id),...(sessionId!==undefined?{sessionId:String(sessionId)}:{})}});
      return <ScrollView keyboardShouldPersistTaps="handled" refreshControl={<RefreshControl refreshing={refreshing} onRefresh={fetchDetails} tintColor={palette.accent}/>} contentContainerStyle={styles.body}>
        <SyncStatus/>{error&&<Text accessibilityRole="alert" style={styles.subtitle}>Dados anteriores. Sem atualização: {error}</Text>}<View style={styles.hero}>
          <Cover key={book.coverUrl??book.id} book={book}/>
          <Text accessibilityRole="header" style={styles.title}>{book.title}</Text><Text style={styles.subtitle}>{book.author}</Text>
          <View style={{width:"100%",gap:6}}><Text style={{color:palette.accent,fontSize:25,fontWeight:"800",textAlign:"center"}}>{m.displayPercent}%</Text><ProgressBar value={m.percentage}/></View>
          <Text style={styles.subtitle}>Posição: {m.position} de {m.total} páginas · {m.remaining} até o fim</Text>
          <View style={styles.metrics}><Text style={styles.metricText}>{m.pagesRead} páginas lidas</Text><Text style={styles.metricText}>{m.uniquePagesRead} únicas</Text><Text style={styles.metricText}>{m.unreadPages} não registradas</Text></View>
        </View>
        <View style={[styles.actions,compact&&styles.column]}>
          <View style={{width:"100%"}}><Button label="Registrar leitura" icon="bookmark-outline" onPress={()=>{setActiveTab('sessions');router.push({pathname:'/create-session',params:{bookId:String(book.id),totalPages:String(book.totalPages),currentPage:String(m.position),title:book.title}});}}/></View>
          <Action label="Nova anotação" onPress={()=>{setActiveTab('insights');addInsight();}}/>
          <Action label={book.review?'Editar resenha':'Avaliar livro'} onPress={()=>{setActiveTab('review');router.push({pathname:'/create-review',params:{bookId:String(book.id)}});}}/>
        </View>
        <View style={[styles.actions,compact&&styles.column]}>
          {tabLabels.map(tab=><Pressable accessibilityRole="tab" accessibilityState={{selected:activeTab===tab.key}} onPress={()=>setActiveTab(tab.key)} key={tab.key} style={[styles.tab,activeTab===tab.key&&styles.tabActive]}>
            <Text style={{color:activeTab===tab.key?palette.accent:palette.secondary,fontWeight:'700'}}>{tab.label}</Text></Pressable>)}
        </View>
        {activeTab==='overview'&&<View style={styles.card}><Text style={styles.text}>Histórico: {book.sessionCount} sessões</Text><Text style={styles.text}>Anotações: {book.insightCount}</Text><Text style={styles.subtitle}>Acompanhe sua evolução nas abas acima.</Text></View>}
        {activeTab==='review'&&(book.review?<View style={styles.card}><Text accessibilityLabel={'Nota '+book.review.rating+' de 5'} style={styles.rating}>{book.review.rating}/5 {'★'.repeat(Math.max(0,Math.min(5,Math.trunc(book.review.rating))))}</Text>
          <Text style={styles.text}>{book.review.content}</Text>{(socialEnabled||book.review.isPublic)&&<Action label={book.review.isPublic?"Tornar resenha privada":"Publicar resenha"} onPress={()=>shareReview(book.review!)}/>}<Action label="Excluir resenha" danger disabled={deletingData} onPress={()=>remove('/reviews/'+book.review!.id,'review')}/></View>
          :<Text style={styles.empty}>Você ainda não avaliou este livro.</Text>)}
        {activeTab==='insights'&&<>
          {notePage.loading&&<Skeleton rows={2} label="Carregando anotações"/>}{notePage.error&&<RequestError message={notePage.error} retry={notePage.refresh}/>}
          {orderInsights(insights).slice(0,3).map(i=><View key={i.id} style={styles.card}><Text style={styles.text}>{i.content}</Text>
            <Text style={styles.subtitle}>{i.page!=null?'Página '+i.page+' · ':''}{insightSessionLabel(i,sessions).replace(/^Sessão #\d+ · /,"Leitura · ").replace(/^Sessão #\d+ indisponível$/,"Leitura indisponível")}</Text></View>)}
          {!book.insightCount?<Text style={styles.empty}>Nenhuma anotação registrada.</Text>:<Action label={'Ver anotações ('+book.insightCount+')'} onPress={()=>toInsights()}/>}
        </>}
        {activeTab==='sessions'&&<>
          <HistoryFilterFields date={date} page={page} setDate={setDate} setPage={setPage} error={!filters.ok?filters.error:undefined}/>
          {sessionPage.error&&<RequestError message={sessionPage.error} retry={sessionPage.refresh}/>}
          {sessionPage.loading&&<Skeleton rows={2} label="Carregando histórico"/>}
          {filters.ok&&filtered.map(session=><View key={session.id} style={styles.card}>
            <Text accessibilityRole="header" style={styles.sessionDate}>{displayCivilDate(session.readAt)}</Text>
            <Text style={styles.text}>Pág. {Math.max(1,session.startPage)} a {session.endPage} · +{sessionPages(session.startPage,session.endPage,book.totalPages)} pág.</Text>
            <View style={[styles.actions,compact&&styles.column]}>
              <Action label="Editar sessão" onPress={()=>router.push({pathname:'/create-session',params:{bookId:String(book.id),totalPages:String(book.totalPages),title:book.title,sessionId:String(session.id)}})}/><Action label="Anotar" onPress={()=>addInsight(session.id)}/>
              <Action label='Anotações' onPress={()=>toInsights(session.id)}/>
              <Action label="Excluir sessão" danger disabled={deletingData} onPress={()=>remove('/sessions/'+session.id,'session')}/>
            </View>
          </View>)}
          {filters.ok&&sessionPage.cursor&&<Action label="Carregar mais sessões" onPress={sessionPage.more} disabled={sessionPage.loading}/>}
          {filters.ok&&!filtered.length&&!sessionPage.loading&&<Text style={styles.empty}>{book.sessionCount?'Nenhuma sessão corresponde aos filtros.':'Nenhuma sessão registrada.'}</Text>}
        </>}

      </ScrollView>;
    })()}
  </SafeAreaView>;
}
const styles=StyleSheet.create({
  screen:{flex:1,backgroundColor:palette.background},header:{paddingHorizontal:16,paddingVertical:8,flexDirection:'row',alignItems:'center',gap:8},headerTitle:{color:palette.text,fontWeight:'700',fontSize:17,flex:1,textAlign:'center'},center:{flex:1,justifyContent:'center',alignItems:'center'},
  body:{padding:16,paddingBottom:24,gap:14},hero:{backgroundColor:palette.surface,padding:18,borderRadius:20,borderWidth:1,borderColor:palette.border,alignItems:'center',gap:12},cover:{width:104,height:146,borderRadius:10,backgroundColor:palette.surfaceRaised},title:{color:palette.text,fontSize:24,fontWeight:'800',textAlign:'center'},subtitle:{color:palette.muted,fontSize:14,textAlign:'center'},metrics:{flexDirection:'row',flexWrap:'wrap',gap:8,justifyContent:'center'},metricText:{color:palette.secondary,fontSize:13,backgroundColor:palette.background,borderRadius:8,padding:8},
  actions:{flexDirection:'row',flexWrap:'wrap',gap:8},column:{flexDirection:'column'},action:{minHeight:TOUCH_TARGET,justifyContent:'center',alignItems:'center',paddingVertical:10,paddingHorizontal:12,borderRadius:12,borderColor:palette.border,borderWidth:1,backgroundColor:palette.surface,flexGrow:1},actionText:{color:palette.accent,fontSize:14,fontWeight:'600',textAlign:'center'},tab:{minHeight:TOUCH_TARGET,flexGrow:1,alignItems:'center',justifyContent:'center',padding:10,backgroundColor:palette.surface,borderRadius:10,borderWidth:1,borderColor:palette.border},tabActive:{borderColor:palette.accent,backgroundColor:'#123047'},
  card:{backgroundColor:palette.surface,padding:16,borderRadius:14,borderWidth:1,borderColor:palette.border,gap:12},text:{color:palette.text,fontSize:15,lineHeight:23},rating:{color:palette.warning,fontSize:19,fontWeight:'700'},sessionDate:{fontSize:16,fontWeight:'700',color:palette.text},empty:{color:palette.muted,textAlign:'center',paddingVertical:16}
});
