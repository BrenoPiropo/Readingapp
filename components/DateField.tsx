import React,{useState} from 'react';
import {View,Text,Modal,ScrollView,Pressable,StyleSheet} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import {civilToday,isCivilDate} from '@/src/services/readingRules';
import {Field,Button,Header,ui} from './ui';
import {palette} from '@/src/theme/tokens';
export function DateField({label,value,onChange,disabled=false,maxToday=false,error}:{label:string;value:string;onChange:(v:string)=>void;disabled?:boolean;maxToday?:boolean;error?:string}){
 const [open,setOpen]=useState(false),[month,setMonth]=useState(civilToday().slice(0,7));
 const today=civilToday(),[y,m]=month.split('-').map(Number);
 const days=new Date(Date.UTC(y,m,0)).getUTCDate(),first=new Date(Date.UTC(y,m-1,1)).getUTCDay();
 const shift=(n:number)=>{const d=new Date(Date.UTC(y,m-1+n,1));setMonth(d.toISOString().slice(0,7));};
 return <View style={{gap:8}}><Field label={label+" (AAAA-MM-DD)"} error={error} value={value} onChangeText={onChange} maxLength={10} editable={!disabled} placeholder="AAAA-MM-DD"/>
 <View style={ui.row}><Button label="Calendário" icon="calendar-outline" variant="secondary" disabled={disabled} onPress={()=>{setMonth(isCivilDate(value)?value.slice(0,7):today.slice(0,7));setOpen(true);}}/><Button label="Hoje" variant="ghost" disabled={disabled} onPress={()=>onChange(today)}/></View>
 <Modal visible={open} onRequestClose={()=>setOpen(false)} animationType="none"><SafeAreaView style={ui.screen}><ScrollView contentContainerStyle={ui.body}><Header title="Escolher data" onBack={()=>setOpen(false)}/><Text style={ui.text}>{new Date(Date.UTC(y,m-1,1)).toLocaleDateString('pt-BR',{month:'long',year:'numeric',timeZone:'UTC'})}</Text>
 <View style={ui.row}><Button label="Mês anterior" variant="secondary" onPress={()=>shift(-1)}/><Button label="Próximo mês" variant="secondary" onPress={()=>shift(1)}/></View>
 <ScrollView horizontal showsHorizontalScrollIndicator={false}><View style={[styles.grid,{width:336}]}>{['D','S','T','Q','Q','S','S'].map((d,i)=><Text key={'weekday'+i} style={styles.week}>{d}</Text>)}{Array.from({length:first},(_,i)=><View key={'blank'+i} style={styles.cell}/>)}{Array.from({length:days},(_,i)=>{const date=month+'-'+String(i+1).padStart(2,'0'),future=maxToday&&date>today;return <Pressable key={date} accessibilityRole="button" accessibilityLabel={date} accessibilityState={{selected:date===value,disabled:future}} disabled={future} onPress={()=>{onChange(date);setOpen(false);}} style={[styles.cell,date===value&&{backgroundColor:palette.accent},future&&{opacity:.35}]}><Text style={{color:date===value?palette.accentText:palette.text,fontSize:16}}>{i+1}</Text></Pressable>;})}</View></ScrollView>
 <Button label="Cancelar" variant="ghost" onPress={()=>setOpen(false)}/></ScrollView></SafeAreaView></Modal></View>;
}
const styles=StyleSheet.create({grid:{flexDirection:'row',flexWrap:'wrap'},cell:{width:'14.285%',minHeight:48,alignItems:'center',justifyContent:'center',borderRadius:10},week:{width:'14.285%',textAlign:'center',color:palette.secondary,minHeight:28}});
