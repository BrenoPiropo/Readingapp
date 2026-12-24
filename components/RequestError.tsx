import {useThemedStyles,usePalette} from '@/src/theme/AppThemeProvider';
import type {Palette} from '@/src/theme/tokens';
import React from 'react';
import {View,Text,StyleSheet} from 'react-native';
import {Ionicons} from '@expo/vector-icons';
import {Button,Notice} from './ui';

export function RequestError({message,retry,back,backLabel='Voltar'}:{message:string;retry:()=>void;back?:()=>void;backLabel?:string}){
  const palette=usePalette();
  const styles=useStyles();

 return <View style={styles.box}><Ionicons accessible={false} name="cloud-offline-outline" size={36} color={palette.warning}/>
 <Text accessibilityRole="header" style={styles.title}>Não foi possível carregar</Text>
 <Notice error text={message}/><View style={{width:'100%',gap:8}}><Button label="Tentar novamente" icon="refresh-outline" variant="secondary" onPress={retry}/>{back&&<Button label={backLabel} variant="ghost" onPress={back}/>}</View></View>;
}
const makeStyles=(palette:Palette)=>StyleSheet.create({box:{alignItems:'center',justifyContent:'center',padding:16,gap:12,backgroundColor:palette.surface,borderRadius:16},title:{color:palette.text,fontWeight:'700',fontSize:18,textAlign:'center'}});
function useStyles(){return useThemedStyles(makeStyles);}
