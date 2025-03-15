import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import WordCard from './cards'; // Importando o WordCard
import wordDictionary from './lista';

const Embaralhacard = () => {
  const [word, setWord] = useState('');
  const [translation, setTranslation] = useState('');
  const [usedWords, setUsedWords] = useState<string[]>([]);
  const [wordsList, setWordsList] = useState<{ key: string; result: string }[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);

  const shuffleArray = (array: { key: string; result: string }[]) => {
    const shuffled = [...array];
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]]; // Troca os elementos
    }
    return shuffled;
  };

  const getRandomWord = () => {
    if (currentIndex >= wordsList.length) {
      setUsedWords([]);
      setWordsList(shuffleArray(wordDictionary));
      setCurrentIndex(0);
    } else {
      const currentWord = wordsList[currentIndex];
      setWord(currentWord.key);
      setTranslation(currentWord.result);
      setUsedWords((prevUsedWords) => [...prevUsedWords, currentWord.key]);
      setCurrentIndex((prevIndex) => prevIndex + 1);
    }
  };

  useEffect(() => {
    setWordsList(shuffleArray(wordDictionary));
    getRandomWord();
  }, []);

  const handleCorrectAnswer = () => {
    getRandomWord(); // Quando a resposta estiver correta, vamos pegar a próxima palavra
  };

  return (
    <View style={styles.container}>
      <WordCard word={word} translation={translation} onCorrect={handleCorrectAnswer} />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
});

export default Embaralhacard;
