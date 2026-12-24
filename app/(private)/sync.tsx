import {useThemedStyles,usePalette} from '@/src/theme/AppThemeProvider';
import type {Palette} from '@/src/theme/tokens';
import {Header,Button,Card,Notice,EmptyState,useUI} from '@/components/ui';
import {knownBook} from '@/src/offline/readingCache';
import {useSession} from '@/src/auth/SessionProvider';
import React from 'react';
import {Alert,ScrollView,View,Text,Pressable,StyleSheet} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import {useRouter} from 'expo-router';
import {useSync} from '@/src/offline/SyncProvider';
import {backOrReplace} from '@/src/services/navigation';

export default function SyncScreen(){
  const palette=usePalette();
  const styles=useStyles();

 const {items,busy,error,flush,discard,retry}=useSync(),router=useRouter();
 const {user}=useSession();
 const action=(label:string,onPress:()=>void,disabled=false)=><Pressable accessibilityRole="button" accessibilityState={{disabled}} disabled={disabled} onPress={onPress} style={styles.button}><Text style={styles.link}>{label}</Text></Pressable>;
 return <SafeAreaView style={styles.screen}><ScrollView contentContainerStyle={styles.body}>
 <Header title="Sincronização" onBack={()=>backOrReplace(router)}/>
 <Text style={styles.text}>Seus registros ficam neste dispositivo até o servidor confirmar. O progresso é atualizado após a confirmação.</Text>
 {error&&<Text accessibilityRole="alert" style={styles.text}>Falha no armazenamento. Os registros não foram descartados.</Text>}
 <Button label="Sincronizar agora" icon="sync-outline" busy={busy} onPress={()=>void flush()}/>
 {!items.length&&!error&&<EmptyState title="Tudo sincronizado" description="Nenhum registro pendente."/>}
 {items.map(item=><View key={item.key} style={styles.card}><Text style={styles.title}>{item.kind==='session'?'Leitura':'Anotação'} · {(user&&knownBook(user.id,item.payload.bookId)?.title)||'Livro da estante'}</Text>
 <Text style={styles.text}>{item.kind==='session'?item.payload.readAt+' / '+item.payload.startPage+'-'+item.payload.endPage:item.payload.content}</Text>
 <Text accessibilityLiveRegion="polite" style={[styles.text,{color:item.blocked?palette.warning:palette.secondary}]}>{item.blocked?'Requer revisão. Confira os dados do livro ou da leitura.':'Aguardando confirmação'}</Text>
 {!!item.blocked&&action('Tentar novamente',()=>void retry(item.key).catch(()=>Alert.alert('Falha local','Não foi possível atualizar a fila.')),busy)}
 {action('Descartar registro local',()=>Alert.alert('Descartar?','O registro ainda pode ter sido confirmado no servidor. Esta ação não apaga dados do servidor.',[{text:'Cancelar'},{text:'Descartar',style:'destructive',onPress:()=>void discard(item.key).catch(()=>Alert.alert('Falha local','Não foi possível remover.'))}]),busy)}
 </View>)}
 </ScrollView></SafeAreaView>;
}
const makeStyles=(palette:Palette)=>StyleSheet.create({screen:{flex:1,backgroundColor:palette.background},body:{padding:20,gap:12,width:'100%',maxWidth:760,alignSelf:'center'},title:{color:palette.text,fontSize:18,fontWeight:'700'},text:{color:palette.secondary},button:{minHeight:48,justifyContent:'center',padding:12},link:{color:palette.accent,fontWeight:'700'},card:{backgroundColor:palette.surface,padding:14,borderRadius:12,gap:8}});
function useStyles(){return useThemedStyles(makeStyles);}
