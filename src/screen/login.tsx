// src/screen/login.tsx
import React, { useState } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  TextInput, 
  TouchableOpacity, 
  Alert, 
  ActivityIndicator, 
  KeyboardAvoidingView, 
  Platform,
  ScrollView
} from 'react-native';
import { useRouter } from 'expo-router';
import api from '../service/api';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { COLORS, SHADOWS } from '../styles/theme';
import { useScore } from '../context/ScoreContext';
import ScreenWrapper from '../components/ScreenWrapper';
import AppLogo from '../components/AppLogo';

const Login = () => {
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const { setUserProfile } = useScore();

  const handleLogin = async () => {
    const cleanEmail = email.trim();
    
    if (!cleanEmail || !senha) {
      Alert.alert('Atenção', 'Por favor, preencha o e-mail e a senha.');
      return;
    }

    setLoading(true);
    try {
      const response = await api.post('/auth/login', { email: cleanEmail, senha });
      const { access_token, usuario } = response.data;

      await AsyncStorage.setItem('@Minerva:token', access_token);
      await AsyncStorage.setItem('@Minerva:userId', String(usuario.id_usuario));
      await AsyncStorage.setItem('@Minerva:user', JSON.stringify(usuario));

      api.defaults.headers.common['Authorization'] = `Bearer ${access_token}`;
      setUserProfile(usuario);

      router.replace('/Categories' as any);
      
    } catch (error: any) {
      console.error("Erro ao logar:", error?.response?.data || error.message);
      
      const mensagemErro = error?.response?.data?.message 
        ? (Array.isArray(error.response.data.message) ? error.response.data.message.join('\n') : error.response.data.message)
        : 'E-mail ou senha incorretos.';

      Alert.alert('Erro no Login', mensagemErro);
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScreenWrapper>
      <KeyboardAvoidingView 
        behavior={Platform.OS === 'ios' ? 'padding' : undefined} 
        style={styles.keyboardContainer}
      >
        <ScrollView 
          contentContainerStyle={styles.scrollContent} 
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          <View style={styles.brandHeader}>
            <AppLogo size="large" showTagline={true} />
          </View>

          <View style={styles.card}>
            <View style={styles.inputContainer}>
              <Text style={styles.label}>E-MAIL</Text>
              <TextInput
                style={styles.input}
                placeholder="seu.email@exemplo.com"
                placeholderTextColor={COLORS.textMuted}
                value={email}
                onChangeText={setEmail}
                autoCapitalize="none"
                keyboardType="email-address"
              />
            </View>

            <View style={styles.inputContainer}>
              <Text style={styles.label}>SENHA</Text>
              <TextInput
                style={styles.input}
                placeholder="••••••••"
                placeholderTextColor={COLORS.textMuted}
                value={senha}
                onChangeText={setSenha}
                secureTextEntry
              />
            </View>

            <TouchableOpacity 
              style={[styles.button, loading && { opacity: 0.7 }]} 
              onPress={handleLogin} 
              disabled={loading}
            >
              {loading ? (
                <ActivityIndicator color="#FFF" />
              ) : (
                <Text style={styles.buttonText}>ENTRAR NO MINERVA</Text>
              )}
            </TouchableOpacity>
          </View>

          <TouchableOpacity 
            style={styles.registerLink} 
            onPress={() => router.push('/register' as any)}
          >
            <Text style={styles.footerText}>
              Não tem uma conta? <Text style={styles.link}>Cadastre-se grátis</Text>
            </Text>
          </TouchableOpacity>
        </ScrollView>
      </KeyboardAvoidingView>
    </ScreenWrapper>
  );
};

const styles = StyleSheet.create({
  keyboardContainer: { flex: 1 },
  scrollContent: { flexGrow: 1, justifyContent: 'center', paddingHorizontal: 24, paddingVertical: 20 },
  brandHeader: { marginBottom: 25 },
  card: {
    backgroundColor: COLORS.cardBackgroundTransparent,
    padding: 24,
    borderRadius: 24,
    borderWidth: 1,
    borderColor: COLORS.border,
    ...SHADOWS.card,
  },
  inputContainer: { marginBottom: 20 },
  label: { color: COLORS.secondary, fontSize: 11, fontWeight: 'bold', marginBottom: 8, letterSpacing: 1 },
  input: {
    backgroundColor: COLORS.surface,
    color: COLORS.text,
    padding: 16,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
    fontSize: 15,
  },
  button: {
    backgroundColor: COLORS.primary,
    padding: 18,
    borderRadius: 16,
    alignItems: 'center',
    marginTop: 10,
    ...SHADOWS.glowPrimary,
  },
  buttonText: { color: COLORS.text, fontWeight: 'bold', fontSize: 15, letterSpacing: 1 },
  registerLink: { marginTop: 25, alignItems: 'center' },
  footerText: { color: COLORS.textMuted, fontSize: 14 },
  link: { color: COLORS.secondary, fontWeight: 'bold' }
});

export default Login;