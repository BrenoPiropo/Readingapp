import React, { useState, useEffect } from 'react';
import { View, Text, FlatList, StyleSheet, TouchableOpacity, Animated } from 'react-native';
import WordCard from '../components/cards';
import wordDictionary from '../components/lista';
import { useScore } from '../context/ScoreContext'; // Importa o contexto global
import { useNavigation } from '@react-navigation/native'; // Importa o hook de navegação

const Home = () => {
  const { addGlobalScore, addScore, totalScore, globalTotalScore } = useScore(); // 🔥 Usa o contexto corretamente
  const [score, setScore] = useState(0);
  const [refreshKey, setRefreshKey] = useState(0);
  const [shuffledWords, setShuffledWords] = useState<{ key: string; result: string }[]>([]);
  const scaleAnim = new Animated.Value(1);
  const navigation = useNavigation<any>();

  const shuffleArray = (array: { key: string; result: string }[]) => {
    return [...array].sort(() => Math.random() - 0.5).slice(0, 6);
  };

  const handleGoHome = () => {
    navigation.navigate('Categories');
  };

  const handleScore = () => {
    setScore(prev => prev + 1);
    addScore(); // Atualiza totalScore global
    addGlobalScore(); // Atualiza globalTotalScore global
  };

  const handleConcluir = () => {
    setShuffledWords(shuffleArray(wordDictionary));
    setRefreshKey(prevKey => prevKey + 1);
  };

  useEffect(() => {
    setShuffledWords(shuffleArray(wordDictionary));
  }, []);

  const handlePressIn = () => {
    Animated.timing(scaleAnim, {
      toValue: 0.95,
      duration: 100,
      useNativeDriver: true,
    }).start();
  };

  const handlePressOut = () => {
    Animated.timing(scaleAnim, {
      toValue: 1,
      duration: 100,
      useNativeDriver: true,
    }).start();
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>📖 Learn Words</Text>
      <Text style={styles.score}>🏆 Hits: {score}</Text>

      <FlatList
        key={refreshKey}
        data={shuffledWords}
        keyExtractor={(item, index) => index.toString()}
        numColumns={2}
        contentContainerStyle={styles.cardContainer}
        renderItem={({ item }) => (
          <WordCard 
            word={item.key} 
            translation={item.result} 
            onCorrect={handleScore} 
          />
        )}
      />

      <Animated.View style={{ transform: [{ scale: scaleAnim }] }}>
        <TouchableOpacity
          style={styles.button}
          onPress={handleConcluir}
          onPressIn={handlePressIn}
          onPressOut={handlePressOut}
        >
          <Text style={styles.buttonText}>🔄 Próxima</Text>
        </TouchableOpacity>
      </Animated.View>

      <TouchableOpacity style={styles.buttonQuit} onPress={handleGoHome}>
        <Text style={styles.buttonText}>Voltar</Text>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
    backgroundColor: '#1E1E2E',
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#FFF',
    marginBottom: 10,
  },
  score: {
    fontSize: 18,
    color: '#D9D9D9',
    marginBottom: 10,
  },
  cardContainer: {
    justifyContent: 'center',
  },
  button: {
    marginTop: 20,
    backgroundColor: '#00A86B',
    paddingVertical: 14,
    paddingHorizontal: 28,
    borderRadius: 10,
    shadowColor: '#000',
    shadowOffset: { width: 2, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 5,
    elevation: 5,
  },
  buttonQuit: {
    marginTop: 20,
    backgroundColor: '#FF6347',
    paddingVertical: 14,
    paddingHorizontal: 28,
    borderRadius: 10,
    shadowColor: '#000',
    shadowOffset: { width: 2, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 5,
    elevation: 5,
  },
  buttonText: {
    color: '#FFF',
    fontWeight: 'bold',
    fontSize: 18,
  },
});

export default Home;
