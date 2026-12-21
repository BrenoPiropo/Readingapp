import {useThemedStyles,usePalette} from '@/src/theme/AppThemeProvider';
import type {Palette} from '@/src/theme/tokens';
import React, {ReactNode, useEffect, useRef, useState} from 'react';
import {ActivityIndicator, Animated, Pressable, StyleSheet, Text, TextInput, TextInputProps, View, useWindowDimensions, Platform} from 'react-native';
import {Ionicons} from '@expo/vector-icons';
import { spacing, TOUCH_TARGET, radius, typography} from '@/src/theme/tokens';
import {layoutMetrics,MAX_CONTENT,MAX_FORM,progressValue} from '@/src/theme/responsive';
import {useReducedMotion} from '@/src/theme/useMotion';
import * as Haptics from 'expo-haptics';

export function useBody(form=false){
  const ui=useUI();
const {width,fontScale}=useWindowDimensions(),metrics=layoutMetrics(width,fontScale,form?MAX_FORM:MAX_CONTENT);return [ui.body,{paddingHorizontal:metrics.padding,maxWidth:metrics.content}];}
type Variant='primary'|'secondary'|'danger'|'ghost';
export function Button({label,onPress,variant='primary',disabled=false,busy=false,icon,testID,buttonRef}:{label:string;onPress:()=>void;variant?:Variant;disabled?:boolean;busy?:boolean;testID?:string;buttonRef?:React.Ref<View>;icon?:React.ComponentProps<typeof Ionicons>['name']}){
  const palette=usePalette();
  const styles=useStyles();

 const fg=variant==='primary'?palette.accentText:variant==='danger'?palette.danger:variant==='secondary'?palette.text:palette.accent;
 const reduced=useReducedMotion(),scale=useRef(new Animated.Value(1)).current,[focused,setFocused]=useState(false);
 const animate=(target:number)=>{scale.stopAnimation();if(reduced){scale.setValue(1);return;}Animated.timing(scale,{toValue:target,duration:110,useNativeDriver:true,isInteraction:false}).start();};
 useEffect(()=>{if(reduced){scale.stopAnimation();scale.setValue(1);}return()=>scale.stopAnimation();},[reduced,scale]);
 const press=()=>{if(!reduced&&Platform.OS!=='web'&&variant==='primary')void Haptics.selectionAsync().catch(()=>{});onPress();};
 return <Animated.View style={{maxWidth:'100%',transform:[{scale}]}}><Pressable ref={buttonRef} testID={testID} accessibilityRole="button" accessibilityLabel={label} accessibilityState={{disabled:disabled||busy,busy}} disabled={disabled||busy} onPress={press} onPressIn={()=>animate(.985)} onPressOut={()=>animate(1)} onFocus={()=>setFocused(true)} onBlur={()=>setFocused(false)}
 style={({pressed})=>[styles.button,variant==='primary'?styles.primary:variant==='ghost'?styles.ghost:styles.secondary,variant==='danger'&&styles.destructive,focused&&{borderColor:palette.text,borderWidth:2},(disabled||busy)&&{opacity:.65},pressed&&{opacity:.82}]}>
 {busy?<ActivityIndicator accessibilityLabel="Processando" color={fg}/>:<>{icon&&<Ionicons accessible={false} name={icon} size={20} color={fg}/>}<Text style={[styles.buttonText,{color:fg}]}>{label}</Text></>}
 </Pressable></Animated.View>;
}
export function IconButton({label,icon,onPress,disabled=false}:{label:string;icon:React.ComponentProps<typeof Ionicons>['name'];onPress:()=>void;disabled?:boolean}){
  const palette=usePalette();
  const styles=useStyles();

 const [focused,setFocused]=useState(false);
 return <Pressable accessibilityRole="button" accessibilityLabel={label} accessibilityState={{disabled}} disabled={disabled} onPress={onPress} onFocus={()=>setFocused(true)} onBlur={()=>setFocused(false)} style={({pressed})=>[styles.icon,{opacity:disabled?.55:pressed?.7:1},focused&&{borderColor:palette.accent,borderWidth:2}]}><Ionicons accessible={false} name={icon} size={23} color={palette.accent}/></Pressable>;
}
export function Header({title,subtitle,onBack,right}:{title:string;subtitle?:string;onBack?:()=>void;right?:ReactNode}){
  const styles=useStyles();

 const {width,fontScale}=useWindowDimensions(),compact=layoutMetrics(width,fontScale).compact;
 return <View style={{gap:12}}><View style={styles.header}>{onBack&&<IconButton label="Voltar" icon="chevron-back" onPress={onBack}/>}<View style={{flex:1,minWidth:0}}><Text accessibilityRole="header" style={styles.heading}>{title}</Text>{subtitle&&<Text style={styles.secondaryText}>{subtitle}</Text>}</View>{!compact&&right}</View>{compact&&right}</View>;
}
export function SectionHeading({title,right}:{title:string;right?:ReactNode}){
  const styles=useStyles();
  return <View style={styles.sectionHeading}><Text accessibilityRole="header" style={[styles.section,{flex:1,minWidth:0}]}>{title}</Text>{right}</View>;
}
export function SettingsGroup({children}:{children:ReactNode}){
  const styles=useStyles();
  return <View style={styles.settingsGroup}>{React.Children.toArray(children).map((child,index)=><View key={index} style={index?styles.settingsDivider:undefined}>{child}</View>)}</View>;
}
export function SettingsRow({label,icon,onPress,detail}:{label:string;icon:React.ComponentProps<typeof Ionicons>['name'];onPress:()=>void;detail?:string}){
 const palette=usePalette(),styles=useStyles();
 return <Pressable accessibilityRole="button" accessibilityLabel={detail?label+', '+detail:label} onPress={onPress}
  style={({pressed})=>[styles.settingsRow,pressed&&{backgroundColor:palette.surfaceRaised}]}>
  <View style={styles.settingsIcon}><Ionicons name={icon} color={palette.secondary} size={21} accessible={false}/></View>
  <View style={{flex:1,minWidth:0,gap:3}}><Text style={styles.label}>{label}</Text>{detail&&<Text style={styles.secondaryText}>{detail}</Text>}</View>
  <Ionicons name="chevron-forward" color={palette.muted} size={19} accessible={false}/>
 </Pressable>;
}
export function SearchField({label,value,onChangeText,placeholder='Buscar',maxLength}:{label:string;value:string;onChangeText:(value:string)=>void;placeholder?:string;maxLength?:number}){
 const palette=usePalette(),styles=useStyles(),[focused,setFocused]=useState(false);
 return <View style={{gap:6}}><Text style={styles.label}>{label}</Text>
  <View style={[styles.searchField,focused&&{borderColor:palette.accent}]}>
   <Ionicons name="search-outline" color={palette.muted} size={21} accessible={false}/>
   <TextInput accessibilityLabel={label} placeholder={placeholder} placeholderTextColor={palette.muted} value={value} onChangeText={onChangeText} maxLength={maxLength} onFocus={()=>setFocused(true)} onBlur={()=>setFocused(false)} returnKeyType="search" autoCapitalize="none" autoCorrect={false} style={styles.searchText}/>
   {!!value&&<Pressable accessibilityRole="button" accessibilityLabel="Limpar busca" onPress={()=>onChangeText('')} style={styles.clearSearch}><Ionicons name="close-circle-outline" color={palette.muted} size={22} accessible={false}/></Pressable>}
  </View></View>;
}
export function Section({title,children}:{title:string;children:ReactNode}){
  const styles=useStyles();
return <View style={{gap:spacing.md}}><Text accessibilityRole="header" style={styles.section}>{title}</Text>{children}</View>;}
export function Card({children}:{children:ReactNode}){
  const styles=useStyles();
return <View style={styles.card}>{children}</View>;}
export function Field({label,error,hint,...props}:TextInputProps&{label:string;error?:string;hint?:string}){
  const palette=usePalette();
  const styles=useStyles();

 const [focused,setFocused]=useState(false);
 return <View style={{gap:6}}><Text style={styles.label}>{label}</Text><TextInput placeholderTextColor={palette.muted} {...props} accessibilityLabel={props.accessibilityLabel??label}
 accessibilityHint={[props.accessibilityHint,hint,error].filter(Boolean).join('. ')||undefined}
 accessibilityState={{...props.accessibilityState,disabled:props.editable===false}} onFocus={e=>{setFocused(true);props.onFocus?.(e);}} onBlur={e=>{setFocused(false);props.onBlur?.(e);}}
 style={[styles.input,props.multiline&&styles.area,props.style,focused&&{borderColor:palette.accent,borderWidth:2,padding:11},!!error&&{borderColor:palette.danger},props.editable===false&&{opacity:.7}]}/>
 {hint&&<Text style={styles.secondaryText}>{hint}</Text>}{error&&<Notice error text={error}/>}</View>;
}
export function Notice({text,error=false}:{text:string;error?:boolean}){
  const palette=usePalette();
  const styles=useStyles();
return <Text accessibilityRole={error?'alert':undefined} accessibilityLiveRegion="polite" style={[styles.notice,{color:error?palette.danger:palette.secondary}]}>{text}</Text>;}
export function Chip({label,selected,onPress}:{label:string;selected:boolean;onPress:()=>void}){
  const palette=usePalette();
  const styles=useStyles();
return <Pressable accessibilityRole="button" accessibilityState={{selected}} onPress={onPress} style={({pressed})=>[styles.chip,selected&&styles.chipActive,pressed&&{opacity:.65}]}><Text style={{color:selected?palette.accent:palette.secondary,fontWeight:'700',textAlign:'center'}}>{label}</Text></Pressable>;}
export function ProgressBar({value,label='Progresso'}:{value:number;label?:string}){
  const styles=useStyles();
const n=progressValue(value);return <View accessible accessibilityRole="progressbar" accessibilityLabel={label} accessibilityValue={{min:0,max:100,now:n}} style={styles.track}><View style={[styles.fill,{width:`${n}%`}]}/></View>;}
export function EmptyState({title,description,action}:{title:string;description?:string;action?:ReactNode}){
  const palette=usePalette();
  const styles=useStyles();
return <View style={styles.empty}><Ionicons accessible={false} name="book-outline" size={38} color={palette.muted}/><Text accessibilityRole="header" style={styles.section}>{title}</Text>{description&&<Text style={[styles.secondaryText,{textAlign:'center'}]}>{description}</Text>}{action}</View>;}
export function Skeleton({label='Carregando',rows=3}:{label?:string;rows?:number}){
  const palette=usePalette();

 const opacity=useRef(new Animated.Value(.65)).current;
 const reduced=useReducedMotion();
 useEffect(()=>{if(reduced){opacity.setValue(.8);return;}const loop=Animated.loop(Animated.sequence([Animated.timing(opacity,{toValue:1,duration:700,useNativeDriver:true,isInteraction:false}),Animated.timing(opacity,{toValue:.65,duration:700,useNativeDriver:true,isInteraction:false})]));loop.start();return()=>loop.stop();},[opacity,reduced]);
 return <View accessible accessibilityLabel={label} accessibilityState={{busy:true}} style={{gap:12,padding:16}}>{Array.from({length:rows},(_,i)=><Animated.View key={i} style={{height:i===0?64:92,borderRadius:16,backgroundColor:palette.surfaceRaised,opacity}}/>)}</View>;
}
const makeUI=(palette:Palette)=>StyleSheet.create({screen:{flex:1,backgroundColor:palette.background},body:{padding:20,paddingBottom:36,gap:16,width:'100%',maxWidth:MAX_CONTENT,alignSelf:'center'},row:{flexDirection:'row',flexWrap:'wrap',gap:8},text:{color:palette.text,fontSize:16,lineHeight:24},muted:{color:palette.secondary,fontSize:14,lineHeight:21}});
export function useUI(){return useThemedStyles(makeUI);}
const makeStyles=(palette:Palette)=>StyleSheet.create({
 sectionHeading:{flexDirection:'row',alignItems:'center',gap:12,flexWrap:'wrap'},settingsGroup:{backgroundColor:palette.surface,borderWidth:1,borderColor:palette.border,borderRadius:radius.card,overflow:'hidden'},settingsDivider:{borderTopWidth:StyleSheet.hairlineWidth,borderTopColor:palette.border},settingsRow:{minHeight:60,paddingHorizontal:14,paddingVertical:12,flexDirection:'row',alignItems:'center',gap:12},settingsIcon:{width:36,height:36,backgroundColor:palette.surfaceRaised,borderRadius:10,alignItems:'center',justifyContent:'center'},searchField:{minHeight:TOUCH_TARGET,backgroundColor:palette.surface,borderWidth:1,borderColor:palette.controlBorder,borderRadius:radius.control,paddingLeft:14,flexDirection:'row',gap:8,alignItems:'center'},searchText:{flex:1,minHeight:48,minWidth:0,color:palette.text,fontSize:16,paddingRight:8},clearSearch:{width:48,minHeight:48,alignItems:'center',justifyContent:'center'},button:{minHeight:TOUCH_TARGET,borderWidth:1,borderColor:"transparent",paddingHorizontal:16,paddingVertical:12,borderRadius:radius.control,alignItems:'center',justifyContent:'center',flexDirection:'row',gap:8},
 primary:{backgroundColor:palette.accent},secondary:{backgroundColor:palette.surfaceRaised,borderColor:'transparent'},destructive:{backgroundColor:palette.dangerSoft,borderColor:'transparent'},ghost:{backgroundColor:'transparent'},buttonText:{fontSize:15,fontWeight:'700',textAlign:'center',flexShrink:1},
 icon:{minWidth:TOUCH_TARGET,minHeight:TOUCH_TARGET,justifyContent:'center',alignItems:'center',borderRadius:13,backgroundColor:palette.surface},
 header:{flexDirection:'row',alignItems:'center',gap:12},heading:{fontSize:typography.display,fontWeight:'600',fontFamily:Platform.select({ios:'Georgia',android:'serif',default:'serif'}),color:palette.text,letterSpacing:-.5},section:{fontSize:typography.section,fontWeight:'700',color:palette.text},
 card:{backgroundColor:palette.surface,borderRadius:radius.card,padding:20,gap:14,borderWidth:1,borderColor:palette.border},label:{fontSize:15,fontWeight:'600',color:palette.text},secondaryText:{color:palette.secondary,fontSize:14,lineHeight:21},
 input:{minHeight:TOUCH_TARGET,borderWidth:1,borderColor:palette.controlBorder,borderRadius:12,padding:12,backgroundColor:palette.background,color:palette.text,fontSize:16},area:{minHeight:148,textAlignVertical:'top'},notice:{fontSize:14,lineHeight:21},
 chip:{minHeight:TOUCH_TARGET,borderRadius:24,borderWidth:1,borderColor:palette.controlBorder,paddingHorizontal:14,paddingVertical:10,justifyContent:'center'},chipActive:{backgroundColor:palette.accentSoft,borderColor:palette.accent},track:{height:9,borderRadius:8,backgroundColor:palette.track,overflow:'hidden'},fill:{height:'100%',backgroundColor:palette.accent,borderRadius:8},empty:{alignItems:'center',gap:12,padding:24}
});
function useStyles(){return useThemedStyles(makeStyles);}
