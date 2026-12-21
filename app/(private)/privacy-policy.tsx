import {useThemedStyles} from '@/src/theme/AppThemeProvider';
import type {Palette} from '@/src/theme/tokens';
import { Linking, Pressable, ScrollView, StyleSheet, Text } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';

import { backOrReplace } from '@/src/services/navigation';

export default function PrivacyPolicy(){
  const styles=useStyles();

 const router=useRouter();
 const support=process.env.EXPO_PUBLIC_SUPPORT_EMAIL;
 const contact=support && /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(support) ? support : undefined;
 return <SafeAreaView style={styles.screen}><ScrollView contentContainerStyle={styles.body}>
   <Pressable accessibilityRole="button" style={styles.button} onPress={()=>backOrReplace(router)}><Text style={styles.link}>Voltar</Text></Pressable>
   <Text accessibilityRole="header" style={styles.title}>Privacidade no ReadingApp</Text>
   <Text style={styles.text}>Esta versão de teste mantém seus registros de leitura na sua conta. O feed, os rankings públicos e os clubes estão indisponíveis até a homologação da moderação.</Text>
   <Text accessibilityRole="header" style={styles.heading}>Dados utilizados</Text>
   <Text style={styles.text}>Nome, e-mail, credenciais protegidas, livros, sessões, anotações, resenhas, progresso e preferências. O catálogo e as capas podem ser consultados na Open Library. O aplicativo utiliza armazenamento protegido para registros pendentes e cache compatível com leitura offline.</Text>
   <Text accessibilityRole="header" style={styles.heading}>Exportação e exclusão</Text>
   <Text style={styles.text}>Em Privacidade e meus dados, você pode solicitar uma exportação dos registros confirmados e excluir sua conta com a senha atual. Cópias de segurança podem conservar dados temporariamente; dispositivos desconectados precisam ser limpos localmente.</Text>
   <Pressable accessibilityRole="button" style={styles.button} onPress={()=>router.push('/account-data')}><Text style={styles.link}>Gerenciar meus dados</Text></Pressable>
   <Text accessibilityRole="header" style={styles.heading}>Atendimento e versão</Text>
   <Text style={styles.text}>Aviso técnico para homologação. O responsável deve aprovar a política definitiva, retenção e canal de atendimento antes da distribuição.</Text>
   {contact?<Pressable accessibilityRole="link" style={styles.button} onPress={()=>void Linking.openURL('mailto:'+contact).catch(()=>{})}><Text style={styles.link}>{contact}</Text></Pressable>:<Text style={styles.text}>Canal de atendimento ainda não configurado.</Text>}
 </ScrollView></SafeAreaView>;
}
const makeStyles=(palette:Palette)=>StyleSheet.create({screen:{flex:1,backgroundColor:palette.background},body:{padding:16,gap:16,paddingBottom:40,width:'100%',maxWidth:760,alignSelf:'center'},title:{fontSize:26,fontWeight:'700',color:palette.text},heading:{fontSize:19,fontWeight:'700',color:palette.text},text:{fontSize:16,lineHeight:25,color:palette.secondary},button:{minHeight:48,justifyContent:'center'},link:{color:palette.accent,fontWeight:'600',fontSize:16}});
function useStyles(){return useThemedStyles(makeStyles);}
