import {useThemedStyles} from '@/src/theme/AppThemeProvider';
import type {Palette} from '@/src/theme/tokens';
import React from 'react';
import {View,Text,Pressable,StyleSheet} from 'react-native';
import {useSync} from './SyncProvider';
import {TOUCH_TARGET} from '../theme/tokens';
import {useRouter} from 'expo-router';
export function SyncStatus(){
  const styles=useStyles();
const {items,busy,error}=useSync(),router=useRouter();
 if(!items.length&&!error&&!busy)return null;
 const blocked=items.filter(i=>i.blocked).length;
 return <View style={styles.box}><Text accessibilityLiveRegion="polite" style={styles.text}>{error?'Falha no armazenamento local.':busy?'Sincronizando registros...':items.length+' registro(s) pendente(s)'+(blocked?' - '+blocked+' requer(em) revisão':'')}</Text>
 <Pressable accessibilityRole="button" style={styles.button} onPress={()=>router.push('/sync')}><Text style={styles.link}>Ver sincronização</Text></Pressable></View>;
}
const makeStyles=(palette:Palette)=>StyleSheet.create({box:{backgroundColor:palette.surface,padding:12,borderRadius:12,gap:4,marginBottom:12},text:{color:palette.secondary},button:{minHeight:TOUCH_TARGET,justifyContent:'center'},link:{color:palette.accent,fontWeight:'700'}});
function useStyles(){return useThemedStyles(makeStyles);}
