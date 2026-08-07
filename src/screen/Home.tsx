// src/screen/Home.tsx
import React, { useState, useEffect } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  TouchableOpacity, 
  ActivityIndicator, 
  SafeAreaView, 
  KeyboardAvoidingView, 
  Platform, 
  ScrollView,
  Keyboard, 
  TouchableWithoutFeedback
} from 'react-native';
import WordCard from '../components/cards';
import ProgressBar from '../components/progressBar';
import { useScore } from '../context/ScoreContext';
import { useRouter } from 'expo-router';
import ScreenWrapper from '../components/ScreenWrapper';
import api from '../service/api'; 
import { COLORS, SHADOWS } from '../styles/theme';
import { Ionicons } from '@expo/vector-icons';
import wordDictionary from '../components/lista';

const Home = () => {
  const { addGlobalScore, addScore, addWrongWord, userProfile, updateUserXp } = useScore(); 
  const [refreshKey, setRefreshKey] = useState(0);
  const [shuffledWords, setShuffledWords] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [difficulty, setDifficulty] = useState<'Beginner' | 'Intermediate' | 'Advanced'>('Beginner');
  const [ofensiva, setOfensiva] = useState<number>(0);
  
  const router = useRouter();

  const loadUserData = async () => {
    try {
      const response = await api.get('/auth/me');
      if (response.data) {
        setOfensiva(response.data.ofensiva_atual || 0);
      }
    } catch (error) {
      console.error("Erro ao carregar dados na Home:", error);
    }
  };

  const getNextWord = async (selectedDiff = difficulty) => {
    setLoading(true);
    try {
      const response = await api.get(`/words/pratica?difficulty=${selectedDiff}&limit=10`);
      let words = response.data;

      if (!words || words.length === 0) {
        const fallbackResponse = await api.get('/words/pratica?limit=10'); 
        words = fallbackResponse.data;
      }

      if (words && words.length > 0) {
        const randomIndex = Math.floor(Math.random() * words.length);
        const selected = words[randomIndex];

        setShuffledWords([{
          id: selected.idWord,
          key: selected.nome,
          result: selected.traducao,
          example: selected.exemplo
        }]);
        
        setRefreshKey(prev => prev + 1);
      } else {
        useFallbackLocalWord();
      }
    } catch (error) {
      console.error("Erro ao buscar palavras no backend, usando fallback local:", error);
      useFallbackLocalWord();
    } finally {
      setLoading(false);
    }
  };

  const useFallbackLocalWord = () => {
    const randomIndex = Math.floor(Math.random() * wordDictionary.length);
    const item = wordDictionary[randomIndex];
    setShuffledWords([{
      id: randomIndex + 1,
      key: item.key,
      result: item.result,
      example: item.example
    }]);
    setRefreshKey(prev => prev + 1);
  };

  useEffect(() => {
    loadUserData();
    getNextWord(difficulty);
  }, [difficulty]);

  const handleCorrect = async (wordId: number) => {
    addScore();
    addGlobalScore();
    updateUserXp(10);

    const userId = userProfile?.id_usuario;
    if (userId) {
      try {
        const res = await api.post('/status/registrar', {
          id_usuario: userId,
          id_word: wordId,
          tipo: 'acerto'
        });
        if (res.data?.ofensiva_atual !== undefined) {
          setOfensiva(res.data.ofensiva_atual);
        }
      } catch (e) {
        console.log("Erro ao salvar acerto no banco");
      }
    }
  };

  const handleIncorrect = async (item: any) => {
    addWrongWord(item);
    const userId = userProfile?.id_usuario;
    if (userId) {
      try {
        await api.post('/status/registrar', {
          id_usuario: userId,
          id_word: item.id,
          tipo: 'erro'
        });
      } catch (e) {
        console.log("Erro ao salvar erro no banco");
      }
    }
  };

  return (
    <ScreenWrapper>
      <KeyboardAvoidingView 
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={{ flex: 1 }}
      >
        <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
          <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
            {/* Header */}
            <View style={styles.header}>
              <View style={styles.headerTop}>
                <TouchableOpacity style={styles.backBtn} onPress={() => router.back()}>
                  <Ionicons name="arrow-back" size={24} color={COLORS.text} />
                </TouchableOpacity>

                <Text style={styles.title}>Vocabulário</Text>

                <View style={styles.streakBadge}>
                  <Text style={styles.streakText}>🔥 {ofensiva} dias</Text>
                </View>
              </View>

              <ProgressBar progress={userProfile?.xp_total ?? 0} />
            </View>

            {/* Difficulty Tabs */}
            <View style={styles.tabsContainer}>
              {(['Beginner', 'Intermediate', 'Advanced'] as const).map((level) => {
                const isActive = difficulty === level;
                return (
                  <TouchableOpacity
                    key={level}
                    style={[styles.tab, isActive && styles.activeTab]}
                    onPress={() => setDifficulty(level)}
                  >
                    <Text style={[styles.tabText, isActive && styles.activeTabText]}>
                      {level === 'Beginner' ? 'Iniciante' : level === 'Intermediate' ? 'Médio' : 'Avançado'}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>

            {/* Main Word Card Area */}
            <View style={styles.mainContent}>
              {loading ? (
                <ActivityIndicator size="large" color={COLORS.primaryGlow} style={{ marginVertical: 40 }} />
              ) : (
                shuffledWords.map((item) => (
                  <WordCard 
                    key={item.id + refreshKey}
                    word={item.key} 
                    translation={item.result} 
                    example={item.example} 
                    onCorrect={() => handleCorrect(item.id)} 
                    onIncorrect={() => handleIncorrect(item)}
                  />
                ))
              )}
            </View>

            {/* Footer Buttons */}
            <View style={styles.footer}>
              <TouchableOpacity 
                style={[styles.button, loading && { opacity: 0.5 }]} 
                onPress={() => getNextWord(difficulty)}
                disabled={loading}
              >
                <Text style={styles.buttonText}>PRÓXIMA PALAVRA</Text>
              </TouchableOpacity>

              <TouchableOpacity style={styles.buttonQuit} onPress={() => router.back()}>
                <Text style={styles.buttonQuitText}>Voltar ao Menu</Text>
              </TouchableOpacity>
            </View>
          </ScrollView>
        </TouchableWithoutFeedback>
      </KeyboardAvoidingView>
    </ScreenWrapper>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  scrollContent: { flexGrow: 1, paddingHorizontal: 20, justifyContent: 'space-between', paddingBottom: 30 },
  header: { width: '100%', marginTop: 10, marginBottom: 10 },
  headerTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 },
  backBtn: { padding: 4 },
  title: { fontSize: 20, fontWeight: '900', color: COLORS.text },
  streakBadge: { 
    backgroundColor: 'rgba(255, 56, 92, 0.15)', 
    paddingHorizontal: 10, 
    paddingVertical: 4, 
    borderRadius: 14, 
    borderWidth: 1, 
    borderColor: COLORS.danger 
  },
  streakText: { color: COLORS.danger, fontWeight: 'bold', fontSize: 12 },
  tabsContainer: {
    flexDirection: 'row',
    backgroundColor: COLORS.cardBackground,
    borderRadius: 16,
    padding: 4,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  tab: {
    flex: 1,
    paddingVertical: 10,
    alignItems: 'center',
    borderRadius: 12,
  },
  activeTab: {
    backgroundColor: COLORS.primary,
    ...SHADOWS.glowPrimary,
  },
  tabText: {
    color: COLORS.textMuted,
    fontSize: 12,
    fontWeight: 'bold',
  },
  activeTabText: {
    color: COLORS.text,
  },
  mainContent: { flex: 1, justifyContent: 'center', alignItems: 'center', width: '100%' },
  footer: { width: '100%', alignItems: 'center', marginTop: 20 },
  button: { 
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
});

export default Home;