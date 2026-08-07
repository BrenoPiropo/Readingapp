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
import ScreenWrapper from '../components/ScreenWrapper';
import AppLogo from '../components/AppLogo';

const Register = () => {
  const [nome, setNome] = useState('');
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [confirmSenha, setConfirmSenha] = useState('');
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const { setUserProfile } = useScore();

  const handleRegister = async () => {
    const cleanEmail = email.trim();
    const cleanNome = nome.trim();

    if (!cleanNome || !cleanEmail || !senha) {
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
      let response;
      try {
        response = await api.post('/auth/register', { nome: cleanNome, email: cleanEmail, senha });
      } catch (err: any) {
        response = await api.post('/auth/cadastro', { nome: cleanNome, email: cleanEmail, senha });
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
        const loginRes = await api.post('/auth/login', { email: cleanEmail, senha });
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
          <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
            <Ionicons name="arrow-back" size={24} color={COLORS.text} />
          </TouchableOpacity>

          <View style={styles.header}>
            <AppLogo size="medium" showTagline={false} />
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
    </ScreenWrapper>
  );
};

const styles = StyleSheet.create({
  keyboardContainer: { flex: 1 },
  scrollContent: { paddingHorizontal: 24, paddingVertical: 16, justifyContent: 'center', flexGrow: 1 },
  backButton: { marginBottom: 10, paddingTop: 4 },
  header: { alignItems: 'center', marginBottom: 20 },
  subtitle: { color: COLORS.textSecondary, fontSize: 13, textAlign: 'center', marginTop: 4 },
  formCard: {
    backgroundColor: COLORS.cardBackgroundTransparent,
    padding: 20,
    borderRadius: 24,
    borderWidth: 1,
    borderColor: COLORS.border,
    ...SHADOWS.card,
  },
  inputContainer: { marginBottom: 14 },
  label: { color: COLORS.secondary, fontSize: 11, fontWeight: 'bold', marginBottom: 6, letterSpacing: 1 },
  input: {
    backgroundColor: COLORS.surface,
    color: COLORS.text,
    padding: 14,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
    fontSize: 15,
  },
  button: {
    backgroundColor: COLORS.primary,
    padding: 16,
    borderRadius: 16,
    alignItems: 'center',
    marginTop: 8,
    ...SHADOWS.glowPrimary,
  },
  buttonText: { color: COLORS.text, fontWeight: 'bold', fontSize: 15, letterSpacing: 1 },
  footerLink: { marginTop: 20, alignItems: 'center' },
  footerText: { color: COLORS.textMuted, fontSize: 14 },
  link: { color: COLORS.secondary, fontWeight: 'bold' }
});

export default Register;
