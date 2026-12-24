import React, { useRef, useState, useEffect } from 'react';
import { View } from 'react-native';
import { BookDraft, BookPayload, BookSave, normalizeCatalogDraft, validateBookDraft } from '../src/services/bookDraft';
import {BookCover} from './BookCover';
import {lookupBookCover} from '../src/services/bookSearchApi';
import {Field,Button,Card,Notice} from './ui';
import {useUnsaved,confirmDiscard} from '../src/services/useUnsaved';
import { requestError } from '../src/services/latestRequest';

export function BookForm({ initial, minimumPages=1, submitLabel, onSave, onSuccess, onCancel }:{
  initial:BookDraft; minimumPages?:number; submitLabel:string;
  onSave:(payload:BookPayload)=>Promise<unknown>; onSuccess:()=>void; onCancel?:()=>void;
}){
  const [draft,setDraft]=useState(()=>normalizeCatalogDraft(initial));
  const [loading,setLoading]=useState(false);
  const [error,setError]=useState<string|null>(null);
  const [coverBusy,setCoverBusy]=useState(false),[coverMessage,setCoverMessage]=useState<string|null>(null);
  const coverLock=useRef(false),mounted=useRef(true);
  useEffect(()=>{mounted.current=true;return()=>{mounted.current=false;};},[]);
  async function findCover(){
    if(coverLock.current||busy.current)return;
    coverLock.current=true;setCoverBusy(true);setCoverMessage(null);
    try{
      const url=await lookupBookCover(draft);
      if(!mounted.current)return;
      if(url&&normalizeCatalogDraft({...draft,coverUrl:url}).coverUrl){setDraft(prev=>({...prev,coverUrl:url}));setCoverMessage('Confira a prévia antes de salvar.');}
      else setCoverMessage('Nenhuma capa correspondente encontrada. Você ainda pode salvar o livro.');
    }catch(e){
      if(mounted.current)setCoverMessage(e instanceof Error&&e.message.includes('Informe')?e.message:'Não foi possível buscar a capa. Tente novamente ou salve o livro sem capa.');
    }finally{coverLock.current=false;if(mounted.current)setCoverBusy(false);}
  }
  const dirty=JSON.stringify(draft)!==JSON.stringify(normalizeCatalogDraft(initial));
  const allow=useUnsaved(dirty);
  const guard=useRef(new BookSave()).current;
  const busy=useRef(false);
  const input=(key:'title'|'author'|'totalPages',label:string,numeric=false)=><Field label={label} value={draft[key]}
      editable={!loading&&!coverBusy} keyboardType={numeric?'numeric':'default'} autoCapitalize={key==='title'||key==='author'?'sentences':'none'}
      error={error&&((key==='title'||key==='author')&&(!draft[key].trim()||draft[key].length>255)||key==='totalPages'&&error.includes('páginas'))?error:undefined}
      onChangeText={value=>{setDraft(prev=>({...prev,[key]:value}));setError(null);}} />;
  const submit=async()=>{
    if(busy.current||coverLock.current)return;
    let payload:BookPayload;
    try{payload=validateBookDraft(normalizeCatalogDraft(draft),minimumPages);}catch(e){setError((e as Error).message);return;}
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
    <View style={{flexDirection:'row',flexWrap:'wrap',alignItems:'center',gap:14}}>
      <BookCover book={{title:draft.title||'Sem capa',author:draft.author,coverUrl:draft.coverUrl,isbn:draft.isbn,editionKey:draft.editionKey}} style={{width:86,height:124,borderRadius:9}}/>
      <View style={{flex:1,minWidth:150,gap:8}}>
        <Button label="Buscar capa online" icon="image-outline" variant="secondary" busy={coverBusy} disabled={loading} onPress={()=>void findCover()}/>
      </View>
    </View>
    {coverMessage&&<Notice text={coverMessage}/>}
    {input('title','Título')}
    {input('author','Autor')}
    {input('totalPages','Total de páginas',true)}
    {error&&<Notice error text={error}/>}
    <Button label={submitLabel} disabled={coverBusy} busy={loading} onPress={()=>void submit()}/>
    {onCancel&&<Button label="Cancelar" variant="ghost" disabled={loading||coverBusy} onPress={()=>confirmDiscard(dirty,()=>{allow();onCancel();})}/>}
  </Card>;
}
