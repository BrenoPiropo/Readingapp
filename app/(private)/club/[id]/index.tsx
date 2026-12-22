import React,{useCallback,useRef,useState} from 'react';
import {RefreshControl,ScrollView,Text,View,Pressable,StyleSheet,useWindowDimensions} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import {useFocusEffect,useLocalSearchParams,useRouter} from 'expo-router';
import {Ionicons} from '@expo/vector-icons';
import api from '@/src/services/api';
import {requestError} from '@/src/services/latestRequest';
import {useSession,getCurrentUser} from '@/src/auth/SessionProvider';
import type {ClubDetail} from '@/src/features/social/clubContracts';
import {ClubAction,ClubError,ClubLoading,useClubStyles} from '@/src/features/social/components/ClubUI';
import {ClubReadingPanel} from '@/src/features/social/components/ClubReadingPanel';
import {ClubMeetingsPanel} from '@/src/features/social/components/ClubMeetingsPanel';
import {ClubGoalsPanel,ClubManagementPanel} from '@/src/features/social/components/ClubManagementPanel';
import {ClubAvatar,ClubMeta,ClubCover} from '@/src/features/social/components/ClubIdentity';
import {ClubCoverEditor} from '@/src/features/social/components/ClubCoverEditor';
import {usePalette,useThemedStyles} from '@/src/theme/AppThemeProvider';
import type {Palette} from '@/src/theme/tokens';
import {Header} from '@/components/ui';
import {backOrReplace} from '@/src/services/navigation';

const tabs=[{key:'reading',label:'Leitura',icon:'book-outline'},{key:'goals',label:'Metas',icon:'flag-outline'},{key:'meetings',label:'Encontros',icon:'calendar-outline'},{key:'members',label:'Membros',icon:'people-outline'}] as const;
type Tab=typeof tabs[number]['key'];
export default function ClubScreen(){
 const styles=useClubStyles(),local=useThemedStyles(makeStyles),palette=usePalette(),{fontScale}=useWindowDimensions();
 const router=useRouter(),{id}=useLocalSearchParams<{id:string}>(),{user}=useSession();
 const [club,setClub]=useState<ClubDetail|null>(null),[error,setError]=useState<string|null>(null),[busy,setBusy]=useState(false),[refreshing,setRefreshing]=useState(false),[tab,setTab]=useState<Tab>('reading');
 const [showDescription,setShowDescription]=useState(false);
 const generation=useRef(0),lock=useRef(false),focused=useRef(false),owner=useRef<number|undefined>(undefined);
 const load=useCallback(async(signal?:AbortSignal)=>{
  const seq=++generation.current;setRefreshing(true);setError(null);
  if(owner.current!==user?.id){setClub(null);owner.current=user?.id;}
  try{const {data}=await api.get<ClubDetail>('/clubs/'+encodeURIComponent(id),{signal});if(seq===generation.current&&!signal?.aborted&&getCurrentUser()?.id===user?.id&&data.id===id)setClub(data);}
  catch(e){if(seq===generation.current&&!signal?.aborted&&getCurrentUser()?.id===user?.id){const status=(e as {response?:{status?:number}})?.response?.status;if(status===401||status===403||status===404)setClub(null);setError(requestError(e));}}
  finally{if(seq===generation.current&&!signal?.aborted)setRefreshing(false);}
 },[id,user?.id]);
 useFocusEffect(useCallback(()=>{focused.current=true;const controller=new AbortController();void load(controller.signal);return()=>{focused.current=false;controller.abort();++generation.current;};},[load]));
 async function run(action:()=>Promise<unknown>){
  if(lock.current||getCurrentUser()?.id!==user?.id)return false;lock.current=true;setBusy(true);setError(null);
  try{await action();if(focused.current&&getCurrentUser()?.id===user?.id)await load();return true;}
  catch(e){if(focused.current&&getCurrentUser()?.id===user?.id){const status=(e as {response?:{status?:number}})?.response?.status;if(status===403||status===404)await load();setError(requestError(e));}return false;}
  finally{setBusy(false);lock.current=false;}
 }
 const current=club&&club.id===id&&owner.current===user?.id?club:null;
 const leader=!!current?.members.some(m=>Number(m.userId)===user?.id&&m.role==='LEADER');
 const panel=(key:Tab,children:React.ReactNode)=><View key={key} style={tab===key?local.panel:{display:'none'}} accessibilityElementsHidden={tab!==key} importantForAccessibility={tab===key?'auto':'no-hide-descendants'}>{children}</View>;
 return <SafeAreaView style={styles.screen}><ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={styles.body} refreshControl={<RefreshControl refreshing={refreshing&&!!current} onRefresh={()=>void load()} tintColor={palette.accent} colors={[palette.accent]}/> }>
  <Header title="Meu clube" onBack={()=>backOrReplace(router,'/clubs-tab')}/>
  <ClubError message={error}/>
  {!current||!user?(error?<ClubAction variant="secondary" icon="refresh-outline" label="Tentar novamente" onPress={()=>void load()}/>:<ClubLoading/>):<>
   <View style={local.hero}>
    <ClubCover url={current.coverUrl}/>
    {leader&&<ClubCoverEditor club={current} busy={busy} run={run}/>}
    <View style={local.identity}><ClubAvatar url={current.avatarUrl??current.coverUrl} size={76}/><View style={{flex:1,minWidth:0,gap:6}}><Text accessibilityRole="header" style={local.name}>{current.name}</Text><Text style={local.genre}>{current.genre}{leader?' · Você lidera o clube':''}</Text></View></View>
    <View style={local.meta}><ClubMeta icon={current.visibility==='PRIVATE'?'lock-closed-outline':'globe-outline'} label={current.visibility==='PRIVATE'?'Privado':'Público'}/><ClubMeta icon="people-outline" label={`${current.members.length} ${current.members.length===1?'membro':'membros'}`}/><ClubMeta icon="calendar-outline" label={current.readingPeriod==='WEEKLY'?'Semanal':'Mensal'}/></View>
    {!!current.description&&<><Text style={styles.text} numberOfLines={current.description.length>180&&!showDescription?3:undefined}>{current.description}</Text>{current.description.length>180&&<ClubAction variant="ghost" compact icon={showDescription?'chevron-up':'chevron-down'} label={showDescription?'Mostrar menos':'Sobre o clube'} onPress={()=>setShowDescription(v=>!v)}/>}</>}
    <ClubAction variant="primary" icon="chatbubbles-outline" label="Conversas do clube" onPress={()=>router.push({pathname:'/club/[id]/messages',params:{id}})}/>
   </View>
   <View accessibilityRole="tablist" style={local.tabs}>{tabs.map(t=><Pressable key={t.key} accessibilityRole="tab" accessibilityState={{selected:tab===t.key}} accessibilityLabel={t.label} onPress={()=>setTab(t.key)} style={({pressed})=>[local.tab,fontScale>=1.3&&{flexBasis:'45%'},tab===t.key&&local.active,pressed&&{opacity:.7}]}> <Ionicons accessible={false} name={t.icon} size={19} color={tab===t.key?palette.accent:palette.muted}/><Text style={[local.tabText,tab===t.key&&{color:palette.accent}]}>{t.label}</Text></Pressable>)}</View>
   <View key={current.id+'-'+user.id}>
    {panel('reading',<ClubReadingPanel club={current} leader={leader} busy={busy} run={run} userId={user.id}/>)}
    {panel('goals',<ClubGoalsPanel club={current} leader={leader} busy={busy} run={run} userId={user.id}/>)}
    {panel('meetings',<ClubMeetingsPanel club={current} leader={leader} busy={busy} run={run}/>)}
    {panel('members',<ClubManagementPanel club={current} leader={leader} busy={busy} run={run} userId={user.id}/>)}
   </View>
  </>}
 </ScrollView></SafeAreaView>;
}
const makeStyles=(p:Palette)=>StyleSheet.create({hero:{borderRadius:20,backgroundColor:p.surface,borderWidth:1,borderColor:p.border,padding:18,gap:16},identity:{flexDirection:'row',alignItems:'center',gap:14},name:{fontSize:25,fontWeight:'700',color:p.text},genre:{fontSize:14,color:p.secondary,lineHeight:21},meta:{flexDirection:'row',flexWrap:'wrap',gap:7},tabs:{flexDirection:'row',flexWrap:'wrap',padding:4,gap:4,borderWidth:1,borderColor:p.border,borderRadius:15,backgroundColor:p.surface},tab:{flexGrow:1,flexBasis:0,minHeight:58,justifyContent:'center',alignItems:'center',gap:5,borderRadius:11,paddingVertical:8,paddingHorizontal:4,borderWidth:1,borderColor:'transparent'},active:{backgroundColor:p.accentSoft,borderColor:p.accent},tabText:{fontSize:12,fontWeight:'700',color:p.secondary,textAlign:'center'},panel:{gap:12}});
