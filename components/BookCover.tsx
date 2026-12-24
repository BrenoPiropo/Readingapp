import {useThemedStyles,usePalette} from '@/src/theme/AppThemeProvider';
import type {Palette} from '@/src/theme/tokens';
import React,{useEffect,useRef,useState} from 'react';
import {AppState,View,Text,StyleProp,ImageStyle,ViewStyle,StyleSheet,ActivityIndicator} from 'react-native';
import {Image} from 'expo-image';
import {Ionicons} from '@expo/vector-icons';
import {coverCandidates} from '../src/services/bookCovers';
import {matchingSuggestionId,suggestionCoverCandidates,resolveSuggestedCover,resolveCatalogCover} from '../src/services/bookSearchApi';

type Book={title:string;author?:string;id?:string|number;suggestion?:boolean;coverUrl?:string|null;isbn?:string|null;editionKey?:string|null;key?:string|null};
type Props={book:Book;style:StyleProp<ImageStyle>;size?:'S'|'M'|'L'};
type Identity={editionKey?:string|null;isbn?:string|null;key?:string|null};

function CoverImage({urls,title,style,suggestionId,identity,size}:{urls:string[];title:string;style:StyleProp<ImageStyle>;suggestionId?:string;identity:Identity;size:'S'|'M'|'L'}){
 const palette=usePalette(),styles=useStyles();
 const [index,setIndex]=useState(0),[loaded,setLoaded]=useState<string|null>(null),[extra,setExtra]=useState<string|null>(null);
 const [revision,setRevision]=useState(0),[resolving,setResolving]=useState(false);
 const attempted=useRef(-1),lastRetry=useRef(Date.now());
 const candidates=extra&&!urls.includes(extra)?[...urls,extra]:urls,uri=candidates[index];
 const hasIdentity=!!(identity.editionKey||identity.isbn||identity.key);
 // If the direct image fails, resolve a public catalog identifier to a cover ID.
 // Never send the user's title, author, notes, or account data in this automatic path.
 useEffect(()=>{
  if(uri||attempted.current===revision||(!suggestionId&&!hasIdentity))return;
  let active=true;setResolving(true);
  const lookup=suggestionId?resolveSuggestedCover(suggestionId):resolveCatalogCover(identity);
  void lookup.then(cover=>{
    if(!active)return;
    attempted.current=revision;
    setResolving(false);
    const candidate=coverCandidates({coverUrl:cover},size)[0];
    if(candidate&&!urls.includes(candidate))setExtra(candidate);
  }).catch(()=>{if(active){attempted.current=revision;setResolving(false);}});
  return()=>{active=false;};
 },[uri,suggestionId,identity,hasIdentity,revision,size,urls]);
 // Retry exhausted sources after the app resumes; don't hammer the provider.
 useEffect(()=>{
  const sub=AppState.addEventListener('change',state=>{
   if(state==='active'&&!uri&&!resolving&&(urls.length||suggestionId||hasIdentity)&&Date.now()-lastRetry.current>=30000){
    lastRetry.current=Date.now();setLoaded(null);setExtra(null);setIndex(0);setRevision(v=>v+1);
   }
  });
  return()=>sub.remove();
 },[uri,resolving,urls,suggestionId,hasIdentity]);
 const next=()=>setIndex(current=>current===index?current+1:current);
 useEffect(()=>{
  if(!uri||loaded===uri)return;
  const timer=setTimeout(()=>setIndex(current=>current===index?current+1:current),4500);
  return()=>clearTimeout(timer);
 },[uri,index,loaded]);
 const waiting=!!uri&&loaded!==uri||resolving;
 return <View style={[style as StyleProp<ViewStyle>,styles.frame]} accessible accessibilityLabel={loaded===uri&&uri?'Capa de '+title:waiting?'Carregando capa de '+title:'Capa indisponível: '+title}>
  {(!uri||loaded!==uri)&&<View style={styles.placeholder}>
   {waiting?<ActivityIndicator size="small" color={palette.muted}/>:<><Ionicons name="book-outline" size={22} color={palette.muted} accessible={false}/><Text numberOfLines={2} style={styles.title}>{title}</Text></>}
  </View>}
  {uri&&<Image key={uri} source={{uri}} style={styles.image} cachePolicy={/^https:\/\/(books\.google\.com|books\.googleusercontent\.com)\//i.test(uri)?"none":"memory-disk"} contentFit="contain" contentPosition="center" transition={0}
   recyclingKey={uri} onError={next} onLoad={event=>{
    // A missing-cover placeholder is 1px. Unknown dimensions (0) are not proof of failure.
    if(event.source.width===1||event.source.height===1)next();else setLoaded(uri);
   }} accessible={false}/>}
 </View>;
}
export const BookCover=React.memo(function BookCover({book,style,size='M'}:Props){
 const suggestionId=book.suggestion&&typeof book.id==='string'?book.id:
  !book.coverUrl&&!book.editionKey&&!book.isbn&&!book.key&&book.author?matchingSuggestionId(book.title,book.author):undefined;
 const identity=React.useMemo(()=>({editionKey:book.editionKey,isbn:book.isbn,key:book.key}),[book.editionKey,book.isbn,book.key]);
 const urls=React.useMemo(()=>[...new Set([
  ...coverCandidates(book,size),...(suggestionId?suggestionCoverCandidates(suggestionId,size):[]),
 ])],[book.coverUrl,book.isbn,book.editionKey,suggestionId,size]);
 return <CoverImage key={JSON.stringify([book.id,book.title,urls,size,identity,suggestionId])} urls={urls} title={book.title} style={style} suggestionId={suggestionId} identity={identity} size={size}/>;
});
const makeStyles=(palette:Palette)=>StyleSheet.create({
 frame:{overflow:'hidden',backgroundColor:palette.surfaceRaised},
 image:{position:'absolute',top:0,left:0,width:'100%',height:'100%'},
 placeholder:{...StyleSheet.absoluteFillObject,justifyContent:'center',alignItems:'center',padding:5,gap:4},
 title:{fontSize:10,fontWeight:'600',color:palette.secondary,textAlign:'center'},
});
function useStyles(){return useThemedStyles(makeStyles);}
