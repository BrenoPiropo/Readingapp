import React,{useRef,useState} from 'react';
import {ActivityIndicator,FlatList,KeyboardAvoidingView,Platform,Pressable,StyleSheet,Text,TextInput,View} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import {useRouter,useLocalSearchParams} from 'expo-router';
import {Ionicons} from '@expo/vector-icons';
import {useCursorPage} from '@/src/services/useCursorPage';
import api from '@/src/services/api';
import {reportReader} from '@/src/features/social/reportReader';
import {requestError} from '@/src/services/latestRequest';
import {useSession,getCurrentUser} from '@/src/auth/SessionProvider';
import type {ClubMessage} from '@/src/features/social/clubContracts';
import {ReaderAvatar,ReaderLink} from '@/src/features/social/components/ClubIdentity';
import {usePalette,useThemedStyles} from '@/src/theme/AppThemeProvider';
import type {Palette} from '@/src/theme/tokens';
import {Button,Header,EmptyState,Notice,Skeleton} from '@/components/ui';
import {backOrReplace} from '@/src/services/navigation';

export default function Messages(){
 const p=usePalette(),styles=useThemedStyles(makeStyles),{id}=useLocalSearchParams<{id:string}>(),router=useRouter(),{user}=useSession();
 const page=useCursorPage<ClubMessage>('/clubs/'+encodeURIComponent(id)+'/messages/page'),[message,setMessage]=useState(''),[error,setError]=useState<string|null>(null),[busy,setBusy]=useState(false),lock=useRef(false);
 async function send(){if(lock.current||!message.trim()||page.error||getCurrentUser()?.id!==user?.id)return;lock.current=true;setBusy(true);setError(null);try{await api.post('/clubs/'+encodeURIComponent(id)+'/messages',{content:message.trim()});if(getCurrentUser()?.id===user?.id){setMessage('');page.refresh();}}catch(e){if(getCurrentUser()?.id===user?.id)setError(requestError(e));}finally{setBusy(false);lock.current=false;}}
 const disabled=busy||!message.trim()||page.loading||!!page.error;
 return <SafeAreaView style={styles.screen}><KeyboardAvoidingView style={{flex:1}} behavior={Platform.OS==='ios'?'padding':undefined}>
  <View style={styles.header}><Header title="Conversas" onBack={()=>backOrReplace(router,{pathname:'/club/[id]',params:{id}})}/></View>
  {!!(error??page.error)&&<View style={{paddingHorizontal:16,paddingVertical:8}}><Notice error text={(error??page.error)!}/></View>}
  <FlatList style={{flex:1}} data={page.error?[]:page.items} inverted={!page.error&&page.items.length>0} keyExtractor={m=>m.id} contentContainerStyle={[styles.list,(!page.items.length||page.error)&&{flexGrow:1,justifyContent:'center'}]} keyboardShouldPersistTaps="handled" refreshing={page.loading&&page.items.length>0} onRefresh={page.refresh}
   ListEmptyComponent={page.loading?<Skeleton label="Carregando conversas" rows={2}/>:page.error?<Button label="Tentar novamente" variant="secondary" onPress={page.refresh}/>:<EmptyState title="Comece a conversa" description="Compartilhe suas impressões sobre a leitura com o clube."/>}
    renderItem={({item})=>{const mine=item.userId===user?.id,name=item.user?.name??'Leitor',when=new Date(item.createdAt);return <View style={[styles.messageRow,mine&&{justifyContent:'flex-end'}]}>{!mine&&<ReaderLink id={item.userId} name={name}><ReaderAvatar name={name} url={item.user?.avatarUrl} size={32}/></ReaderLink>}<View style={[styles.bubble,mine&&styles.mine]}>{!mine&&<ReaderLink id={item.userId} name={name}><Text style={styles.name}>{name}</Text></ReaderLink>}<Text style={styles.content}>{item.content}</Text>{!mine&&<Pressable accessibilityRole="button" accessibilityLabel="Denunciar mensagem" onPress={()=>reportReader(item.userId,item.id)}><Text style={styles.date}>Denunciar</Text></Pressable>}<Text style={styles.date}>{Number.isNaN(when.getTime())?'':when.toLocaleString('pt-BR',{day:'2-digit',month:'2-digit',hour:'2-digit',minute:'2-digit'})}</Text></View></View>;}}
   ListFooterComponent={page.cursor&&!page.error?<Button label="Carregar mensagens anteriores" variant="ghost" busy={page.loading} onPress={page.more}/>:null}/>
  {!page.error&&<View style={styles.composer}><TextInput accessibilityLabel="Mensagem" value={message} onChangeText={setMessage} editable={!busy} multiline maxLength={2000} placeholder="Escreva sua mensagem…" placeholderTextColor={p.muted} style={styles.input}/><Pressable accessibilityRole="button" accessibilityLabel="Enviar" accessibilityState={{disabled,busy}} disabled={disabled} onPress={()=>void send()} style={({pressed})=>[styles.send,(disabled||pressed)&&{opacity:.55}]}>{busy?<ActivityIndicator color={p.accentText}/>:<Ionicons accessible={false} name="send-outline" size={22} color={p.accentText}/>}</Pressable></View>}
 </KeyboardAvoidingView></SafeAreaView>;
}
const makeStyles=(p:Palette)=>StyleSheet.create({screen:{flex:1,backgroundColor:p.background},header:{padding:16,borderBottomWidth:1,borderBottomColor:p.border,backgroundColor:p.surface},list:{padding:16,gap:12,width:'100%',maxWidth:760,alignSelf:'center'},messageRow:{flexDirection:'row',alignItems:'flex-start',gap:8},bubble:{maxWidth:'82%',padding:12,gap:6,backgroundColor:p.surface,borderWidth:1,borderColor:p.border,borderTopLeftRadius:5,borderTopRightRadius:16,borderBottomLeftRadius:16,borderBottomRightRadius:16},mine:{backgroundColor:p.accentSoft,borderColor:p.accent,borderTopLeftRadius:16,borderTopRightRadius:5},name:{color:p.accent,fontWeight:'700',fontSize:13},content:{color:p.text,fontSize:16,lineHeight:23},date:{color:p.muted,fontSize:12,textAlign:'right'},composer:{flexDirection:'row',alignItems:'flex-end',padding:12,gap:10,borderTopWidth:1,borderTopColor:p.border,backgroundColor:p.surface},input:{flex:1,minHeight:48,maxHeight:130,padding:12,borderRadius:14,borderWidth:1,borderColor:p.controlBorder,color:p.text,backgroundColor:p.background,fontSize:16},send:{width:50,height:50,borderRadius:15,alignItems:'center',justifyContent:'center',backgroundColor:p.accent}});
