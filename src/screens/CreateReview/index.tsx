import {Button,Notice,Skeleton,Header} from '@/components/ui';
import {useUnsaved} from '@/src/services/useUnsaved';
import {Ionicons} from '@expo/vector-icons';
import React, { useCallback, useRef, useState } from 'react';
import { View,Text,TextInput,TouchableOpacity,Alert,ActivityIndicator,ScrollView,KeyboardAvoidingView,Platform } from 'react-native';
import { useLocalSearchParams,useRouter,useFocusEffect } from 'expo-router';
import api from '../../services/api';
import { styles } from './styles';
import { SafeAreaView } from 'react-native-safe-area-context';
import { backOrReplace,bookRoute } from '../../services/navigation';
import { LatestRequest,RequestState } from '../../services/latestRequest';
import { validateReview,reviewDraft,reviewRequest,ReviewData,contentError,CONTENT_MAX } from '../../services/contentRules';
import { parsePage } from '../../services/readingRules';
import { RequestError } from '../../../components/RequestError';

interface BookContext { id:number; review?:ReviewData|null }
export function CreateReviewScreen(){
  const {bookId:rawId}=useLocalSearchParams();
  const bookId=parsePage(rawId);
  const router=useRouter();
  const [context,setContext]=useState<RequestState<BookContext>>({status:'loading'});
  const [rating,setRating]=useState(0);
  const [content,setContent]=useState('');
  const [reviewId,setReviewId]=useState<number|null>(null);
  const [loading,setLoading]=useState(false);
  const [error,setError]=useState("");
  const baseline=useRef({content:"",rating:0});
  const allow=useUnsaved(context.status==="success"&&(content!==baseline.current.content||rating!==baseline.current.rating));
  const busy=useRef(false);
  const gate=useRef(new LatestRequest<BookContext>()).current;
  const load=useCallback(()=>{
    if(bookId===null){setContext({status:'error',message:'Livro inválido.'});return;}
    gate.run(async signal=>(await api.get<BookContext>('/books/'+bookId+'/summary',{signal})).data,state=>{
      if(state.status==='success'){
        const draft=reviewDraft(state.data.review);
        baseline.current={rating:draft.rating,content:draft.content};setRating(draft.rating);setContent(draft.content);setReviewId(draft.reviewId);
      }
      setContext(state);
    });
  },[bookId,gate]);
  useFocusEffect(useCallback(()=>{load();return()=>gate.cancel();},[load,gate]));

  const save=async()=>{
    if(busy.current||context.status!=='success'||bookId===null)return;
    let fields;
    try{fields=validateReview(content,rating);}catch(e){setError((e as Error).message);return;}
    busy.current=true;setLoading(true);setError('');
    try{
      const request=reviewRequest(bookId,reviewId,fields);
      if(request.method==='PATCH')await api.patch(request.path,request.body);
      else await api.post(request.path,request.body);
      allow();backOrReplace(router,bookId!==null?bookRoute(bookId):'/');
    }catch(e){setError(contentError(e));}
    finally{busy.current=false;setLoading(false);}
  };
  return <SafeAreaView style={styles.container}><KeyboardAvoidingView style={{flex:1}} behavior={Platform.OS==='ios'?'padding':'height'}><ScrollView keyboardShouldPersistTaps="handled">
    <View style={styles.content}>
      <TouchableOpacity accessibilityRole="button" accessibilityState={{disabled:loading}} disabled={loading} onPress={()=>backOrReplace(router,bookId!==null?bookRoute(bookId):'/')} style={styles.backButton}><Text style={{color:'#38BDF8',fontSize:16}}>Voltar</Text></TouchableOpacity>
      <View style={styles.header}><Text style={styles.title}>{reviewId===null?'Avaliação':'Editar resenha'}</Text><Text style={styles.subtitle}>O que você achou desta leitura?</Text></View>
      {context.status==='loading'&&<Skeleton rows={2}/>}
      {context.status==='error'&&<RequestError message={context.message} retry={load}/>}
      {context.status==='success'&&<>
        <Text style={styles.label}>Sua nota</Text>
        <View style={styles.ratingContainer}>
          {[1,2,3,4,5].map(star=><TouchableOpacity key={star} style={styles.starButton} accessibilityRole="button" accessibilityLabel={star+' estrelas'} accessibilityState={{selected:star===rating,disabled:loading}} disabled={loading} onPress={()=>setRating(star)}>
            <Ionicons name={star<=rating?"star":"star-outline"} size={30} color={star<=rating?"#FBBF24":"#94A3B8"}/>
          </TouchableOpacity>)}
        </View>
        <View style={styles.inputGroup}>
          <Text style={styles.label}>Resenha (mín. 10 caracteres)</Text>
          <TextInput accessibilityLabel="Resenha" style={styles.textArea} placeholder="Escreva sua opinião sobre o livro..." placeholderTextColor="#94A3B8" multiline value={content} onChangeText={setContent} editable={!loading} maxLength={CONTENT_MAX*2}/>
        </View>
        <Text style={{color:'#94A3B8',marginBottom:12}}>Sua resenha será salva como privada. {context.data.review?.isPublic?'A edição remove a publicação anterior.':''}</Text>
        <Text style={styles.subtitle}>{[...content].length} / {CONTENT_MAX} caracteres</Text>
        {!!error&&<Notice error text={error}/>}
        <TouchableOpacity accessibilityRole="button" accessibilityState={{disabled:loading,busy:loading}} style={[styles.saveButton,loading&&{opacity:0.7}]} disabled={loading} onPress={()=>void save()}>
          {loading?<ActivityIndicator color="#FFF"/>:<Text style={styles.saveButtonText}>{reviewId===null?'Salvar resenha':'Salvar alterações'}</Text>}
        </TouchableOpacity>
      </>}
    </View>
  </ScrollView></KeyboardAvoidingView></SafeAreaView>;
}
