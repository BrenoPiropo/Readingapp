// src/screen/Categories.tsx
import React, { useState, useEffect } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  ScrollView, 
  SafeAreaView, 
  ActivityIndicator, 
  TouchableOpacity, 
  Alert 
} from 'react-native';
import { useIsFocused } from '@react-navigation/native';
import { useRouter } from 'expo-router'; 
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Ionicons } from '@expo/vector-icons'; 
import ProgressBar from '../components/progressBar';
import CategoryCard from '../components/CategoryCard'; 
import api from '../service/api'; 
import { COLORS, SHADOWS } from '../styles/theme';
import { useScore } from '../context/ScoreContext';

const Categories = () => {
  const isFocused = useIsFocused(); 
  const router = useRouter();
  const { userProfile, setUserProfile } = useScore();
  const [loading, setLoading] = useState(true);

  const fetchUserProfile = async () => {
    try {
      setLoading(true);
      const response = await api.get('/auth/me');
      if (response.data) {
        setUserProfile(response.data);
      }
    } catch (error) {
      console.error("Erro ao buscar perfil nas Categorias:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    Alert.alert(
      "Sair da Conta",
      "Deseja realmente encerrar sua sessão?",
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

  useEffect(() => {
    if (isFocused) {
      fetchUserProfile();
    }
  }, [isFocused]);

  const categories = [
    { 
      name: 'Vocabulário', 
      subtitle: 'Pratique palavras e áudio', 
      screen: 'Home', 
      icon: 'card-outline' as const, 
      color: COLORS.primary,
      badge: 'POPULAR'
    },
    { 
      name: 'Tutor IA', 
      subtitle: 'Converse em inglês com IA', 
      screen: 'AiTutor', 
      icon: 'sparkles-outline' as const, 
      color: COLORS.secondary,
      badge: 'NOVO 🤖'
    },
    { 
      name: 'Revisão (SRS)', 
      subtitle: 'Pratique seus erros', 
      screen: 'Review', 
      icon: 'repeat-outline' as const, 
      color: COLORS.success,
    },
    { 
      name: 'Desafios Diários', 
      subtitle: 'Ganhe XP e metas', 
      screen: 'Quests', 
      icon: 'trophy-outline' as const, 
      color: COLORS.warning,
    },
    { 
      name: 'Ranking Global', 
      subtitle: 'Dispute no topo', 
      screen: 'Ranking', 
      icon: 'podium-outline' as const, 
      color: '#FFB800',
    },
    { 
      name: 'Enigma Master', 
      subtitle: 'Adivinhe as charadas', 
      screen: 'Charade', 
      icon: 'help-circle-outline' as const, 
      color: COLORS.accent,
    },
    { 
      name: 'Jogo da Forca', 
      subtitle: 'Descubra a palavra', 
      screen: 'Force', 
      icon: 'game-controller-outline' as const, 
      color: '#9E77ED',
    },
    { 
      name: 'Embaralhar', 
      subtitle: 'Ordene as letras', 
      screen: 'WordScramble', 
      icon: 'grid-outline' as const, 
      color: '#00E5FF',
    },
  ];

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.scrollContainer} showsVerticalScrollIndicator={false}>
        
        {/* Top Header Card */}
        <View style={styles.profileSection}>
          <TouchableOpacity 
            style={styles.profileInfo} 
            onPress={() => router.push('/perfil' as any)}
          >
            <View style={styles.avatarCircle}>
              {loading ? (
                <ActivityIndicator size="small" color={COLORS.secondary} />
              ) : (
                <Text style={styles.avatarEmoji}>
                  {userProfile?.nome?.charAt(0).toUpperCase() || '👤'}
                </Text>
              )}
            </View>
            <View>
              <Text style={styles.welcomeText}>Bem-vindo de volta,</Text>
              <Text style={styles.levelText}>{userProfile?.nome || 'Explorador'}</Text>
            </View>
          </TouchableOpacity>

          <View style={styles.rightActions}>
            <View style={styles.streakBadge}>
              <Text style={styles.streakText}>🔥 {userProfile?.ofensiva_atual || 0} dias</Text>
            </View>

            <TouchableOpacity 
              style={styles.profileBtn} 
              onPress={() => router.push('/perfil' as any)}
            >
              <Ionicons name="person-circle-outline" size={24} color={COLORS.secondary} />
            </TouchableOpacity>

            <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
              <Ionicons name="log-out-outline" size={22} color={COLORS.danger} />
            </TouchableOpacity>
          </View>
        </View>

        {/* Progress & Goal Section */}
        <View style={styles.progressCard}>
          <ProgressBar progress={userProfile?.xp_total ?? 0} maxGoal={100} />
          <View style={styles.scoreRow}>
            <Text style={styles.scoreText}>
              PONTUAÇÃO TOTAL: <Text style={{ color: COLORS.warning }}>{userProfile?.xp_total ?? 0} XP</Text>
            </Text>
            <Text style={styles.goalText}>
              NÍVEL {userProfile?.nivel || 1}
            </Text>
          </View>
        </View>

        {/* Main Section Header */}
        <View style={styles.sectionHeader}>
          <Text style={styles.mainTitle}>O que vamos praticar hoje?</Text>
          <Text style={styles.subTitle}>Escolha um modo de estudo gamificado abaixo:</Text>
        </View>

        {/* Grid of Categories */}
        <View style={styles.grid}>
          {categories.map((item, index) => (
            <CategoryCard 
              key={index}
              name={item.name}
              subtitle={item.subtitle}
              iconName={item.icon}
              color={item.color}
              badgeText={item.badge}
              onPress={() => router.push(item.screen as any)}
            />
          ))}
        </View>

      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: COLORS.background },
  scrollContainer: { padding: 20, paddingBottom: 40 },
  profileSection: { 
    flexDirection: 'row', 
    alignItems: 'center', 
    justifyContent: 'space-between',
    width: '100%', 
    marginBottom: 20, 
    marginTop: 10,
    backgroundColor: COLORS.cardBackgroundTransparent,
    padding: 14,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: COLORS.border,
    ...SHADOWS.card,
  },
  profileInfo: { flexDirection: 'row', alignItems: 'center' },
  avatarCircle: { 
    width: 44, 
    height: 44, 
    borderRadius: 22, 
    backgroundColor: COLORS.surface, 
    justifyContent: 'center', 
    alignItems: 'center', 
    marginRight: 12, 
    borderWidth: 1.5, 
    borderColor: COLORS.primaryGlow 
  },
  avatarEmoji: { fontSize: 18, color: COLORS.text, fontWeight: 'bold' },
  welcomeText: { color: COLORS.textMuted, fontSize: 11 },
  levelText: { color: COLORS.text, fontSize: 15, fontWeight: 'bold' },
  rightActions: { flexDirection: 'row', alignItems: 'center' },
  streakBadge: { 
    backgroundColor: 'rgba(255, 56, 92, 0.15)', 
    paddingHorizontal: 10, 
    paddingVertical: 6, 
    borderRadius: 14, 
    borderWidth: 1, 
    borderColor: COLORS.danger, 
    marginRight: 8 
  },
  streakText: { color: COLORS.danger, fontWeight: 'bold', fontSize: 12 },
  profileBtn: { padding: 6, marginRight: 4 },
  logoutButton: { padding: 6 },
  progressCard: { 
    width: '100%', 
    marginBottom: 24, 
    backgroundColor: COLORS.cardBackgroundTransparent,
    padding: 16,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: COLORS.border,
    ...SHADOWS.card,
  },
  scoreRow: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 8 },
  scoreText: { color: COLORS.textSecondary, fontWeight: 'bold', fontSize: 12 },
  goalText: { color: COLORS.success, fontSize: 12, fontWeight: 'bold' },
  sectionHeader: { width: '100%', marginBottom: 16 },
  mainTitle: { fontSize: 22, fontWeight: '900', color: COLORS.text },
  subTitle: { fontSize: 13, color: COLORS.textMuted, marginTop: 4 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', width: '100%' },
});

export default Categories;