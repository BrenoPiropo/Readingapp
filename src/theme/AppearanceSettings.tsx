import React from 'react';
import {View,Text,Pressable,StyleSheet} from 'react-native';
import {Ionicons} from '@expo/vector-icons';
import {useAppTheme,useThemedStyles} from '@/src/theme/AppThemeProvider';
import type {ThemePreference} from '@/src/theme/appearance';
import type {Palette} from '@/src/theme/tokens';
import {fonts} from '@/src/theme/tokens';
type Icon=React.ComponentProps<typeof Ionicons>['name'];
const choices:readonly {value:ThemePreference;label:string;subtitle:string;icon:Icon}[]=[
 {value:'system',label:'Sistema',subtitle:'Acompanha o tema do dispositivo',icon:'phone-portrait-outline'},
 {value:'light',label:'Claro',subtitle:'Fundo claro e texto escuro',icon:'sunny-outline'},
 {value:'dark',label:'Escuro',subtitle:'Fundo escuro e texto claro',icon:'moon-outline'},
];
export function AppearanceSettings(){
 const {palette,preference,setPreference,storageError}=useAppTheme();
 const styles=useThemedStyles(makeStyles);
 return <View accessibilityRole="radiogroup" accessibilityLabel="Tema do aplicativo" style={styles.card}>
  {choices.map(choice=>{const selected=preference===choice.value;return <Pressable key={choice.value} accessibilityRole="radio" accessibilityLabel={choice.label} accessibilityHint={choice.subtitle} accessibilityState={{checked:selected}} testID={'theme-'+choice.value} onPress={()=>setPreference(choice.value)}
   style={({pressed})=>[styles.option,selected&&styles.selected,pressed&&{opacity:.75}]}>
   <Text style={[styles.label,{color:selected?palette.accent:palette.secondary}]}>{choice.label}</Text>
  </Pressable>;})}
  {storageError&&<Text accessibilityRole="alert" style={{color:palette.danger,width:'100%'}}>Não foi possível salvar ou restaurar a preferência neste dispositivo.</Text>}
 </View>;
}
const makeStyles=(palette:Palette)=>StyleSheet.create({
 card:{backgroundColor:palette.surface,borderColor:palette.border,borderWidth:1,borderRadius:12,padding:4,gap:4,flexDirection:'row',flexWrap:'wrap'},
 option:{minHeight:48,padding:8,borderRadius:9,borderWidth:1,borderColor:'transparent',flex:1,minWidth:84,alignItems:'center',justifyContent:'center'},
 selected:{backgroundColor:palette.accentSoft,borderColor:palette.accent},
 icon:{width:38,height:38,borderRadius:12,backgroundColor:palette.surfaceRaised,alignItems:'center',justifyContent:'center'},
 label:{fontSize:14,fontFamily:fonts.strong,color:palette.text},
 subtitle:{fontSize:13,lineHeight:19,color:palette.secondary},
});
