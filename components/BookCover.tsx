import React, { useEffect, useState } from 'react';
import { View, Text, StyleProp, ImageStyle, ViewStyle, StyleSheet } from 'react-native';
import { Image } from 'expo-image';
import { Ionicons } from '@expo/vector-icons';
import { coverCandidates } from '../src/services/bookCovers';

type Book = { title:string; coverUrl?:string|null; isbn?:string|null; editionKey?:string|null };
type Props = { book:Book; style:StyleProp<ImageStyle>; size?:'S'|'M'|'L' };

function CoverImage({urls, title, style}:{urls:string[];title:string;style:StyleProp<ImageStyle>}){
  const [index,setIndex]=useState(0);
  const [loaded,setLoaded]=useState<string|null>(null);
  const uri=urls[index];
  const next=()=>setIndex(current=>current===index?current+1:current);
  useEffect(()=>{
    if(!uri||loaded===uri)return;
    const timer=setTimeout(()=>setIndex(current=>current===index?current+1:current),12000);
    return ()=>clearTimeout(timer);
  },[uri,index,loaded]);
  return <View style={[style as StyleProp<ViewStyle>,styles.frame]} accessible accessibilityLabel={'Capa de '+title}>
    <View style={styles.placeholder}>
      <Ionicons name="book-outline" size={25} color="#94A3B8"/>
      <Text numberOfLines={2} style={styles.title}>{title}</Text>
    </View>
    {uri&&<Image key={uri} source={{uri}} style={StyleSheet.absoluteFill} cachePolicy="memory-disk" contentFit="cover"
      recyclingKey={uri} onError={next} onLoad={event=>{if(event.source.width<=1||event.source.height<=1)next();else setLoaded(uri);}} accessible={false}/>}
  </View>;
}
export const BookCover=React.memo(function BookCover({book,style,size='M'}:Props){
  const urls=coverCandidates(book,size);
  return <CoverImage key={urls.join('|')} urls={urls} title={book.title} style={style}/>;
});
const styles=StyleSheet.create({frame:{overflow:'hidden',backgroundColor:'#202B3D'},placeholder:{...StyleSheet.absoluteFillObject,justifyContent:'center',alignItems:'center',padding:5,gap:4},title:{fontSize:9,fontWeight:'600',color:'#CBD5E1',textAlign:'center'}});
