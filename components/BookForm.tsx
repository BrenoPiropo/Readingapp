import React, { useRef, useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, ActivityIndicator, StyleSheet } from 'react-native';
import { BookDraft, BookPayload, BookSave, validateBookDraft } from '../src/services/bookDraft';
import { requestError } from '../src/services/latestRequest';

export function BookForm({ initial, minimumPages=1, submitLabel, onSave, onSuccess, onCancel }:{
  initial:BookDraft; minimumPages?:number; submitLabel:string;
  onSave:(payload:BookPayload)=>Promise<unknown>; onSuccess:()=>void; onCancel?:()=>void;
}){
  const [draft,setDraft]=useState(initial);
  const [loading,setLoading]=useState(false);
  const [error,setError]=useState<string|null>(null);
  const guard=useRef(new BookSave()).current;
  const busy=useRef(false);
  const input=(key:keyof BookDraft,label:string,numeric=false)=><View style={styles.field}>
    <Text style={styles.label}>{label}</Text>
    <TextInput accessibilityLabel={label} style={styles.input} value={draft[key]}
      editable={!loading} keyboardType={numeric?'numeric':'default'} autoCapitalize={key==='editionKey'?'characters':key==='title'||key==='author'?'sentences':'none'}
      onChangeText={value=>{setDraft(prev=>({...prev,[key]:value}));setError(null);}} />
  </View>;
  const submit=async()=>{
    if(busy.current)return;
    let payload:BookPayload;
    try{payload=validateBookDraft(draft,minimumPages);}catch(e){setError((e as Error).message);return;}
    busy.current=true;setLoading(true);setError(null);
    try{
      if(await guard.run(payload,onSave))onSuccess();
    }catch(e){
      const response=(e as {response?:{status?:number;data?:{message?:unknown}}})?.response;
      const message=response?.data?.message;
      setError((response?.status===400||response?.status===409) && typeof message==='string'?message:requestError(e));
    }finally{busy.current=false;setLoading(false);}
  };
  return <View style={styles.form}>
    {input('title','Título')}
    {input('author','Autor')}
    {input('totalPages','Total de páginas (confirme sua edição)',true)}
    {input('isbn','ISBN (opcional)')}
    {input('editionKey','Chave de edição Open Library (opcional)')}
    {input('coverUrl','URL da capa (opcional)')}
    {error && <Text accessibilityRole="alert" style={styles.error}>{error}</Text>}
    <TouchableOpacity accessibilityRole="button" disabled={loading} onPress={()=>void submit()} style={[styles.button,loading&&{opacity:0.6}]}>
      {loading?<ActivityIndicator color="#0B0F1A"/>:<Text style={styles.buttonText}>{submitLabel}</Text>}
    </TouchableOpacity>
    {onCancel && <TouchableOpacity disabled={loading} accessibilityRole="button" onPress={onCancel} style={{minHeight:48,justifyContent:"center"}}><Text style={styles.cancel}>Cancelar</Text></TouchableOpacity>}
  </View>;
}
const styles=StyleSheet.create({
  form:{gap:12,backgroundColor:'#161B2B',padding:16,borderRadius:16},
  field:{gap:6},label:{fontWeight:'600',color:'#CBD5E1',fontSize:14},
  input:{color:'#F8FAFC',backgroundColor:'#0B0F1A',borderColor:'#334155',borderWidth:1,borderRadius:10,padding:12,minHeight:48},
  error:{color:'#FCA5A5',fontSize:14},button:{backgroundColor:'#38BDF8',borderRadius:12,padding:14,minHeight:48,justifyContent:"center",alignItems:'center'},
  buttonText:{color:'#0B0F1A',fontWeight:'700'},cancel:{textAlign:'center',color:'#7DD3FC',padding:10}
});
