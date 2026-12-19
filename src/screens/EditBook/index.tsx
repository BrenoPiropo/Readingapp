import React, { useCallback, useRef, useState } from 'react';
import { View, Text, ScrollView, ActivityIndicator, TouchableOpacity, StyleSheet,KeyboardAvoidingView,Platform } from 'react-native';
import { useLocalSearchParams, useRouter, useFocusEffect } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { BookForm } from '../../../components/BookForm';
import { RequestError } from '../../../components/RequestError';
import { LatestRequest, RequestState } from '../../services/latestRequest';
import { parsePage } from '../../services/readingRules';
import api from '../../services/api';
import {backOrReplace,bookRoute} from '../../services/navigation';

interface ExistingBook {
  id:number;title:string;author:string;totalPages:number;currentPage:number;
  isbn?:string|null;editionKey?:string|null;coverUrl?:string|null;
}
export function EditBookScreen(){
  const params=useLocalSearchParams();
  const id=parsePage(params.id);
  const router=useRouter();
  const insets=useSafeAreaInsets();
  const [state,setState]=useState<RequestState<ExistingBook>>({status:'loading'});
  const gate=useRef(new LatestRequest<ExistingBook>()).current;
  const load=useCallback(()=>{
    if(id===null){setState({status:'error',message:'Identificador do livro inválido.'});return;}
    gate.run(async signal=>(await api.get<ExistingBook>('/books/'+id+'/summary',{signal})).data,setState);
  },[id,gate]);
  useFocusEffect(useCallback(()=>{load();return()=>gate.cancel();},[load,gate]));
  return <SafeAreaView style={styles.screen}><KeyboardAvoidingView style={{flex:1}} behavior={Platform.OS==='ios'?'padding':'height'}><ScrollView contentContainerStyle={{padding:20}} keyboardShouldPersistTaps="handled">
    <View style={styles.header}><TouchableOpacity accessibilityRole="button" style={{minHeight:48,justifyContent:"center"}} onPress={()=>backOrReplace(router,id!==null?bookRoute(id):'/')}><Text style={styles.back}>Voltar</Text></TouchableOpacity><Text style={styles.title}>Editar livro</Text></View>
    {state.status==='loading'&&<ActivityIndicator color="#38BDF8"/>}
    {state.status==='error'&&<RequestError message={state.message} retry={load}/>}
    {state.status==='success'&&<BookForm key={state.data.id} initial={{
      title:state.data.title,author:state.data.author,totalPages:state.data.totalPages>0?String(state.data.totalPages):'',
      isbn:state.data.isbn??'',editionKey:state.data.editionKey??'',coverUrl:state.data.coverUrl??''
    }} minimumPages={Math.max(1,state.data.currentPage)} submitLabel="Salvar alterações"
      onSave={payload=>api.patch('/books/'+state.data.id,payload)} onSuccess={()=>backOrReplace(router,id!==null?bookRoute(id):'/')} onCancel={()=>backOrReplace(router,id!==null?bookRoute(id):'/')}/>}
  </ScrollView></KeyboardAvoidingView></SafeAreaView>;
}
const styles=StyleSheet.create({screen:{flex:1,backgroundColor:'#0B0F1A'},header:{gap:14,marginBottom:20},back:{color:'#7DD3FC'},title:{color:'#F8FAFC',fontSize:24,fontWeight:'700'}});
