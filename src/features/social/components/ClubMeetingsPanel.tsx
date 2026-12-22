import React,{useState} from 'react';
import {Linking,Text,View} from 'react-native';
import {usePalette} from '@/src/theme/AppThemeProvider';
import {displayCivilDate} from '@/src/services/readingRules';
import api from '@/src/services/api';
import {ClubDetail,safeWebLink,validCivilDate} from '../clubContracts';
import {ClubAction,ClubCard,ClubField,ClubError,ClubText} from './ClubUI';
import {DateField} from '@/components/DateField';

export function ClubMeetingsPanel({club,leader,busy,run}:{club:ClubDetail;leader:boolean;busy:boolean;run:(action:()=>Promise<unknown>)=>Promise<boolean>}){
 const palette=usePalette(),[showCreate,setShowCreate]=useState(false),[showCalendar,setShowCalendar]=useState(false),[title,setTitle]=useState(''),[location,setLocation]=useState(''),[date,setDate]=useState(''),[time,setTime]=useState(''),[error,setError]=useState<string|null>(null);
 async function create(){
  setError(null);
  const timeZone=Intl.DateTimeFormat().resolvedOptions().timeZone||'America/Sao_Paulo';
  if(await run(()=>api.post('/clubs/'+club.id+'/meetings',{title:title.trim(),meetingUrl:location.trim(),date:date.trim(),time:time.trim(),timeZone}))){
   setTitle('');setLocation('');setDate('');setTime('');setShowCalendar(false);setShowCreate(false);
  }
 }
 return <ClubCard title="Encontros">
  {club.meetings.length?club.meetings.map(m=>{
   const link=safeWebLink(m.meetingUrl||''),day=validCivilDate(m.scheduledDate)?displayCivilDate(m.scheduledDate):m.scheduledDate;
   return <View key={m.id} style={{gap:9,padding:12,borderRadius:12,backgroundColor:palette.background}}>
    <Text style={{color:palette.text,fontSize:16,fontWeight:'700'}}>{m.title}</Text>
    <ClubText>{[day,m.scheduledTime].filter(Boolean).join(' · ')||'Data e horário a combinar'}</ClubText>
    {!!m.meetingUrl&&!link&&<Text selectable style={{color:palette.secondary,fontSize:15}}>{m.meetingUrl}</Text>}
    {link&&<ClubAction variant="secondary" icon="open-outline" label="Abrir link do encontro" onPress={()=>void Linking.openURL(link).catch(()=>setError('Não foi possível abrir o link.'))}/>}
   </View>;
  }):<ClubText>Nenhum encontro marcado.</ClubText>}
  {leader&&<>
   <ClubAction variant="secondary" icon={showCreate?'close':'add-circle-outline'} label={showCreate?'Fechar formulário':'Novo encontro'} disabled={busy} onPress={()=>setShowCreate(v=>!v)}/>
   {showCreate&&<>
    <ClubText>Defina como o clube vai se reunir. Os detalhes podem ficar em aberto.</ClubText>
    <ClubField label="Título" value={title} onChangeText={setTitle} placeholder="Encontro do clube" maxLength={150} editable={!busy}/>
    <ClubField label="Data" value={date} onChangeText={setDate} placeholder="Ex.: 25/01/2027 ou próximo domingo" maxLength={255} editable={!busy}/>
    <ClubAction variant="ghost" compact icon="calendar-outline" label={showCalendar?'Ocultar calendário':'Escolher no calendário'} disabled={busy} onPress={()=>setShowCalendar(v=>!v)}/>
    {showCalendar&&<DateField label="Data no calendário (opcional)" value={validCivilDate(date)?date:''} onChange={v=>{setDate(v);setShowCalendar(false);}} disabled={busy}/>}
    <ClubField label="Horário" value={time} onChangeText={setTime} placeholder="Ex.: 19h, à tarde ou a combinar" maxLength={255} editable={!busy}/>
    <ClubField label="Local ou link" value={location} onChangeText={setLocation} placeholder="Biblioteca, Google Meet, Zoom..." maxLength={255} editable={!busy}/>
    <ClubAction variant="primary" icon="calendar-outline" label="Marcar reunião" busy={busy} disabled={busy} onPress={()=>void create()}/>
   </>}
  </>}
  <ClubError message={error}/>
 </ClubCard>;
}
