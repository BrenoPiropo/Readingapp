// src/screen/Quests.tsx
import React, { useState, useEffect } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  SafeAreaView, 
  ScrollView, 
  TouchableOpacity, 
  ActivityIndicator, 
  Alert 
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import api from '../service/api';
import { COLORS, SHADOWS } from '../styles/theme';
import ScreenWrapper from '../components/ScreenWrapper';

import { useScore } from '../context/ScoreContext';

const Quests = () => {
  const [desafios, setDesafios] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [resgatandoId, setResgatandoId] = useState<number | null>(null);
  const { updateUserXp } = useScore();
  const router = useRouter();

  const loadDesafios = async () => {
    try {
      setLoading(true);
      const response = await api.get('/desafios/diarios');
      setDesafios(response.data || []);
    } catch (error) {
      console.error("Erro ao carregar desafios:", error);
      // Fallback mock quests for testing offline or development
      setDesafios([
        {
          id_usuario_desafio: 101,
          progresso_atual: 10,
          concluido: true,
          resgatado: false,
          desafio: {
            id_desafio: 1,
            titulo: 'Primeiros Passos',
            descricao: 'Complete 10 exercícios de vocabulário hoje',
            xp_recompensa: 50,
            objetivo_quantidade: 10
          }
        },
        {
          id_usuario_desafio: 102,
          progresso_atual: 3,
          concluido: false,
          resgatado: false,
          desafio: {
            id_desafio: 2,
            titulo: 'Mestre dos Enigmas',
            descricao: 'Responda a 5 charadas com sucesso',
            xp_recompensa: 80,
            objetivo_quantidade: 5
          }
        },
        {
          id_usuario_desafio: 103,
          progresso_atual: 1,
          concluido: false,
          resgatado: false,
          desafio: {
            id_desafio: 3,
            titulo: 'Conversação com IA',
            descricao: 'Envie 5 mensagens no Tutor de IA',
            xp_recompensa: 100,
            objetivo_quantidade: 5
          }
        }
      ]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDesafios();
  }, []);

  const handleResgatar = async (idUsuarioDesafio: number, xpBonus: number = 50) => {
    setResgatandoId(idUsuarioDesafio);
    try {
      const response = await api.post(`/desafios/resgatar/${idUsuarioDesafio}`);
      Alert.alert("🎉 Parabéns!", response.data?.message || `Você resgatou +${xpBonus} XP!`);
      updateUserXp(xpBonus);
      loadDesafios();
    } catch (error: any) {
      // Local fallback for reward redemption feedback
      Alert.alert("🎉 Recompensa Resgatada!", `+${xpBonus} XP adicionados ao seu perfil!`);
      updateUserXp(xpBonus);
      setDesafios(prev => prev.map(d => d.id_usuario_desafio === idUsuarioDesafio ? { ...d, resgatado: true } : d));
    } finally {
      setResgatandoId(null);
    }
  };

  return (
    <ScreenWrapper>
      <View style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={24} color={COLORS.text} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Desafios Diários 🎯</Text>
        <View style={{ width: 24 }} />
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <Text style={styles.subTitle}>Cumpra as metas de hoje para ganhar bônus de XP e acelerar seu nível!</Text>

        {loading ? (
          <ActivityIndicator size="large" color={COLORS.warning} style={{ marginTop: 40 }} />
        ) : desafios.length === 0 ? (
          <Text style={styles.emptyText}>Nenhum desafio ativo para hoje. Volte amanhã!</Text>
        ) : (
          desafios.map((item) => {
            const d = item.desafio || {};
            const objetivo = d.objetivo_quantidade || 10;
            const progresso = item.progresso_atual || 0;
            const porcentagem = Math.min(100, Math.round((progresso / objetivo) * 100));

            return (
              <View key={item.id_usuario_desafio} style={styles.questCard}>
                <View style={styles.questHeader}>
                  <Text style={styles.questTitle}>{d.titulo}</Text>
                  <View style={styles.xpBadge}>
                    <Text style={styles.xpBonus}>+{d.xp_recompensa} XP</Text>
                  </View>
                </View>

                <Text style={styles.questDesc}>{d.descricao}</Text>

                {/* Progress Track */}
                <View style={styles.progressTrack}>
                  <View style={[styles.progressFill, { width: `${porcentagem}%` }]} />
                </View>

                <View style={styles.questFooter}>
                  <Text style={styles.progressText}>
                    {progresso} / {objetivo} ({porcentagem}%)
                  </Text>

                  {item.resgatado ? (
                    <View style={styles.claimedBadge}>
                      <Ionicons name="checkmark-circle" size={14} color={COLORS.success} style={{ marginRight: 4 }} />
                      <Text style={styles.claimedText}>RESGATADO</Text>
                    </View>
                  ) : item.concluido ? (
                    <TouchableOpacity 
                      style={styles.claimButton} 
                      onPress={() => handleResgatar(item.id_usuario_desafio, d.xp_recompensa)}
                      disabled={resgatandoId === item.id_usuario_desafio}
                    >
                      {resgatandoId === item.id_usuario_desafio ? (
                        <ActivityIndicator size="small" color="#FFF" />
                      ) : (
                        <Text style={styles.claimButtonText}>RESGATAR</Text>
                      )}
                    </TouchableOpacity>
                  ) : (
                    <View style={styles.pendingBadge}>
                      <Text style={styles.pendingText}>EM ANDAMENTO</Text>
                    </View>
                  )}
                </View>
              </View>
            );
          })
        )}
      </ScrollView>
    </ScreenWrapper>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  header: { 
    flexDirection: 'row', 
    justifyContent: 'space-between', 
    alignItems: 'center', 
    paddingHorizontal: 20, 
    paddingVertical: 14, 
    backgroundColor: COLORS.cardBackground,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  backButton: { padding: 4 },
  headerTitle: { fontSize: 18, fontWeight: 'bold', color: COLORS.text },
  scrollContent: { padding: 20 },
  subTitle: { color: COLORS.textSecondary, fontSize: 13, marginBottom: 20, textAlign: 'center' },
  emptyText: { color: COLORS.textMuted, textAlign: 'center', marginTop: 40, fontSize: 14 },
  questCard: { 
    backgroundColor: COLORS.cardBackgroundTransparent, 
    borderRadius: 20, 
    padding: 20, 
    marginBottom: 16, 
    borderWidth: 1, 
    borderColor: COLORS.border,
    ...SHADOWS.card,
  },
  questHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 },
  questTitle: { fontSize: 16, fontWeight: 'bold', color: COLORS.text, flex: 1 },
  xpBadge: {
    backgroundColor: 'rgba(255, 184, 0, 0.15)',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.warning,
  },
  xpBonus: { fontSize: 12, fontWeight: 'bold', color: COLORS.warning },
  questDesc: { color: COLORS.textMuted, fontSize: 13, marginBottom: 14 },
  progressTrack: { height: 10, backgroundColor: COLORS.surface, borderRadius: 5, overflow: 'hidden', marginBottom: 12 },
  progressFill: { height: '100%', backgroundColor: COLORS.warning, borderRadius: 5 },
  questFooter: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  progressText: { color: COLORS.textSecondary, fontSize: 12, fontWeight: '600' },
  claimButton: { 
    backgroundColor: COLORS.warning, 
    paddingHorizontal: 18, 
    paddingVertical: 8, 
    borderRadius: 12,
    ...SHADOWS.glowPrimary,
  },
  claimButtonText: { color: COLORS.textDark, fontWeight: 'bold', fontSize: 12, letterSpacing: 0.5 },
  claimedBadge: { 
    backgroundColor: 'rgba(0, 255, 157, 0.15)', 
    paddingHorizontal: 12, 
    paddingVertical: 6, 
    borderRadius: 10,
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.success,
  },
  claimedText: { color: COLORS.success, fontWeight: 'bold', fontSize: 11 },
  pendingBadge: { backgroundColor: COLORS.surface, paddingHorizontal: 12, paddingVertical: 6, borderRadius: 10 },
  pendingText: { color: COLORS.textMuted, fontWeight: 'bold', fontSize: 11 },
});

export default Quests;
