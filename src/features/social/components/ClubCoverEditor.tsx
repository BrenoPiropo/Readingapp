import React,{useRef,useState} from 'react';
import {Alert,View} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import {manipulateAsync,SaveFormat} from 'expo-image-manipulator';
import api from '@/src/services/api';
import {ClubDetail,safeWebLink} from '../clubContracts';
import {ClubAction,ClubError,ClubField,ClubText} from './ClubUI';

export function ClubCoverEditor({club,busy,run}:{club:ClubDetail;busy:boolean;run:(action:()=>Promise<unknown>)=>Promise<boolean>}){
 const [open,setOpen]=useState(false),[url,setUrl]=useState(''),[picking,setPicking]=useState(false),[error,setError]=useState<string|null>(null);
 const pickLock=useRef(false);
 async function pick(){
  if(pickLock.current||busy)return;pickLock.current=true;setPicking(true);setError(null);
  try{
   const result=await ImagePicker.launchImageLibraryAsync({mediaTypes:['images'],allowsEditing:false,quality:1});
   if(result.canceled)return;
   const asset=result.assets[0];
   if(!asset||!asset.width||!asset.height)throw new Error('Imagem inválida');
   const resize=asset.width>=asset.height?{width:Math.min(asset.width,900)}:{height:Math.min(asset.height,900)};
   let image=await manipulateAsync(asset.uri,[{resize}],{compress:.72,format:SaveFormat.JPEG,base64:true});
   if((image.base64?.length??Infinity)>400000)image=await manipulateAsync(asset.uri,[{resize:asset.width>=asset.height?{width:Math.min(asset.width,600)}:{height:Math.min(asset.height,600)}}],{compress:.5,format:SaveFormat.JPEG,base64:true});
   if(!image.base64||image.base64.length>400000){setError('Não foi possível reduzir a imagem. Escolha outra foto.');return;}
   if(await run(()=>api.post('/clubs/'+club.id+'/cover',{imageBase64:image.base64})))setOpen(false);
  }catch{setError('Não foi possível acessar a foto. Tente outra imagem.');}finally{pickLock.current=false;setPicking(false);}
 }
 async function save(){
  const clean=safeWebLink(url);if(!clean||!/^https:\/\//i.test(clean)||clean.length>255){setError('Informe o endereço HTTPS de uma imagem.');return;}
  setError(null);if(await run(()=>api.patch('/clubs/'+club.id,{coverImage:clean}))){setOpen(false);setUrl('');}
 }
 function remove(){Alert.alert('Remover capa?','A capa será substituída pelo ícone padrão.',[{text:'Cancelar',style:'cancel'},{text:'Remover',style:'destructive',onPress:()=>void run(()=>api.patch('/clubs/'+club.id,{coverImage:null}))}]);}
 return <View style={{gap:8}}>
  <ClubAction variant="secondary" icon={open?'close':'image-outline'} label={open?'Fechar edição':'Alterar capa do clube'} disabled={busy||picking} onPress={()=>{setOpen(v=>!v);setError(null);setUrl('');}}/>
  {open&&<>
   <ClubAction variant="primary" icon="images-outline" label="Escolher foto da galeria" busy={picking} disabled={busy} onPress={()=>void pick()}/>
   <ClubText>Ou use o endereço de uma imagem na internet.</ClubText>
   <ClubField label="URL da capa (HTTPS)" value={url} onChangeText={setUrl} autoCapitalize="none" autoCorrect={false} keyboardType="url" maxLength={255} editable={!busy&&!picking}/>
   <ClubAction variant="secondary" icon="checkmark-outline" label="Salvar endereço" disabled={busy||picking||!url.trim()} onPress={()=>void save()}/>
   {!!club.coverUrl&&<ClubAction variant="danger" icon="trash-outline" label="Remover capa" disabled={busy||picking} onPress={remove}/>}
   <ClubError message={error}/>
  </>}
 </View>;
}
