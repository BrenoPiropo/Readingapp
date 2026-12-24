import {AccountEmailVerification} from '@/components/AccountEmailVerification';
import {Header,Field,Button,Card,Notice} from '@/components/ui';
import {useThemedStyles,usePalette} from '@/src/theme/AppThemeProvider';
import type {Palette} from '@/src/theme/tokens';
import React,{useRef,useState} from 'react';
import {View,Text,Pressable,StyleSheet,ScrollView,TextInput,Alert,Share,ActivityIndicator,KeyboardAvoidingView,Platform} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import {useRouter} from 'expo-router';
import api from '@/src/services/api';
import {useSession} from '@/src/auth/SessionProvider';
import {useSync} from '@/src/offline/SyncProvider';
import {backOrReplace} from '@/src/services/navigation';
import {requestError} from '@/src/services/latestRequest';

export default function AccountDataScreen(){
  const palette=usePalette();
  const styles=useStyles();

 const {user,signOut}=useSession(),{purge,items}=useSync(),router=useRouter();
 const [password,setPassword]=useState(''),[busy,setBusy]=useState(false),[error,setError]=useState(''),guard=useRef(false);
 const run=async(operation:()=>Promise<void>)=>{if(guard.current)return;guard.current=true;setBusy(true);setError('');try{await operation();}catch(e){const status=(e as {response?:{status?:number}})?.response?.status;setError(status===403?'Confira sua senha atual.':status===409?'A conta lidera um clube. Resolva a lideranca com o responsavel antes de excluir.':requestError(e));}finally{guard.current=false;setBusy(false);setPassword('');}};
 const exportData=()=>Alert.alert('Exportar meus dados?','A exportacao inclui anotacoes privadas. Escolha um destino seguro; a copia fica sob seu controle.',[{text:'Cancelar'},{text:'Exportar',onPress:()=>void run(async()=>{const data=(await api.get<unknown>('/users/me/export')).data;await Share.share({message:JSON.stringify(data,null,2),title:'Meus dados Lethe'});})}]);
 const remove=()=>{if(!user||!password)return;const id=user.id,currentPassword=password;
  Alert.alert('Excluir minha conta definitivamente?', 'Livros, sessoes, anotacoes, resenhas e registros locais pendentes serao excluidos. Esta acao nao pode ser desfeita.',[{text:'Cancelar'},{text:'Excluir conta',style:'destructive',onPress:()=>void run(async()=>{
   await api.delete('/users/'+id,{data:{currentPassword}});
   const cleanup=purge().then(()=>true,()=>false);await signOut();
   if(!await cleanup){Alert.alert('Conta excluida','Nao foi possivel limpar registros locais; limpe os dados deste app no dispositivo se necessario.');}
  })}]);
 };
 const button=(label:string,onPress:()=>void,danger=false,disabled=false)=><Pressable accessibilityRole="button" accessibilityState={{disabled:busy||disabled}} disabled={busy||disabled} onPress={onPress} style={styles.button}><Text style={[styles.link,danger&&{color:palette.danger}]}>{label}</Text></Pressable>;
 return <SafeAreaView style={styles.screen}><KeyboardAvoidingView style={{flex:1}} behavior={Platform.OS==='ios'?'padding':'height'}><ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={styles.body}>
 <Header title="Privacidade e meus dados" onBack={()=>backOrReplace(router)}/>
 <Text style={styles.text}>Suas anotações e resenhas são privadas. A exportação inclui seus registros confirmados no servidor.</Text>
 {items.length>0&&<Text style={styles.text}>Ha registros pendentes neste dispositivo que ainda nao fazem parte da exportacao.</Text>}
 <Button label="Ler aviso de privacidade" icon="document-text-outline" variant="secondary" disabled={busy} onPress={()=>router.push('/privacy-policy' as import("expo-router").Href)}/>
 <Button label="Gerenciar participação no ranking" icon="trophy-outline" variant="secondary" disabled={busy} onPress={()=>router.push('/leaderboard')}/>
 <Button label="Privacidade do perfil e estante" icon="person-outline" variant="secondary" disabled={busy} onPress={()=>router.push('/edit-profile')}/>
 <AccountEmailVerification/>
 <Button label="Exportar meus dados" icon="download-outline" variant="secondary" disabled={busy} onPress={exportData}/>
 <View style={styles.card}><Text accessibilityRole="header" style={styles.title}>Excluir conta</Text><Text style={styles.text}>Confirme a senha atual. Lideres precisam resolver a lideranca dos clubes antes de excluir.</Text>
 <Field label="Senha atual" secureTextEntry autoCapitalize="none" autoComplete="current-password" value={password} editable={!busy} onChangeText={setPassword}/>
 <Button label="Excluir minha conta" icon="trash-outline" variant="danger" disabled={busy||!password} onPress={remove}/>
 </View>
 {busy&&<ActivityIndicator accessibilityLabel="Processando" color={palette.accent}/>}
 {!!error&&<Text accessibilityRole="alert" style={{color:palette.danger}}>{error}</Text>}
 </ScrollView></KeyboardAvoidingView></SafeAreaView>;
}
const makeStyles=(palette:Palette)=>StyleSheet.create({screen:{flex:1,backgroundColor:palette.background},body:{padding:20,gap:14,width:'100%',maxWidth:760,alignSelf:'center'},title:{color:palette.text,fontSize:22,fontWeight:'700'},text:{color:palette.secondary},card:{backgroundColor:palette.surface,padding:16,borderRadius:14,gap:12},button:{minHeight:48,justifyContent:'center',padding:12},link:{color:palette.accent,fontWeight:'700'},input:{minHeight:48,borderColor:palette.controlBorder,borderWidth:1,borderRadius:10,padding:12,color:palette.text}});
function useStyles(){return useThemedStyles(makeStyles);}
