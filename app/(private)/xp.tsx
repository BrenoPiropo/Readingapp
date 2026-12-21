import {useThemedStyles} from '@/src/theme/AppThemeProvider';
import type {Palette} from '@/src/theme/tokens';
import {Header,ProgressBar,Skeleton} from '@/components/ui';
import {useSync} from '@/src/offline/SyncProvider';
import React,{useCallback,useRef,useState} from 'react';
import {View,Text,Pressable,ScrollView,ActivityIndicator,StyleSheet,RefreshControl} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import {useFocusEffect,useRouter} from 'expo-router';
import api from '@/src/services/api';
import {LatestRequest,RequestState} from '@/src/services/latestRequest';
import {XpProfile} from '@/src/features/social/contracts';
import {RequestError} from '@/components/RequestError';
import {ProgressRing} from '@/components/ProgressRing';
import {backOrReplace} from '@/src/services/navigation';

export default function XpScreen(){
  const styles=useStyles();

 const {confirmedRevision}=useSync();
 const router=useRouter(),gate=useRef(new LatestRequest<XpProfile>()).current,[state,setState]=useState<RequestState<XpProfile>>({status:'loading'});
 const load=useCallback(()=>gate.run(async signal=>(await api.get<XpProfile>('/gamification/profile',{signal})).data,setState),[gate]);
 useFocusEffect(useCallback(()=>{load();return()=>gate.cancel();},[load,gate,confirmedRevision]));
 return <SafeAreaView style={styles.screen}><ScrollView contentContainerStyle={styles.list} refreshControl={<RefreshControl refreshing={state.status==='loading'} onRefresh={load}/>}>
 <Header title="Meu progresso e XP" onBack={()=>backOrReplace(router)}/>
 {state.status==='loading'?<Skeleton rows={3}/>:state.status==='error'?<RequestError message={state.message} retry={load}/>:<>
 <View style={styles.card}><Text style={styles.title}>{state.data.rank.label} - {state.data.totalXp} XP</Text><ProgressRing percentage={state.data.rankProgress} size={90} label="Progresso no nível"/><Text style={styles.text}>{state.data.nextRank?'Próximo nível: '+state.data.nextRank.label:'Nível máximo'}</Text><Text style={styles.text}>Atualizado pelo servidor; pode levar alguns minutos.</Text></View>
 <Text accessibilityRole="header" style={styles.title}>Missões</Text>
 {!state.data.missions.length&&<Text style={styles.text}>Nenhuma missão disponível.</Text>}
 {state.data.missions.map(m=><View key={m.code} style={styles.card}><Text style={styles.title}>{m.title}</Text><Text style={styles.text}>{m.description}</Text><ProgressBar value={m.target>0?100*m.progress/m.target:0} label={m.title}/><Text style={styles.text}>{m.progress}/{m.target} - {m.completed?'Concluída':m.reward+' XP'}</Text></View>)}
 </>}
 </ScrollView></SafeAreaView>;
}
const makeStyles=(palette:Palette)=>StyleSheet.create({screen:{flex:1,backgroundColor:palette.background},list:{padding:20,gap:12,width:'100%',maxWidth:760,alignSelf:'center'},card:{padding:16,backgroundColor:palette.surface,borderRadius:14,gap:10},button:{minHeight:48,justifyContent:'center'},title:{color:palette.text,fontSize:20,fontWeight:'700'},text:{color:palette.secondary},link:{color:palette.accent,fontWeight:'700'}});
function useStyles(){return useThemedStyles(makeStyles);}
