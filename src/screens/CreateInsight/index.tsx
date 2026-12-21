import {Button,Notice,Skeleton,Header,Field,Card} from '@/components/ui';
import {useUnsaved} from '@/src/services/useUnsaved';
import {Ionicons} from '@expo/vector-icons';
import React, { useCallback, useRef, useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, Alert, ActivityIndicator, KeyboardAvoidingView, Platform, ScrollView } from 'react-native';
import { useLocalSearchParams, useRouter, useFocusEffect } from 'expo-router';
import api from '../../services/api';
import {useSession} from '../../auth/SessionProvider';
import {knownBook,knownSession,canUseOffline} from '../../offline/readingCache';
import {useSync} from '../../offline/SyncProvider';
import {commandKey,InsightPayload} from '../../offline/queue';
import { useStyles } from './styles';
import { SafeAreaView } from 'react-native-safe-area-context';
import { backOrReplace,bookRoute } from '../../services/navigation';
import { LatestRequest, RequestState } from '../../services/latestRequest';
import { validateInsight, contentError, CONTENT_MAX } from '../../services/contentRules';
import { parsePage } from '../../services/readingRules';
import { RequestError } from '../../../components/RequestError';

interface BookContext { id:number; totalPages:number; sessions:{id:number;readAt:string;startPage:number;endPage:number}[]; }
export function CreateInsightScreen(){
  const styles=useStyles();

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
    
    <KeyboardAvoidingView behavior={Platform.OS==='ios'?'padding':'height'} style={{flex:1}}>
      <ScrollView contentContainerStyle={{flexGrow:1}} keyboardShouldPersistTaps="handled">
        <View style={styles.content}>
          <Header title="Nova anotação" subtitle={sessionId===null?"Anotação independente do livro.":"Vinculada à leitura e preservada mesmo se a sessão for excluída."} onBack={()=>backOrReplace(router,bookId!==null?bookRoute(bookId):'/')}/>
          {context.status==='loading'&&<Skeleton rows={2}/>}
          {context.status==='error'&&<RequestError message={context.message} retry={load}/>}
          {context.status==='success'&&<>
            {offline&&<Text style={styles.subtitle}>Dados locais da última consulta. A validação final ocorrerá na sincronização.</Text>}
            {sessionId!==null&&<Text style={styles.subtitle}>{context.data.sessions?.some(s=>s.id===sessionId)?'Sessão #'+sessionId+' — '+context.data.sessions.find(s=>s.id===sessionId)?.readAt:'Sessão indisponível. Volte ao livro.'}</Text>}
            <Card>
              <Field label="Página de referência" hint={'Opcional · 1 a '+context.data.totalPages} placeholder="Ex.: 42" keyboardType="number-pad" value={page} onChangeText={setPage} editable={!loading}/>
              <Field label="Sua anotação" hint="Mínimo de 3 caracteres." placeholder="O que você aprendeu?" multiline value={content} onChangeText={setContent} maxLength={CONTENT_MAX*2} editable={!loading}/>
              <Text style={styles.subtitle}>{[...content].length} / {CONTENT_MAX} caracteres</Text>
            </Card>
            {!!error&&<Notice error text={error}/>}
            <Button label="Salvar anotação" busy={loading} disabled={sessionId!==null&&!context.data.sessions?.some(s=>s.id===sessionId)} onPress={()=>void handleSaveInsight()}/>
          </>}
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  </SafeAreaView>;
}
