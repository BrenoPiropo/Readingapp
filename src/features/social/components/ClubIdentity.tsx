import React,{useState} from 'react';
import {View,Text,StyleSheet} from 'react-native';
import {Image} from 'expo-image';
import {Ionicons} from '@expo/vector-icons';
import {usePalette,useThemedStyles} from '@/src/theme/AppThemeProvider';
import type {Palette} from '@/src/theme/tokens';

function initials(name:string){return name.trim().split(/\s+/).filter(Boolean).slice(0,2).map(w=>w[0]?.toUpperCase()).join('')||'L';}
export function ReaderAvatar({name,size=42}:{name:string;size?:number}){
 const p=usePalette();return <View accessible={false} style={{width:size,height:size,borderRadius:size/2,backgroundColor:p.accentSoft,justifyContent:'center',alignItems:'center'}}><Text style={{color:p.accent,fontSize:size*.36,fontWeight:'700'}}>{initials(name)}</Text></View>;
}
export function ClubAvatar({url,size=60}:{url?:string|null;size?:number}){
 const p=usePalette(),[failed,setFailed]=useState<string|null>(null),uri=url&&/^https:\/\/[^\s]+$/i.test(url)&&url!==failed?url:null;
 return <View style={{width:size,height:size,borderRadius:Math.round(size*.26),overflow:'hidden',backgroundColor:p.accentSoft,alignItems:'center',justifyContent:'center'}}><Ionicons name="book-outline" size={size*.48} color={p.accent} accessible={false}/>{uri&&<Image source={{uri}} style={StyleSheet.absoluteFill} contentFit="cover" cachePolicy="memory-disk" onError={()=>setFailed(uri)} accessible={false}/>}</View>;
}
export function ClubMeta({icon,label}:{icon:React.ComponentProps<typeof Ionicons>['name'];label:string}){
 const p=usePalette(),styles=useThemedStyles(makeStyles);return <View style={styles.meta}><Ionicons accessible={false} name={icon} size={15} color={p.accent}/><Text style={styles.label}>{label}</Text></View>;
}
const makeStyles=(p:Palette)=>StyleSheet.create({meta:{flexDirection:'row',flexWrap:'wrap',gap:5,alignItems:'center',backgroundColor:p.background,borderRadius:9,paddingVertical:7,paddingHorizontal:9},label:{fontSize:13,color:p.secondary,fontWeight:'600'}});
