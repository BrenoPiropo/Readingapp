import React,{useState} from 'react';
import {View,Text,StyleSheet,Pressable,StyleProp,ViewStyle} from 'react-native';
import {useRouter} from 'expo-router';
import {Image} from 'expo-image';
import {Ionicons} from '@expo/vector-icons';
import {usePalette,useThemedStyles} from '@/src/theme/AppThemeProvider';
import type {Palette} from '@/src/theme/tokens';
import {apiBaseUrl,getAccessToken} from '@/src/services/api';
import {clubCoverPath,safeWebLink} from '../clubContracts';

function initials(name:string){return name.trim().split(/\s+/).filter(Boolean).slice(0,2).map(w=>w[0]?.toUpperCase()).join('')||'L';}
export function ReaderAvatar({name,size=42,url,previewUri}:{name:string;size?:number;url?:string|null;previewUri?:string|null}){
 const p=usePalette(),[failed,setFailed]=useState<string|null>(null),token=getAccessToken();
 const internal=!!url&&/^\/users\/\d+\/avatar\?v=[\da-f-]{36}$/i.test(url);
 const uri=previewUri||(internal&&token?apiBaseUrl+url:null);
 return <View accessible={false} style={{width:size,height:size,borderRadius:size/2,overflow:'hidden',backgroundColor:p.accentSoft,justifyContent:'center',alignItems:'center'}}><Text style={{color:p.accent,fontSize:size*.36,fontWeight:'700'}}>{initials(name)}</Text>{uri&&uri!==failed&&<Image source={{uri,...(!previewUri&&token?{headers:{Authorization:'Bearer '+token}}:{})}} style={StyleSheet.absoluteFill} contentFit="cover" cachePolicy="none" recyclingKey={uri} onError={()=>setFailed(uri)} accessible={false}/>}</View>;
}
export function ReaderLink({id,name,children,style}:{id:number;name:string;children:React.ReactNode;style?:StyleProp<ViewStyle>}){
 const router=useRouter();return <Pressable accessibilityRole="button" accessibilityLabel={`Ver perfil de ${name}`} onPress={()=>router.push({pathname:'/reader/[id]',params:{id:String(id)}})} style={style}>{children}</Pressable>;
}
function ClubImage({url,wide=false,size=60}:{url?:string|null;wide?:boolean;size?:number}){
 const p=usePalette(),[failed,setFailed]=useState<string|null>(null);
 const internal=!!url&&clubCoverPath(url),token=internal?getAccessToken():null;
 const uri=url&&url!==failed?(internal?(token?apiBaseUrl+url:null):(safeWebLink(url)&&/^https:\/\//i.test(url))?url:null):null;
 return <View style={{...(wide?{width:'100%' as const,aspectRatio:2.3}:{width:size,height:size}),borderRadius:wide?14:Math.round(size*.26),overflow:'hidden',backgroundColor:p.accentSoft,alignItems:'center',justifyContent:'center'}}><Ionicons name="book-outline" size={wide?38:size*.48} color={p.accent} accessible={false}/>{uri&&<Image source={{uri,...(internal&&token?{headers:{Authorization:'Bearer '+token}}:{})}} style={StyleSheet.absoluteFill} contentFit="cover" cachePolicy={internal?'none':'memory-disk'} recyclingKey={uri} onError={()=>setFailed(url??null)} accessible={false}/>}</View>;
}
export function ClubAvatar({url,size=60}:{url?:string|null;size?:number}){return <ClubImage url={url} size={size}/>;}
export function ClubCover({url}:{url?:string|null}){return <ClubImage url={url} wide/>;}
export function ClubMeta({icon,label}:{icon:React.ComponentProps<typeof Ionicons>['name'];label:string}){
 const p=usePalette(),styles=useThemedStyles(makeStyles);return <View style={styles.meta}><Ionicons accessible={false} name={icon} size={15} color={p.accent}/><Text style={styles.label}>{label}</Text></View>;
}
const makeStyles=(p:Palette)=>StyleSheet.create({meta:{flexDirection:'row',flexWrap:'wrap',gap:5,alignItems:'center',backgroundColor:p.background,borderRadius:9,paddingVertical:7,paddingHorizontal:9},label:{fontSize:13,color:p.secondary,fontWeight:'600'}});
