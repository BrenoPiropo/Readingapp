import React from 'react';
import {Alert,ScrollView,View,Text,Pressable,StyleSheet} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import {useRouter} from 'expo-router';
import {useSync} from '@/src/offline/SyncProvider';
import {backOrReplace} from '@/src/services/navigation';
import {palette} from '@/src/theme/tokens';
export default function SyncScreen(){
 const {items,busy,error,flush,discard,retry}=useSync(),router=useRouter();
 const action=(label:string,onPress:()=>void,disabled=false)=><Pressable accessibilityRole="button" accessibilityState={{disabled}} disabled={disabled} onPress={onPress} style={styles.button}><Text style={styles.link}>{label}</Text></Pressable>;
 return <SafeAreaView style={styles.screen}><ScrollView contentContainerStyle={styles.body}>
 {action('Voltar',()=>backOrReplace(router))}
 <Text accessibilityRole="header" style={styles.title}>Sincronizacao</Text>
 <Text style={styles.text}>Registros ficam neste dispositivo ate o servidor confirmar. O progresso oficial so muda depois da confirmacao.</Text>
 {error&&<Text accessibilityRole="alert" style={styles.text}>Falha no armazenamento. Os registros nao foram descartados.</Text>}
 {action(busy?'Sincronizando...':'Sincronizar agora',()=>void flush(),busy)}
 {!items.length&&!error&&<Text style={styles.text}>Nenhum registro pendente.</Text>}
 {items.map(item=><View key={item.key} style={styles.card}><Text style={styles.title}>{item.kind==='session'?'Sessao':'Anotacao'} - Livro #{item.payload.bookId}</Text>
 <Text style={styles.text}>{item.kind==='session'?item.payload.readAt+' / '+item.payload.startPage+'-'+item.payload.endPage:item.payload.content}</Text>
 <Text style={styles.text}>{item.blocked?'Rejeitado pelo servidor ('+item.blocked+'). Confira o livro ou a sessao.':'Pendente de confirmacao'}</Text>
 {!!item.blocked&&action('Tentar novamente',()=>void retry(item.key).catch(()=>Alert.alert('Falha local','Nao foi possivel atualizar a fila.')),busy)}
 {action('Descartar registro local',()=>Alert.alert('Descartar?','O registro ainda pode ter sido confirmado no servidor. Esta acao nao apaga dados do servidor.',[{text:'Cancelar'},{text:'Descartar',style:'destructive',onPress:()=>void discard(item.key).catch(()=>Alert.alert('Falha local','Nao foi possivel remover.'))}]),busy)}
 </View>)}
 </ScrollView></SafeAreaView>;
}
const styles=StyleSheet.create({screen:{flex:1,backgroundColor:palette.background},body:{padding:20,gap:12},title:{color:palette.text,fontSize:18,fontWeight:'700'},text:{color:palette.secondary},button:{minHeight:48,justifyContent:'center',padding:12},link:{color:palette.accent,fontWeight:'700'},card:{backgroundColor:palette.surface,padding:14,borderRadius:12,gap:8}});
