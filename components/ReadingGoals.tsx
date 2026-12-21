import React,{useCallback,useEffect,useRef,useState} from 'react';
import {AppState,Modal,Pressable,ScrollView,StyleSheet,Text,View} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import {useFocusEffect} from 'expo-router';
import {Ionicons} from '@expo/vector-icons';
import {Button,Card,Field,Header,Notice,ProgressBar,Skeleton,useBody,useUI} from './ui';
import {usePalette,useThemedStyles} from '@/src/theme/AppThemeProvider';
import type {Palette} from '@/src/theme/tokens';
import {fonts} from '@/src/theme/tokens';
import {getCurrentUser,useSession} from '@/src/auth/SessionProvider';
import api from '@/src/services/api';
import {LatestRequest} from '@/src/services/latestRequest';
import {displayCivilDate} from '@/src/services/readingRules';
import {GOAL_PERIODS,GOAL_LABELS,draftFromGoals,validateGoals,goalPercent,goalRequestError,goalsForMode,type GoalDraft,type GoalPeriod,type GoalsSummary} from '@/src/services/readingGoals';
import {useReducedMotion} from '@/src/theme/useMotion';

const route='/users/me/reading-goals';
export function ReadingGoals({revision,refreshVersion,mode='full',onViewAll}:{revision:number;refreshVersion:number;mode?:'full'|'daily';onViewAll?:()=>void}){
  const {user}=useSession(),id=user?.id;
  const palette=usePalette(),styles=useThemedStyles(makeStyles),ui=useUI(),body=useBody(true);
  const [summary,setSummary]=useState<GoalsSummary|null>(null),[error,setError]=useState<string|null>(null),[refreshing,setRefreshing]=useState(false);
  const [draft,setDraft]=useState<GoalDraft|null>(null),[fieldErrors,setFieldErrors]=useState<Partial<Record<GoalPeriod,string>>>({});
  const [saving,setSaving]=useState(false),[saveError,setSaveError]=useState<string|null>(null);
  const dailyOnly=mode==='daily';
  const reduced=useReducedMotion();
  const gate=useRef(new LatestRequest<GoalsSummary>()).current,savingLock=useRef(false),refreshLock=useRef(false),mounted=useRef(true);
  const refresh=useCallback(()=>{
    if(!id||getCurrentUser()?.id!==id||savingLock.current||refreshLock.current)return;
    refreshLock.current=true;setRefreshing(true);setError(null);
    gate.run(async signal=>(await api.get<GoalsSummary>(route,{signal})).data,state=>{
      if(getCurrentUser()?.id!==id)return;
      if(state.status==='loading')return;
      refreshLock.current=false;setRefreshing(false);
      if(state.status==='success'){setSummary(state.data);setError(null);}
      else if(state.status==='error')setError(state.message);
    },0,goalRequestError);
  },[gate,id]);
  useEffect(()=>{mounted.current=true;return()=>{mounted.current=false;gate.cancel();};},[gate]);
  useFocusEffect(useCallback(()=>{
    refresh();const app=AppState.addEventListener('change',state=>{if(state==='active')refresh();});
    const timer=setInterval(()=>{if(AppState.currentState==='active')refresh();},60000);
    return()=>{app.remove();clearInterval(timer);gate.cancel();refreshLock.current=false;};
  },[refresh,gate,revision,refreshVersion]));
  const open=()=>{if(summary){setDraft(draftFromGoals(summary));setFieldErrors({});setSaveError(null);}};
  const close=()=>{if(!savingLock.current)setDraft(null);};
  async function save(){
    if(!draft||savingLock.current||getCurrentUser()?.id!==id)return;
    const result=validateGoals(draft);
    if(!result.ok){setFieldErrors(result.errors);return;}
    savingLock.current=true;setSaving(true);setSaveError(null);setFieldErrors({});gate.cancel();refreshLock.current=false;setRefreshing(false);
    try{
      const {data}=await api.patch<GoalsSummary>(route,result.targets);
      if(mounted.current&&getCurrentUser()?.id===id){setSummary(data);setError(null);setDraft(null);}
    }catch(e){if(mounted.current&&getCurrentUser()?.id===id)setSaveError(goalRequestError(e));}
    finally{savingLock.current=false;if(mounted.current&&getCurrentUser()?.id===id)setSaving(false);}
  }
  return <Card>
    {dailyOnly&&<View style={styles.heading}><Text accessibilityRole="header" style={styles.title}>Meta de hoje</Text>{onViewAll&&<Pressable accessibilityRole="button" accessibilityLabel="Ver todas as metas" onPress={onViewAll} style={styles.linkButton}><Text style={styles.link}>Ver metas →</Text></Pressable>}</View>}
    {summary?<>
      {goalsForMode(summary,mode).map(g=><View key={g.period} style={dailyOnly?styles.daily:styles.goal}>
        {(!dailyOnly||g.completed)&&<View style={styles.row}>{!dailyOnly&&<Text style={styles.label}>{GOAL_LABELS[g.period]}</Text>}{g.completed&&<View style={styles.achieved}><Ionicons name="checkmark-circle-outline" color={palette.success} size={17}/><Text style={{color:palette.success,fontWeight:'700'}}>Concluída</Text></View>}</View>}
        <View style={dailyOnly?styles.dailyRow:undefined}><Text style={dailyOnly?styles.dailyValue:ui.muted}>{g.target===null?`${g.pagesRead} páginas lidas · Sem meta definida`:`${g.pagesRead} de ${g.target} páginas`}</Text>{dailyOnly&&g.target!==null&&!g.completed&&<Text style={styles.detail}>Faltam {g.remaining} páginas</Text>}</View>
        {g.target!==null&&<><ProgressBar value={goalPercent(g)} label={'Meta '+GOAL_LABELS[g.period].toLowerCase()}/>{!dailyOnly&&!g.completed&&<Text style={styles.detail}>Faltam {g.remaining} páginas</Text>}</>}
        {!dailyOnly&&<Text style={styles.detail}>{g.start===g.end?displayCivilDate(g.start):`${displayCivilDate(g.start)} a ${displayCivilDate(g.end)}`}</Text>}
      </View>)}
      {!dailyOnly&&<Button label="Configurar metas" icon="settings-outline" variant="secondary" onPress={open}/>}
    </>:!error?<Skeleton label="Carregando metas" rows={1}/>:null}
    {!!error&&<Notice error text={(summary?'Progresso anterior. ':'')+error}/>}
    {(!dailyOnly||error)&&<Button label="Atualizar metas" icon="refresh-outline" variant={error?'secondary':'ghost'} busy={refreshing} disabled={saving} onPress={refresh} testID="refresh-reading-goals"/>}
    {!dailyOnly&&<Modal visible={!!draft} onRequestClose={close} animationType={reduced?'none':'fade'}>
      <SafeAreaView style={ui.screen} accessibilityViewIsModal>
        <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={body}>
          <Header title="Configurar metas" onBack={close}/>
          <Text style={ui.muted}>As páginas registradas em qualquer livro contam para as três metas. A semana começa na segunda-feira.</Text>
          {draft&&GOAL_PERIODS.map(period=><Field key={period} label={'Meta '+GOAL_LABELS[period].toLowerCase()+' (páginas)'} value={draft[period]} keyboardType="number-pad" maxLength={5} editable={!saving} error={fieldErrors[period]} placeholder={period==='daily'?'20':period==='weekly'?'140':'600'} hint={period==='daily'?'Obrigatória.':'Deixe em branco para não definir.'} onChangeText={value=>{setDraft(prev=>prev?{...prev,[period]:value}:prev);setFieldErrors(prev=>({...prev,[period]:undefined}));}}/>)}
          {!!saveError&&<Notice error text={saveError}/>}
          <Button label="Salvar metas" icon="checkmark-outline" busy={saving} onPress={()=>void save()}/>
          <Button label="Cancelar" variant="ghost" disabled={saving} onPress={close}/>
        </ScrollView>
      </SafeAreaView>
    </Modal>}
  </Card>;
}

const makeStyles=(p:Palette)=>StyleSheet.create({heading:{flexDirection:'row',alignItems:'center',gap:9,flexWrap:'wrap'},title:{fontSize:20,fontFamily:fonts.heading,color:p.text,flex:1},linkButton:{minHeight:48,justifyContent:'center',paddingHorizontal:4},link:{fontSize:13,fontWeight:'700',color:p.accent},daily:{gap:9},dailyRow:{flexDirection:'row',justifyContent:'space-between',alignItems:'center',gap:6,flexWrap:'wrap'},dailyValue:{fontSize:16,fontWeight:'700',color:p.text,flexShrink:1},goal:{paddingVertical:12,paddingHorizontal:14,borderRadius:12,backgroundColor:p.background,gap:7},row:{flexDirection:'row',flexWrap:'wrap',justifyContent:'space-between',alignItems:'center',gap:6},label:{color:p.text,fontWeight:'700',fontSize:16},detail:{color:p.muted,fontSize:13},achieved:{flexDirection:'row',gap:4,alignItems:'center',backgroundColor:p.successSoft,borderRadius:8,padding:5}});
