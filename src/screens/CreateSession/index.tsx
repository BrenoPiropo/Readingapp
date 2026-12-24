import {usePalette} from '@/src/theme/AppThemeProvider';
import {useBody} from '@/components/ui';
import {DateField} from '@/components/DateField';
import React,{useEffect,useRef,useState} from 'react';
import {ScrollView,KeyboardAvoidingView,Platform,Text,View} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import {useLocalSearchParams,useRouter} from 'expo-router';
import {Button,Card,Field,Header,Notice,Skeleton,useUI} from '@/components/ui';
import {useSync} from '@/src/offline/SyncProvider';
import {SessionSubmission} from '@/src/services/sessionSubmission';
import {civilToday,parsePage,isCivilDate} from '@/src/services/readingRules';
import {nextPage,sessionFields} from '@/src/services/readingUX';
import {backOrReplace,bookRoute} from '@/src/services/navigation';
import {useUnsaved} from '@/src/services/useUnsaved';
import api from '@/src/services/api';
import {requestError} from '@/src/services/latestRequest';
import {useReadingHaptic} from '@/src/theme/MotionView';

export function CreateSessionScreen(){
  const palette=usePalette();
  const ui=useUI();
 const readingHaptic=useReadingHaptic();

 const body=useBody(true);
 const params=useLocalSearchParams<{bookId:string;totalPages:string;currentPage?:string;title?:string;sessionId?:string}>(),router=useRouter(),{enqueue}=useSync();
 const id=parsePage(params.bookId),total=parsePage(params.totalPages),sessionId=parsePage(params.sessionId);
 const defaults={start:total?nextPage(Number(params.currentPage)||0,total):'',end:'',date:civilToday(),duration:''};
 const [draft,setDraft]=useState(defaults),[baseline,setBaseline]=useState(defaults),[ready,setReady]=useState(!params.sessionId),[loadError,setLoadError]=useState(''),[attempt,setAttempt]=useState(0),[busy,setBusy]=useState(false),[error,setError]=useState('');
 const lock=useRef(false),submission=useRef(new SessionSubmission()).current;
 const allow=useUnsaved(JSON.stringify(draft)!==JSON.stringify(baseline));
 const back=()=>backOrReplace(router,id?bookRoute(id):'/');
 useEffect(()=>{if(!params.sessionId)return;if(!sessionId||!id){setLoadError('Sessão inválida.');return;}const controller=new AbortController();setReady(false);setLoadError('');void api.get('/sessions/'+sessionId,{signal:controller.signal}).then(({data})=>{if(controller.signal.aborted)return;if(data.bookId!==id)throw Error('Sessão de outro livro');const value={start:String(data.startPage),end:String(data.endPage),date:String(data.readAt),duration:data.durationMinutes?String(data.durationMinutes):''};setDraft(value);setBaseline(value);setReady(true);}).catch(e=>{if(!controller.signal.aborted)setLoadError(requestError(e));});return()=>controller.abort();},[params.sessionId,sessionId,id,attempt]);
 const [submitted,setSubmitted]=useState(false);
 const start=parsePage(draft.start),end=parsePage(draft.end);
 const startError=submitted&&(!start||!total||start>total)?"Informe uma página inicial válida.":undefined;
 const endError=submitted&&(!end||!start||!total||end<start||end>total)?"Confira a página final.":undefined;
 const durationError=submitted&&draft.duration.trim()!==""&&(!/^\d+$/.test(draft.duration.trim())||Number(draft.duration)>2147483647)?"Use minutos inteiros e não negativos.":undefined;
 const set=(field:keyof typeof draft)=>(value:string)=>{setDraft(old=>({...old,[field]:value}));setError('');};
 let count=0;try{if(total){const f=sessionFields(draft.start,draft.end,draft.date,draft.duration,total);count=f.endPage-f.startPage+1;}}catch{}
 async function save(){if(lock.current||!ready||!id||!total)return;setSubmitted(true);setError('');try{const f=sessionFields(draft.start,draft.end,draft.date,draft.duration,total);lock.current=true;setBusy(true);if(sessionId)await api.patch('/sessions/'+sessionId,f);else if(!await submission.submit(id,f.startPage,f.endPage,(payload,key)=>enqueue({kind:'session',payload,key}),{readAt:f.readAt,durationMinutes:f.durationMinutes}))return;readingHaptic();allow();back();}catch(e){setError(lock.current?requestError(e):(e instanceof Error?e.message:'Confira os campos.'));}finally{lock.current=false;setBusy(false);}}
 return <SafeAreaView style={ui.screen}><KeyboardAvoidingView style={{flex:1}} behavior={Platform.OS==='ios'?'padding':'height'}><ScrollView contentContainerStyle={body} keyboardShouldPersistTaps="handled">
 <Header title={sessionId?'Editar sessão':'Registrar leitura'} subtitle={params.title||'Informe seu intervalo de leitura'} onBack={back}/>
 {!id||!total?<Notice error text="Livro inválido. Volte aos detalhes."/>:loadError?<><Notice error text={loadError}/><Button label="Tentar novamente" onPress={()=>setAttempt(n=>n+1)}/></>:!ready?<Skeleton/>:<>
 <Card><Text style={ui.muted}>Total da edição: {total} páginas</Text><Field label="Página inicial" error={startError} keyboardType="number-pad" value={draft.start} onChangeText={set('start')} editable={!busy}/>
 <Field label="Página final" error={endError} keyboardType="number-pad" value={draft.end} onChangeText={set('end')} editable={!busy}/>
 <DateField label="Data de leitura" value={draft.date} onChange={set("date")} disabled={busy} maxToday error={submitted&&(!isCivilDate(draft.date)||draft.date>civilToday())?"Data inválida ou futura.":undefined}/>
 <Field label="Duração em minutos (opcional)" error={durationError} keyboardType="number-pad" value={draft.duration} onChangeText={set('duration')} editable={!busy}/>
 <View accessibilityLiveRegion="polite"><Text style={{color:palette.accent,fontSize:26,fontWeight:'800'}}>{count} {count===1?'página':'páginas'}</Text><Text style={ui.muted}>Total nesta sessão</Text></View></Card>
 {error&&<Notice text={error} error/>}<Notice text={sessionId?'A edição é confirmada pelo servidor.':'O registro fica protegido no aparelho até a confirmação do servidor.'}/><Button testID="save-reading-session" label={sessionId?'Salvar alterações':'Registrar leitura'} busy={busy} onPress={()=>void save()}/></>}
 </ScrollView></KeyboardAvoidingView></SafeAreaView>;
}
