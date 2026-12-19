import React from 'react';
import { View,Text,TextInput,Pressable,StyleSheet } from 'react-native';
import { palette,TOUCH_TARGET } from '../src/theme/tokens';
export function HistoryFilterFields({date,page,setDate,setPage,error,dateLabel='Data de leitura'}:{date:string;page:string;setDate:(text:string)=>void;setPage:(text:string)=>void;error?:string;dateLabel?:string}){
  return <View style={styles.container}>
    <View style={styles.header}><Text accessibilityRole="header" style={styles.title}>Filtrar histórico</Text>
      <Pressable accessibilityRole="button" accessibilityLabel="Limpar filtros de data e página" onPress={()=>{setDate('');setPage('');}} style={styles.clear}><Text style={styles.link}>Limpar</Text></Pressable></View>
    <Text style={styles.label}>{dateLabel}</Text><TextInput accessibilityLabel={dateLabel+', AAAA-MM-DD'} style={styles.input} value={date} onChangeText={setDate} placeholder="AAAA-MM-DD" placeholderTextColor={palette.muted} autoCapitalize="none" autoCorrect={false} maxLength={10}/>
    <Text style={styles.label}>Página</Text><TextInput accessibilityLabel="Filtrar por página" style={styles.input} value={page} onChangeText={setPage} keyboardType="number-pad" placeholder="Todas as páginas" placeholderTextColor={palette.muted} maxLength={10}/>
    {!!error&&<Text accessibilityRole="alert" accessibilityLiveRegion="polite" style={{color:palette.danger}}>{error}</Text>}
  </View>;
}
const styles=StyleSheet.create({container:{backgroundColor:palette.surface,padding:12,borderRadius:14,gap:8,marginBottom:12,borderWidth:1,borderColor:palette.border},
header:{flexDirection:'row',alignItems:'center',justifyContent:'space-between',gap:8},title:{color:palette.text,fontWeight:'700',fontSize:15,flexShrink:1},clear:{minHeight:TOUCH_TARGET,justifyContent:'center',paddingHorizontal:8},link:{color:palette.accent,fontWeight:'600'},label:{color:palette.secondary,fontSize:13},input:{minHeight:TOUCH_TARGET,padding:10,borderRadius:10,borderColor:palette.border,borderWidth:1,color:palette.text,backgroundColor:palette.background}});
