import {useThemedStyles} from '@/src/theme/AppThemeProvider';
import type {Palette} from '@/src/theme/tokens';
import {fonts} from '@/src/theme/tokens';
import {Button,Notice,Field} from '@/components/ui';

import {Ionicons} from '@expo/vector-icons';
import { useRef, useState } from 'react';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ActivityIndicator, KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View, Image } from 'react-native';
import { useSession } from '@/src/auth/SessionProvider';
import { publicApi } from '@/src/services/api';
import { authError, validNewPassword, passwordByteLength } from '@/src/auth/contract';
import {MotionView} from '@/src/theme/MotionView';

export default function SignIn() {
  const styles=useStyles();

  const { signIn } = useSession();
  const [mode,setMode]=useState<'login'|'reset'|'verify'>('login');
  const [code,setCode]=useState(''),[notice,setNotice]=useState('');
  const [showPassword,setShowPassword]=useState(false);
  const [register, setRegister] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const submitting = useRef(false);
  async function submit() {
    if (submitting.current) return;
    setError('');
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {setError('Informe um e-mail válido.');return;}
    if (!email.trim() || !password || (register && !name.trim())) { setError('Preencha todos os campos.'); return; }
    if (passwordByteLength(password) > 72) { setError('A senha excede o limite de 72 bytes.'); return; }
    if (email.trim().length > 254 || (register && ([...name.trim()].length < 3 || [...name.trim()].length > 255))) {
      setError('Confira o tamanho do nome e do e-mail.'); return;
    }
    if (register && !validNewPassword(password)) {
      setError('Use pelo menos 8 caracteres, maiúscula, minúscula e número ou símbolo. Máximo de 72 bytes.'); return;
    }
    submitting.current = true;
    setBusy(true);
    try { await signIn(email.trim(), password, register ? name.trim() : undefined); }
    catch (e) { setError(authError(e)); }
    finally { submitting.current = false; setBusy(false); setPassword(''); }
  }
  async function accountAction(confirm:boolean){
    if(submitting.current)return;
    setError('');setNotice('');
    if(confirm&&(!/^[a-f0-9]{64}$/.test(code.trim())||(mode==='reset'&&!validNewPassword(password)))){setError('Confira o código e a nova senha.');return;}
    if(!confirm&&!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())){setError('Informe o e-mail.');return;}
    submitting.current=true;setBusy(true);
    try{
      if(confirm){await publicApi.post(mode==='reset'?'/auth/reset-password':'/auth/verify-email',{token:code.trim(),...(mode==='reset'?{password}:{})});setNotice(mode==='reset'?'Senha redefinida. Entre com a nova senha.':'E-mail verificado.');setCode('');setPassword('');setMode('login');}
      else{await publicApi.post(mode==='reset'?'/auth/forgot-password':'/auth/request-verification',{email:email.trim()});setNotice('Se a conta for elegível, você receberá um código por e-mail.');}
    }catch(e){setError(authError(e));}finally{setBusy(false);submitting.current=false;}
  }
  const changeMode=(next:'login'|'reset'|'verify')=>{setMode(next);setError('');setNotice('');setPassword('');setShowPassword(false);setCode('');};
  const show=()=>setShowPassword(v=>!v);
  const toggle=<Pressable accessibilityRole="button" accessibilityLabel={showPassword?"Ocultar senha":"Mostrar senha"} accessibilityState={{disabled:busy}} disabled={busy} onPress={show} style={styles.passwordToggle}><Text style={styles.link}>{showPassword?'Ocultar':'Mostrar'}</Text></Pressable>;
  const emailField=<Field label="E-mail" keyboardType="email-address" autoCapitalize="none" autoCorrect={false} autoComplete="email" value={email} onChangeText={setEmail} editable={!busy} placeholder="nome@exemplo.com"/>;
  return <SafeAreaView style={styles.container}><KeyboardAvoidingView style={{flex:1}} behavior={Platform.OS==='ios'?'padding':'height'}>
    <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={styles.content}>
      <View style={styles.brandRow}><View style={styles.mark}><Ionicons accessible={false} name="library-outline" size={24} color={styles.brand.color}/></View><Text style={styles.brand}>ReadingApp</Text></View>
      <MotionView fadeOnly><Text accessibilityRole="header" style={styles.title}>{mode==='reset'?'Recuperar senha':mode==='verify'?'Verificar e-mail':register?'Crie sua conta':'Entre na sua conta'}</Text><Text style={styles.subtitle}>{mode==='login'?register?'Comece a montar sua estante.':'Acompanhe suas leituras e anotações.':mode==='reset'?'Receba um código para definir uma nova senha.':'Confirme o e-mail da sua conta.'}</Text></MotionView>
      {!!notice&&<Text accessibilityLiveRegion="polite" style={styles.success}>{notice}</Text>}
      <View style={styles.form}>
      {mode!=='login'?<>
        {emailField}
        <Button label="Enviar código" variant="secondary" disabled={busy} onPress={()=>void accountAction(false)}/>
        <Field label="Código recebido" autoCapitalize="none" autoCorrect={false} value={code} onChangeText={setCode} editable={!busy} maxLength={64}/>
        {mode==='reset'&&<><Field label="Nova senha" secureTextEntry={!showPassword} autoCapitalize="none" autoComplete="new-password" value={password} onChangeText={setPassword} editable={!busy} trailing={toggle}/><Notice text="Use pelo menos 8 caracteres, maiúscula, minúscula e número ou símbolo. Máximo de 72 bytes."/></>}
        {!!error&&<Notice error text={error}/>}
        <Button label={mode==='reset'?'Redefinir senha':'Confirmar verificação'} busy={busy} onPress={()=>void accountAction(true)}/>
        <Button label="Voltar ao login" variant="ghost" disabled={busy} onPress={()=>changeMode('login')}/>
      </>:<>
        {register&&<Field label="Nome" autoComplete="name" value={name} onChangeText={setName} editable={!busy}/>}
        {emailField}
        <Field label="Senha" secureTextEntry={!showPassword} autoCapitalize="none" autoComplete={register?'new-password':'current-password'} value={password} onChangeText={setPassword} editable={!busy} trailing={toggle}/>
        {register&&<Notice text="Use 8 ou mais caracteres, com maiúscula, minúscula e número ou símbolo."/>}
        {!!error&&<Notice error text={error}/>}
        <Button label={register?'Criar conta':'Entrar'} busy={busy} onPress={()=>void submit()}/>
        <Button label={register?'Já tenho conta':'Criar uma conta'} variant="secondary" disabled={busy} onPress={()=>{setRegister(!register);setPassword('');setError('');setShowPassword(false);}}/>
      </>}
      </View>
      {mode==='login'&&!register&&<View style={{gap:4}}><Button label="Esqueci minha senha" variant="ghost" disabled={busy} onPress={()=>changeMode('reset')}/><Button label="Verificar meu e-mail" variant="ghost" disabled={busy} onPress={()=>changeMode('verify')}/></View>}
    </ScrollView>
  </KeyboardAvoidingView></SafeAreaView>;
}
const makeStyles=(palette:Palette)=>StyleSheet.create({container:{flex:1,backgroundColor:palette.background},content:{flexGrow:1,paddingHorizontal:24,paddingTop:32,paddingBottom:28,gap:24,maxWidth:520,width:'100%',alignSelf:'center'},mark:{width:42,height:42,borderRadius:12,backgroundColor:palette.accentSoft,alignItems:'center',justifyContent:'center'},brandRow:{flexDirection:'row',alignItems:'center',gap:12,marginBottom:4},brand:{color:palette.accent,fontSize:20,fontFamily:fonts.heading,flexShrink:1},title:{fontSize:24,fontFamily:fonts.heading,color:palette.text,marginBottom:8},subtitle:{fontSize:16,fontFamily:fonts.body,color:palette.secondary,lineHeight:24},form:{gap:16},passwordToggle:{minHeight:48,minWidth:76,paddingHorizontal:8,justifyContent:'center',alignItems:'center'},link:{fontSize:13,fontWeight:'600',color:palette.accent},success:{color:palette.success,fontSize:15,lineHeight:23,backgroundColor:palette.accentSoft,borderRadius:12,padding:12}});
function useStyles(){return useThemedStyles(makeStyles);}
