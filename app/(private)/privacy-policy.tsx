import {useEffect,useState} from 'react';
import {initMetrics,setMetricsConsent} from '@/src/services/mobileMetrics';
import {useThemedStyles} from '@/src/theme/AppThemeProvider';
import type {Palette} from '@/src/theme/tokens';
import { Linking, Pressable, ScrollView, StyleSheet, Text, Switch, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';

import { backOrReplace } from '@/src/services/navigation';

export default function PrivacyPolicy(){
  const styles=useStyles();
  const [consent,setConsent]=useState(false),[consentReady,setConsentReady]=useState(false);useEffect(()=>{void initMetrics().then(v=>{setConsent(v);setConsentReady(true);}).catch(()=>{});},[]);

 const router=useRouter();
 const support=process.env.EXPO_PUBLIC_SUPPORT_EMAIL;
 const contact=support && /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(support) ? support : undefined;
 return <SafeAreaView style={styles.screen}><ScrollView contentContainerStyle={styles.body}>
   <Pressable accessibilityRole="button" style={styles.button} onPress={()=>backOrReplace(router)}><Text style={styles.link}>Voltar</Text></Pressable>
   <Text accessibilityRole="header" style={styles.title}>Privacidade no Lethe</Text>
   <Text style={styles.text}>O feed e a comunidade pública estão pausados. Seus registros, anotações e resenhas ficam na sua conta. O ranking de leitura é opcional: somente se você participar, seu nome e total de páginas únicas lidas serão exibidos a leitores autenticados. Você pode sair a qualquer momento na tela do ranking.</Text>
   <Text style={styles.text}>A bio e a foto são opcionais e podem ser vistas por membros dos seus clubes, leitores enquanto você participa do ranking e, se você ativar o perfil público, outros leitores autenticados. A estante, metas, sequência e XP só são compartilhados quando você ativa essa opção em Editar perfil. Você pode removê-la a qualquer momento. E-mail, senha, anotações e resenhas privadas nunca fazem parte desse perfil.</Text>
   <Text accessibilityRole="header" style={styles.heading}>Dados utilizados</Text>
   <Text style={styles.text}>Denúncias de leitores e mensagens são encaminhadas à moderação; quem foi denunciado não recebe sua identificação pela função de denúncia. Bloqueios ocultam perfis, posições no ranking e mensagens entre as contas, mas nomes podem continuar visíveis na lista administrativa de membros de um clube compartilhado.</Text>
   <Text style={styles.text}>Nome, e-mail, credenciais protegidas, livros, sessões, anotações, resenhas, progresso e preferências. O catálogo e as capas são consultados na Open Library e, por ISBN brasileiro, na BrasilAPI. Se habilitada, a fonte complementar Google Books recebe os termos de busca ou ISBN digitados; não envie dados pessoais. Conteúdo enviado à API do Google Books pode ser disponibilizado nos serviços do Google, conforme sua política de privacidade. O aplicativo utiliza armazenamento protegido para registros pendentes e cache compatível com leitura offline.</Text>
   <Pressable accessibilityRole="link" style={styles.button} onPress={()=>void Linking.openURL("https://books.google.com/googlebooks/privacy.html").catch(()=>{})}><Text style={styles.link}>Política de privacidade do Google Books</Text></Pressable><Text accessibilityRole="header" style={styles.heading}>Exportação e exclusão</Text>
   <Text style={styles.text}>Em Privacidade e meus dados, você pode solicitar uma exportação dos registros confirmados e excluir sua conta com a senha atual. Cópias de segurança podem conservar dados temporariamente; dispositivos desconectados precisam ser limpos localmente.</Text>
   <Text accessibilityRole="header" style={styles.heading}>Diagnósticos opcionais</Text><Text style={styles.text}>Se autorizado, o Lethe envia somente categorias de tela, duração aproximada e falhas JavaScript, sem textos, identificadores pessoais ou stack traces. Os eventos são conservados por até sete dias. Você pode desativar e limpar a fila local a qualquer momento.</Text><View style={{flexDirection:"row",alignItems:"center",justifyContent:"space-between"}}><Text style={styles.text}>Compartilhar diagnósticos</Text><Switch accessibilityLabel="Compartilhar diagnósticos" disabled={!consentReady} value={consent} onValueChange={v=>{setConsentReady(false);void setMetricsConsent(v).then(()=>setConsent(v)).catch(()=>{}).finally(()=>setConsentReady(true));}}/></View><Pressable accessibilityRole="button" style={styles.button} onPress={()=>router.push('/account-data')}><Text style={styles.link}>Gerenciar meus dados</Text></Pressable>
   <Text accessibilityRole="header" style={styles.heading}>Atendimento e versão</Text>
   <Text style={styles.text}>Aviso técnico para homologação. O responsável deve aprovar a política definitiva, retenção e canal de atendimento antes da distribuição.</Text>
   {contact?<Pressable accessibilityRole="link" style={styles.button} onPress={()=>void Linking.openURL('mailto:'+contact).catch(()=>{})}><Text style={styles.link}>{contact}</Text></Pressable>:<Text style={styles.text}>Canal de atendimento ainda não configurado.</Text>}
 </ScrollView></SafeAreaView>;
}
const makeStyles=(palette:Palette)=>StyleSheet.create({screen:{flex:1,backgroundColor:palette.background},body:{padding:16,gap:16,paddingBottom:40,width:'100%',maxWidth:760,alignSelf:'center'},title:{fontSize:26,fontWeight:'700',color:palette.text},heading:{fontSize:19,fontWeight:'700',color:palette.text},text:{fontSize:16,lineHeight:25,color:palette.secondary},button:{minHeight:48,justifyContent:'center'},link:{color:palette.accent,fontWeight:'600',fontSize:16}});
function useStyles(){return useThemedStyles(makeStyles);}
