// src/screen/Charade.tsx
import React, { useState, useEffect, useRef } from 'react';
import { 
  View, 
  Text, 
  TextInput, 
  TouchableOpacity, 
  StyleSheet, 
  Animated, 
  SafeAreaView, 
  KeyboardAvoidingView, 
  Platform,
  ScrollView,
  TouchableWithoutFeedback,
  Keyboard,
  ActivityIndicator
} from 'react-native';
import charadesList from '../components/charadeList';
import { useRouter } from 'expo-router';
import ScreenWrapper from '../components/ScreenWrapper';
import { useScore } from '../context/ScoreContext';
import ProgressBar from '../components/progressBar';
import { Ionicons } from '@expo/vector-icons';
import api from '../service/api'; 
import AsyncStorage from '@react-native-async-storage/async-storage';
import { COLORS, SHADOWS } from '../styles/theme';

const Charade = () => {
  const [userAnswer, setUserAnswer] = useState('');
  const [currentCharade, setCurrentCharade] = useState(charadesList[0]);
  const [feedback, setFeedback] = useState<'idle' | 'correct' | 'wrong'>('idle');
  const [userId, setUserId] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);

  const { addScore, addGlobalScore, userProfile, updateUserXp } = useScore();
  const router = useRouter();
  const shakeAnim = useRef(new Animated.Value(0)).current;

  const loadUserData = async () => {
    try {
      const savedId = await AsyncStorage.getItem('@Minerva:userId');
      if (savedId) {
        setUserId(parseInt(savedId));
      }
    } catch (error) {
      console.error("Erro ao carregar usuário em Charade:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadUserData();
    shuffleCharades();
  }, []);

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

  const checkAnswer = async () => {
    const isCorrect = userAnswer.toLowerCase().trim() === currentCharade.answer.toLowerCase();

    if (isCorrect) {
      Keyboard.dismiss();
      setFeedback('correct');
      
      addScore();
      addGlobalScore();
      updateUserXp(10);

      if (userId) {
        try {
          await api.post('/status/registrar', {
            id_usuario: userId,
            id_word: 1,
            tipo: 'acerto'
          });
        } catch (e) {
          console.log("Erro ao salvar XP do enigma");
        }
      }

      setTimeout(() => {
        shuffleCharades();
      }, 1200);
    } else {
      setFeedback('wrong');
      startShake();
      setTimeout(() => setFeedback('idle'), 2000);
    }
  };

  if (loading) {
    return (
      <View style={[styles.container, { justifyContent: 'center' }]}>
        <ActivityIndicator size="large" color={COLORS.accent} />
      </View>
    );
  }

  return (
    <ScreenWrapper>
      <KeyboardAvoidingView 
        behavior={Platform.OS === 'ios' ? 'padding' : undefined} 
        style={{ flex: 1 }}
      >
        <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
          <ScrollView 
            contentContainerStyle={styles.scrollContent}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
          >
            {/* Header */}
            <View style={styles.header}>
              <TouchableOpacity style={styles.backBtn} onPress={() => router.back()}>
                <Ionicons name="arrow-back" size={24} color={COLORS.text} />
              </TouchableOpacity>

              <Text style={styles.title}>Enigma Master ❓</Text>

              <View style={{ width: 24 }} />
            </View>

            <ProgressBar progress={userProfile?.xp_total ?? 0} />

            {/* Question Card */}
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
                size={48} 
                color={feedback === 'correct' ? COLORS.success : COLORS.accent} 
              />
              <Text style={styles.questionText}>{currentCharade.question}</Text>
            </Animated.View>

            {/* Answer Input */}
            <View style={styles.inputSection}>
              <TextInput
                style={styles.input}
                placeholder="Qual é a resposta em inglês?"
                placeholderTextColor={COLORS.textMuted}
                value={userAnswer}
                onChangeText={setUserAnswer}
                autoCorrect={false}
                onSubmitEditing={checkAnswer}
                returnKeyType="done"
              />

              <TouchableOpacity 
                style={[styles.button, !userAnswer.trim() && styles.buttonDisabled]} 
                onPress={checkAnswer}
                disabled={!userAnswer.trim() || feedback === 'correct'}
              >
                <Text style={styles.buttonText}>
                  {feedback === 'correct' ? 'RESPOSTA CORRETA! 🎉' : 'VERIFICAR ENIGMA'}
                </Text>
              </TouchableOpacity>
            </View>

            <TouchableOpacity style={styles.buttonQuit} onPress={() => router.back()}>
              <Text style={styles.buttonQuitText}>Voltar ao Menu</Text>
            </TouchableOpacity>
            
          </ScrollView>
        </TouchableWithoutFeedback>
      </KeyboardAvoidingView>
    </ScreenWrapper>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  scrollContent: { flexGrow: 1, padding: 20, justifyContent: 'space-between', alignItems: 'center' },
  header: { 
    flexDirection: 'row', 
    alignItems: 'center', 
    justifyContent: 'space-between', 
    width: '100%',
    marginTop: 10, 
    marginBottom: 10 
  },
  backBtn: { padding: 4 },
  title: { fontSize: 20, fontWeight: '900', color: COLORS.accent, textAlign: 'center', letterSpacing: 1 },
  card: { 
    width: '100%', 
    backgroundColor: COLORS.cardBackgroundTransparent, 
    padding: 24, 
    borderRadius: 24, 
    alignItems: 'center', 
    borderWidth: 1.5, 
    borderColor: COLORS.border, 
    ...SHADOWS.card,
    marginVertical: 20 
  },
  cardCorrect: { borderColor: COLORS.success, backgroundColor: 'rgba(0, 255, 157, 0.1)' },
  cardWrong: { borderColor: COLORS.danger, backgroundColor: 'rgba(255, 56, 92, 0.1)' },
  questionText: { fontSize: 18, color: COLORS.text, textAlign: 'center', lineHeight: 28, marginTop: 15, fontWeight: '600' },
  inputSection: { width: '100%', marginBottom: 20 },
  input: { 
    backgroundColor: COLORS.surface, 
    padding: 16, 
    borderRadius: 16, 
    color: COLORS.text, 
    fontSize: 16, 
    textAlign: 'center', 
    borderWidth: 1, 
    borderColor: COLORS.border, 
    marginBottom: 15 
  },
  button: { 
    backgroundColor: COLORS.accent, 
    padding: 18, 
    borderRadius: 16, 
    alignItems: 'center', 
    ...SHADOWS.glowPrimary,
  },
  buttonDisabled: { opacity: 0.5 },
  buttonText: { color: COLORS.text, fontWeight: 'bold', fontSize: 15, letterSpacing: 1 },
  buttonQuit: { paddingVertical: 10, marginBottom: 10 },
  buttonQuitText: { color: COLORS.textMuted, fontWeight: '600', fontSize: 14 },
});

export default Charade;