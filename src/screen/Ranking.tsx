import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { useNavigation } from '@react-navigation/native'; // Importa o hook de navegação
import { useScore } from '../context/ScoreContext'; // Importa o hook useScore

const Ranking = () => {
  const { totalScore,resetScore,globalTotalScore } = useScore(); // Acessa o totalScore do contexto
  const navigation = useNavigation<any>(); // Obtém a instância de navegação

  const handleGoHome = () => {
    navigation.navigate('Categories'); // Navega para a tela "Home"
  };
  const zerarScore = () => {
    resetScore();
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>🏆 Ranking</Text>
      
      <View style={styles.card}>
        <Text style={styles.score}>🔥your progress </Text>
        <Text style={styles.totalScore}>{totalScore}</Text>
      </View>
      <View style={styles.card}>
        <Text style={styles.score}>🔥your progress general </Text>
        <Text style={styles.totalScore}>{globalTotalScore}</Text>
      </View>

      {/* Botão de ação para retornar à tela inicial */}
      <TouchableOpacity style={styles.button} onPress={handleGoHome}>
        <Text style={styles.buttonText}>Voltar para o Início</Text>
      </TouchableOpacity>
      <TouchableOpacity style={styles.button} onPress={zerarScore}>
        <Text style={styles.buttonText}>Zerar score</Text>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0D0D0D', // Fundo mais escuro para contraste
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
  },
  title: {
    fontSize: 36,
    fontWeight: 'bold',
    color: '#FFD700', // Cor dourada para destaque
    marginBottom: 30,
  },
  card: {
    backgroundColor: '#1E1E2E',
    padding: 30,
    borderRadius: 15,
    width: '90%',
    maxWidth: 350,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 5 },
    shadowOpacity: 0.3,
    shadowRadius: 10,
    elevation: 5,
    alignItems: 'center',
    marginBottom: 30,
  },
  score: {
    fontSize: 24,
    color: '#FFD700',
    marginBottom: 10,
  },
  totalScore: {
    fontSize: 48,
    fontWeight: 'bold',
    color: '#00A86B', // Cor verde para a pontuação
  },
  button: {
    backgroundColor: '#FF6347', // Cor vibrante para chamar a atenção
    paddingVertical: 12,
    paddingHorizontal: 30,
    borderRadius: 25,
    alignItems: 'center',
    marginTop: 20,
    width: '70%',
    maxWidth: 300,
  },
  buttonText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#FFF',
  },
});

export default Ranking;
