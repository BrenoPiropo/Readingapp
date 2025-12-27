import React from 'react';
import { View, Text, StyleSheet, ScrollView, SafeAreaView } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import ProgressBar from '../components/progressBar';
import { useScore } from '../context/ScoreContext';
import CategoryCard from '../components/CategoryCard'; 

const Categories = () => {
  const navigation = useNavigation<any>();
  const { totalScore } = useScore();
  
  const DAILY_GOAL = 100;
  // Cálculo do nível baseado no XP total
  const currentLevel = Math.floor(totalScore / 100) + 1;

  const categories = [
    { name: 'Words', screen: 'Home', color: '#6C63FF' },
    { name: 'Charade', screen: 'Charade', color: '#FF6584' },
    { name: 'Review', screen: 'Review', color: '#43E97B' },
    { name: 'Ranking', screen: 'Ranking', color: '#FBC02D' }
  ];

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.scrollContainer} showsVerticalScrollIndicator={false}>
        
        {/* --- SEÇÃO DE PERFIL --- */}
        <View style={styles.profileSection}>
          <View style={styles.avatarCircle}>
            <Text style={styles.avatarEmoji}>👤</Text>
          </View>
          <View>
            <Text style={styles.welcomeText}>Bem-vindo,</Text>
            <Text style={styles.levelText}>Explorador Nível {currentLevel}</Text>
          </View>
        </View>

        {/* Header Section com a Barra de Progresso */}
        <View style={styles.header}>
          <ProgressBar progress={totalScore} />
          <View style={styles.scoreRow}>
            <Text style={styles.scoreText}>PONTUAÇÃO TOTAL: {totalScore} XP</Text>
            <Text style={styles.goalText}>Próximo LVL em: {100 - (totalScore % 100)} XP</Text>
          </View>
        </View>

        {totalScore >= DAILY_GOAL ? (
          <View style={styles.successBanner}>
            <Text style={styles.successText}>🔥 Meta batida! Continue evoluindo.</Text>
          </View>
        ) : (
          <Text style={styles.mainTitle}>O que vamos treinar hoje?</Text>
        )}

        {/* Categories Grid - Todos sempre habilitados */}
        <View style={styles.grid}>
          {categories.map((item, index) => (
            <CategoryCard 
              key={index}
              name={item.name}
              color={item.color}
              disabled={false}
              onPress={() => navigation.navigate(item.screen)}
            />
          ))}
        </View>

      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#12121B',
  },
  scrollContainer: {
    padding: 20,
    alignItems: 'center',
  },
  // Estilos do Perfil
  profileSection: {
    flexDirection: 'row',
    alignItems: 'center',
    width: '100%',
    marginBottom: 20,
    marginTop: 10,
  },
  avatarCircle: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: '#1E1E2E',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 15,
    borderWidth: 1,
    borderColor: '#6C63FF',
  },
  avatarEmoji: { fontSize: 24 },
  welcomeText: { color: '#666', fontSize: 12 },
  levelText: { color: '#FFF', fontSize: 16, fontWeight: 'bold' },
  
  header: {
    width: '100%',
    marginBottom: 30,
    paddingTop: 10,
  },
  scoreRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 8,
  },
  scoreText: { color: '#FFF', fontWeight: 'bold', fontSize: 12 },
  goalText: { color: '#666', fontSize: 12 },
  mainTitle: {
    fontSize: 26,
    fontWeight: '800',
    color: '#FFF',
    alignSelf: 'flex-start',
    marginBottom: 20,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    width: '100%',
  },
  successBanner: {
    backgroundColor: 'rgba(67, 233, 123, 0.1)',
    padding: 15,
    borderRadius: 16,
    width: '100%',
    marginBottom: 25,
    borderWidth: 1,
    borderColor: '#43E97B',
  },
  successText: {
    color: '#43E97B',
    textAlign: 'center',
    fontWeight: 'bold',
    fontSize: 14,
  }
});

export default Categories;