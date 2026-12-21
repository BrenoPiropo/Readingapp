import React from 'react';
import {Pressable,StyleSheet,Text,TextInput,TextInputProps,View,ActivityIndicator,Platform} from 'react-native';
import {Ionicons} from '@expo/vector-icons';
import {useThemedStyles,usePalette} from '@/src/theme/AppThemeProvider';
import type {Palette} from '@/src/theme/tokens';
import {fonts} from '@/src/theme/tokens';
import {PressFeedback} from '@/src/theme/MotionView';
type Icon=React.ComponentProps<typeof Ionicons>['name'];
type Variant='primary'|'secondary'|'ghost'|'danger';
export function ClubAction({label,onPress,disabled=false,danger=false,variant='secondary',icon,compact=false,busy=false}:{
 label:string;onPress:()=>void;disabled?:boolean;danger?:boolean;variant?:Variant;icon?:Icon;compact?:boolean;busy?:boolean;
}){
 const palette=usePalette(),styles=useClubStyles();
 const kind=danger?'danger':variant;
 const color=kind==='primary'?palette.accentText:kind==='danger'?palette.danger:kind==='secondary'?palette.text:palette.accent;
 return <Pressable accessibilityRole="button" accessibilityLabel={label} accessibilityState={{disabled:disabled||busy,busy}} disabled={disabled||busy} onPress={onPress}
  style={({pressed})=>[styles.button,kind==='primary'?styles.primary:kind==='danger'?styles.destructive:kind==='ghost'?styles.ghost:styles.secondary,compact&&styles.compact,(disabled||busy)&&{opacity:0.55},pressed&&{opacity:0.78}]}>
  {({pressed})=><PressFeedback pressed={pressed} style={{flexDirection:'row',alignItems:'center',justifyContent:'center',gap:8,flexShrink:1}}>{busy?<ActivityIndicator color={color}/>:<>{icon&&<Ionicons name={icon} size={19} color={color} accessible={false}/>}<Text style={[styles.action,{color}]}>{label}</Text></>}</PressFeedback>}
 </Pressable>;
}
export function ClubSegment<T extends string>({value,options,onChange,label,disabled=false}:{value:T;options:readonly {value:T;label:string;icon?:Icon}[];onChange:(v:T)=>void;label:string;disabled?:boolean}){
 const palette=usePalette(),styles=useClubStyles();
 return <View accessibilityRole="radiogroup" accessibilityLabel={label} style={styles.segment}>
  {options.map(option=>{const selected=value===option.value;return <Pressable key={option.value} accessibilityRole="radio" accessibilityState={{checked:selected,disabled}} disabled={disabled} onPress={()=>onChange(option.value)}
   style={({pressed})=>[styles.segmentItem,selected&&styles.segmentActive,pressed&&{opacity:.7},disabled&&{opacity:.6}]}>
   {option.icon&&<Ionicons name={option.icon} size={18} color={selected?palette.accent:palette.secondary} accessible={false}/>}
   <Text style={[styles.segmentLabel,{color:selected?palette.accent:palette.secondary}]}>{option.label}</Text>
  </Pressable>;})}
 </View>;
}
export function ClubField({label,...props}:TextInputProps&{label:string}){
 const palette=usePalette(),styles=useClubStyles();
 const [focused,setFocused]=React.useState(false);
 return <View style={{gap:6}}><Text style={styles.label}>{label}</Text>
  <TextInput {...props} accessibilityLabel={props.accessibilityLabel??label} placeholderTextColor={palette.muted} onFocus={e=>{setFocused(true);props.onFocus?.(e);}} onBlur={e=>{setFocused(false);props.onBlur?.(e);}}
   style={[styles.input,props.multiline&&{minHeight:100,textAlignVertical:'top'},focused&&{borderColor:palette.accent,borderWidth:2,padding:11},props.style]}/>
 </View>;
}
export function ClubCard({title,children}:{title:string;children:React.ReactNode}){const styles=useClubStyles();return <View style={styles.card}><Text accessibilityRole="header" style={styles.title}>{title}</Text>{children}</View>;}
export function ClubText({children}:{children:React.ReactNode}){const styles=useClubStyles();return <Text style={styles.text}>{children}</Text>;}
export function ClubError({message}:{message:string|null}){const styles=useClubStyles();return message?<Text accessibilityRole="alert" accessibilityLiveRegion="polite" style={styles.error}>{message}</Text>:null;}
export function ClubLoading(){const palette=usePalette();return <ActivityIndicator color={palette.accent} accessibilityLabel="Carregando"/>;}
const makeStyles=(palette:Palette)=>StyleSheet.create({
 screen:{flex:1,backgroundColor:palette.background},
 body:{padding:18,gap:16,paddingBottom:36,width:'100%',maxWidth:760,alignSelf:'center'},
 card:{padding:18,borderWidth:1,borderColor:palette.border,backgroundColor:palette.surface,borderRadius:16,gap:12},
 title:{color:palette.text,fontSize:18,fontFamily:fonts.heading,flexShrink:1},
 heading:{color:palette.text,fontSize:29,fontFamily:fonts.heading,letterSpacing:-.5},
 text:{color:palette.secondary,fontSize:15,lineHeight:22},
 label:{color:palette.text,fontSize:14,fontWeight:'600'},
 input:{color:palette.text,borderWidth:1,borderColor:palette.controlBorder,borderRadius:13,padding:12,minHeight:48,backgroundColor:palette.background,fontSize:16},
 button:{minHeight:48,borderWidth:1,borderColor:'transparent',borderRadius:14,paddingVertical:12,paddingHorizontal:16,flexDirection:'row',alignItems:'center',justifyContent:'center',gap:8},
 primary:{backgroundColor:palette.accent},
 secondary:{backgroundColor:palette.surfaceRaised,borderColor:palette.controlBorder},
 ghost:{backgroundColor:'transparent'},
 destructive:{backgroundColor:palette.dangerSoft,borderColor:'transparent'},
 compact:{alignSelf:'flex-start'},
 action:{fontWeight:'700',fontSize:15,textAlign:'center',flexShrink:1},
 error:{color:palette.danger,backgroundColor:palette.dangerSoft,padding:12,borderRadius:12,lineHeight:21},
 row:{flexDirection:'row',flexWrap:'wrap',gap:10},
 segment:{flexDirection:'row',flexWrap:'wrap',padding:4,gap:4,borderWidth:1,borderColor:palette.border,borderRadius:16,backgroundColor:palette.surfaceRaised},
 segmentItem:{minHeight:48,minWidth:110,flexBasis:100,flexGrow:1,flexDirection:'row',alignItems:'center',justifyContent:'center',padding:8,gap:6,borderRadius:11,borderWidth:1,borderColor:'transparent'},
 segmentActive:{backgroundColor:palette.accentSoft,borderColor:palette.accent},
 segmentLabel:{fontSize:14,fontWeight:'700',flexShrink:1,textAlign:'center'},
});
export function useClubStyles(){return useThemedStyles(makeStyles);}
