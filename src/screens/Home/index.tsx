import React,{useCallback,useState} from 'react';
import {AppState,Pressable,RefreshControl,ScrollView,StyleSheet,Text,View,useWindowDimensions} from 'react-native';
import {useFocusEffect,useRouter} from 'expo-router';
import {SafeAreaView} from 'react-native-safe-area-context';
import {BookCover} from '@/components/BookCover';
import {ReadingGoals} from '@/components/ReadingGoals';
import {StreakWidget} from '@/components/StreakWidget';
import {Button,Card,Header,Notice,ProgressBar,Skeleton,useBody,useUI} from '@/components/ui';
import {usePalette,useThemedStyles} from '@/src/theme/AppThemeProvider';
import type {Palette} from '@/src/theme/tokens';
import {fonts} from '@/src/theme/tokens';
import {layoutMetrics} from '@/src/theme/responsive';
import {useSession} from '@/src/auth/SessionProvider';
import {useSync} from '@/src/offline/SyncProvider';
import {SyncStatus} from '@/src/offline/SyncStatus';
import {civilToday} from '@/src/services/readingRules';
import {calculateStreak} from '@/src/services/streakService';
import {readingProgress} from '@/src/services/progressPresentation';
import {loadCurrentReading,loadReadingDates} from '@/src/services/readingDashboard';
import {useFocusedReading} from '@/src/services/useFocusedReading';
import {MotionView} from '@/src/theme/MotionView';
import {ReadingOnboarding} from './ReadingOnboarding';

export function HomeScreen(){
  const palette=usePalette(),styles=useThemedStyles(makeStyles),ui=useUI(),body=useBody(),router=useRouter(),{user}=useSession(),{confirmedRevision}=useSync();
  const {width,fontScale}=useWindowDimensions(),compact=layoutMetrics(width,fontScale).compact;
  const current=useFocusedReading(loadCurrentReading,confirmedRevision),streak=useFocusedReading(loadReadingDates,confirmedRevision);
  const [today,setToday]=useState(civilToday),[goalsRefresh,setGoalsRefresh]=useState(0);
  useFocusEffect(useCallback(()=>{
    setToday(civilToday());const timer=setInterval(()=>setToday(civilToday()),60000);
    const sub=AppState.addEventListener('change',s=>{if(s==='active')setToday(civilToday());});
    return()=>{clearInterval(timer);sub.remove();};
  },[]));
  const book=current.data,progress=book?readingProgress(book.totalPages,book.currentPage,book.readingMetrics):null;
  const refresh=()=>{current.refresh();streak.refresh();setGoalsRefresh(v=>v+1);};
  return <SafeAreaView style={ui.screen} edges={['top','left','right']}><ScrollView contentContainerStyle={body} refreshControl={<RefreshControl refreshing={(current.loading&&current.data!==undefined)||(streak.loading&&streak.data!==undefined)} onRefresh={refresh} tintColor={palette.accent} colors={[palette.accent]}/> }>
    <Header title={'Olá, '+(user?.name?.split(/\s+/)[0]||'leitor')} subtitle="Sua leitura de hoje"/>
    <SyncStatus/>
    <ReadingOnboarding key={user?.id} userId={user?.id}/>
    <MotionView>{book&&progress?<Card>
      <View style={styles.cardHeader}><Text accessibilityRole="header" style={[styles.section,{flexShrink:1}]}>Continuar lendo</Text><Pressable accessibilityRole="button" accessibilityLabel="Ver detalhes do livro" onPress={()=>router.push({pathname:'/book/[id]',params:{id:String(book.id)}})} style={styles.detailLink}><Text style={styles.link}>Detalhes →</Text></Pressable></View>
      <View style={[styles.hero,compact&&{flexDirection:'column'}]}><BookCover book={book} size="M" style={styles.cover}/><View style={{flex:compact?undefined:1,width:compact?'100%':undefined,minWidth:0,gap:8}}>
        <Text style={styles.bookTitle}>{book.title}</Text><Text style={ui.muted}>{book.author}</Text><Text style={styles.meta}>{progress.position} de {progress.total} páginas · {progress.displayPercent}%</Text><ProgressBar value={progress.percentage}/>
      </View></View>
      {!!current.error&&<Notice error text={'Dados anteriores. '+current.error}/>}
      <Button label="Registrar leitura" icon="bookmark-outline" onPress={()=>router.push({pathname:'/create-session',params:{bookId:String(book.id),totalPages:String(book.totalPages),currentPage:String(progress.position),title:book.title}})}/>
    </Card>:current.loading?<Skeleton label="Carregando leitura atual" rows={1}/>:<Card>
      <Text accessibilityRole="header" style={styles.section}>Sua próxima leitura</Text>
      {current.error?<><Notice error text={current.error}/><Button label="Tentar novamente" variant="secondary" onPress={current.refresh}/></>:<Text style={ui.muted}>Escolha um livro da sua estante para começar a registrar a leitura.</Text>}
      <Button label="Ver estante" icon="library-outline" onPress={()=>router.navigate('/shelf')}/>
    </Card>}</MotionView>
    <MotionView delay={40}><ReadingGoals key={user?.id} mode="daily" revision={confirmedRevision} refreshVersion={goalsRefresh} onViewAll={()=>router.push('/reading-goals')}/></MotionView>
    <MotionView delay={80}>{streak.data!==undefined?<><StreakWidget streakData={calculateStreak(streak.data,today)} today={today}/>{!!streak.error&&<Notice error text={'Sequência anterior. '+streak.error}/>}</>:streak.loading?<Skeleton label="Carregando sequência" rows={1}/>:<Card><Text accessibilityRole="header" style={styles.section}>Sequência de leitura</Text><Notice error text={streak.error??'Não foi possível consultar sua sequência.'}/><Button label="Tentar novamente" variant="secondary" onPress={streak.refresh}/></Card>}</MotionView>
  </ScrollView></SafeAreaView>;
}
const makeStyles=(p:Palette)=>StyleSheet.create({cardHeader:{flexDirection:'row',alignItems:'center',justifyContent:'space-between',flexWrap:'wrap',gap:4},detailLink:{minHeight:48,justifyContent:'center',paddingHorizontal:4},link:{color:p.accent,fontWeight:'700',fontSize:13},hero:{flexDirection:'row',gap:14,alignItems:'center'},cover:{width:88,height:128,borderRadius:6},section:{color:p.text,fontSize:20,fontFamily:fonts.heading},bookTitle:{color:p.text,fontSize:20,fontFamily:fonts.heading},meta:{color:p.secondary,fontSize:13}});
