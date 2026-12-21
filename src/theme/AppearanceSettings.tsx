import React from 'react';
import {View,Text,Pressable,StyleSheet} from 'react-native';
import {Ionicons} from '@expo/vector-icons';
import {useAppTheme,useThemedStyles} from '@/src/theme/AppThemeProvider';
import type {ThemePreference} from '@/src/theme/appearance';
import type {Palette} from '@/src/theme/tokens';
type Icon=React.ComponentProps<typeof Ionicons>['name'];
const choices:readonly {value:ThemePreference;label:string;subtitle:string;icon:Icon}[]=[
 {value:'system',label:'Automático',subtitle:'Acompanha o tema do dispositivo',icon:'phone-portrait-outline'},
 {value:'light',label:'Claro',subtitle:'Fundo claro e texto escuro',icon:'sunny-outline'},
 {value:'dark',label:'Escuro',subtitle:'Fundo escuro e texto claro',icon:'moon-outline'},
];
export function AppearanceSettings(){
 const {palette,preference,setPreference,storageError}=useAppTheme();
 const styles=useThemedStyles(makeStyles);
 return <View accessibilityRole="radiogroup" accessibilityLabel="Tema do aplicativo" style={styles.card}>
  {choices.map(choice=>{const selected=preference===choice.value;return <Pressable key={choice.value} accessibilityRole="radio" accessibilityState={{checked:selected}} testID={'theme-'+choice.value} onPress={()=>setPreference(choice.value)}
   style={({pressed})=>[styles.option,selected&&styles.selected,pressed&&{opacity:.75}]}>
   <View style={styles.icon}><Ionicons name={choice.icon} size={23} color={selected?palette.accent:palette.secondary} accessible={false}/></View>
   <View style={{flex:1,minWidth:0,gap:3}}><Text style={styles.label}>{choice.label}</Text><Text style={styles.subtitle}>{choice.subtitle}</Text></View>
   <Ionicons name={selected?'radio-button-on':'radio-button-off'} size={23} color={selected?palette.accent:palette.controlBorder} accessible={false}/>
  </Pressable>;})}
  {storageError&&<Text accessibilityRole="alert" style={{color:palette.danger}}>Não foi possível salvar ou restaurar a preferência neste dispositivo.</Text>}
 </View>;
}
const makeStyles=(palette:Palette)=>StyleSheet.create({
 card:{backgroundColor:palette.surface,borderColor:palette.border,borderWidth:1,borderRadius:18,padding:10,gap:6},
 option:{minHeight:64,padding:10,borderRadius:13,borderWidth:1,borderColor:'transparent',flexDirection:'row',alignItems:'center',gap:12},
 selected:{backgroundColor:palette.accentSoft,borderColor:palette.accent},
 icon:{width:38,height:38,borderRadius:12,backgroundColor:palette.surfaceRaised,alignItems:'center',justifyContent:'center'},
 label:{fontSize:16,fontWeight:'700',color:palette.text},
 subtitle:{fontSize:13,lineHeight:19,color:palette.secondary},
});
