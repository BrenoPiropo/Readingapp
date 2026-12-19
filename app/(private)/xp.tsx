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
import {palette} from '@/src/theme/tokens';
export default function XpScreen(){
 const router=useRouter(),gate=useRef(new LatestRequest<XpProfile>()).current,[state,setState]=useState<RequestState<XpProfile>>({status:'loading'});
 const load=useCallback(()=>gate.run(async signal=>(await api.get<XpProfile>('/gamification/profile',{signal})).data,setState),[gate]);
 useFocusEffect(useCallback(()=>{load();return()=>gate.cancel();},[load,gate]));
 return <SafeAreaView style={styles.screen}><ScrollView contentContainerStyle={styles.list} refreshControl={<RefreshControl refreshing={state.status==='loading'} onRefresh={load}/>}>
 <Pressable accessibilityRole="button" onPress={()=>backOrReplace(router)} style={styles.button}><Text style={styles.link}>Voltar</Text></Pressable>
 <Text accessibilityRole="header" style={styles.title}>Meu progresso e XP</Text>
 {state.status==='loading'?<ActivityIndicator color={palette.accent}/>:state.status==='error'?<RequestError message={state.message} retry={load}/>:<>
 <View style={styles.card}><Text style={styles.title}>{state.data.rank.label} - {state.data.totalXp} XP</Text><ProgressRing percentage={state.data.rankProgress} size={90} label="Progresso no nivel"/><Text style={styles.text}>{state.data.nextRank?'Proximo nivel: '+state.data.nextRank.label:'Nivel maximo'}</Text><Text style={styles.text}>Atualizado pelo servidor; pode levar alguns minutos.</Text></View>
 <Text accessibilityRole="header" style={styles.title}>Missoes</Text>
 {!state.data.missions.length&&<Text style={styles.text}>Nenhuma missao disponivel.</Text>}
 {state.data.missions.map(m=><View key={m.code} style={styles.card}><Text style={styles.title}>{m.title}</Text><Text style={styles.text}>{m.description}</Text><Text style={styles.text}>{m.progress}/{m.target} - {m.completed?'Concluida':m.reward+' XP'}</Text></View>)}
 </>}
 </ScrollView></SafeAreaView>;
}
const styles=StyleSheet.create({screen:{flex:1,backgroundColor:palette.background},list:{padding:20,gap:12},card:{padding:16,backgroundColor:palette.surface,borderRadius:14,gap:10},button:{minHeight:48,justifyContent:'center'},title:{color:palette.text,fontSize:20,fontWeight:'700'},text:{color:palette.secondary},link:{color:palette.accent,fontWeight:'700'}});
