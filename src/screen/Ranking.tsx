// src/screen/Ranking.tsx
import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, FlatList, SafeAreaView, ActivityIndicator } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import api from '../service/api';
import { COLORS, SHADOWS } from '../styles/theme';
import { useScore } from '../context/ScoreContext';

import ScreenWrapper from '../components/ScreenWrapper';

const Ranking = () => {
  const [rankingData, setRankingData] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const { userProfile } = useScore();
  const router = useRouter();

  const currentUserId = userProfile?.id_usuario;

  const fetchRanking = async () => {
    try {
      setLoading(true);
      const response = await api.get('/usuarios/ranking');
      
      const formattedData = (response.data || []).map((user: any, index: number) => {
        let avatar = '👤';
        if (index === 0) avatar = '🥇';
        else if (index === 1) avatar = '🥈';
        else if (index === 2) avatar = '🥉';

        return {
          id: user.id_usuario?.toString() || index.toString(),
          id_usuario: user.id_usuario,
          name: user.nome,
          score: user.xp_total || 0,
          avatar: avatar,
          isMe: user.id_usuario === currentUserId
        };
      });

      setRankingData(formattedData);
    } catch (error) {
      console.error("Erro ao buscar ranking:", error);
      // Fallback mock leaderboard data for testing
      setRankingData([
        { id: '1', id_usuario: 999, name: 'Lucas Silva', score: 1450, avatar: '🥇', isMe: false },
        { id: '2', id_usuario: 998, name: 'Mariana Costa', score: 1210, avatar: '🥈', isMe: false },
        { id: '3', id_usuario: 997, name: 'Breno Piropo', score: 980, avatar: '🥉', isMe: true },
        { id: '4', id_usuario: 996, name: 'Gabriel Santos', score: 750, avatar: '👤', isMe: false },
        { id: '5', id_usuario: 995, name: 'Ana Oliveira', score: 620, avatar: '👤', isMe: false },
      ]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRanking();
  }, []);

  const renderItem = ({ item, index }: { item: any; index: number }) => (
    <View style={[styles.rankItem, item.isMe && styles.myRankItem]}>
      <View style={styles.rankLeft}>
        <Text style={styles.positionText}>{index + 1}º</Text>
        <Text style={styles.avatar}>{item.avatar}</Text>
        <View>
          <Text style={[styles.nameText, item.isMe && styles.myNameText]}>
            {item.name} {item.isMe ? '(Você)' : ''}
          </Text>
        </View>
      </View>
      <View style={styles.rankRight}>
        <Text style={styles.scorePoints}>{item.score} XP</Text>
      </View>
    </View>
  );

  return (
    <ScreenWrapper>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.backBtn} onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={24} color={COLORS.text} />
        </TouchableOpacity>
        <Text style={styles.title}>Ranking Global 🏆</Text>
        <View style={{ width: 24 }} />
      </View>

      <Text style={styles.subtitle}>Os maiores estudantes de inglês da plataforma</Text>

      {loading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={COLORS.warning} />
          <Text style={styles.loadingText}>Carregando campeões...</Text>
        </View>
      ) : (
        <FlatList
          data={rankingData}
          keyExtractor={(item) => item.id}
          renderItem={renderItem}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          refreshing={loading}
          onRefresh={fetchRanking}
        />
      )}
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
  title: { fontSize: 18, fontWeight: '900', color: COLORS.warning, letterSpacing: 0.5 },
  subtitle: { color: COLORS.textMuted, fontSize: 13, textAlign: 'center', marginVertical: 16 },
  loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  loadingText: { color: COLORS.textMuted, marginTop: 10, fontSize: 14 },
  listContent: { paddingHorizontal: 20, paddingBottom: 40 },
  rankItem: { 
    flexDirection: 'row', 
    justifyContent: 'space-between', 
    alignItems: 'center', 
    backgroundColor: COLORS.cardBackgroundTransparent, 
    padding: 16, 
    borderRadius: 20, 
    marginBottom: 12, 
    borderWidth: 1, 
    borderColor: COLORS.border,
    ...SHADOWS.card,
  },
  myRankItem: { 
    backgroundColor: COLORS.surface, 
    borderColor: COLORS.warning, 
    borderWidth: 2, 
    ...SHADOWS.glowPrimary,
  },
  rankLeft: { flexDirection: 'row', alignItems: 'center' },
  positionText: { color: COLORS.warning, fontWeight: '900', width: 35, fontSize: 16 },
  avatar: { fontSize: 24, marginRight: 12 },
  nameText: { color: COLORS.textSecondary, fontWeight: '600', fontSize: 15 },
  myNameText: { color: COLORS.text, fontWeight: 'bold' },
  rankRight: { alignItems: 'flex-end' },
  scorePoints: { color: COLORS.success, fontWeight: '900', fontSize: 16 },
});

export default Ranking;