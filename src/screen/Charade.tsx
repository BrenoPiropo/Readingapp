import React, { useState, useEffect } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Alert } from 'react-native';
import charadesList from '../components/charadeList'; // Importa a lista de charadas
import { useNavigation } from '@react-navigation/native'; // Importa o hook de navegação
import { useScore } from '../context/ScoreContext'; // Importando o hook personalizado para acessar o contexto

const Charade = () => {
  const [userAnswer, setUserAnswer] = useState('');
  const [currentCharade, setCurrentCharade] = useState(charadesList[0]);
  const { totalScore, addScore,addGlobalScore } = useScore();  // Acessando o estado da pontuação do contexto
  const navigation = useNavigation<any>(); // Obtém a instância de navegação

  const handleGoHome = () => {
    navigation.navigate('Categories'); // Navega para a tela "Home"
  };

  const shuffleCharades = () => {
    const shuffled = [...charadesList].sort(() => Math.random() - 0.5);
    setCurrentCharade(shuffled[0]);
  };

  const checkAnswer = () => {
    if (userAnswer.toLowerCase() === currentCharade.answer.toLowerCase()) {
      Alert.alert('✅ Correct!', 'You got it right! 🎉');
      addScore();  // Atualiza a pontuação através do contexto
      addGlobalScore();  // Atualiza a pontuação global através do contexto
      shuffleCharades();
      setUserAnswer('');
    } else {
      Alert.alert('❌ Wrong!', 'Try again! 😅');
    }
  };

  useEffect(() => {
    shuffleCharades();
  }, []);

  return (
    <View style={styles.container}>
      <Text style={styles.title}>🎭 Charade</Text>
      <Text style={styles.score}>🏆 hits : {totalScore}</Text>  {/* Exibindo a pontuação total do contexto */}

      <View style={styles.card}>
        <Text style={styles.question}>{currentCharade.question}</Text>
      </View>

      <TextInput
        style={styles.input}
        placeholder="Your answer..."
        placeholderTextColor="#999"
        value={userAnswer}
        onChangeText={setUserAnswer}
      />

      <TouchableOpacity style={styles.button} onPress={checkAnswer}>
        <Text style={styles.buttonText}>Submit</Text>
      </TouchableOpacity>

      <TouchableOpacity style={styles.buttonQuit} onPress={handleGoHome}>
        <Text style={styles.buttonText}>Voltar para o Início</Text>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#1E1E2E',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#FFF',
    marginBottom: 20,
    textAlign: 'center',
  },
  score: {
    fontSize: 18,
    color: '#D9D9D9',
    marginBottom: 20,
    textAlign: 'center',
  },
  card: {
    width: '90%',
    backgroundColor: '#7B68EE',
    padding: 20,
    borderRadius: 15,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 5,
    elevation: 5,
  },
  question: {
    fontSize: 18,
    color: '#FFF',
    textAlign: 'center',
    lineHeight: 24,
  },
  input: {
    width: '90%',
    backgroundColor: '#FFF',
    padding: 15,
    borderRadius: 12,
    marginBottom: 20,
    fontSize: 16,
    borderWidth: 1,
    borderColor: '#DDD',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 3,
  },
  button: {
    backgroundColor: '#00A86B',
    paddingVertical: 15,
    paddingHorizontal: 30,
    borderRadius: 25,
    alignItems: 'center',
    marginBottom: 20,
    width: '90%',
    maxWidth: 300,
  },
  buttonQuit: {
    backgroundColor: '#FF6347',
    paddingVertical: 15,
    paddingHorizontal: 30,
    borderRadius: 25,
    alignItems: 'center',
    marginBottom: 20,
    width: '90%',
    maxWidth: 300,
  },
  buttonText: {
    fontSize: 18,
    color: '#FFF',
    fontWeight: 'bold',
  },
});

export default Charade;
