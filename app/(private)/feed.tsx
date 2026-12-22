import React,{useState} from 'react';
import {View,Text,FlatList,StyleSheet,RefreshControl} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import {Ionicons} from '@expo/vector-icons';
import {useRouter} from 'expo-router';
import {Header,SettingsGroup,SettingsRow,EmptyState,Button,Notice,Skeleton,useBody,useUI} from '@/components/ui';
import {BookCover} from '@/components/BookCover';
import {ReaderAvatar,ReaderLink} from '@/src/features/social/components/ClubIdentity';
import {usePalette,useThemedStyles} from '@/src/theme/AppThemeProvider';
import type {Palette} from '@/src/theme/tokens';
import {useCursorPage} from '@/src/services/useCursorPage';
import type {FeedPost} from '@/src/features/social/contracts';
import {RequestError} from '@/components/RequestError';
import {backOrReplace} from '@/src/services/navigation';
import {MotionView} from '@/src/theme/MotionView';

const FeedCard=React.memo(function FeedCard({item}:{item:FeedPost}){
 const p=usePalette(),styles=useThemedStyles(makeStyles),[expanded,setExpanded]=useState(false);
 const review=item.type==='resenha',long=item.content.length>260;
 const when=new Date(item.createdAt),date=Number.isNaN(when.getTime())?'':when.toLocaleDateString('pt-BR',{day:'numeric',month:'short',year:'numeric'});
 return <MotionView fadeOnly layoutMotion><View style={styles.card}>
  <View style={styles.authorRow}><ReaderLink id={item.user.id} name={item.user.name} style={{flexDirection:'row',alignItems:'center',gap:10,flex:1}}><ReaderAvatar name={item.user.name} url={item.user.avatarUrl}/><View style={{flex:1,minWidth:0,gap:3}}><Text style={styles.name}>{item.user.name}</Text>{!!date&&<Text style={styles.secondary}>{date}</Text>}</View></ReaderLink><View style={styles.type}><Ionicons name={review?'star-outline':'create-outline'} size={15} color={p.accent} accessible={false}/><Text style={styles.typeText}>{review?'Resenha':'Anotação'}</Text></View></View>
  <View style={styles.book}><BookCover book={item.book} style={{width:56,height:81,borderRadius:7}} size="M"/><View style={{flex:1,minWidth:0,gap:5}}><Text style={styles.bookTitle}>{item.book.title}</Text><Text style={styles.secondary}>{item.book.author}</Text>{review&&<View accessible accessibilityLabel={'Nota '+item.rating+' de 5'} style={styles.stars}>{Array.from({length:5},(_,i)=><Ionicons key={i} name={i<item.rating?'star':'star-outline'} size={17} color={p.accent} accessible={false}/>)}</View>}</View></View>
  <Text style={styles.content} numberOfLines={long&&!expanded?5:undefined}>{item.content}</Text>
  {long&&<Button label={expanded?'Mostrar menos':'Ler mais'} variant="ghost" icon={expanded?'chevron-up':'chevron-down'} onPress={()=>setExpanded(v=>!v)}/>}
 </View></MotionView>;
});
export default function FeedScreen(){
 const p=usePalette(),styles=useThemedStyles(makeStyles),ui=useUI(),body=useBody(),result=useCursorPage<FeedPost>('/feed/page'),router=useRouter();
 return <SafeAreaView style={ui.screen}><FlatList data={result.items} keyExtractor={i=>i.id} contentContainerStyle={body} refreshControl={<RefreshControl refreshing={result.loading&&result.items.length>0} onRefresh={result.refresh} tintColor={p.accent} colors={[p.accent]}/>}
  ListHeaderComponent={<View style={{gap:15}}><Header title="Comunidade" subtitle="Leituras compartilhadas" onBack={()=>backOrReplace(router,'/clubs-tab')}/><SettingsGroup><SettingsRow label="Clubes de leitura" icon="people-outline" onPress={()=>router.navigate('/clubs-tab')}/><SettingsRow label="Ranking de leitores" icon="trophy-outline" onPress={()=>router.push('/leaderboard')}/></SettingsGroup>{result.error&&result.items.length>0&&<Notice error text={'Publicações anteriores. '+result.error}/>}</View>}
  ListEmptyComponent={result.loading?<Skeleton label="Carregando publicações" rows={2}/>:result.error?<RequestError message={result.error} retry={result.refresh}/>:<EmptyState title="Nenhuma publicação ainda" description="As resenhas e anotações públicas dos leitores aparecem aqui."/>}
  renderItem={({item})=><FeedCard item={item}/>} ListFooterComponent={result.cursor?<Button label="Carregar mais publicações" variant="secondary" busy={result.loading} onPress={result.more}/>:null}/></SafeAreaView>;
}
const makeStyles=(p:Palette)=>StyleSheet.create({card:{padding:16,borderRadius:18,borderWidth:1,borderColor:p.border,backgroundColor:p.surface,gap:14,marginBottom:12},authorRow:{flexDirection:'row',flexWrap:'wrap',alignItems:'center',gap:10},name:{color:p.text,fontSize:15,fontWeight:'700'},secondary:{color:p.secondary,fontSize:13,lineHeight:19},type:{flexDirection:'row',alignItems:'center',gap:4,padding:7,borderRadius:9,backgroundColor:p.accentSoft},typeText:{color:p.accent,fontSize:12,fontWeight:'700'},book:{flexDirection:'row',alignItems:'center',gap:12,padding:10,borderRadius:12,backgroundColor:p.background},bookTitle:{color:p.text,fontSize:17,fontWeight:'700'},stars:{flexDirection:'row',flexWrap:'wrap',gap:3},content:{color:p.text,fontSize:16,lineHeight:25}});
