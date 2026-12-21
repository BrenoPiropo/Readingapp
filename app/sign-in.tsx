import {useThemedStyles} from '@/src/theme/AppThemeProvider';
import type {Palette} from '@/src/theme/tokens';
import {Button,Notice,Field,Header,Card} from '@/components/ui';

import {Ionicons} from '@expo/vector-icons';
import { useRef, useState } from 'react';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ActivityIndicator, KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View, Image } from 'react-native';
import { useSession } from '@/src/auth/SessionProvider';
import { publicApi } from '@/src/services/api';
import { authError, validNewPassword, passwordByteLength } from '@/src/auth/contract';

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
  const toggle=<Button label={showPassword?"Ocultar senha":"Mostrar senha"} icon={showPassword?"eye-off-outline":"eye-outline"} variant="ghost" disabled={busy} onPress={show}/>;
  const emailField=<Field label="E-mail" keyboardType="email-address" autoCapitalize="none" autoCorrect={false} autoComplete="email" value={email} onChangeText={setEmail} editable={!busy} placeholder="nome@exemplo.com"/>;
  return <SafeAreaView style={styles.container}><KeyboardAvoidingView style={{flex:1}} behavior={Platform.OS==='ios'?'padding':'height'}>
    <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={styles.content}>
      <View style={styles.brandRow}><Image accessible={false} source={require("../assets/images/icon.png")} style={styles.mark}/><Text style={styles.brand}>ReadingApp</Text></View>
      <Header title={mode==='reset'?'Recuperar senha':mode==='verify'?'Verificar e-mail':register?'Crie sua conta':'Entre na sua conta'} subtitle={mode==='login'?register?'Comece a montar sua estante.':'Acompanhe suas leituras e anotações.':"Informe seu e-mail e o código recebido."}/>
      {!!notice&&<Text accessibilityLiveRegion="polite" style={styles.success}>{notice}</Text>}
      <Card>
      {mode!=='login'?<>
        {emailField}
        <Button label="Enviar código" variant="secondary" disabled={busy} onPress={()=>void accountAction(false)}/>
        <Field label="Código recebido" autoCapitalize="none" autoCorrect={false} value={code} onChangeText={setCode} editable={!busy} maxLength={64}/>
        {mode==='reset'&&<><Field label="Nova senha" secureTextEntry={!showPassword} autoCapitalize="none" autoComplete="new-password" value={password} onChangeText={setPassword} editable={!busy}/>{toggle}<Notice text="Use pelo menos 8 caracteres, maiúscula, minúscula e número ou símbolo."/></>}
        {!!error&&<Notice error text={error}/>}
        <Button label="Confirmar código" busy={busy} onPress={()=>void accountAction(true)}/>
        <Button label="Voltar ao login" variant="ghost" disabled={busy} onPress={()=>changeMode('login')}/>
      </>:<>
        {register&&<Field label="Nome" autoComplete="name" value={name} onChangeText={setName} editable={!busy}/>}
        {emailField}
        <Field label="Senha" secureTextEntry={!showPassword} autoCapitalize="none" autoComplete={register?'new-password':'current-password'} value={password} onChangeText={setPassword} editable={!busy}/>
        {toggle}
        {register&&<Notice text="Use 8 ou mais caracteres, com maiúscula, minúscula e número ou símbolo."/>}
        {!!error&&<Notice error text={error}/>}
        <Button label={register?'Criar conta':'Entrar'} busy={busy} onPress={()=>void submit()}/>
        <Button label={register?'Já tenho conta':'Criar uma conta'} variant="secondary" disabled={busy} onPress={()=>{setRegister(!register);setPassword('');setError('');setShowPassword(false);}}/>
      </>}
      </Card>
      {mode==='login'&&<View style={{gap:4}}><Button label="Esqueci minha senha" variant="ghost" disabled={busy} onPress={()=>changeMode('reset')}/><Button label="Verificar meu e-mail" variant="ghost" disabled={busy} onPress={()=>changeMode('verify')}/></View>}
    </ScrollView>
  </KeyboardAvoidingView></SafeAreaView>;
}
const makeStyles=(palette:Palette)=>StyleSheet.create({container:{flex:1,backgroundColor:palette.background},content:{flexGrow:1,justifyContent:'center',padding:16,paddingBottom:28,gap:18,maxWidth:520,width:'100%',alignSelf:'center'},mark:{width:56,height:56,borderRadius:12,borderWidth:1,borderColor:palette.border},brandRow:{flexDirection:'row',alignItems:'center',gap:12,marginBottom:8},brand:{color:palette.text,fontSize:21,fontWeight:'800',flexShrink:1},success:{color:palette.success,fontSize:15,lineHeight:23}});
function useStyles(){return useThemedStyles(makeStyles);}
