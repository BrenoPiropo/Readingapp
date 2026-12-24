import React,{useCallback,useEffect,useRef,useState} from 'react';
import {Alert,FlatList,StyleSheet,Text,View} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import {useRouter} from 'expo-router';
import {Ionicons} from '@expo/vector-icons';
import {Button,Card,Header,Notice,Skeleton,useBody,useUI} from '@/components/ui';
import {usePalette,useThemedStyles} from '@/src/theme/AppThemeProvider';
import {fonts,Palette} from '@/src/theme/tokens';
import {MotionView} from '@/src/theme/MotionView';
import {getCurrentUser,useSession} from '@/src/auth/SessionProvider';
import {useSync} from '@/src/offline/SyncProvider';
import {useFocusedReading} from '@/src/services/useFocusedReading';
import {requestError} from '@/src/services/latestRequest';
import {backOrReplace} from '@/src/services/navigation';
import api from '@/src/services/api';
import {ReaderAvatar,ReaderLink} from '@/src/features/social/components/ClubIdentity';
import {ClubSegment} from '@/src/features/social/components/ClubUI';

type RankRow={id:number;name:string;pages:number;position:number;avatarUrl?:string|null};
type Period='all_time'|'weekly'|'monthly';
type Ranking={metric:'unique_pages';period:Period;rows:RankRow[];me:{participating:boolean;pages:number;position:number|null}};
const periods:{value:Period;label:string}[]=[{value:'weekly',label:'Semana'},{value:'monthly',label:'Mês'},{value:'all_time',label:'Geral'}];
const number=(n:number)=>n.toLocaleString('pt-BR');

export default function Leaderboard(){
 const p=usePalette(),styles=useThemedStyles(makeStyles),ui=useUI(),body=useBody(),router=useRouter(),{user}=useSession(),{confirmedRevision}=useSync();
 const [period,setPeriod]=useState<Period>('all_time');
 const loadRanking=useCallback(async(signal:AbortSignal)=>(await api.get<Ranking>('/gamification/reading-ranking',{params:{limit:100,period},signal})).data,[period]);
 const result=useFocusedReading(loadRanking,confirmedRevision),[busy,setBusy]=useState(false),[error,setError]=useState<string|null>(null),[override,setOverride]=useState<boolean|undefined>();
 const lock=useRef(false),data=result.data?.period===period?result.data:undefined;
 useEffect(()=>{setOverride(undefined);},[data]);
 useEffect(()=>{setOverride(undefined);setError(null);},[user?.id]);
 const participating=override??data?.me.participating??false;
 const rows=(data?.rows??[]).filter(r=>participating||r.id!==user?.id);
 const position=participating?data?.me.position:null;
 async function setParticipation(next:boolean){
  const id=user?.id;if(!id||lock.current||getCurrentUser()?.id!==id)return;
  lock.current=true;setBusy(true);setError(null);
  try{await api.patch('/gamification/reading-ranking/participation',{participating:next});if(getCurrentUser()?.id===id){setOverride(next);result.refresh();}}
  catch(e){if(getCurrentUser()?.id===id)setError(requestError(e));}
  finally{lock.current=false;setBusy(false);}
 }
 function toggle(){
  if(participating){void setParticipation(false);return;}
  Alert.alert('Participar do ranking global?','Seu nome, foto e bio (se cadastradas), total de páginas únicas lidas e posição ficarão visíveis aos leitores autenticados. Sua estante e metas só aparecem se você autorizar nas configurações do perfil. E-mail, resenhas e anotações privadas não são exibidos. Você pode sair a qualquer momento.',[{text:'Cancelar',style:'cancel'},{text:'Participar',onPress:()=>void setParticipation(true)}]);
 }
 return <SafeAreaView style={ui.screen}><FlatList data={rows} keyExtractor={r=>String(r.id)} contentContainerStyle={[body,{gap:10}]} refreshing={result.loading&&!!data} onRefresh={result.refresh}
  ListHeaderComponent={<View style={{gap:14,marginBottom:6}}>
   <Header title="Ranking global" subtitle="Páginas elegíveis de leitura" onBack={()=>backOrReplace(router,'/profile')}/>
   <ClubSegment label="Período do ranking" value={period} options={periods} onChange={setPeriod}/>
   <MotionView><Card>
    <View style={{flexDirection:'row',alignItems:'center',gap:10}}><View style={styles.trophy}><Ionicons name="trophy-outline" color={p.accent} size={26} accessible={false}/></View><View style={{flex:1,gap:3}}><Text style={styles.heading}>Sua leitura</Text><Text style={ui.muted}>{participating?'Você está participando':'Participação opcional'}</Text></View></View>
    {data?<View style={styles.metrics}><View style={styles.metric}><Text style={styles.value}>{position?`${number(position)}º`:'—'}</Text><Text style={ui.muted}>Posição global</Text></View><View style={styles.metric}><Text style={styles.value}>{number(data.me.pages)}</Text><Text style={ui.muted}>Páginas únicas</Text></View></View>:result.loading?<Skeleton rows={1}/>:null}
    <Text style={styles.explanation}>Páginas únicas por livro, até 500 por dia no ranking. O limite não altera seu histórico pessoal. Períodos em UTC.</Text>
    {data&&<Button label={participating?'Sair do ranking':'Participar do ranking'} icon={participating?'exit-outline':'trophy-outline'} variant={participating?'secondary':'primary'} busy={busy} disabled={result.loading||busy} onPress={toggle}/>}
    {participating&&!position&&<Text style={ui.muted}>Sua posição aparecerá após registrar uma leitura.</Text>}
   </Card></MotionView>
   {!!(error||result.error)&&<><Notice error text={error??result.error!}/><Button variant="secondary" label="Tentar novamente" onPress={result.refresh} disabled={result.loading}/></>}
   <Text accessibilityRole="header" style={styles.heading}>Classificação · Top 100</Text>
  </View>}
  ListEmptyComponent={result.loading?<Skeleton label="Carregando classificação" rows={3}/>:result.error&&!data?null:<Card><Ionicons name="book-outline" size={30} color={p.muted} accessible={false}/><Text style={styles.heading}>Ainda não há leitores classificados</Text><Text style={ui.muted}>Participe e registre suas leituras para aparecer aqui.</Text></Card>}
  renderItem={({item,index})=>{const own=item.id===user?.id;return <MotionView fadeOnly delay={Math.min(index,5)*35}><ReaderLink id={item.id} name={item.name} style={[styles.row,own&&styles.own]}>
   <View style={[styles.rank,item.position===1&&styles.first]}>{item.position===1?<Ionicons name="trophy" size={20} color={p.warning} accessible={false}/>:<Text style={styles.rankNumber}>{item.position}º</Text>}</View>
   <ReaderAvatar name={item.name} url={item.avatarUrl} size={36}/><View style={{flex:1,minWidth:0,gap:4}}><Text style={styles.reader} numberOfLines={2}>{item.name}{own?' · Você':''}</Text><Text style={ui.muted}>{number(item.pages)} páginas</Text></View>{item.position===1&&<Text style={styles.rankNumber}>1º</Text>}
  </ReaderLink></MotionView>;}}/>
 </SafeAreaView>;
}
const makeStyles=(p:Palette)=>StyleSheet.create({trophy:{width:48,height:48,borderRadius:14,backgroundColor:p.accentSoft,alignItems:'center',justifyContent:'center'},heading:{fontSize:19,fontFamily:fonts.heading,color:p.text},metrics:{flexDirection:'row',flexWrap:'wrap',gap:10},metric:{flex:1,minWidth:112,gap:5,padding:12,borderRadius:12,backgroundColor:p.background},value:{fontFamily:fonts.heading,fontSize:26,color:p.accent},explanation:{fontSize:14,lineHeight:21,color:p.secondary,fontFamily:fonts.body},row:{minHeight:70,flexDirection:'row',alignItems:'center',gap:12,borderWidth:1,borderColor:p.border,backgroundColor:p.surface,borderRadius:14,padding:12},own:{borderColor:p.accent,backgroundColor:p.accentSoft},rank:{width:46,height:46,borderRadius:14,alignItems:'center',justifyContent:'center',backgroundColor:p.background},first:{borderWidth:1,borderColor:p.warning},rankNumber:{color:p.accent,fontWeight:'700',fontSize:15},reader:{fontFamily:fonts.strong,fontSize:16,color:p.text}});
