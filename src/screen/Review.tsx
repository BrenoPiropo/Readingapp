import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, SafeAreaView } from 'react-native';
import WordCard from '../components/cards'; 
import { useScore } from '../context/ScoreContext';
import { useRouter } from 'expo-router';

const Review = () => {
  const { wrongWords, removeWrongWord } = useScore();
  const [currentIndex, setCurrentIndex] = useState(0);
  const [refreshKey, setRefreshKey] = useState(0);
  const router = useRouter();

  // 🔥 PROTEÇÃO: Verifica se a palavra existe antes de tentar acessar propriedades
  const currentWord = wrongWords && wrongWords.length > 0 ? wrongWords[currentIndex] : null;

  const handleReviewResult = (isCorrect: boolean) => {
    if (isCorrect && currentWord) {
      const wordKey = currentWord.key;
      
      // Delay para a animação de flip terminar
      setTimeout(() => {
        removeWrongWord(wordKey);
        
        // Se for a última palavra da lista, voltamos para o índice 0
        if (currentIndex >= wrongWords.length - 1) {
          setCurrentIndex(0);
        }
        setRefreshKey(prev => prev + 1);
      }, 1200);
    }
  };

  const nextWord = () => {
    if (wrongWords.length > 1) {
      setCurrentIndex((prev) => (prev + 1) % wrongWords.length);
      setRefreshKey(prev => prev + 1);
    }
  };

  const handleGoBack = () => {
    if (router.canGoBack()) router.back();
    else router.replace('/');
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Revisão de Erros</Text>
        <View style={styles.badge}>
          <Text style={styles.badgeText}>{wrongWords.length} pendentes</Text>
        </View>
      </View>

      <View style={styles.mainContent}>
        {/* 🔥 SÓ RENDERIZA O CARD SE currentWord FOR DIFERENTE DE NULL */}
        {currentWord ? (
          <>
            <Text style={styles.instruction}>Pratique as palavras que você errou:</Text>
            <WordCard
              key={currentWord.key + refreshKey}
              word={currentWord.key}
              translation={currentWord.result}
              example={currentWord.example}
              onCorrect={() => handleReviewResult(true)}
              onIncorrect={() => {}} 
            />
          </>
        ) : (
          <View style={styles.emptyContainer}>
            <Text style={styles.emoji}>✅</Text>
            <Text style={styles.emptyTitle}>Lista Limpa!</Text>
            <Text style={styles.emptySub}>Você não tem palavras para revisar.</Text>
            <TouchableOpacity style={styles.buttonMain} onPress={handleGoBack}>
              <Text style={styles.buttonText}>VOLTAR AO MENU</Text>
            </TouchableOpacity>
          </View>
        )}
      </View>

      {/* Botões Inferiores - Só aparecem se houver o que revisar */}
      {currentWord && (
        <View style={styles.footer}>
          <TouchableOpacity style={styles.buttonNext} onPress={nextWord}>
            <Text style={styles.buttonText}>PULAR PALAVRA</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.buttonQuit} onPress={handleGoBack}>
            <Text style={styles.buttonQuitText}>SAIR DA REVISÃO</Text>
          </TouchableOpacity>
        </View>
      )}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#1E1E2E', paddingHorizontal: 20 },
  header: { width: '100%', marginTop: 20, alignItems: 'center', marginBottom: 10 },
  title: { fontSize: 22, fontWeight: '800', color: '#FFF', marginBottom: 8 },
  badge: { 
    backgroundColor: 'rgba(255, 101, 132, 0.2)', 
    paddingHorizontal: 12, 
    paddingVertical: 4, 
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#FF6584'
  },
  badgeText: { color: '#FF6584', fontWeight: 'bold', fontSize: 12 },
  mainContent: { flex: 1, justifyContent: 'center', alignItems: 'center', width: '100%' },
  instruction: { color: '#666', marginBottom: 15, fontSize: 14 },
  footer: { width: '100%', paddingBottom: 20, alignItems: 'center' },
  buttonNext: { 
    backgroundColor: '#6C63FF', padding: 18, borderRadius: 16, width: '100%', alignItems: 'center',
    elevation: 5, shadowColor: '#6C63FF', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 8
  },
  buttonText: { color: '#FFF', fontWeight: 'bold', fontSize: 16, letterSpacing: 1 },
  buttonQuit: { marginTop: 15, padding: 10 },
  buttonQuitText: { color: '#666', fontWeight: '600', fontSize: 14 },
  emptyContainer: { alignItems: 'center' },
  emoji: { fontSize: 60, marginBottom: 20 },
  emptyTitle: { color: '#FFF', fontSize: 24, fontWeight: 'bold' },
  emptySub: { color: '#AAA', marginTop: 10, marginBottom: 30 },
  buttonMain: { backgroundColor: '#6C63FF', padding: 18, borderRadius: 16, width: 250, alignItems: 'center' },
});

export default Review;