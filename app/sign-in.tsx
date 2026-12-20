import {Button,Notice,Field} from '@/components/ui';
import {Ionicons} from '@expo/vector-icons';
import { useRef, useState } from 'react';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ActivityIndicator, KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { useSession } from '@/src/auth/SessionProvider';
import { publicApi } from '@/src/services/api';
import { authError, validNewPassword, passwordByteLength } from '@/src/auth/contract';

export default function SignIn() {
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
  return <SafeAreaView style={styles.container}><KeyboardAvoidingView style={{flex:1}} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
    <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={styles.content}>
      <View style={{flexDirection:"row",alignItems:"center",gap:12}}><Ionicons name="book" color="#38BDF8" size={32}/><Text style={styles.brand}>ReadingApp</Text></View>
      {!!notice&&<Text accessibilityRole="alert" style={{color:'#86EFAC'}}>{notice}</Text>}
      {mode!=='login'?<>
        <Text style={styles.title}>{mode==='reset'?'Recuperar senha':'Verificar e-mail'}</Text>
        <TextInput accessibilityLabel="E-mail" placeholder="E-mail" placeholderTextColor="#94A3B8" keyboardType="email-address" autoCapitalize="none" value={email} onChangeText={setEmail} style={styles.input}/>
        <Pressable accessibilityRole="button" disabled={busy} onPress={()=>void accountAction(false)} style={styles.button}><Text style={styles.buttonText}>Enviar código</Text></Pressable>
        <TextInput accessibilityLabel="Código recebido" placeholder="Código recebido" placeholderTextColor="#94A3B8" autoCapitalize="none" autoCorrect={false} value={code} onChangeText={setCode} style={styles.input}/>
        {mode==='reset'&&<TextInput accessibilityLabel="Nova senha" placeholder="Nova senha" placeholderTextColor="#94A3B8" secureTextEntry={!showPassword} value={password} onChangeText={setPassword} style={styles.input}/>}
        {!!error&&<Text accessibilityRole="alert" style={styles.error}>{error}</Text>}
        <Pressable accessibilityRole="button" disabled={busy} onPress={()=>void accountAction(true)} style={styles.button}><Text style={styles.buttonText}>Confirmar código</Text></Pressable>
        <Pressable accessibilityRole="button" disabled={busy} onPress={()=>{setMode('login');setError('');setNotice('');setPassword('');setCode('');}}><Text style={styles.switchText}>Voltar ao login</Text></Pressable>
      </>:<>
      <Text style={styles.title}>{register ? 'Crie sua conta' : 'Entre na sua conta'}</Text>
      {register && <><Text style={styles.label}>Nome</Text><TextInput accessibilityLabel="Nome" autoComplete="name" value={name} onChangeText={setName} style={styles.input} editable={!busy} /></>}
      <Text style={styles.label}>E-mail</Text>
      <TextInput accessibilityLabel="E-mail" keyboardType="email-address" autoCapitalize="none" autoCorrect={false} autoComplete="email" value={email} onChangeText={setEmail} style={styles.input} editable={!busy} />
      <Text style={styles.label}>Senha</Text>
      <TextInput accessibilityLabel="Senha" secureTextEntry={!showPassword} autoCapitalize="none" autoComplete={register ? 'new-password' : 'current-password'} value={password} onChangeText={setPassword} style={styles.input} editable={!busy} />
      <Button label={showPassword?"Ocultar senha":"Mostrar senha"} variant="ghost" disabled={busy} onPress={()=>setShowPassword(v=>!v)}/>
      {register&&<Notice text="Use 8 ou mais caracteres, com maiúscula, minúscula e número ou símbolo."/>}
      {!!error && <Text accessibilityRole="alert" style={styles.error}>{error}</Text>}
      <Pressable accessibilityRole="button" accessibilityState={{disabled:busy,busy}} disabled={busy} onPress={() => void submit()} style={[styles.button, busy && { opacity: 0.6 }]}>
        {busy ? <ActivityIndicator color="#0B0F1A" /> : <Text style={styles.buttonText}>{register ? 'Criar conta' : 'Entrar'}</Text>}
      </Pressable>
      <Pressable accessibilityRole="button" disabled={busy} onPress={() => { setRegister(!register); setError(''); setPassword(''); }}>
        <Text style={styles.switchText}>{register ? 'Já tenho conta' : 'Ainda não tenho conta — cadastrar'}</Text>
      </Pressable>
      <Pressable accessibilityRole="button" disabled={busy} onPress={()=>{setMode('reset');setPassword('');setError('');setNotice('');}}><Text style={styles.switchText}>Esqueci minha senha</Text></Pressable>
      <Pressable accessibilityRole="button" disabled={busy} onPress={()=>{setMode('verify');setPassword('');setError('');setNotice('');}}><Text style={styles.switchText}>Verificar meu e-mail</Text></Pressable>
      </>}
    </ScrollView>
  </KeyboardAvoidingView></SafeAreaView>;
}
const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0B0F1A' },
  content: { flexGrow: 1, justifyContent: 'center', padding: 28, gap: 12, maxWidth: 520, width: '100%', alignSelf: 'center' },
  brand: { color: '#38BDF8', fontSize: 18, fontWeight: '700' },
  title: { color: '#F8FAFC', fontSize: 29, fontWeight: '700', marginBottom: 12 },
  label: { color: '#E2E8F0', fontWeight: '600' },
  input: { backgroundColor: '#161B2B', borderColor: '#64748B', borderWidth: 1, borderRadius: 10, minHeight: 52, padding: 14, color: '#F8FAFC' },
  error: { color: '#FCA5A5' },
  button: { marginTop: 12, backgroundColor: '#38BDF8', borderRadius: 10, minHeight: 52, alignItems: 'center', justifyContent: 'center' },
  buttonText: { color: '#0B0F1A', fontWeight: '700', fontSize: 16 },
  switchText: { color: '#38BDF8', textAlign: 'center', minHeight:48,paddingVertical: 15 },
});
