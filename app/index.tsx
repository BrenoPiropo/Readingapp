// app/index.tsx
import React, { useEffect, useState } from 'react';
import { View, ActivityIndicator, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Login from '../src/screen/login';
import AppLogo from '../src/components/AppLogo';
import { useScore } from '../src/context/ScoreContext';
import api from '../src/service/api';
import { COLORS } from '../src/styles/theme';

export default function Page() {
  const [checkingSession, setCheckingSession] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const router = useRouter();
  const { setUserProfile } = useScore();

  useEffect(() => {
    const checkSession = async () => {
      try {
        const token = await AsyncStorage.getItem('@Minerva:token');
        const userJson = await AsyncStorage.getItem('@Minerva:user');

        if (token) {
          api.defaults.headers.common['Authorization'] = `Bearer ${token}`;

          if (userJson) {
            setUserProfile(JSON.parse(userJson));
          }

          // Tenta buscar o perfil atualizado do backend
          try {
            const response = await api.get('/auth/me');
            if (response.data) {
              setUserProfile(response.data);
              await AsyncStorage.setItem('@Minerva:user', JSON.stringify(response.data));
            }
          } catch (e) {
            // Se falhar o /auth/me offline, usa o perfil salvo no cache
          }

          setIsAuthenticated(true);
          router.replace('/Categories' as any);
          return;
        }
      } catch (error) {
        console.error("Erro ao checar sessão:", error);
      } finally {
        setCheckingSession(false);
      }
    };

    checkSession();
  }, []);

  if (checkingSession) {
    return (
      <View style={styles.loadingContainer}>
        <AppLogo size="large" showTagline={true} />
        <ActivityIndicator size="large" color={COLORS.primaryGlow} style={{ marginTop: 30 }} />
      </View>
    );
  }

  if (isAuthenticated) {
    return null;
  }

  return <Login />;
}

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    backgroundColor: COLORS.background,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
});