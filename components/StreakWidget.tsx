import React from 'react';
import { View,Text,StyleSheet,useWindowDimensions } from 'react-native';
import { getWeekStreakStatus,StreakData,streakMilestone } from '../src/services/streakService';
import { palette } from '../src/theme/tokens';

export function StreakWidget({streakData,today}:{streakData:StreakData;today:string}){
  const {width,fontScale}=useWindowDimensions();
  const compact=width<360||fontScale>1.3;
  const days=getWeekStreakStatus(streakData,today);
  return <View style={styles.card}>
    <View style={styles.heading}>
      <Text style={styles.title} accessibilityRole="header">Sequência de leitura</Text>
      <Text style={styles.count}>{streakData.currentStreak} {streakData.currentStreak===1?'dia':'dias'}</Text>
    </View>
    <View style={[styles.days,compact&&{flexWrap:'wrap'}]}>
      {days.map(day=><View key={day.date} accessible accessibilityLabel={day.label+' '+day.date.split('-').reverse().join('/')+(day.isToday?', hoje':'')+(day.read?', leitura registrada':', sem leitura')}
        style={[styles.day,compact&&{flexBasis:'22%',flexGrow:1},day.read&&styles.read,day.isToday&&styles.today]}>
        <Text style={styles.dayText}>{day.label}</Text><Text style={[styles.mark,day.read&&{color:palette.success}]}>{day.read?'✓':'–'}</Text>
      </View>)}
    </View>
    <Text style={styles.caption}>{streakMilestone(streakData)}</Text>
  </View>;
}
const styles=StyleSheet.create({
  card:{backgroundColor:palette.surface,borderRadius:18,padding:16,marginBottom:16,borderWidth:1,borderColor:palette.border,gap:14},
  heading:{flexDirection:'row',flexWrap:'wrap',justifyContent:'space-between',alignItems:'center',gap:8},
  title:{fontSize:15,fontWeight:'700',color:palette.text,flexShrink:1},count:{fontSize:19,fontWeight:'800',color:palette.warning},
  days:{flexDirection:'row',gap:5},day:{flex:1,minWidth:32,paddingVertical:8,alignItems:'center',borderRadius:10,backgroundColor:palette.background,borderWidth:1,borderColor:'transparent'},
  read:{backgroundColor:'#143326'},today:{borderColor:palette.accent},dayText:{color:palette.secondary,fontSize:11,fontWeight:'600'},mark:{fontSize:16,color:palette.muted},caption:{fontSize:14,color:palette.secondary,lineHeight:21}
});
