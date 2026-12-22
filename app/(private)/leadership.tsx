import {usePalette} from '@/src/theme/AppThemeProvider';
import React,{useCallback,useState} from 'react';
import {Alert,Pressable,ScrollView,Text,View} from 'react-native';
import {useFocusEffect,useRouter} from 'expo-router';
import {SafeAreaView} from 'react-native-safe-area-context';
import api from '@/src/services/api';
import {useSession} from '@/src/auth/SessionProvider';
import {ReaderAvatar,ReaderLink} from '@/src/features/social/components/ClubIdentity';

type Member={id:string;userId:number;role:'LEADER'|'MEMBER';user?:{name:string;avatarUrl?:string|null}};
type Club={id:string;name:string;members:Member[]};
export default function Leadership(){
  const palette=usePalette();

 const {user}=useSession(),router=useRouter(),[clubs,setClubs]=useState<Club[]>([]),[error,setError]=useState(''),[busy,setBusy]=useState(false);
 const load=useCallback(async()=>{setBusy(true);setError('');try{const r=await api.get<Club[]>('/clubs/mine');setClubs(r.data.filter(c=>c.members.some(m=>m.userId===user?.id&&m.role==='LEADER')));}catch{setError('Não foi possível consultar seus clubes.');}finally{setBusy(false);}},[user?.id]);
 useFocusEffect(useCallback(()=>{void load();},[load]));
 function transfer(club:Club,member:Member){Alert.alert('Transferir liderança?',(member.user?.name??'Este membro')+' continuará ou assumirá a liderança. Você deixará de ser líder.',[{text:'Cancelar',style:'cancel'},{text:'Transferir',onPress:async()=>{setBusy(true);try{await api.post('/clubs/'+club.id+'/leadership/'+member.id);await load();}catch{setError('Transferência não realizada. Atualize a lista e tente novamente.');setBusy(false);}}}]);}
 return <SafeAreaView style={{flex:1,backgroundColor:palette.background}}><ScrollView contentContainerStyle={{padding:16,gap:16,width:'100%',maxWidth:760,alignSelf:'center'}}>
 <Pressable accessibilityRole="button" style={{minHeight:48,justifyContent:"center"}} onPress={()=>router.back()}><Text style={{color:palette.accent,padding:12}}>Voltar</Text></Pressable>
 <Text style={{color:palette.text,fontSize:24,fontWeight:'700'}}>Liderança de clubes</Text>
 {!!error&&<Text accessibilityRole="alert" style={{color:palette.danger}}>{error}</Text>}
 {busy?<Text style={{color:palette.text}}>Carregando...</Text>:clubs.length===0?<Text style={{color:palette.text}}>Você não lidera nenhum clube.</Text>:clubs.map(c=><View key={c.id} style={{padding:16,gap:12,backgroundColor:palette.surface,borderRadius:12}}><Text style={{color:palette.text,fontSize:20}}>{c.name}</Text>{c.members.filter(m=>m.userId!==user?.id).length===0?<Text style={{color:palette.secondary}}>Nenhum membro disponível para assumir.</Text>:c.members.filter(m=>m.userId!==user?.id).map(m=><View key={m.id} style={{gap:6}}><ReaderLink id={m.userId} name={m.user?.name??'Membro'} style={{flexDirection:'row',alignItems:'center',gap:10}}><ReaderAvatar name={m.user?.name??'Membro'} url={m.user?.avatarUrl}/><Text style={{color:palette.text}}>{m.user?.name??'Membro'}</Text></ReaderLink><Pressable accessibilityRole="button" onPress={()=>transfer(c,m)} style={{padding:12,minHeight:48,justifyContent:'center'}}><Text style={{color:palette.accent}}>Transferir liderança</Text></Pressable></View>)}</View>)}
 <Pressable accessibilityRole="button" accessibilityState={{disabled:busy}} style={{minHeight:48,justifyContent:"center"}} onPress={()=>void load()} disabled={busy}><Text style={{color:palette.accent,padding:12}}>Atualizar</Text></Pressable>
 </ScrollView></SafeAreaView>;
}
