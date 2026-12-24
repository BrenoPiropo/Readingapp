import React from 'react';
import { Image, Linking, Pressable, Text, View } from 'react-native';
import {usePalette} from '@/src/theme/AppThemeProvider';
import type {BookSearchResult} from '@/src/services/bookSearchApi';

export function CatalogSource({book}:{book:BookSearchResult}){
 const p=usePalette();
 if(book.source!=='googleBooks'||!book.sourceUrl||!/^https:\/\/books\.google\.com\/books\?id=[\w-]+$/.test(book.sourceUrl))return null;
 return <Pressable accessibilityRole="link" accessibilityLabel="Abrir no Google Books" onPress={event=>{event.stopPropagation();void Linking.openURL(book.sourceUrl!).catch(()=>{});}} style={{minHeight:44,justifyContent:'center',gap:4}}>
  <View style={{backgroundColor:'#fff',alignSelf:'flex-start',padding:3,borderRadius:3}}><Image accessibilityLabel="Powered by Google" source={{uri:'https://www.google.com/uds/css/small-logo.png'}} style={{width:90,height:20}} resizeMode="contain"/></View>
  <Text style={{color:p.accent,fontSize:12,textDecorationLine:'underline'}}>Abrir no Google Books</Text>
 </Pressable>;
}
