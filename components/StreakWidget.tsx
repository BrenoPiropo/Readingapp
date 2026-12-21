import React from 'react';
import {Text,View,StyleSheet,useWindowDimensions} from 'react-native';
import {Ionicons} from '@expo/vector-icons';
import {usePalette,useThemedStyles} from '@/src/theme/AppThemeProvider';
import type {Palette} from '@/src/theme/tokens';
import {fonts} from '@/src/theme/tokens';
import {getWeekStreakStatus,StreakData} from '../src/services/streakService';
import {SelectionMarker} from '@/src/theme/MotionView';

export function StreakWidget({streakData,today}:{streakData:StreakData;today:string}){
 const p=usePalette(),styles=useThemedStyles(makeStyles),{fontScale,width}=useWindowDimensions();
 const days=getWeekStreakStatus(streakData,today),large=fontScale>=1.3||width<320;
 const formatDate=(date:string)=>new Date(date+'T00:00:00Z').toLocaleDateString('pt-BR',{day:'numeric',month:'short',timeZone:'UTC'});
 const period=formatDate(days[0].date)+' – '+formatDate(days[days.length-1].date);
 return <View style={styles.card}>
  <View style={styles.heading}><Text accessibilityRole="header" style={styles.title}>Sequência de leitura</Text><Text style={styles.count}>{streakData.currentStreak} {streakData.currentStreak===1?'dia':'dias'}</Text></View>
  <Text style={styles.caption}>{period}</Text>
  <View style={[styles.days,large&&{flexWrap:'wrap'}]}>{days.map(day=><View key={day.date} accessible accessibilityLabel={day.label+' '+day.date.split('-').reverse().join('/')+(day.isToday?', hoje':'')+(day.read?', leitura registrada':', sem leitura')}
    style={[styles.day,large&&{flexBasis:'22%',flexGrow:1}]}>
   <Text style={styles.weekday}>{day.label}</Text>
   <View style={[styles.tile,day.read&&styles.read,day.isToday&&styles.today]}><Text style={[styles.number,day.isToday&&{color:p.accent}]}>{Number(day.date.slice(-2))}</Text>
    <SelectionMarker active={day.read}><Ionicons accessible={false} name={day.read?'checkmark':'remove-outline'} size={19} color={day.read?p.success:p.muted}/></SelectionMarker>
   </View>{day.isToday&&<Text style={styles.todayLabel}>Hoje</Text>}
  </View>)}</View>
 </View>;
}
const makeStyles=(p:Palette)=>StyleSheet.create({card:{backgroundColor:p.surface,borderRadius:16,borderColor:p.border,borderWidth:1,padding:16,gap:8},heading:{flexDirection:'row',gap:8,alignItems:'center',justifyContent:'space-between',flexWrap:'wrap'},title:{color:p.text,fontSize:20,fontFamily:fonts.heading,flexShrink:1},count:{color:p.accent,fontSize:16,fontWeight:'700'},days:{flexDirection:'row',gap:4,marginTop:4},day:{flex:1,minWidth:0,gap:6,alignItems:'center'},tile:{width:'100%',minHeight:57,paddingVertical:5,borderRadius:12,borderWidth:1,borderColor:p.border,alignItems:'center',justifyContent:'center',gap:2},today:{borderColor:p.accent,borderWidth:1.5},weekday:{color:p.secondary,fontSize:12,fontWeight:'600'},number:{color:p.text,fontSize:16,fontFamily:fonts.strong},read:{backgroundColor:p.accentSoft},todayLabel:{color:p.accent,fontWeight:'600',fontSize:11},caption:{color:p.secondary,fontSize:13,lineHeight:18}});
