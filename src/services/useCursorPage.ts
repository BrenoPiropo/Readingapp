import React,{useState,useRef,useCallback} from 'react';
import {useFocusEffect} from 'expo-router';
import {CursorPage,appendPage} from './pagination';
import {requestError} from './latestRequest';
import api from './api';
/** One request at a time, abort on blur, reject stale completions, keep old page on a next-page error. */
export function useCursorPage<T extends {id:string|number}>(path:string,enabled=true){
 const [items,setItems]=useState<T[]>([]),[cursor,setCursor]=useState<string|null>(null),[loading,setLoading]=useState(true),[error,setError]=useState<string|null>(null);
 const active=useRef<AbortController|null>(null),next=useRef<string|null>(null),previousPath=useRef<string|null>(null);
 const load=useCallback(async(reset:boolean)=>{
  if(!enabled)return;
  if(reset&&previousPath.current!==path){previousPath.current=path;setItems([]);next.current=null;setCursor(null);}
  if(!reset&&(!next.current||active.current))return;
  if(reset)active.current?.abort();
  const controller=new AbortController();active.current=controller;setLoading(true);setError(null);
  try{
   const result=(await api.get<CursorPage<T>>(path,{signal:controller.signal,params:{limit:25,...(!reset&&next.current?{cursor:next.current}:{})}})).data;
   if(active.current!==controller||controller.signal.aborted)return;
   if(!reset&&next.current===result.nextCursor)throw new Error('Cursor nao avancou');
   next.current=result.nextCursor;setCursor(next.current);setItems(old=>appendPage(reset?[]:old,result.items));
  }catch(e){if(active.current===controller&&!controller.signal.aborted)setError(requestError(e));}
  finally{if(active.current===controller){active.current=null;setLoading(false);}}
 },[path,enabled]);
 useFocusEffect(useCallback(()=>{void load(true);return()=>{active.current?.abort();active.current=null;};},[load]));
 return {items,cursor,loading,error,refresh:()=>void load(true),more:()=>void load(false)};
}
