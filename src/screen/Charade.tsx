import React, { useState, useEffect, useRef } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Animated, SafeAreaView, KeyboardAvoidingView, Platform } from 'react-native';
import charadesList from '../components/charadeList';
import { useRouter } from 'expo-router';
import { useScore } from '../context/ScoreContext';
import ProgressBar from '../components/progressBar';
import { Ionicons } from '@expo/vector-icons';

const Charade = () => {
  const [userAnswer, setUserAnswer] = useState('');
  const [currentCharade, setCurrentCharade] = useState(charadesList[0]);
  const [feedback, setFeedback] = useState<'idle' | 'correct' | 'wrong'>('idle');
  const { totalScore, addScore, addGlobalScore } = useScore();
  const router = useRouter();
  
  // Animação de sacudida (shake) para erro
  const shakeAnim = useRef(new Animated.Value(0)).current;

  const startShake = () => {
    Animated.sequence([
      Animated.timing(shakeAnim, { toValue: 10, duration: 50, useNativeDriver: true }),
      Animated.timing(shakeAnim, { toValue: -10, duration: 50, useNativeDriver: true }),
      Animated.timing(shakeAnim, { toValue: 10, duration: 50, useNativeDriver: true }),
      Animated.timing(shakeAnim, { toValue: 0, duration: 50, useNativeDriver: true })
    ]).start();
  };

  const shuffleCharades = () => {
    const shuffled = [...charadesList].sort(() => Math.random() - 0.5);
    setCurrentCharade(shuffled[0]);
    setFeedback('idle');
    setUserAnswer('');
  };

  const checkAnswer = () => {
    const isCorrect = userAnswer.toLowerCase().trim() === currentCharade.answer.toLowerCase();

    if (isCorrect) {
      setFeedback('correct');
      addScore();
      addGlobalScore();
      setTimeout(() => {
        shuffleCharades();
      }, 1200);
    } else {
      setFeedback('wrong');
      startShake();
      setTimeout(() => setFeedback('idle'), 2000);
    }
  };

  useEffect(() => {
    shuffleCharades();
  }, []);

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView 
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'} 
        style={styles.inner}
      >
        {/* Header com Progresso */}
        <View style={styles.header}>
          <Text style={styles.title}>Enigma Master</Text>
          <ProgressBar progress={totalScore} />
        </View>

        <Animated.View 
          style={[
            styles.card, 
            { transform: [{ translateX: shakeAnim }] },
            feedback === 'correct' && styles.cardCorrect,
            feedback === 'wrong' && styles.cardWrong
          ]}
        >
          <Ionicons 
            name={feedback === 'correct' ? "checkmark-circle" : "help-circle"} 
            size={40} 
            color={feedback === 'correct' ? "#00FF88" : "#6C63FF"} 
          />
          <Text style={styles.questionText}>{currentCharade.question}</Text>
        </Animated.View>

        <View style={styles.inputSection}>
          <TextInput
            style={styles.input}
            placeholder="Qual é a resposta?"
            placeholderTextColor="#666"
            value={userAnswer}
            onChangeText={setUserAnswer}
            autoCorrect={false}
          />

          <TouchableOpacity 
            style={[styles.button, !userAnswer && styles.buttonDisabled]} 
            onPress={checkAnswer}
            disabled={!userAnswer || feedback === 'correct'}
          >
            <Text style={styles.buttonText}>
              {feedback === 'correct' ? 'ACERTOU!' : 'VERIFICAR'}
            </Text>
          </TouchableOpacity>
        </View>

        <TouchableOpacity style={styles.buttonQuit} onPress={() => router.replace('/')}>
          <Text style={styles.buttonQuitText}>Sair do desafio</Text>
        </TouchableOpacity>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#12121B',
  },
  inner: {
    flex: 1,
    alignItems: 'center',
    padding: 20,
    justifyContent: 'space-between',
  },
  header: {
    width: '100%',
    marginTop: 20,
  },
  title: {
    fontSize: 24,
    fontWeight: '900',
    color: '#FFF',
    textAlign: 'center',
    marginBottom: 20,
    letterSpacing: 2,
  },
  card: {
    width: '100%',
    backgroundColor: '#1E1E2E',
    padding: 30,
    borderRadius: 24,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#2A2A3A',
    elevation: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.3,
    shadowRadius: 20,
  },
  cardCorrect: {
    borderColor: '#00FF88',
    backgroundColor: '#152B21',
  },
  cardWrong: {
    borderColor: '#FF6584',
    backgroundColor: '#2B151A',
  },
  questionText: {
    fontSize: 20,
    color: '#FFF',
    textAlign: 'center',
    lineHeight: 30,
    marginTop: 15,
    fontWeight: '600',
  },
  inputSection: {
    width: '100%',
  },
  input: {
    backgroundColor: '#1E1E2E',
    padding: 20,
    borderRadius: 16,
    color: '#FFF',
    fontSize: 18,
    textAlign: 'center',
    borderWidth: 1,
    borderColor: '#2A2A3A',
    marginBottom: 15,
  },
  button: {
    backgroundColor: '#6C63FF',
    padding: 20,
    borderRadius: 16,
    alignItems: 'center',
    elevation: 5,
  },
  buttonDisabled: {
    opacity: 0.5,
  },
  buttonText: {
    color: '#FFF',
    fontWeight: 'bold',
    fontSize: 16,
    letterSpacing: 1,
  },
  buttonQuit: {
    marginBottom: 20,
  },
  buttonQuitText: {
    color: '#666',
    fontWeight: '600',
  },
});

export default Charade;