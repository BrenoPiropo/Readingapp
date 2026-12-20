import React,{useCallback,useRef,useState} from 'react';
import {ScrollView,Text} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import {Href,useFocusEffect,useLocalSearchParams,useRouter} from 'expo-router';
import api from '@/src/services/api';
import {requestError} from '@/src/services/latestRequest';
import {useSession,getCurrentUser} from '@/src/auth/SessionProvider';
import {ClubDetail} from '@/src/features/social/clubContracts';
import {ClubAction,ClubError,ClubLoading,ClubText,styles} from '@/src/features/social/components/ClubUI';
import {ClubReadingPanel} from '@/src/features/social/components/ClubReadingPanel';
import {ClubMeetingsPanel} from '@/src/features/social/components/ClubMeetingsPanel';
import {ClubGoalsPanel,ClubManagementPanel} from '@/src/features/social/components/ClubManagementPanel';
export default function ClubScreen(){
 const router=useRouter(),{id}=useLocalSearchParams<{id:string}>(),{user}=useSession(),[club,setClub]=useState<ClubDetail|null>(null),[error,setError]=useState<string|null>(null),[busy,setBusy]=useState(false);
 const generation=useRef(0),lock=useRef(false);
 const load=useCallback(async(signal?:AbortSignal)=>{const seq=++generation.current;setClub(null);setError(null);try{const {data}=await api.get<ClubDetail>('/clubs/'+encodeURIComponent(id),{signal});if(seq===generation.current&&!signal?.aborted&&getCurrentUser()?.id===user?.id)setClub(data);}catch(e){if(seq===generation.current&&!signal?.aborted)setError(requestError(e));}},[id,user?.id]);
 useFocusEffect(useCallback(()=>{const controller=new AbortController();void load(controller.signal);return()=>{controller.abort();++generation.current;};},[load]));
 async function run(action:()=>Promise<unknown>){if(lock.current)return false;lock.current=true;setBusy(true);setError(null);try{await action();await load();return true;}catch(e){const status=(e as {response?:{status?:number}})?.response?.status;if(status===403||status===404){await load();}setError(requestError(e));return false;}finally{setBusy(false);lock.current=false;}}
 const leader=!!club?.members.some(m=>m.userId===user?.id&&m.role==='LEADER');
 return <SafeAreaView style={styles.screen}><ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={styles.body}><ClubAction label="Voltar" onPress={()=>router.back()}/><ClubError message={error}/>
 {!club?(error?<ClubAction label="Tentar novamente" onPress={()=>void load()}/>:<ClubLoading/>):<><Text style={styles.heading}>{club.name}</Text><ClubText>{club.genre} · {club.visibility==='PRIVATE'?'Privado':'Público'} · {club.members.length} membros</ClubText>{club.description&&<ClubText>{club.description}</ClubText>}
 <ClubAction label="Conversas do clube" onPress={()=>router.push({pathname:'/club/[id]/messages',params:{id}} as Href)}/>
 <ClubReadingPanel club={club} leader={leader} busy={busy} run={run} userId={user!.id}/><ClubGoalsPanel club={club} leader={leader} busy={busy} run={run} userId={user!.id}/><ClubManagementPanel club={club} leader={leader} busy={busy} run={run} userId={user!.id}/>
 <ClubMeetingsPanel club={club} leader={leader} busy={busy} run={run}/>
 </>}</ScrollView></SafeAreaView>;
}
