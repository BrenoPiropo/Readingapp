// src/screen/register.tsx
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
import { Ionicons } from '@expo/vector-icons';
import { useScore } from '../context/ScoreContext';

const Register = () => {
  const [nome, setNome] = useState('');
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [confirmSenha, setConfirmSenha] = useState('');
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const { setUserProfile } = useScore();

  const handleRegister = async () => {
    if (!nome || !email || !senha) {
      Alert.alert('Atenção', 'Por favor, preencha todos os campos.');
      return;
    }

    if (senha !== confirmSenha) {
      Alert.alert('Erro', 'As senhas não coincidem.');
      return;
    }

    if (senha.length < 6) {
      Alert.alert('Erro', 'A senha deve conter no mínimo 6 caracteres.');
      return;
    }

    setLoading(true);
    try {
      // 1. Envia requisição de cadastro para o backend (/auth/register ou /auth/cadastro)
      let response;
      try {
        response = await api.post('/auth/register', { nome, email, senha });
      } catch (err: any) {
        // Tenta endpoint alternativo se /auth/register não existir
        response = await api.post('/auth/cadastro', { nome, email, senha });
      }
      
      const { access_token, usuario } = response.data || {};

      if (access_token && usuario) {
        await AsyncStorage.setItem('@Minerva:token', access_token);
        await AsyncStorage.setItem('@Minerva:userId', String(usuario.id_usuario));
        await AsyncStorage.setItem('@Minerva:user', JSON.stringify(usuario));

        api.defaults.headers.common['Authorization'] = `Bearer ${access_token}`;
        setUserProfile(usuario);

        Alert.alert('🎉 Sucesso!', 'Sua conta foi criada com sucesso.', [
          { text: 'COMEÇAR A APRENDER', onPress: () => router.replace('/Categories' as any) }
        ]);
      } else {
        // Se o backend cadastrou sem retornar token diretamente, efetua o login automático
        const loginRes = await api.post('/auth/login', { email, senha });
        const token = loginRes.data.access_token;
        const user = loginRes.data.usuario;

        await AsyncStorage.setItem('@Minerva:token', token);
        await AsyncStorage.setItem('@Minerva:userId', String(user.id_usuario));
        await AsyncStorage.setItem('@Minerva:user', JSON.stringify(user));

        api.defaults.headers.common['Authorization'] = `Bearer ${token}`;
        setUserProfile(user);

        router.replace('/Categories' as any);
      }

    } catch (error: any) {
      console.error("Erro no cadastro:", error?.response?.data || error.message);
      const mensagem = error?.response?.data?.message
        ? (Array.isArray(error.response.data.message) ? error.response.data.message.join('\n') : error.response.data.message)
        : 'Não foi possível realizar o cadastro. Tente novamente.';
      Alert.alert('Erro no Cadastro', mensagem);
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView 
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'} 
      style={styles.container}
    >
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={24} color={COLORS.text} />
        </TouchableOpacity>

        <View style={styles.header}>
          <Text style={styles.logo}>MINERVA</Text>
          <Text style={styles.subtitle}>Crie sua conta e comece sua jornada no Inglês</Text>
        </View>

        <View style={styles.formCard}>
          <View style={styles.inputContainer}>
            <Text style={styles.label}>NOME COMPLETO</Text>
            <TextInput
              style={styles.input}
              placeholder="Seu nome"
              placeholderTextColor={COLORS.textMuted}
              value={nome}
              onChangeText={setNome}
              autoCapitalize="words"
            />
          </View>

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
              placeholder="Sua senha (mín. 6 caracteres)"
              placeholderTextColor={COLORS.textMuted}
              value={senha}
              onChangeText={setSenha}
              secureTextEntry
            />
          </View>

          <View style={styles.inputContainer}>
            <Text style={styles.label}>CONFIRMAR SENHA</Text>
            <TextInput
              style={styles.input}
              placeholder="Digite a senha novamente"
              placeholderTextColor={COLORS.textMuted}
              value={confirmSenha}
              onChangeText={setConfirmSenha}
              secureTextEntry
            />
          </View>

          <TouchableOpacity 
            style={[styles.button, loading && { opacity: 0.7 }]} 
            onPress={handleRegister} 
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator color="#FFF" />
            ) : (
              <Text style={styles.buttonText}>CRIAR MINHA CONTA</Text>
            )}
          </TouchableOpacity>
        </View>

        <TouchableOpacity style={styles.footerLink} onPress={() => router.back()}>
          <Text style={styles.footerText}>
            Já tem uma conta? <Text style={styles.link}>Faça Login</Text>
          </Text>
        </TouchableOpacity>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  scrollContent: { padding: 24, justifyContent: 'center', minHeight: '100%' },
  backButton: { marginBottom: 20, paddingTop: 10 },
  header: { alignItems: 'center', marginBottom: 30 },
  logo: { fontSize: 38, fontWeight: '900', color: COLORS.primaryGlow, letterSpacing: 4 },
  subtitle: { color: COLORS.textSecondary, fontSize: 14, textAlign: 'center', marginTop: 8 },
  formCard: {
    backgroundColor: COLORS.cardBackgroundTransparent,
    padding: 24,
    borderRadius: 24,
    borderWidth: 1,
    borderColor: COLORS.border,
    ...SHADOWS.card,
  },
  inputContainer: { marginBottom: 18 },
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
  footerLink: { marginTop: 25, alignItems: 'center' },
  footerText: { color: COLORS.textMuted, fontSize: 14 },
  link: { color: COLORS.secondary, fontWeight: 'bold' }
});

export default Register;
