import React from 'react';
import {Text,View,StyleSheet,useWindowDimensions} from 'react-native';
import {Ionicons} from '@expo/vector-icons';
import {usePalette,useThemedStyles} from '@/src/theme/AppThemeProvider';
import type {Palette} from '@/src/theme/tokens';
import {getWeekStreakStatus,StreakData,streakMilestone} from '../src/services/streakService';

export function StreakWidget({streakData,today}:{streakData:StreakData;today:string}){
 const p=usePalette(),styles=useThemedStyles(makeStyles),{fontScale}=useWindowDimensions();
 const days=getWeekStreakStatus(streakData,today),large=fontScale>=1.3;
 return <View style={styles.card}>
  <View style={styles.heading}><View style={styles.icon}><Ionicons name="flame-outline" color={p.accent} size={23} accessible={false}/></View><View style={{flex:1,minWidth:0,gap:3}}><Text accessibilityRole="header" style={styles.title}>Sequência de leitura</Text><Text style={styles.count}>{streakData.currentStreak} {streakData.currentStreak===1?'dia':'dias'}</Text></View></View>
  <View style={[styles.days,large&&{flexWrap:'wrap'}]}>{days.map(day=><View key={day.date} accessible accessibilityLabel={day.label+' '+day.date.split('-').reverse().join('/')+(day.isToday?', hoje':'')+(day.read?', leitura registrada':', sem leitura')}
    style={[styles.day,large&&{flexBasis:'22%',flexGrow:1},day.isToday&&styles.today]}>
   <Text style={styles.weekday}>{day.label}</Text><Text style={[styles.number,day.isToday&&{color:p.accent}]}>{Number(day.date.slice(-2))}</Text>
   <View style={[styles.marker,day.read&&styles.read]}><Ionicons accessible={false} name={day.read?'checkmark':'ellipse-outline'} size={day.read?16:13} color={day.read?p.accentText:p.muted}/></View>
  </View>)}</View>
  <Text style={styles.caption}>{streakMilestone(streakData)}</Text>
 </View>;
}
const makeStyles=(p:Palette)=>StyleSheet.create({card:{backgroundColor:p.surface,borderRadius:18,borderColor:p.border,borderWidth:1,padding:16,gap:16},heading:{flexDirection:'row',gap:12,alignItems:'center'},icon:{width:46,height:46,borderRadius:14,backgroundColor:p.accentSoft,alignItems:'center',justifyContent:'center'},title:{color:p.text,fontSize:16,fontWeight:'700'},count:{color:p.accent,fontSize:23,fontWeight:'700'},days:{flexDirection:'row',gap:4},day:{flex:1,minWidth:0,alignItems:'center',gap:7,paddingVertical:8,borderRadius:12,borderWidth:1,borderColor:'transparent'},today:{borderColor:p.accent,backgroundColor:p.accentSoft},weekday:{color:p.secondary,fontSize:12,fontWeight:'600'},number:{color:p.text,fontSize:14,fontWeight:'700'},marker:{width:24,height:24,borderRadius:12,alignItems:'center',justifyContent:'center'},read:{backgroundColor:p.accent},caption:{color:p.secondary,fontSize:14,lineHeight:21}});
