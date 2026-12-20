import React, { useRef, useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, ActivityIndicator, StyleSheet } from 'react-native';
import { BookDraft, BookPayload, BookSave, validateBookDraft } from '../src/services/bookDraft';
import {Field,Button,Card,Notice} from './ui';
import {useUnsaved,confirmDiscard} from '../src/services/useUnsaved';
import { requestError } from '../src/services/latestRequest';

export function BookForm({ initial, minimumPages=1, submitLabel, onSave, onSuccess, onCancel }:{
  initial:BookDraft; minimumPages?:number; submitLabel:string;
  onSave:(payload:BookPayload)=>Promise<unknown>; onSuccess:()=>void; onCancel?:()=>void;
}){
  const [draft,setDraft]=useState(initial);
  const [loading,setLoading]=useState(false);
  const [error,setError]=useState<string|null>(null);
  const [advanced,setAdvanced]=useState(false);
  const dirty=JSON.stringify(draft)!==JSON.stringify(initial);
  const allow=useUnsaved(dirty);
  const guard=useRef(new BookSave()).current;
  const busy=useRef(false);
  const input=(key:keyof BookDraft,label:string,numeric=false)=><Field label={label} value={draft[key]}
      editable={!loading} keyboardType={numeric?'numeric':'default'} autoCapitalize={key==='editionKey'?'characters':key==='title'||key==='author'?'sentences':'none'}
      error={error&&((key==='title'||key==='author')&&(!draft[key].trim()||draft[key].length>255)||key==='totalPages'&&error.includes('páginas')||key==='isbn'&&error.includes('ISBN')||key==='editionKey'&&error.includes('Chave')||key==='coverUrl'&&error.includes('URL'))?error:undefined}
      onChangeText={value=>{setDraft(prev=>({...prev,[key]:value}));setError(null);}} />;
  const submit=async()=>{
    if(busy.current)return;
    let payload:BookPayload;
    try{payload=validateBookDraft(draft,minimumPages);}catch(e){setError((e as Error).message);setAdvanced(true);return;}
    busy.current=true;setLoading(true);setError(null);
    try{
      if(await guard.run(payload,onSave)){allow();onSuccess();}
    }catch(e){
      const response=(e as {response?:{status?:number;data?:{message?:unknown}}})?.response;
      const message=response?.data?.message;
      setError((response?.status===400||response?.status===409) && typeof message==='string'?message:requestError(e));
    }finally{busy.current=false;setLoading(false);}
  };
  return <Card>
    {input('title','Título')}
    {input('author','Autor')}
    {input('totalPages','Total de páginas (confirme sua edição)',true)}
    <Button label={advanced?'Ocultar detalhes da edição':'Detalhes da edição e capa'} variant="secondary" onPress={()=>setAdvanced(v=>!v)}/>
    {advanced&&<>{input('isbn','ISBN (opcional)')}{input('editionKey','Chave Open Library (opcional)')}{input('coverUrl','URL da capa (opcional)')}</>}
    {error&&<Notice error text={error}/>}
    <Button label={submitLabel} busy={loading} onPress={()=>void submit()}/>
    {onCancel&&<Button label="Cancelar" variant="ghost" disabled={loading} onPress={()=>confirmDiscard(dirty,()=>{allow();onCancel();})}/>}
  </Card>;
}
