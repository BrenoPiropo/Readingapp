import React,{useCallback,useState} from 'react';
import {socialEnabled} from '@/src/features/social/scope';
import {View,Text,ScrollView,Alert} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import {useSession} from '@/src/auth/SessionProvider';
import {useRouter,useFocusEffect} from 'expo-router';
import {Ionicons} from '@expo/vector-icons';
import {palette} from '@/src/theme/tokens';
import {Header,Card,Section,Button,Notice,ui} from '@/components/ui';
import api from '@/src/services/api';
export default function ProfileScreen(){
 const {user,signOut}=useSession(),router=useRouter();
 const [leaders,setLeaders]=useState(false),[checkError,setCheckError]=useState(false);
 useFocusEffect(useCallback(()=>{const c=new AbortController();setLeaders(false);setCheckError(false);
  if(user)void api.get<{members:{userId:number;role:string}[]}[]>('/clubs/mine',{signal:c.signal}).then(r=>{if(!c.signal.aborted)setLeaders(r.data.some(club=>club.members.some(m=>m.userId===user.id&&m.role==='LEADER')));}).catch(()=>{if(!c.signal.aborted)setCheckError(true);});
  return()=>c.abort();
 },[user?.id]));
 return <SafeAreaView style={ui.screen} edges={['top','left','right']}><ScrollView contentContainerStyle={ui.body}>
 <Header title="Seu perfil"/>
 <Card><View style={{alignItems:'center',gap:8}}><Ionicons accessible={false} name="person-circle-outline" size={70} color={palette.accent}/><Text style={[ui.text,{fontWeight:'700',fontSize:23,textAlign:'center'}]}>{user?.name??'Leitor'}</Text><Text selectable style={ui.muted}>{user?.email}</Text></View></Card>
 <Section title="Minha leitura"><Button icon="trophy-outline" label="Meu progresso e XP" variant="secondary" onPress={()=>router.push('/xp')}/></Section>
 {(socialEnabled||leaders||checkError)&&<Section title="Clubes">{socialEnabled&&<><Button label="Clubes de leitura" variant="secondary" onPress={()=>router.push('/clubs' as any)}/><Button label="Comunidade" variant="secondary" onPress={()=>router.push('/feed')}/></>}
 {leaders&&<Button label="Liderança de clubes" variant="secondary" onPress={()=>router.push('/leadership' as any)}/>}
 {checkError&&<><Notice text="Não foi possível verificar suas permissões de clubes."/><Button label="Consultar liderança" variant="ghost" onPress={()=>router.push('/leadership' as any)}/></>}</Section>}
 <Section title="Conta e configurações"><Button label="Sincronização" icon="sync-outline" variant="secondary" onPress={()=>router.push('/sync')}/><Button label="Privacidade e meus dados" icon="shield-checkmark-outline" variant="secondary" onPress={()=>router.push('/account-data')}/></Section>
 <Button label="Sair da conta" variant="danger" onPress={()=>Alert.alert('Sair da conta?','Sua sessão será encerrada.',[{text:'Cancelar',style:'cancel'},{text:'Sair',style:'destructive',onPress:()=>void signOut()}])}/>
 </ScrollView></SafeAreaView>;
}
