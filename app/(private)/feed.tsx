import React from 'react';
import {View,Text,Pressable,FlatList,ActivityIndicator,StyleSheet} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import {useRouter,Href} from 'expo-router';
import {useCursorPage} from '@/src/services/useCursorPage';
import {FeedPost} from '@/src/features/social/contracts';
import {RequestError} from '@/components/RequestError';
import {backOrReplace} from '@/src/services/navigation';
import {palette} from '@/src/theme/tokens';
export default function FeedScreen(){
 const result=useCursorPage<FeedPost>('/feed/page'),router=useRouter();
 return <SafeAreaView style={styles.screen}><View style={styles.header}><Pressable accessibilityRole="button" onPress={()=>backOrReplace(router)} style={styles.button}><Text style={styles.link}>Voltar</Text></Pressable><Text accessibilityRole="header" style={styles.title}>Comunidade</Text></View>
 <FlatList data={result.items} keyExtractor={i=>i.id} contentContainerStyle={styles.list} refreshing={result.loading} onRefresh={result.refresh}
 ListHeaderComponent={<View style={styles.card}><Pressable accessibilityRole="button" onPress={()=>router.push('/clubs' as Href)} style={styles.button}><Text style={styles.link}>Clubes de leitura</Text></Pressable><Pressable accessibilityRole="button" onPress={()=>router.push('/leaderboard' as Href)} style={styles.button}><Text style={styles.link}>Ranking de leitores</Text></Pressable></View>}
 ListEmptyComponent={result.loading?<ActivityIndicator color={palette.accent}/>:result.error?<RequestError message={result.error} retry={result.refresh}/>:<Text style={styles.text}>Nenhuma publicacao compartilhada ainda.</Text>}
 renderItem={({item})=><View style={styles.card}><Text style={styles.title}>{item.book.title}</Text><Text style={styles.text}>{item.user.name} - {item.type==='resenha'?'Resenha '+item.rating+'/5':'Insight'}</Text><Text style={styles.content}>{item.content}</Text></View>}
 ListFooterComponent={result.items.length>0?<View>{result.error&&<Text style={styles.text}>{result.error}</Text>}{result.cursor&&<Pressable accessibilityRole="button" disabled={result.loading} onPress={result.more} style={styles.button}><Text style={styles.link}>Carregar mais</Text></Pressable>}</View>:null}/></SafeAreaView>;
}
const styles=StyleSheet.create({screen:{flex:1,backgroundColor:palette.background},header:{flexDirection:'row',alignItems:'center',padding:16,gap:12},list:{padding:16,gap:12},card:{padding:16,backgroundColor:palette.surface,borderRadius:14,gap:8},button:{minHeight:48,justifyContent:'center'},title:{color:palette.text,fontSize:20,fontWeight:'700'},text:{color:palette.secondary},content:{color:palette.text,fontSize:16},link:{color:palette.accent,fontWeight:'700'}});
