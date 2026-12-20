import React,{useState,useRef} from 'react';
import {FlatList,Text,View} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import {useRouter,useLocalSearchParams} from 'expo-router';
import {useCursorPage} from '@/src/services/useCursorPage';
import api from '@/src/services/api';
import {requestError} from '@/src/services/latestRequest';
import {ClubMessage} from '@/src/features/social/clubContracts';
import {ClubAction,ClubCard,ClubError,ClubField,ClubLoading,ClubText,styles} from '@/src/features/social/components/ClubUI';
export default function Messages(){
 const {id}=useLocalSearchParams<{id:string}>(),router=useRouter(),page=useCursorPage<ClubMessage>('/clubs/'+encodeURIComponent(id)+'/messages/page'),[message,setMessage]=useState(''),[error,setError]=useState<string|null>(null),[busy,setBusy]=useState(false),lock=useRef(false);
 async function send(){if(lock.current||!message.trim())return;lock.current=true;setBusy(true);setError(null);try{await api.post('/clubs/'+encodeURIComponent(id)+'/messages',{content:message.trim()});setMessage('');page.refresh();}catch(e){setError(requestError(e));}finally{setBusy(false);lock.current=false;}}
 return <SafeAreaView style={styles.screen}><FlatList data={page.error?[]:page.items} keyExtractor={m=>m.id} contentContainerStyle={styles.body} keyboardShouldPersistTaps="handled" refreshing={page.loading} onRefresh={page.refresh} ListHeaderComponent={<View style={{gap:12}}><ClubAction label="Voltar" onPress={()=>router.back()}/><Text style={styles.heading}>Conversas</Text><ClubError message={error??page.error}/>{!page.error&&<><ClubField label="Mensagem" value={message} onChangeText={setMessage} multiline maxLength={2000}/><ClubAction label="Enviar" disabled={busy||!message.trim()||page.loading} onPress={()=>void send()}/></>}</View>} ListEmptyComponent={page.loading?<ClubLoading/>:page.error?<ClubAction label="Tentar novamente" onPress={page.refresh}/>:<ClubText>Nenhuma mensagem ainda.</ClubText>} renderItem={({item})=><ClubCard title={item.user?.name??'Leitor'}><ClubText>{new Date(item.createdAt).toLocaleString('pt-BR')}</ClubText><ClubText>{item.content}</ClubText></ClubCard>} ListFooterComponent={page.cursor&&!page.error?<ClubAction label="Carregar mensagens anteriores" disabled={page.loading} onPress={page.more}/>:null}/></SafeAreaView>;
}
