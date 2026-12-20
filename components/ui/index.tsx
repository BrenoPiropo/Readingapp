import React, {ReactNode, useEffect, useRef} from 'react';
import {ActivityIndicator, Animated, Pressable, StyleSheet, Text, TextInput, TextInputProps, View, AccessibilityInfo} from 'react-native';
import {Ionicons} from '@expo/vector-icons';
import {palette, spacing, TOUCH_TARGET} from '@/src/theme/tokens';

type Variant='primary'|'secondary'|'danger'|'ghost';
export function Button({label,onPress,variant='primary',disabled=false,busy=false,icon,testID}:{label:string;onPress:()=>void;variant?:Variant;disabled?:boolean;busy?:boolean;testID?:string;icon?:React.ComponentProps<typeof Ionicons>['name']}){
 const fg=variant==='primary'?palette.accentText:variant==='danger'?palette.danger:palette.accent;
 return <Pressable testID={testID} accessibilityRole="button" accessibilityLabel={label} accessibilityState={{disabled:disabled||busy,busy}} disabled={disabled||busy} onPress={onPress}
 style={({pressed})=>[styles.button,variant==='primary'?styles.primary:variant==='ghost'?styles.ghost:styles.secondary,variant==='danger'&&{borderColor:palette.danger},(disabled||busy)&&{opacity:.55},pressed&&{opacity:.72}]}>
 {busy?<ActivityIndicator color={fg}/>:<>{icon&&<Ionicons accessible={false} name={icon} size={20} color={fg}/>}<Text style={[styles.buttonText,{color:fg}]}>{label}</Text></>}
 </Pressable>;
}
export function IconButton({label,icon,onPress}:{label:string;icon:React.ComponentProps<typeof Ionicons>['name'];onPress:()=>void}){
 return <Pressable accessibilityRole="button" accessibilityLabel={label} onPress={onPress} style={({pressed})=>[styles.icon,{opacity:pressed?.6:1}]}><Ionicons accessible={false} name={icon} size={23} color={palette.accent}/></Pressable>;
}
export function Header({title,subtitle,onBack,right}:{title:string;subtitle?:string;onBack?:()=>void;right?:ReactNode}){
 return <View style={styles.header}>{onBack&&<IconButton label="Voltar" icon="chevron-back" onPress={onBack}/>}<View style={{flex:1,minWidth:0}}><Text accessibilityRole="header" style={styles.heading}>{title}</Text>{subtitle&&<Text style={styles.secondaryText}>{subtitle}</Text>}</View>{right}</View>;
}
export function Section({title,children}:{title:string;children:ReactNode}){return <View style={{gap:spacing.md}}><Text accessibilityRole="header" style={styles.section}>{title}</Text>{children}</View>;}
export function Card({children}:{children:ReactNode}){return <View style={styles.card}>{children}</View>;}
export function Field({label,error,hint,...props}:TextInputProps&{label:string;error?:string;hint?:string}){return <View style={{gap:6}}><Text style={styles.label}>{label}</Text><TextInput placeholderTextColor={palette.muted} {...props} accessibilityLabel={props.accessibilityLabel??label} style={[styles.input,props.multiline&&styles.area,!!error&&{borderColor:palette.danger},props.style]}/>{hint&&<Text style={styles.secondaryText}>{hint}</Text>}{error&&<Notice error text={error}/>}</View>;}
export function Notice({text,error=false}:{text:string;error?:boolean}){return <Text accessibilityRole={error?'alert':undefined} accessibilityLiveRegion="polite" style={[styles.notice,{color:error?palette.danger:palette.secondary}]}>{text}</Text>;}
export function Chip({label,selected,onPress}:{label:string;selected:boolean;onPress:()=>void}){return <Pressable accessibilityRole="button" accessibilityState={{selected}} onPress={onPress} style={({pressed})=>[styles.chip,selected&&styles.chipActive,pressed&&{opacity:.65}]}><Text style={{color:selected?palette.accentText:palette.secondary,fontWeight:'700',textAlign:'center'}}>{label}</Text></Pressable>;}
export function ProgressBar({value,label='Progresso'}:{value:number;label?:string}){const n=Math.round(Math.min(100,Math.max(0,Number.isFinite(value)?value:0)));return <View accessible accessibilityRole="progressbar" accessibilityLabel={label} accessibilityValue={{min:0,max:100,now:n}} style={styles.track}><View style={[styles.fill,{width:`${n}%`}]}/></View>;}
export function EmptyState({title,description,action}:{title:string;description?:string;action?:ReactNode}){return <View style={styles.empty}><Ionicons accessible={false} name="book-outline" size={38} color={palette.muted}/><Text accessibilityRole="header" style={styles.section}>{title}</Text>{description&&<Text style={[styles.secondaryText,{textAlign:'center'}]}>{description}</Text>}{action}</View>;}
export function Skeleton({label='Carregando',rows=3}:{label?:string;rows?:number}){
 const opacity=useRef(new Animated.Value(.65)).current;
 useEffect(()=>{let active=true;let loop:Animated.CompositeAnimation|undefined;void AccessibilityInfo.isReduceMotionEnabled().then(reduced=>{if(!active||reduced)return;loop=Animated.loop(Animated.sequence([Animated.timing(opacity,{toValue:1,duration:700,useNativeDriver:true}),Animated.timing(opacity,{toValue:.65,duration:700,useNativeDriver:true})]));loop.start();}).catch(()=>{});return()=>{active=false;loop?.stop();};},[opacity]);
 return <View accessible accessibilityLabel={label} accessibilityState={{busy:true}} style={{gap:12,padding:16}}>{Array.from({length:rows},(_,i)=><Animated.View key={i} style={{height:i===0?64:92,borderRadius:16,backgroundColor:palette.surfaceRaised,opacity}}/>)}</View>;
}
export const ui=StyleSheet.create({screen:{flex:1,backgroundColor:palette.background},body:{padding:20,paddingBottom:36,gap:16},row:{flexDirection:'row',flexWrap:'wrap',gap:8},text:{color:palette.text,fontSize:16,lineHeight:24},muted:{color:palette.secondary,fontSize:14,lineHeight:21}});
const styles=StyleSheet.create({
 button:{minHeight:TOUCH_TARGET,paddingHorizontal:16,paddingVertical:12,borderRadius:14,alignItems:'center',justifyContent:'center',flexDirection:'row',gap:8},
 primary:{backgroundColor:palette.accent},secondary:{backgroundColor:palette.surfaceRaised,borderWidth:1,borderColor:palette.accent},ghost:{backgroundColor:'transparent'},buttonText:{fontSize:15,fontWeight:'700',textAlign:'center',flexShrink:1},
 icon:{minWidth:TOUCH_TARGET,minHeight:TOUCH_TARGET,justifyContent:'center',alignItems:'center',borderRadius:13,backgroundColor:palette.surface},
 header:{flexDirection:'row',alignItems:'center',gap:12},heading:{fontSize:26,fontWeight:'800',color:palette.text},section:{fontSize:19,fontWeight:'700',color:palette.text},
 card:{backgroundColor:palette.surface,borderRadius:18,padding:16,gap:12,borderWidth:1,borderColor:palette.border},label:{fontSize:15,fontWeight:'600',color:palette.text},secondaryText:{color:palette.secondary,fontSize:14,lineHeight:21},
 input:{minHeight:TOUCH_TARGET,borderWidth:1,borderColor:palette.controlBorder,borderRadius:12,padding:12,backgroundColor:palette.background,color:palette.text,fontSize:16},area:{minHeight:148,textAlignVertical:'top'},notice:{fontSize:14,lineHeight:21},
 chip:{minHeight:TOUCH_TARGET,borderRadius:24,borderWidth:1,borderColor:palette.controlBorder,paddingHorizontal:14,paddingVertical:10,justifyContent:'center'},chipActive:{backgroundColor:palette.accent,borderColor:palette.accent},track:{height:9,borderRadius:8,backgroundColor:palette.track,overflow:'hidden'},fill:{height:'100%',backgroundColor:palette.accent,borderRadius:8},empty:{alignItems:'center',gap:12,padding:24}
});
