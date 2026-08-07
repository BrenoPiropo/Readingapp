// src/screen/perfil.tsx
import React, { useState, useEffect } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  FlatList, 
  SafeAreaView, 
  ActivityIndicator, 
  TouchableOpacity, 
  Alert,
  ScrollView
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import api from '../service/api';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { COLORS, SHADOWS } from '../styles/theme';
import ScreenWrapper from '../components/ScreenWrapper';

import { useScore } from '../context/ScoreContext';

const Perfil = () => {
  const [usuario, setUsuario] = useState<any>(null);
  const [ranking, setRanking] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const { setUserProfile } = useScore();
  const router = useRouter();

  const fetchData = async () => {
    try {
      setLoading(true);
      const [userRes, rankRes] = await Promise.all([
        api.get('/auth/me'),
        api.get('/usuarios/ranking')
      ]);
      setUsuario(userRes.data);
      setUserProfile(userRes.data);
      setRanking(rankRes.data || []);
    } catch (error) {
      console.error("Erro ao carregar perfil:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleLogout = () => {
    Alert.alert(
      "Encerrar Sessão",
      "Tem certeza que deseja sair da sua conta?",
      [
        { text: "Cancelar", style: "cancel" },
        { 
          text: "Sair", 
          style: "destructive",
          onPress: async () => {
            await AsyncStorage.removeItem('@Minerva:token');
            await AsyncStorage.removeItem('@Minerva:userId');
            await AsyncStorage.removeItem('@Minerva:user');
            setUserProfile(null);
            router.replace('/');
          }
        }
      ]
    );
  };

  const achievements = [
    { title: 'Primeiros Passos', desc: 'Iniciou sua jornada de estudos', icon: 'rocket-outline', unlocked: true },
    { title: 'Fogo nos Estudos', desc: 'Manteve 3 dias de ofensiva', icon: 'flame-outline', unlocked: (usuario?.ofensiva_atual || 0) >= 3 },
    { title: 'Mestre do Enigma', desc: 'Completou 5 enigmas com sucesso', icon: 'bulb-outline', unlocked: (usuario?.xp_total || 0) >= 50 },
    { title: 'Estudante Dedicado', desc: 'Alcançou o Nível 2 ou superior', icon: 'school-outline', unlocked: (usuario?.nivel || 1) >= 2 },
  ];

  if (loading) {
    return (
      <View style={[styles.container, { justifyContent: 'center' }]}>
        <ActivityIndicator size="large" color={COLORS.secondary} />
      </View>
    );
  }

  return (
    <ScreenWrapper>
      <View style={styles.header}>
        <TouchableOpacity style={styles.backBtn} onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={24} color={COLORS.text} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Seu Perfil 👤</Text>
        <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout}>
          <Ionicons name="log-out-outline" size={22} color={COLORS.danger} />
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {/* Profile Card */}
        <View style={styles.profileHeader}>
          <View style={styles.avatarPlaceholder}>
            <Text style={styles.avatarText}>{usuario?.nome?.charAt(0).toUpperCase() || '👤'}</Text>
          </View>
          <Text style={styles.userName}>{usuario?.nome || 'Explorador'}</Text>
          <Text style={styles.userEmail}>{usuario?.email || 'estudante@minerva.com'}</Text>

          {/* Stats Grid */}
          <View style={styles.statsGrid}>
            <View style={styles.statBox}>
              <Ionicons name="flame" size={20} color={COLORS.danger} style={{ marginBottom: 4 }} />
              <Text style={styles.statLabel}>OFENSIVA ATUAL</Text>
              <Text style={[styles.statValue, { color: COLORS.danger }]}>{usuario?.ofensiva_atual || 0} dias</Text>
            </View>

            <View style={styles.statBox}>
              <Ionicons name="trophy" size={20} color={COLORS.warning} style={{ marginBottom: 4 }} />
              <Text style={styles.statLabel}>MAIOR STREAK</Text>
              <Text style={[styles.statValue, { color: COLORS.warning }]}>{usuario?.maior_ofensiva || 0} dias</Text>
            </View>

            <View style={styles.statBox}>
              <Ionicons name="flash" size={20} color={COLORS.secondary} style={{ marginBottom: 4 }} />
              <Text style={styles.statLabel}>NÍVEL ATUAL</Text>
              <Text style={[styles.statValue, { color: COLORS.secondary }]}>{usuario?.nivel || 1}</Text>
            </View>

            <View style={styles.statBox}>
              <Ionicons name="star" size={20} color={COLORS.success} style={{ marginBottom: 4 }} />
              <Text style={styles.statLabel}>XP TOTAL</Text>
              <Text style={[styles.statValue, { color: COLORS.success }]}>{usuario?.xp_total || 0} XP</Text>
            </View>
          </View>
        </View>

        {/* Achievements Section */}
        <View style={styles.sectionCard}>
          <Text style={styles.sectionTitle}>🏅 Suas Conquistas</Text>
          {achievements.map((item, i) => (
            <View key={i} style={[styles.achievementRow, !item.unlocked && styles.lockedRow]}>
              <View style={[styles.achievementIcon, item.unlocked ? styles.unlockedIcon : styles.lockedIcon]}>
                <Ionicons name={item.icon as any} size={22} color={item.unlocked ? COLORS.warning : COLORS.textMuted} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={[styles.achievementTitle, !item.unlocked && styles.lockedText]}>{item.title}</Text>
                <Text style={styles.achievementDesc}>{item.desc}</Text>
              </View>
              {item.unlocked ? (
                <Ionicons name="checkmark-circle" size={20} color={COLORS.success} />
              ) : (
                <Ionicons name="lock-closed-outline" size={18} color={COLORS.textMuted} />
              )}
            </View>
          ))}
        </View>

        {/* Global Leaderboard Mini Preview */}
        <View style={styles.sectionCard}>
          <Text style={styles.sectionTitle}>🏆 Ranking Global</Text>
          {ranking.slice(0, 3).map((item, index) => (
            <View key={item.id_usuario} style={[styles.rankItem, item.id_usuario === usuario?.id_usuario && styles.highlight]}>
              <Text style={styles.rankPos}>{index + 1}º</Text>
              <Text style={styles.rankName}>{item.nome}</Text>
              <Text style={styles.rankXp}>{item.xp_total} XP</Text>
            </View>
          ))}
        </View>
      </ScrollView>
    </ScreenWrapper>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  header: { 
    flexDirection: 'row', 
    alignItems: 'center', 
    justifyContent: 'space-between', 
    paddingHorizontal: 20, 
    paddingVertical: 14,
    backgroundColor: COLORS.cardBackground,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  backBtn: { padding: 4 },
  headerTitle: { color: COLORS.text, fontSize: 18, fontWeight: 'bold' },
  logoutBtn: { padding: 4 },
  scrollContent: { padding: 20 },
  profileHeader: { 
    alignItems: 'center', 
    backgroundColor: COLORS.cardBackgroundTransparent,
    padding: 20,
    borderRadius: 24,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: 20,
    ...SHADOWS.card,
  },
  avatarPlaceholder: { 
    width: 76, 
    height: 76, 
    borderRadius: 38, 
    backgroundColor: COLORS.surface, 
    justifyContent: 'center', 
    alignItems: 'center', 
    marginBottom: 12,
    borderWidth: 2,
    borderColor: COLORS.secondary,
  },
  avatarText: { fontSize: 32, color: COLORS.text, fontWeight: 'bold' },
  userName: { fontSize: 22, fontWeight: '900', color: COLORS.text },
  userEmail: { fontSize: 13, color: COLORS.textMuted, marginBottom: 20 },
  statsGrid: { flexDirection: 'row', flexWrap: 'wrap', width: '100%', justifyContent: 'space-between' },
  statBox: { 
    alignItems: 'center', 
    backgroundColor: COLORS.surface, 
    padding: 12, 
    borderRadius: 16, 
    width: '48%', 
    marginBottom: 10,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  statLabel: { color: COLORS.textMuted, fontSize: 10, fontWeight: 'bold', marginBottom: 4, letterSpacing: 0.5 },
  statValue: { fontSize: 18, fontWeight: '900' },
  sectionCard: {
    backgroundColor: COLORS.cardBackgroundTransparent,
    padding: 20,
    borderRadius: 24,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: 20,
    ...SHADOWS.card,
  },
  sectionTitle: { fontSize: 18, color: COLORS.text, fontWeight: 'bold', marginBottom: 16 },
  achievementRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 14,
    backgroundColor: COLORS.surface,
    padding: 12,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  lockedRow: { opacity: 0.6 },
  achievementIcon: { width: 38, height: 38, borderRadius: 12, justifyContent: 'center', alignItems: 'center', marginRight: 12 },
  unlockedIcon: { backgroundColor: 'rgba(255, 184, 0, 0.15)' },
  lockedIcon: { backgroundColor: 'rgba(255, 255, 255, 0.05)' },
  achievementTitle: { color: COLORS.text, fontWeight: 'bold', fontSize: 14 },
  lockedText: { color: COLORS.textMuted },
  achievementDesc: { color: COLORS.textMuted, fontSize: 11, marginTop: 2 },
  rankItem: { flexDirection: 'row', backgroundColor: COLORS.surface, padding: 14, borderRadius: 14, marginBottom: 8, alignItems: 'center' },
  highlight: { borderWidth: 1, borderColor: COLORS.secondary },
  rankPos: { color: COLORS.warning, fontWeight: 'bold', width: 30 },
  rankName: { color: COLORS.text, flex: 1, fontSize: 14 },
  rankXp: { color: COLORS.success, fontWeight: 'bold', fontSize: 14 }
});

export default Perfil;