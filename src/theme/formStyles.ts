import {useThemedStyles} from '@/src/theme/AppThemeProvider';
import type {Palette} from '@/src/theme/tokens';
import { StyleSheet } from 'react-native';
import {TOUCH_TARGET} from './tokens';
const makeStyles=(palette:Palette)=>StyleSheet.create({
 container:{flex:1,backgroundColor:palette.background},
 content:{flex:1,padding:16,gap:12,width:'100%',maxWidth:580,alignSelf:'center'},
 backButton:{minHeight:TOUCH_TARGET,justifyContent:'center',alignSelf:'flex-start',paddingHorizontal:8},
 header:{marginBottom:20,gap:8},title:{fontSize:28,fontWeight:'800',color:palette.text},
 subtitle:{fontSize:16,color:palette.secondary},form:{gap:20},row:{gap:16},
 inputGroup:{marginBottom:12},label:{fontSize:15,fontWeight:'700',color:palette.secondary,marginBottom:8},
 input:{backgroundColor:palette.surface,borderRadius:12,padding:16,minHeight:TOUCH_TARGET,fontSize:18,color:palette.text,borderWidth:1,borderColor:palette.controlBorder},
 textArea:{backgroundColor:palette.surface,borderRadius:12,padding:16,minHeight:160,fontSize:16,color:palette.text,borderWidth:1,borderColor:palette.controlBorder,textAlignVertical:'top'},
 ratingContainer:{flexDirection:'row',flexWrap:'wrap',gap:8,marginBottom:16},
 starButton:{minHeight:TOUCH_TARGET,minWidth:TOUCH_TARGET,alignItems:'center',justifyContent:'center'},
 star:{fontSize:32},saveButton:{backgroundColor:palette.accent,borderRadius:12,padding:16,minHeight:TOUCH_TARGET,alignItems:'center',justifyContent:'center',marginTop:12},
 saveButtonText:{color:palette.accentText,fontSize:18,fontWeight:'700',textAlign:'center'}
});
export function useStyles(){return useThemedStyles(makeStyles);}
