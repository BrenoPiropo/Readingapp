import {Button,Notice,Skeleton,Header} from '@/components/ui';
import {useUnsaved} from '@/src/services/useUnsaved';
import {Ionicons} from '@expo/vector-icons';
import React, { useCallback, useRef, useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, Alert, ActivityIndicator, KeyboardAvoidingView, Platform, ScrollView, StatusBar } from 'react-native';
import { useLocalSearchParams, useRouter, useFocusEffect } from 'expo-router';
import api from '../../services/api';
import {useSession} from '../../auth/SessionProvider';
import {knownBook,knownSession,canUseOffline} from '../../offline/readingCache';
import {useSync} from '../../offline/SyncProvider';
import {commandKey,InsightPayload} from '../../offline/queue';
import { styles } from './styles';
import { SafeAreaView } from 'react-native-safe-area-context';
import { backOrReplace,bookRoute } from '../../services/navigation';
import { LatestRequest, RequestState } from '../../services/latestRequest';
import { validateInsight, contentError, CONTENT_MAX } from '../../services/contentRules';
import { parsePage } from '../../services/readingRules';
import { RequestError } from '../../../components/RequestError';

interface BookContext { id:number; totalPages:number; sessions:{id:number;readAt:string;startPage:number;endPage:number}[]; }
export function CreateInsightScreen(){
  const params=useLocalSearchParams();
  const router=useRouter();
  const {enqueue}=useSync();
  const {user}=useSession();
  const [offline,setOffline]=useState(false);
  const pending=useRef<{payload:InsightPayload;key:string}|null>(null);
  const bookId=parsePage(params.bookId);
  const hasSession=params.sessionId!==undefined;
  const sessionId=hasSession?parsePage(params.sessionId):null;
  const [context,setContext]=useState<RequestState<BookContext>>({status:'loading'});
  const [content,setContent]=useState('');
  const [page,setPage]=useState('');
  const [loading,setLoading]=useState(false);
  const [error,setError]=useState("");
  const allow=useUnsaved(!!content.trim()||!!page.trim());
  const busy=useRef(false);
  const gate=useRef(new LatestRequest<BookContext>()).current;
  const load=useCallback(()=>{
    if(bookId===null||(hasSession&&sessionId===null)){setContext({status:'error',message:'Livro ou sessão inválida.'});return;}
    setOffline(false);
   gate.run(async signal=>{
   try{const book=(await api.get<Omit<BookContext,'sessions'>>('/books/'+bookId+'/summary',{signal})).data;
   const session=sessionId===null?null:(await api.get<BookContext['sessions'][number]&{bookId:number}>('/sessions/'+sessionId,{signal})).data;
   return {...book,sessions:session&&session.bookId===bookId?[session]:[]};
   }catch(e){if(signal.aborted||!user||!canUseOffline(e))throw e;
     const book=knownBook(user.id,bookId),session=sessionId===null?undefined:knownSession(user.id,bookId,sessionId);
     if(!book||(sessionId!==null&&!session))throw e;
     if(!signal.aborted)setOffline(true);return {...book,sessions:session?[session]:[]};
   }
  },setContext);
  },[bookId,sessionId,hasSession,gate,user]);
  useFocusEffect(useCallback(()=>{load();return()=>gate.cancel();},[load,gate]));

  const handleSaveInsight=async()=>{
    if(busy.current||context.status!=='success'||bookId===null)return;
    let fields;
    try{fields=validateInsight(content,page,context.data.totalPages);}catch(e){setError((e as Error).message);return;}
    if(sessionId!==null&&!context.data.sessions?.some(s=>s.id===sessionId)){
      Alert.alert('Sessão indisponível','Volte ao livro para criar uma anotação independente.');return;
    }
    busy.current=true;setLoading(true);setError('');
    try{
      const payload={bookId,...fields,...(sessionId!==null?{sessionId}:{})};
      if(!pending.current||JSON.stringify(pending.current.payload)!==JSON.stringify(payload))pending.current={payload,key:commandKey()};
      await enqueue({kind:'insight',...pending.current});
      allow();backOrReplace(router,bookId!==null?bookRoute(bookId):'/');
    }catch(error){setError(contentError(error));}
    finally{busy.current=false;setLoading(false);}
  };

  return <SafeAreaView style={styles.container}>
    <StatusBar barStyle="light-content" backgroundColor="#0B0F1A"/>
    <KeyboardAvoidingView behavior={Platform.OS==='ios'?'padding':'height'} style={{flex:1}}>
      <ScrollView contentContainerStyle={{flexGrow:1}} keyboardShouldPersistTaps="handled">
        <View style={styles.content}>
          <TouchableOpacity accessibilityRole="button" accessibilityState={{disabled:loading}} disabled={loading} onPress={()=>backOrReplace(router,bookId!==null?bookRoute(bookId):'/')} style={styles.backButton}><Text style={{color:'#38BDF8',fontSize:16,fontWeight:'600'}}>Voltar</Text></TouchableOpacity>
          <View style={styles.header}><Text style={styles.title}>Nova anotação</Text><Text style={styles.subtitle}>{sessionId===null?'Anotação independente do livro.':'Anotação vinculada à sessão; será preservada se ela for excluída.'}</Text></View>
          {context.status==='loading'&&<Skeleton rows={2}/>}
          {context.status==='error'&&<RequestError message={context.message} retry={load}/>}
          {context.status==='success'&&<>
            {offline&&<Text style={styles.subtitle}>Dados locais da ultima consulta. A validacao final ocorrera na sincronizacao.</Text>}
            {sessionId!==null&&<Text style={styles.subtitle}>{context.data.sessions?.some(s=>s.id===sessionId)?'Sessão #'+sessionId+' — '+context.data.sessions.find(s=>s.id===sessionId)?.readAt:'Sessão indisponível. Volte ao livro.'}</Text>}
            <View style={{marginBottom:16}}>
              <Text style={styles.label}>Página de referência (opcional, 1–{context.data.totalPages})</Text>
              <TextInput accessibilityLabel="Página de referência" style={[styles.textArea,{minHeight:60}]} placeholder="Ex: 42" placeholderTextColor="#94A3B8" keyboardType="numeric" value={page} onChangeText={setPage} editable={!loading}/>
            </View>
            <View style={styles.inputGroup}>
              <Text style={styles.label}>Sua anotação (mín. 3 caracteres)</Text>
              <TextInput accessibilityLabel="Sua anotação" style={styles.textArea} placeholder="O que você aprendeu?" placeholderTextColor="#94A3B8" multiline numberOfLines={8} value={content} onChangeText={setContent} textAlignVertical="top" maxLength={CONTENT_MAX*2} editable={!loading}/>
            </View>
        <Text style={styles.subtitle}>{[...content].length} / {CONTENT_MAX} caracteres</Text>
        {!!error&&<Notice error text={error}/>}
            <TouchableOpacity accessibilityRole="button" accessibilityState={{disabled:loading,busy:loading}} style={[styles.saveButton,loading&&{opacity:0.7}]} disabled={loading||(sessionId!==null&&!context.data.sessions?.some(s=>s.id===sessionId))} onPress={()=>void handleSaveInsight()}>
              {loading?<ActivityIndicator color="#FFF"/>:<Text style={styles.saveButtonText}>Salvar anotação</Text>}
            </TouchableOpacity>
          </>}
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  </SafeAreaView>;
}
