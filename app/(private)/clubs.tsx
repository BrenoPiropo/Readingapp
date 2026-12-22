import React,{useState,useRef} from 'react';
import {FlatList,Text,View,Pressable,RefreshControl,useWindowDimensions} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import {Ionicons} from '@expo/vector-icons';
import {useRouter,Href} from 'expo-router';
import {useCursorPage} from '@/src/services/useCursorPage';
import {useSession} from '@/src/auth/SessionProvider';
import api from '@/src/services/api';
import {requestError} from '@/src/services/latestRequest';
import {ClubDraft,ClubSummary,validInvite,validateClubDraft} from '@/src/features/social/clubContracts';
import {ClubAction,ClubCard,ClubField,ClubText,ClubError,ClubLoading,ClubSegment,useClubStyles} from '@/src/features/social/components/ClubUI';
import {usePalette} from '@/src/theme/AppThemeProvider';
import {Header} from '@/components/ui';
import {ClubAvatar,ClubMeta} from '@/src/features/social/components/ClubIdentity';
import {backOrReplace} from '@/src/services/navigation';
import {MotionView} from '@/src/theme/MotionView';
import {motion} from '@/src/theme/motion';
const initial:ClubDraft={name:'',genre:'',description:'',visibility:'PUBLIC',readingPeriod:'MONTHLY'};
export default function Clubs(){return <ClubsScreen/>;}
export function ClubsScreen({embedded=false}:{embedded?:boolean}){
 const palette=usePalette(),styles=useClubStyles(),router=useRouter(),{width,fontScale}=useWindowDimensions();
 const compact=width<365||fontScale>=1.3;
 const [mine,setMine]=useState(true),[panel,setPanel]=useState<'create'|'invite'|null>(null);
 const [draft,setDraft]=useState(initial),[code,setCode]=useState(''),[busy,setBusy]=useState(false),[error,setError]=useState<string|null>(null);
 const lock=useRef(false),page=useCursorPage<ClubSummary>(mine?'/clubs/mine/page':'/clubs/page');
 const {user}=useSession();
 const [joined,setJoined]=useState<Record<string,boolean>>({});
 const memberKey=(id:string)=>`${user?.id}:${id}`;
 React.useEffect(()=>{if(!page.loading&&!page.error)setJoined({});},[page.items,page.loading,page.error]);
 const open=(id:string)=>router.push(('/club/'+encodeURIComponent(id)) as Href);
 async function action(run:()=>Promise<void>){
  if(lock.current)return;lock.current=true;setBusy(true);setError(null);
  try{await run();page.refresh();}catch(e){setError(requestError(e));}finally{lock.current=false;setBusy(false);}
 }
 function create(){
  if(!validateClubDraft(draft)){setError('Confira nome (3+), gênero (2+) e descrição (10+ caracteres).');return;}
  void action(async()=>{const {data}=await api.post<ClubSummary>('/clubs',{...draft,name:draft.name.trim(),genre:draft.genre.trim(),description:draft.description.trim()});setPanel(null);setDraft(initial);setMine(true);open(data.id);});
 }
 function joinPrivate(){
  if(!validInvite(code)){setError('Informe o código de 12 caracteres.');return;}
  void action(async()=>{const {data}=await api.post<{clubId:string}>('/clubs/join-private',{inviteCode:code.trim().toUpperCase()});setCode('');setPanel(null);setMine(true);open(data.clubId);});
 }
 return <SafeAreaView style={styles.screen} edges={embedded?['top','left','right']:undefined}>
  <FlatList data={page.items} keyExtractor={c=>c.id} contentContainerStyle={styles.body} keyboardShouldPersistTaps="handled"
   refreshControl={<RefreshControl refreshing={page.loading} onRefresh={page.refresh} tintColor={palette.accent} colors={[palette.accent]}/>}
   ListHeaderComponent={<View style={{gap:16}}>
    <Header title="Clubes" subtitle="Encontre leitores e compartilhe histórias." onBack={embedded?undefined:()=>backOrReplace(router,'/clubs-tab')} right={<ClubAction variant="secondary" icon="trophy-outline" label="Ranking" onPress={()=>router.push('/leaderboard')}/>}/>
    <View style={{gap:8,flexDirection:compact?'column':'row'}}>
     <View style={{flexGrow:1,flexBasis:compact?undefined:0}}><ClubAction variant={panel==='create'?'secondary':'primary'} icon={panel==='create'?'close':'add-circle-outline'} label={panel==='create'?'Fechar cadastro':'Criar clube'} disabled={busy} onPress={()=>{setPanel(panel==='create'?null:'create');setError(null);}}/></View>
     <View style={{flexGrow:1,flexBasis:compact?undefined:0}}><ClubAction variant="secondary" icon={panel==='invite'?'close':'key-outline'} label={panel==='invite'?'Fechar convite':'Entrar com convite'} disabled={busy} onPress={()=>{setPanel(panel==='invite'?null:'invite');setError(null);}}/></View>
    </View>
    {panel==='create'&&<MotionView duration={motion.modal} animateExit><ClubCard title="Novo clube">
     <ClubField label="Nome" value={draft.name} maxLength={150} onChangeText={name=>setDraft(d=>({...d,name}))}/>
     <ClubField label="Gênero" value={draft.genre} maxLength={80} onChangeText={genre=>setDraft(d=>({...d,genre}))}/>
     <ClubField label="Descrição" multiline value={draft.description} maxLength={5000} onChangeText={description=>setDraft(d=>({...d,description}))}/>
     <Text style={styles.label}>Visibilidade</Text>
     <ClubSegment label="Visibilidade" value={draft.visibility} options={[{value:'PUBLIC',label:'Público',icon:'globe-outline'},{value:'PRIVATE',label:'Privado',icon:'lock-closed-outline'}]} onChange={visibility=>setDraft(d=>({...d,visibility}))} disabled={busy}/>
     <Text style={styles.label}>Período de leitura</Text>
     <ClubSegment label="Período de leitura" value={draft.readingPeriod} options={[{value:'WEEKLY',label:'Semanal'},{value:'MONTHLY',label:'Mensal'}]} onChange={readingPeriod=>setDraft(d=>({...d,readingPeriod}))} disabled={busy}/>
     <ClubAction variant="primary" icon="checkmark-circle-outline" label="Salvar clube" onPress={create} busy={busy}/>
    </ClubCard></MotionView>}
    {panel==='invite'&&<MotionView duration={motion.modal} animateExit><ClubCard title="Entrar com chave"><ClubField label="Chave de convite" placeholder="12 caracteres" value={code} onChangeText={setCode} autoCapitalize="characters" autoCorrect={false} maxLength={12}/><ClubAction variant="primary" icon="enter-outline" label="Entrar no clube" busy={busy} onPress={joinPrivate}/></ClubCard></MotionView>}
    <ClubSegment label="Lista de clubes" value={mine?'mine':'explore'} options={[{value:'mine',label:'Meus clubes',icon:'people-outline'},{value:'explore',label:'Explorar',icon:'compass-outline'}]} onChange={value=>{setMine(value==='mine');setError(null);}}/>
    <ClubError message={error??page.error}/>
   </View>}
   ListEmptyComponent={page.loading?<ClubLoading/>:page.error?<ClubAction icon="refresh-outline" label="Tentar novamente" onPress={page.refresh}/>:<View style={[styles.card,{alignItems:'center',paddingVertical:28}]}>
    <Ionicons name={mine?'people-outline':'compass-outline'} size={36} color={palette.muted} accessible={false}/><Text style={[styles.title,{textAlign:'center'}]}>{mine?'Você ainda não participa de clubes':'Nenhum clube público encontrado'}</Text>
    {mine&&<ClubAction icon="compass-outline" label="Explorar clubes" onPress={()=>setMine(false)}/>}
   </View>}
   renderItem={({item})=><MotionView fadeOnly duration={motion.entry}><View style={styles.card}>
    <View style={{flexDirection:'row',gap:12,alignItems:'center'}}>
     <ClubAvatar url={item.coverUrl??item.avatarUrl} size={64}/>
     <View style={{flex:1,minWidth:0,gap:3}}><Text style={styles.title}>{item.name}</Text><ClubText>{item.genre} · {item.memberCount} {item.memberCount===1?'membro':'membros'}</ClubText></View>
    </View>
    <View style={{flexDirection:'row',flexWrap:'wrap',gap:8}}>
     <ClubMeta icon={item.visibility==='PRIVATE'?'lock-closed-outline':'globe-outline'} label={item.visibility==='PRIVATE'?'Privado':'Público'}/>
     <ClubMeta icon="calendar-outline" label={item.readingPeriod==='WEEKLY'?'Semanal':'Mensal'}/>
    </View>
    {!!item.description&&<Text numberOfLines={3} style={styles.text}>{item.description}</Text>}
    {item.isMember||joined[memberKey(item.id)]?<ClubAction variant="secondary" icon="arrow-forward" label="Abrir clube" onPress={()=>open(item.id)}/>:<ClubAction variant="primary" icon="person-add-outline" label="Participar" disabled={busy} onPress={()=>void action(async()=>{await api.post('/clubs/'+item.id+'/join');setJoined(old=>({...old,[memberKey(item.id)]:true}));})}/>}
   </View></MotionView>}
   ListFooterComponent={page.cursor?<ClubAction icon="chevron-down" label="Carregar mais" disabled={page.loading} onPress={page.more}/>:null}/>
 </SafeAreaView>;
}
