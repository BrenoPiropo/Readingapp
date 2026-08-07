// src/screen/Review.tsx
import React, { useState, useEffect } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  TouchableOpacity, 
  SafeAreaView, 
  KeyboardAvoidingView, 
  Platform, 
  ScrollView, 
  TouchableWithoutFeedback, 
  Keyboard,
  ActivityIndicator,
  Alert
} from 'react-native';
import WordCard from '../components/cards'; 
import { useRouter } from 'expo-router';
import api from '../service/api'; 
import AsyncStorage from '@react-native-async-storage/async-storage';
import { COLORS, SHADOWS } from '../styles/theme';
import { Ionicons } from '@expo/vector-icons';
import ScreenWrapper from '../components/ScreenWrapper';

import { useScore } from '../context/ScoreContext';

const Review = () => {
  const [reviewList, setReviewList] = useState<any[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [refreshKey, setRefreshKey] = useState(0);
  const [loading, setLoading] = useState(true);
  const [userId, setUserId] = useState<string | null>(null);
  const { wrongWords, removeWrongWord } = useScore();
  const router = useRouter();

  const fetchReviewWords = async () => {
    try {
      setLoading(true);
      const savedId = await AsyncStorage.getItem('@Minerva:userId');
      
      if (savedId) {
        setUserId(savedId);
        const response = await api.get(`/status/revisao/${savedId}`);
        
        let apiWords: any[] = [];
        if (response.data && Array.isArray(response.data)) {
          apiWords = response.data.map((item: any) => ({
            idStatus: item.id_status,
            idWord: item.word?.idWord || item.id_word,
            key: item.word?.nome || item.nome,
            result: item.word?.traducao || item.traducao,
            example: item.word?.exemplo || item.exemplo
          }));
        }

        // Combine with context wrongWords if local errors exist
        const merged = [...apiWords];
        wrongWords.forEach((w: any) => {
          if (!merged.find(m => m.key === w.key || m.idWord === w.id)) {
            merged.push({
              idStatus: Date.now(),
              idWord: w.id || Date.now(),
              key: w.key,
              result: w.result,
              example: w.example
            });
          }
        });

        setReviewList(merged);
      } else {
        router.replace('/');
      }
    } catch (error) {
      console.error("Erro ao buscar revisão:", error);
      // Fallback to local wrongWords context
      if (wrongWords.length > 0) {
        setReviewList(wrongWords.map((w: any) => ({
          idStatus: Date.now(),
          idWord: w.id || Date.now(),
          key: w.key,
          result: w.result,
          example: w.example
        })));
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReviewWords();
  }, []);

  const currentWord = reviewList.length > 0 ? reviewList[currentIndex] : null;

  const handleReviewResult = async (isCorrect: boolean) => {
    if (isCorrect && currentWord) {
      removeWrongWord(currentWord.key);

      if (userId) {
        try {
          await api.post('/status/registrar', {
            id_usuario: parseInt(userId),
            id_word: currentWord.idWord,
            tipo: 'acerto'
          });
        } catch (error) {
          console.error("Erro ao atualizar revisão no banco:", error);
        }
      }

      setTimeout(() => {
        setReviewList((prevList) => {
          const newList = prevList.filter((word) => word.idWord !== currentWord.idWord);
          if (currentIndex >= newList.length && newList.length > 0) {
            setCurrentIndex(newList.length - 1);
          } else if (newList.length === 0) {
            setCurrentIndex(0);
          }
          return newList;
        });

        setRefreshKey(prev => prev + 1);
      }, 600);
    }
  };

  const nextWord = () => {
    if (reviewList.length > 1) {
      setCurrentIndex((prev) => (prev + 1) % reviewList.length);
      setRefreshKey(prev => prev + 1);
    }
  };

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
          >
            <View style={styles.header}>
              <TouchableOpacity style={styles.backBtn} onPress={() => router.back()}>
                <Ionicons name="arrow-back" size={24} color={COLORS.text} />
              </TouchableOpacity>

              <Text style={styles.title}>Revisão de Erros (SRS)</Text>

              <View style={styles.badge}>
                <Text style={styles.badgeText}>{reviewList.length} pendentes</Text>
              </View>
            </View>

            <View style={styles.mainContent}>
              {loading ? (
                <ActivityIndicator size="large" color={COLORS.success} />
              ) : currentWord ? (
                <>
                  <Text style={styles.instruction}>Pratique as palavras que você errou anteriormente:</Text>
                  <WordCard
                    key={currentWord.idWord + refreshKey}
                    word={currentWord.key}
                    translation={currentWord.result}
                    example={currentWord.example}
                    onCorrect={() => handleReviewResult(true)}
                    onIncorrect={() => {}} 
                  />
                </>
              ) : (
                <View style={styles.emptyContainer}>
                  <Text style={styles.emoji}>🎉</Text>
                  <Text style={styles.emptyTitle}>Sua lista de revisão está limpa!</Text>
                  <Text style={styles.emptySub}>Você não possui palavras pendentes para revisar no momento.</Text>
                  <TouchableOpacity style={styles.buttonMain} onPress={() => router.back()}>
                    <Text style={styles.buttonText}>VOLTAR AO MENU</Text>
                  </TouchableOpacity>
                </View>
              )}
            </View>

            {currentWord && (
              <View style={styles.footer}>
                <TouchableOpacity style={styles.buttonNext} onPress={nextWord}>
                  <Text style={styles.buttonText}>PULAR PALAVRA</Text>
                </TouchableOpacity>

                <TouchableOpacity style={styles.buttonQuit} onPress={() => router.back()}>
                  <Text style={styles.buttonQuitText}>SAIR DA REVISÃO</Text>
                </TouchableOpacity>
              </View>
            )}
          </ScrollView>
        </TouchableWithoutFeedback>
      </KeyboardAvoidingView>
    </ScreenWrapper>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  scrollContent: { flexGrow: 1, paddingHorizontal: 20, justifyContent: 'space-between', paddingBottom: 30 },
  header: { 
    flexDirection: 'row', 
    alignItems: 'center', 
    justifyContent: 'space-between', 
    marginTop: 10, 
    marginBottom: 10 
  },
  backBtn: { padding: 4 },
  title: { fontSize: 18, fontWeight: '800', color: COLORS.text },
  badge: { 
    backgroundColor: 'rgba(0, 255, 157, 0.15)', 
    paddingHorizontal: 12, 
    paddingVertical: 4, 
    borderRadius: 14, 
    borderWidth: 1, 
    borderColor: COLORS.success 
  },
  badgeText: { color: COLORS.success, fontWeight: 'bold', fontSize: 11 },
  mainContent: { flex: 1, justifyContent: 'center', alignItems: 'center', width: '100%', marginVertical: 20 },
  instruction: { color: COLORS.textMuted, marginBottom: 15, fontSize: 13, textAlign: 'center' },
  footer: { width: '100%', alignItems: 'center', marginTop: 'auto' },
  buttonNext: { 
    backgroundColor: COLORS.primary, 
    padding: 18, 
    borderRadius: 16, 
    width: '100%', 
    alignItems: 'center',
    ...SHADOWS.glowPrimary,
  },
  buttonText: { color: COLORS.text, fontWeight: 'bold', fontSize: 15, letterSpacing: 1 },
  buttonQuit: { marginTop: 15, padding: 10 },
  buttonQuitText: { color: COLORS.textMuted, fontWeight: '600', fontSize: 14 },
  emptyContainer: { alignItems: 'center', padding: 20 },
  emoji: { fontSize: 64, marginBottom: 20 },
  emptyTitle: { color: COLORS.text, fontSize: 22, fontWeight: 'bold', textAlign: 'center' },
  emptySub: { color: COLORS.textMuted, marginTop: 10, marginBottom: 30, textAlign: 'center', fontSize: 14 },
  buttonMain: { 
    backgroundColor: COLORS.primary, 
    padding: 18, 
    borderRadius: 16, 
    width: '100%', 
    maxWidth: 260, 
    alignItems: 'center',
    ...SHADOWS.glowPrimary,
  },
});

export default Review;