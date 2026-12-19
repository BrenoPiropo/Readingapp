import { useRef, useState } from 'react';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ActivityIndicator, KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { useSession } from '@/src/auth/SessionProvider';
import { authError, validNewPassword, passwordByteLength } from '@/src/auth/contract';

export default function SignIn() {
  const { signIn } = useSession();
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
  return <SafeAreaView style={styles.container}><KeyboardAvoidingView style={{flex:1}} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
    <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={styles.content}>
      <Text style={styles.brand}>ReadingApp</Text>
      <Text style={styles.title}>{register ? 'Crie sua conta' : 'Entre na sua conta'}</Text>
      {register && <><Text style={styles.label}>Nome</Text><TextInput accessibilityLabel="Nome" autoComplete="name" value={name} onChangeText={setName} style={styles.input} editable={!busy} /></>}
      <Text style={styles.label}>E-mail</Text>
      <TextInput accessibilityLabel="E-mail" keyboardType="email-address" autoCapitalize="none" autoCorrect={false} autoComplete="email" value={email} onChangeText={setEmail} style={styles.input} editable={!busy} />
      <Text style={styles.label}>Senha</Text>
      <TextInput accessibilityLabel="Senha" secureTextEntry autoCapitalize="none" autoComplete={register ? 'new-password' : 'current-password'} value={password} onChangeText={setPassword} style={styles.input} editable={!busy} />
      {!!error && <Text accessibilityRole="alert" style={styles.error}>{error}</Text>}
      <Pressable accessibilityRole="button" accessibilityState={{disabled:busy,busy}} disabled={busy} onPress={() => void submit()} style={[styles.button, busy && { opacity: 0.6 }]}>
        {busy ? <ActivityIndicator color="#0B0F1A" /> : <Text style={styles.buttonText}>{register ? 'Criar conta' : 'Entrar'}</Text>}
      </Pressable>
      <Pressable accessibilityRole="button" disabled={busy} onPress={() => { setRegister(!register); setError(''); setPassword(''); }}>
        <Text style={styles.switchText}>{register ? 'Já tenho conta' : 'Ainda não tenho conta — cadastrar'}</Text>
      </Pressable>
    </ScrollView>
  </KeyboardAvoidingView></SafeAreaView>;
}
const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0B0F1A' },
  content: { flexGrow: 1, justifyContent: 'center', padding: 28, gap: 12, maxWidth: 520, width: '100%', alignSelf: 'center' },
  brand: { color: '#38BDF8', fontSize: 18, fontWeight: '700' },
  title: { color: '#F8FAFC', fontSize: 29, fontWeight: '700', marginBottom: 12 },
  label: { color: '#E2E8F0', fontWeight: '600' },
  input: { backgroundColor: '#161B2B', borderColor: '#334155', borderWidth: 1, borderRadius: 10, minHeight: 52, padding: 14, color: '#F8FAFC' },
  error: { color: '#FCA5A5' },
  button: { marginTop: 12, backgroundColor: '#38BDF8', borderRadius: 10, minHeight: 52, alignItems: 'center', justifyContent: 'center' },
  buttonText: { color: '#0B0F1A', fontWeight: '700', fontSize: 16 },
  switchText: { color: '#38BDF8', textAlign: 'center', minHeight:48,paddingVertical: 15 },
});
