import React, { useState, useEffect, useRef } from 'react';
import { View, Text, FlatList, StyleSheet, TouchableOpacity, ActivityIndicator, SafeAreaView } from 'react-native';
import WordCard from '../components/cards';
import ProgressBar from '../components/progressBar';
import { useScore } from '../context/ScoreContext';
import { useRouter } from 'expo-router';
import wordDictionary from '../components/lista';

const Home = () => {
  const { addGlobalScore, addScore, totalScore, addWrongWord } = useScore(); 
  const [refreshKey, setRefreshKey] = useState(0);
  const [shuffledWords, setShuffledWords] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  
  const usedWordsRef = useRef<string[]>([]);
  const router = useRouter();

  const getNextWord = () => {
    setLoading(true);

    // 🔥 DECLARAÇÃO DO NÍVEL (Resolve o erro ts(2304))
    // Calculamos o nível baseado no XP total (cada 100 XP = 1 Nível)
    const currentLevel = Math.floor(totalScore / 100) + 1;

    // 1. Filtra palavras baseada no NÍVEL atual
    let difficultyFiltered;
    if (currentLevel === 1) {
      // LVL 1: Palavras curtas (até 4 letras)
      difficultyFiltered = wordDictionary.filter(w => w.key.length <= 4);
    } else if (currentLevel === 2) {
      // LVL 2: Palavras médias (5 a 8 letras)
      difficultyFiltered = wordDictionary.filter(w => w.key.length > 4 && w.key.length <= 8);
    } else {
      // LVL 3+: Palavras longas (9+ letras)
      difficultyFiltered = wordDictionary.filter(w => w.key.length > 8);
    }

    // 2. Filtra o que já foi usado para não repetir
    let available = difficultyFiltered.filter(w => !usedWordsRef.current.includes(w.key));

    // Se as palavras desse nível acabarem, reseta o histórico desse nível
    if (available.length === 0) {
      usedWordsRef.current = usedWordsRef.current.filter(key => 
        !difficultyFiltered.some(w => w.key === key)
      );
      available = difficultyFiltered;
    }

    // 3. Sorteio
    const randomIndex = Math.floor(Math.random() * available.length);
    const selectedWord = available[randomIndex];

    // 4. Salva no histórico
    usedWordsRef.current.push(selectedWord.key);

    setShuffledWords([selectedWord]);
    setRefreshKey(prev => prev + 1);
    setLoading(false);
  };

  useEffect(() => {
    getNextWord();
  }, []);

  const handleScore = () => {
    addScore();
    addGlobalScore();
  };

  const handleGoBack = () => {
    if (router.canGoBack()) router.back();
    else router.replace('/'); 
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Estudo Diário</Text>
        {/* Passamos o totalScore e o componente faz o cálculo interno do LVL */}
        <ProgressBar progress={totalScore} />
      </View>

      <View style={styles.mainContent}>
        {loading ? (
          <ActivityIndicator size="large" color="#00A86B" />
        ) : (
          <FlatList
            key={refreshKey}
            data={shuffledWords}
            keyExtractor={(item) => item.key + refreshKey}
            renderItem={({ item }) => (
              <WordCard 
                word={item.key} 
                translation={item.result} 
                example={item.example} 
                onCorrect={handleScore} 
                onIncorrect={() => addWrongWord(item)}
              />
            )}
            scrollEnabled={false}
          />
        )}
      </View>

      <View style={styles.footer}>
        <TouchableOpacity 
          style={[styles.button, loading && { opacity: 0.5 }]} 
          onPress={getNextWord}
          disabled={loading}
        >
          <Text style={styles.buttonText}>PRÓXIMA PALAVRA</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.buttonQuit} onPress={handleGoBack}>
          <Text style={styles.buttonQuitText}>Sair da sessão</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#1E1E2E', paddingHorizontal: 20 },
  header: { width: '100%', marginTop: 20, marginBottom: 10 },
  title: { fontSize: 22, fontWeight: '800', color: '#FFF', marginBottom: 15, textAlign: 'center' },
  mainContent: { flex: 1, justifyContent: 'center', alignItems: 'center', width: '100%' },
  footer: { width: '100%', paddingBottom: 20, alignItems: 'center' },
  button: { 
    backgroundColor: '#00A86B', padding: 18, borderRadius: 16, width: '100%', alignItems: 'center',
    elevation: 5, shadowColor: '#00A86B', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 8
  },
  buttonText: { color: '#FFF', fontWeight: 'bold', fontSize: 16, letterSpacing: 1 },
  buttonQuit: { marginTop: 15, padding: 10 },
  buttonQuitText: { color: '#666', fontWeight: '600', fontSize: 14 },
});

export default Home;