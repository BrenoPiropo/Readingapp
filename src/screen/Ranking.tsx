import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, FlatList, SafeAreaView } from 'react-native';
import { useRouter } from 'expo-router';
import { useScore } from '../context/ScoreContext';
import { Ionicons } from '@expo/vector-icons';

const Ranking = () => {
  const { globalTotalScore } = useScore();
  const router = useRouter();

  // MOCK DE DADOS (Simulando Backend)
  const mockRanking = [
    { id: '1', name: 'Alex Silva', score: 2500, avatar: '🥇' },
    { id: '2', name: 'Beatriz Santos', score: 2100, avatar: '🥈' },
    { id: '3', name: 'Carlos Oliveira', score: 1850, avatar: '🥉' },
    { id: '4', name: 'Você (Atual)', score: globalTotalScore, avatar: '👤', isMe: true },
    { id: '5', name: 'Daniel Lima', score: 950, avatar: '👨‍🚀' },
    { id: '6', name: 'Eduarda M.', score: 800, avatar: '👩‍🔬' },
    { id: '7', name: 'Henrique J.', score: 750, avatar: '🦁' },
    { id: '8', name: 'Julia Costa', score: 600, avatar: '🦊' },
  ].sort((a, b) => b.score - a.score);

  const renderItem = ({ item, index }: { item: any; index: number }) => (
    <View style={[styles.rankItem, item.isMe && styles.myRankItem]}>
      <View style={styles.rankLeft}>
        <Text style={styles.positionText}>{index + 1}º</Text>
        <Text style={styles.avatar}>{item.avatar}</Text>
        <Text style={[styles.nameText, item.isMe && styles.myNameText]}>
          {item.name}
        </Text>
      </View>
      <View style={styles.rankRight}>
        <Text style={styles.scorePoints}>{item.score}</Text>
        <Text style={styles.xpLabel}>XP GLOBAL</Text>
      </View>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      {/* Header Focado no Título */}
      <View style={styles.header}>
        <Text style={styles.title}>Ranking Global</Text>
        <Text style={styles.subtitle}>Os melhores estudantes da plataforma</Text>
      </View>

      {/* Lista de Ranking */}
      <FlatList
        data={mockRanking}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
      />

      {/* Footer com botão Voltar fixo */}
      <View style={styles.footer}>
        <TouchableOpacity 
          style={styles.backButton} 
          onPress={() => router.replace('/')}
        >
          <Ionicons name="arrow-back" size={20} color="#FFF" style={{marginRight: 10}} />
          <Text style={styles.backButtonText}>VOLTAR AO MENU</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#12121B',
  },
  header: {
    paddingHorizontal: 20,
    paddingTop: 40,
    paddingBottom: 20,
    alignItems: 'center',
  },
  title: {
    fontSize: 28,
    fontWeight: '900',
    color: '#FFD700', // Dourado para o Ranking
    letterSpacing: 1,
  },
  subtitle: {
    color: '#666',
    fontSize: 14,
    marginTop: 5,
  },
  listContent: {
    paddingHorizontal: 20,
    paddingBottom: 100, // Espaço para não cobrir o último item com o botão
  },
  rankItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#1E1E2E',
    padding: 18,
    borderRadius: 20,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#2A2A3A',
  },
  myRankItem: {
    backgroundColor: '#2D2D44',
    borderColor: '#FFD700',
    borderWidth: 2,
    elevation: 10,
    shadowColor: '#FFD700',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.2,
    shadowRadius: 10,
  },
  rankLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  positionText: {
    color: '#FFD700',
    fontWeight: '900',
    width: 35,
    fontSize: 16,
  },
  avatar: {
    fontSize: 26,
    marginRight: 12,
  },
  nameText: {
    color: '#AAA',
    fontWeight: '600',
    fontSize: 16,
  },
  myNameText: {
    color: '#FFF',
    fontWeight: 'bold',
  },
  rankRight: {
    alignItems: 'flex-end',
  },
  scorePoints: {
    color: '#FFF',
    fontWeight: '900',
    fontSize: 18,
  },
  xpLabel: {
    color: '#6C63FF',
    fontSize: 9,
    fontWeight: 'bold',
    letterSpacing: 0.5,
  },
  footer: {
    position: 'absolute',
    bottom: 0,
    width: '100%',
    padding: 20,
    backgroundColor: '#12121B',
    borderTopWidth: 1,
    borderTopColor: '#2A2A3A',
  },
  backButton: {
    backgroundColor: '#6C63FF',
    flexDirection: 'row',
    padding: 18,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 5,
    shadowColor: '#6C63FF',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
  },
  backButtonText: {
    color: '#FFF',
    fontWeight: 'bold',
    fontSize: 16,
    letterSpacing: 1,
  },
});

export default Ranking;