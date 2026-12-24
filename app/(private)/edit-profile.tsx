import React,{useCallback,useState,useRef,useEffect} from 'react';
import {View,Text,ScrollView,Switch,Alert,KeyboardAvoidingView,Platform} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import {useRouter} from 'expo-router';
import * as ImagePicker from 'expo-image-picker';
import {manipulateAsync,SaveFormat} from 'expo-image-manipulator';
import {Header,Card,Field,Button,Notice,Skeleton,useBody,useUI} from '@/components/ui';
import {usePalette} from '@/src/theme/AppThemeProvider';
import {getCurrentUser,useSession} from '@/src/auth/SessionProvider';
import {ReaderAvatar} from '@/src/features/social/components/ClubIdentity';
import type {ReaderProfile} from '@/src/features/social/readerProfile';
import {useFocusedReading} from '@/src/services/useFocusedReading';
import api from '@/src/services/api';
import {requestError} from '@/src/services/latestRequest';
import {backOrReplace} from '@/src/services/navigation';

export default function EditProfile(){
 const router=useRouter(),ui=useUI(),body=useBody(),p=usePalette(),{user}=useSession(),id=user?.id;
 const load=useCallback(async(signal:AbortSignal)=>(await api.get<ReaderProfile>(`/users/${id}/profile`,{signal})).data,[id]);
 const result=useFocusedReading(load,0);
 const [initial,setInitial]=useState<ReaderProfile|null>(null),[bio,setBio]=useState(''),[shared,setShared]=useState(false),[photo,setPhoto]=useState<string|null|undefined>(undefined),[busy,setBusy]=useState(false),[error,setError]=useState<string|null>(null);
 const lock=useRef(false),photoData=useRef<string|undefined>(undefined);
 useEffect(()=>{if(result.data&&initial?.id!==result.data.id){setInitial(result.data);setBio(result.data.bio??'');setShared(result.data.publicProfile);setPhoto(undefined);}},[result.data,initial?.id]);
 async function choose(){
  if(lock.current)return;lock.current=true;setBusy(true);setError(null);
  try{
   const permission=await ImagePicker.requestMediaLibraryPermissionsAsync();
   if(!permission.granted){setError('Permita o acesso à galeria nas configurações do aparelho para escolher uma foto.');return;}
   const result=await ImagePicker.launchImageLibraryAsync({mediaTypes:['images'],allowsEditing:true,aspect:[1,1],quality:1});
   if(result.canceled)return;
   const asset=result.assets[0];if(!asset?.width||!asset.height)throw new Error('Imagem inválida');
   const resize=(size:number)=>asset.width>=asset.height?{width:Math.min(size,asset.width)}:{height:Math.min(size,asset.height)};
   let picture=await manipulateAsync(asset.uri,[{resize:resize(640)}],{compress:.7,format:SaveFormat.JPEG,base64:true});
   if((picture.base64?.length??Infinity)>400000)picture=await manipulateAsync(asset.uri,[{resize:resize(400)}],{compress:.5,format:SaveFormat.JPEG,base64:true});
   if(!picture.base64||picture.base64.length>400000){setError('A imagem é muito grande. Escolha outra foto.');return;}
   photoData.current=picture.base64;setPhoto(picture.uri);
  }catch{setError('Não foi possível abrir ou preparar a foto. Tente novamente.');}finally{lock.current=false;setBusy(false);}
 }
 async function save(){
  if(!id||!initial||lock.current||getCurrentUser()?.id!==id)return;lock.current=true;setBusy(true);setError(null);
  try{
   await api.patch('/users/me/profile-settings',{bio:bio.trim(),publicProfile:shared,...(photo===null?{avatarBase64:null}:photo?{avatarBase64:photoData.current}:{})});
   if(getCurrentUser()?.id===id){Alert.alert('Perfil atualizado','Suas alterações foram salvas.');backOrReplace(router,'/profile');}
  }catch(e){if(getCurrentUser()?.id===id)setError(requestError(e));}finally{lock.current=false;setBusy(false);}
 }
 return <SafeAreaView style={ui.screen}><KeyboardAvoidingView style={{flex:1}} behavior={Platform.OS==='ios'?'padding':undefined}><ScrollView contentContainerStyle={body} keyboardShouldPersistTaps="handled">
  <Header title="Editar perfil" onBack={()=>backOrReplace(router,'/profile')}/>
  {!initial?(result.error?<><Notice error text={result.error}/><Button label="Tentar novamente" onPress={result.refresh}/></>:<Skeleton rows={3}/>):<>
   <Card><View style={{alignItems:'center',gap:12}}><ReaderAvatar name={initial.name} size={100} url={photo===null?null:initial.avatarUrl} previewUri={photo}/><Text style={ui.text}>{initial.name}</Text></View><Button label="Escolher foto" icon="image-outline" variant="secondary" disabled={busy} onPress={()=>void choose()}/>{(photo!==null&&(!!photo||!!initial.avatarUrl))&&<Button label="Remover foto" variant="ghost" disabled={busy} onPress={()=>setPhoto(null)}/>}</Card>
   <Card><Field label="Sobre você" placeholder="Conte um pouco sobre sua leitura..." value={bio} onChangeText={setBio} multiline maxLength={250} editable={!busy} style={{minHeight:112,textAlignVertical:'top'}} hint={`${bio.length}/250`}/></Card>
   <Card><View style={{flexDirection:'row',alignItems:'center',gap:12}}><View style={{flex:1,gap:5}}><Text style={[ui.text,{fontWeight:'700'}]}>Estante e metas públicas</Text><Text style={ui.muted}>Compartilhar seus livros, metas e XP com leitores autenticados.</Text></View><Switch accessibilityLabel="Estante e metas públicas" value={shared} disabled={busy} onValueChange={setShared} trackColor={{true:p.accent}}/></View><Text style={ui.muted}>Nome, bio e foto podem ser vistos por membros dos seus clubes e leitores do ranking enquanto você participa. A estante e as metas ficam privadas por padrão.</Text></Card>
   {!!error&&<Notice error text={error}/>}<Button label="Salvar perfil" icon="checkmark-outline" busy={busy} onPress={()=>void save()}/>
  </>}
 </ScrollView></KeyboardAvoidingView></SafeAreaView>;
}
