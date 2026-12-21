import React,{useEffect,useRef,useState} from 'react';
import {AccessibilityInfo,findNodeHandle,Keyboard,Modal,Pressable,ScrollView,StyleSheet,Text,View,useWindowDimensions} from 'react-native';
import {SafeAreaView,useSafeAreaInsets} from 'react-native-safe-area-context';
import {Ionicons} from '@expo/vector-icons';
import {usePalette,useThemedStyles} from '@/src/theme/AppThemeProvider';
import type {Palette} from '@/src/theme/tokens';
import {useReducedMotion} from '@/src/theme/useMotion';
import {civilToday,displayCivilDate,isCivilDate} from '@/src/services/readingRules';
import {calendarDates,calendarWeeks,calendarPanelMetrics,canSelectCalendarDate,initialCalendarDate,calendarMonthEnabled,shiftMonth} from '@/src/theme/calendar';
import {Button,Field,IconButton,Notice} from './ui';

const weekdays=['Seg','Ter','Qua','Qui','Sex','Sáb','Dom'];
const weekdayLong=['segunda-feira','terça-feira','quarta-feira','quinta-feira','sexta-feira','sábado','domingo'];
const months=['Jan','Fev','Mar','Abr','Mai','Jun','Jul','Ago','Set','Out','Nov','Dez'];
const format=(date:string,options:Intl.DateTimeFormatOptions)=>new Date(date+'T00:00:00Z').toLocaleDateString('pt-BR',{...options,timeZone:'UTC'});
const capitalize=(s:string)=>s.charAt(0).toUpperCase()+s.slice(1);
const dateCaption=(date:string)=>capitalize(format(date,{weekday:'long',day:'numeric',month:'long',year:'numeric'}));
const monthCaption=(month:string)=>capitalize(format(month+'-01',{month:'long',year:'numeric'}));

export function DateField({label,value,onChange,disabled=false,maxToday=false,error}:{label:string;value:string;onChange:(v:string)=>void;disabled?:boolean;maxToday?:boolean;error?:string}){
 const palette=usePalette(),styles=useThemedStyles(makeStyles),reduced=useReducedMotion();
 const {width,fontScale}=useWindowDimensions(),insets=useSafeAreaInsets();
 const metrics=calendarPanelMetrics(width-insets.left-insets.right,fontScale),today=civilToday();
 const [open,setOpen]=useState(false),[manual,setManual]=useState(false),[pending,setPending]=useState(today),[month,setMonth]=useState(today.slice(0,7));
 const [monthPicker,setMonthPicker]=useState(false),[pickerYear,setPickerYear]=useState(Number(today.slice(0,4)));
 const focus=useRef<View>(null),trigger=useRef<View>(null),wasOpen=useRef(false);
 const showManual=manual||!!value&&!isCivilDate(value);
 const validValue=isCivilDate(value),previous=shiftMonth(month,-1),next=shiftMonth(month,1);
 const weeks=calendarWeeks(month,today,maxToday),{days}=calendarDates(month,today,maxToday);
 useEffect(()=>{if(open){wasOpen.current=true;return;}if(!wasOpen.current)return;wasOpen.current=false;const timer=setTimeout(()=>{const node=findNodeHandle(trigger.current);if(node)AccessibilityInfo.setAccessibilityFocus(node);},100);return()=>clearTimeout(timer);},[open]);
 function show(){
  if(disabled)return;Keyboard.dismiss();const date=initialCalendarDate(value,civilToday(),maxToday);
  setPending(date);setMonth(date.slice(0,7));setMonthPicker(false);setPickerYear(Number(date.slice(0,4)));setOpen(true);
 }
 function choose(date:string){if(canSelectCalendarDate(date,civilToday(),maxToday))setPending(date);}
 function chooseToday(){const date=civilToday();setPending(date);setMonth(date.slice(0,7));setMonthPicker(false);}
 function confirm(){if(canSelectCalendarDate(pending,civilToday(),maxToday)){onChange(pending);setManual(false);setOpen(false);}}
 function close(){setOpen(false);}
 const onShow=()=>{const node=findNodeHandle(focus.current);if(node)AccessibilityInfo.setAccessibilityFocus(node);};
 const openMonths=()=>{setPickerYear(Number(month.slice(0,4)));setMonthPicker(v=>!v);};
 const maxYear=maxToday?Number(today.slice(0,4)):9999;
 return <View style={styles.fieldGroup}>
  <Text style={styles.label}>{label}</Text>
  <Pressable ref={trigger} accessibilityRole="button" accessibilityLabel="Calendário" accessibilityHint={'Escolher '+label.toLowerCase()} accessibilityValue={{text:validValue?displayCivilDate(value):'Nenhuma data'}} accessibilityState={{disabled}} disabled={disabled} onPress={show}
    style={({pressed})=>[styles.field,!!error&&styles.invalid,disabled&&{opacity:.6},pressed&&styles.pressed]}>
    <View style={styles.fieldIcon}><Ionicons name="calendar-outline" size={23} color={palette.accent} accessible={false}/></View>
    <View style={{flex:1,minWidth:0,gap:3}}><Text style={[styles.fieldValue,!validValue&&{color:palette.muted}]}>{validValue?displayCivilDate(value):value||'Selecionar data'}</Text>{validValue&&<Text style={styles.fieldDetail}>{value===today?'Hoje':capitalize(format(value,{weekday:'long'}))}</Text>}</View>
    <Ionicons name="chevron-down" size={19} color={palette.muted} accessible={false}/>
  </Pressable>
  <View style={styles.shortcuts}><Button label="Hoje" variant="ghost" icon="today-outline" disabled={disabled} onPress={()=>{onChange(civilToday());setManual(false);}}/>{(!value||validValue)&&<Button label={showManual?'Ocultar digitação':'Digitar data'} variant="ghost" disabled={disabled} onPress={()=>setManual(v=>!v)}/>}</View>
  {showManual?<Field label="Data (AAAA-MM-DD)" value={value} onChangeText={onChange} maxLength={10} editable={!disabled} placeholder="AAAA-MM-DD" error={error}/>:!!error&&<Notice error text={error}/>}
  <Modal visible={open} transparent animationType={reduced?'none':'fade'} onRequestClose={close} onShow={onShow}>
   <SafeAreaView style={[styles.overlay,{paddingHorizontal:metrics.gutter}]} edges={['top','bottom','left','right']}>
    <Pressable style={StyleSheet.absoluteFill} onPress={close} accessible={false} importantForAccessibility="no"/>
    <View style={[styles.panel,{width:metrics.panelWidth}]} accessibilityViewIsModal>
     <ScrollView style={{flexShrink:1,flexGrow:0}} bounces={false} contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
      <View style={styles.panelHeader}><View ref={focus} accessible accessibilityRole="header" accessibilityLabel="Escolher data" style={{flex:1,minWidth:0}}><Text style={styles.heading}>Escolher data</Text></View><IconButton label="Fechar calendário" icon="close" onPress={close}/></View>
      <View style={styles.selection}><View style={styles.selectionIcon}><Ionicons name="calendar-outline" size={21} color={palette.accent} accessible={false}/></View><View style={{flex:1,minWidth:0,gap:3}}><Text style={styles.selectionLabel}>Data selecionada</Text><Text accessibilityLiveRegion="polite" style={styles.selectionDate}>{dateCaption(pending)}</Text></View></View>
      <View style={styles.monthHeader}>
       <IconButton label={monthPicker?'Ano anterior':'Mês anterior'} icon="chevron-back" disabled={monthPicker?pickerYear<=1000:previous===month} onPress={()=>monthPicker?setPickerYear(v=>v-1):setMonth(previous)}/>
       <Pressable accessibilityRole="button" accessibilityLabel={monthPicker?'Selecionar mês de '+pickerYear:monthCaption(month)+', escolher mês e ano'} accessibilityState={{expanded:monthPicker}} onPress={openMonths} style={({pressed})=>[styles.monthTitle,pressed&&styles.pressed]}><Text style={styles.monthText}>{monthPicker?String(pickerYear):monthCaption(month)}</Text><Ionicons name={monthPicker?'chevron-up':'chevron-down'} size={15} color={palette.accent} accessible={false}/></Pressable>
       <IconButton label={monthPicker?'Próximo ano':'Próximo mês'} icon="chevron-forward" disabled={monthPicker?pickerYear>=maxYear:next===month||!calendarMonthEnabled(next,today,maxToday)} onPress={()=>monthPicker?setPickerYear(v=>v+1):setMonth(next)}/>
      </View>
      {monthPicker?<View style={styles.monthGrid}>{months.map((name,index)=>{
       const target=String(pickerYear)+'-'+String(index+1).padStart(2,'0'),allowed=calendarMonthEnabled(target,today,maxToday),selected=target===month;
       return <Pressable key={target} accessibilityRole="button" accessibilityLabel={monthCaption(target)} accessibilityState={{selected,disabled:!allowed}} disabled={!allowed} onPress={()=>{setMonth(target);setMonthPicker(false);}} style={({pressed})=>[styles.monthOption,selected&&styles.selected,!allowed&&styles.unavailable,pressed&&styles.pressed]}><Text style={[styles.dayNumber,selected&&styles.selectedText]}>{name}</Text></Pressable>;
      })}</View>:metrics.grid?<View style={{paddingHorizontal:metrics.gridInset}}>
       <View style={styles.week}>{weekdays.map((day,i)=><Text key={day} accessibilityLabel={weekdayLong[i]} style={styles.weekday}>{day}</Text>)}</View>
       {weeks.map((week,i)=><View key={i} style={styles.week}>{week.map((day,j)=>{
        if(!day)return <View key={'empty-'+j} style={styles.cell} importantForAccessibility="no"/>;
        const selected=day.date===pending,isToday=day.date===today;
        return <Pressable key={day.date} accessibilityRole="button" accessibilityLabel={displayCivilDate(day.date)+(isToday?', hoje':'')} accessibilityState={{disabled:day.disabled,selected}} disabled={day.disabled} onPress={()=>choose(day.date)} style={({pressed})=>[styles.cell,pressed&&styles.pressed]}>
         <View style={[styles.dayDisk,isToday&&styles.today,selected&&styles.selected,day.disabled&&styles.unavailable]}><Text style={[styles.dayNumber,selected&&styles.selectedText]}>{day.day}</Text>{isToday&&<View style={[styles.todayDot,selected&&{backgroundColor:palette.accentText}]}/>}</View>
        </Pressable>;
       })}</View>)}
      </View>:<View style={styles.dayList}>{days.filter(day=>!day.disabled).map(day=>{
       const selected=day.date===pending,isToday=day.date===today;
       return <Pressable key={day.date} accessibilityRole="button" accessibilityLabel={displayCivilDate(day.date)+(isToday?', hoje':'')} accessibilityState={{selected}} onPress={()=>choose(day.date)} style={({pressed})=>[styles.dayRow,isToday&&styles.today,selected&&styles.selected,pressed&&styles.pressed]}><Text style={[styles.dayNumber,{flex:1},selected&&styles.selectedText]}>{day.day} · {capitalize(format(day.date,{weekday:'long'}))}</Text>{selected?<Ionicons name="checkmark-circle" size={21} color={palette.accentText} accessible={false}/>:isToday?<Text style={styles.link}>Hoje</Text>:null}</Pressable>;
      })}</View>}
     </ScrollView>
     <View style={[styles.panelActions,{paddingBottom:12}]}><View style={{flexDirection:'row',justifyContent:'space-between',flexWrap:'wrap',gap:4}}><Button label="Hoje" icon="today-outline" variant="ghost" onPress={chooseToday}/><Button label="Cancelar" variant="ghost" onPress={close}/></View><Button label="Confirmar data" icon="checkmark-outline" disabled={!canSelectCalendarDate(pending,today,maxToday)} onPress={confirm}/></View>
    </View>
   </SafeAreaView>
  </Modal>
 </View>;
}

const makeStyles=(p:Palette)=>StyleSheet.create({
 fieldGroup:{gap:7},label:{color:p.text,fontWeight:'600',fontSize:15},field:{minHeight:64,borderRadius:14,borderWidth:1,borderColor:p.controlBorder,padding:10,backgroundColor:p.surface,flexDirection:'row',alignItems:'center',gap:12},invalid:{borderColor:p.danger},fieldIcon:{width:42,height:42,borderRadius:11,backgroundColor:p.accentSoft,alignItems:'center',justifyContent:'center'},fieldValue:{color:p.text,fontSize:17,fontWeight:'700'},fieldDetail:{color:p.secondary,fontSize:13},shortcuts:{flexDirection:'row',flexWrap:'wrap',gap:4},pressed:{opacity:.72},link:{color:p.accent,fontWeight:'700'},
 overlay:{flex:1,backgroundColor:p.overlay,justifyContent:'flex-end',alignItems:'center',paddingBottom:8},panel:{maxHeight:'96%',borderWidth:1,borderColor:p.border,borderRadius:22,backgroundColor:p.surface,overflow:'hidden'},content:{paddingVertical:14,gap:12},panelHeader:{paddingHorizontal:16,flexDirection:'row',alignItems:'center',gap:10},heading:{fontSize:23,fontWeight:'700',color:p.text},selection:{marginHorizontal:16,padding:13,gap:10,backgroundColor:p.accentSoft,borderRadius:14,flexDirection:'row',alignItems:'center'},selectionIcon:{width:36,height:36,alignItems:'center',justifyContent:'center',backgroundColor:p.surface,borderRadius:10},selectionLabel:{fontSize:12,color:p.secondary,fontWeight:'600'},selectionDate:{color:p.text,fontSize:16,fontWeight:'700'},
 monthHeader:{marginHorizontal:10,flexDirection:'row',gap:4,alignItems:'center',justifyContent:'space-between'},monthTitle:{flex:1,minHeight:48,minWidth:0,flexDirection:'row',gap:5,alignItems:'center',justifyContent:'center',flexWrap:'wrap'},monthText:{fontSize:17,fontWeight:'700',color:p.text,textAlign:'center',flexShrink:1},week:{flexDirection:'row',alignItems:'center'},weekday:{flex:1,color:p.muted,fontSize:12,fontWeight:'700',textAlign:'center',paddingBottom:6},cell:{flex:1,minHeight:48,alignItems:'center',justifyContent:'center'},dayDisk:{width:40,height:40,borderRadius:14,borderWidth:1,borderColor:'transparent',alignItems:'center',justifyContent:'center'},dayNumber:{color:p.text,fontSize:16,fontWeight:'600'},today:{borderColor:p.accent,borderWidth:1.5,backgroundColor:p.accentSoft},todayDot:{position:'absolute',bottom:3,width:4,height:4,borderRadius:2,backgroundColor:p.accent},selected:{backgroundColor:p.accent,borderColor:p.accent},selectedText:{color:p.accentText,fontWeight:'700'},unavailable:{opacity:.36},dayList:{paddingHorizontal:16,gap:5},dayRow:{minHeight:48,borderRadius:12,borderColor:p.border,borderWidth:1,paddingHorizontal:12,paddingVertical:10,flexDirection:'row',alignItems:'center',gap:8},monthGrid:{marginHorizontal:12,flexDirection:'row',flexWrap:'wrap',gap:6},monthOption:{flexGrow:1,flexBasis:'28%',minHeight:48,borderWidth:1,borderColor:p.border,borderRadius:10,alignItems:'center',justifyContent:'center'},panelActions:{marginHorizontal:16,borderTopWidth:1,borderTopColor:p.border,paddingTop:8,gap:6},
});
