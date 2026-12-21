import {usePalette} from '@/src/theme/AppThemeProvider';
import {useBody} from '@/components/ui';
import React,{useCallback,useState} from 'react';
import {socialEnabled} from '@/src/features/social/scope';
import {View,Text,ScrollView,Alert} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import {useSession} from '@/src/auth/SessionProvider';
import {useRouter,useFocusEffect} from 'expo-router';
import {Ionicons} from '@expo/vector-icons';

import {Header,Card,Section,Button,Notice,useUI,SettingsGroup,SettingsRow} from '@/components/ui';
import api from '@/src/services/api';
import {AppearanceSettings} from '@/src/theme/AppearanceSettings';
import {MotionView} from '@/src/theme/MotionView';
export default function ProfileScreen(){
  const palette=usePalette();
  const ui=useUI();

 const body=useBody();
 const {user,signOut}=useSession(),router=useRouter();
 const [leaders,setLeaders]=useState(false),[checkError,setCheckError]=useState(false);
 useFocusEffect(useCallback(()=>{const c=new AbortController();setLeaders(false);setCheckError(false);
  if(user)void api.get<{members:{userId:number;role:string}[]}[]>('/clubs/mine',{signal:c.signal}).then(r=>{if(!c.signal.aborted)setLeaders(r.data.some(club=>club.members.some(m=>m.userId===user.id&&m.role==='LEADER')));}).catch(()=>{if(!c.signal.aborted)setCheckError(true);});
  return()=>c.abort();
 },[user?.id]));
 return <SafeAreaView style={ui.screen} edges={['top','left','right']}><ScrollView contentContainerStyle={body}>
 <Header title="Seu perfil"/>
 <MotionView><Card><View style={{flexDirection:'row',alignItems:'center',gap:14,flexWrap:'wrap'}}><View style={{width:56,height:56,borderRadius:28,backgroundColor:palette.accentSoft,alignItems:'center',justifyContent:'center'}}><Ionicons accessible={false} name="person-outline" size={24} color={palette.accent}/></View><View style={{flex:1,minWidth:130,gap:4}}><Text style={[ui.text,{fontWeight:'700',fontSize:18}]}>{user?.name??'Leitor'}</Text><Text selectable style={ui.muted}>{user?.email}</Text></View></View></Card></MotionView>
 <Section title="Minha leitura"><SettingsGroup><SettingsRow icon="flag-outline" label="Metas de leitura" onPress={()=>router.push('/reading-goals')}/><SettingsRow icon="stats-chart-outline" label="Estatísticas de leitura" onPress={()=>router.push('/reading-stats')}/><SettingsRow icon="trophy-outline" label="Meu progresso e XP" onPress={()=>router.push('/xp')}/></SettingsGroup></Section>
 {(socialEnabled||leaders||checkError)&&<Section title="Clubes">{(socialEnabled||leaders)&&<SettingsGroup>{socialEnabled&&<SettingsRow icon="people-outline" label="Clubes de leitura" onPress={()=>router.push('/clubs' as any)}/>}{socialEnabled&&<SettingsRow icon="chatbubbles-outline" label="Comunidade" onPress={()=>router.push('/feed')}/> }
 {leaders&&<SettingsRow icon="ribbon-outline" label="Liderança de clubes" onPress={()=>router.push('/leadership' as any)}/>}</SettingsGroup>}
 {checkError&&<><Notice text="Não foi possível verificar suas permissões de clubes."/><Button label="Consultar liderança" variant="ghost" onPress={()=>router.push('/leadership' as any)}/></>}</Section>}
 <Section title="Aparência"><AppearanceSettings/></Section>
 <Section title="Conta e configurações"><SettingsGroup><SettingsRow label="Sincronização" icon="sync-outline" onPress={()=>router.push('/sync')}/><SettingsRow label="Privacidade e meus dados" icon="shield-checkmark-outline" onPress={()=>router.push('/account-data')}/></SettingsGroup></Section>
 <Button label="Sair da conta" variant="danger" onPress={()=>Alert.alert('Sair da conta?','Sua sessão será encerrada.',[{text:'Cancelar',style:'cancel'},{text:'Sair',style:'destructive',onPress:()=>void signOut()}])}/>
 </ScrollView></SafeAreaView>;
}
