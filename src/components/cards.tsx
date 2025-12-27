import React, { useState, useRef, useEffect } from 'react';
import { View, Text, TextInput, StyleSheet, TouchableOpacity, Animated } from 'react-native';
import * as Speech from 'expo-speech';

interface WordCardProps {
  onCorrect: () => void;
  onIncorrect?: () => void;
  word: string;
  translation: string;
  example: string;
}

const WordCard: React.FC<WordCardProps> = ({ onCorrect, onIncorrect, word, translation, example }) => {
  const [input, setInput] = useState('');
  const inputRef = useRef<TextInput>(null);
  const [status, setStatus] = useState<boolean | null>(null);
  const [disabled, setDisabled] = useState(false);
  const flipAnimation = useRef(new Animated.Value(0)).current;
  const [showExample, setShowExample] = useState(false);

  // FUNÇÃO DE VOZ MELHORADA
  const speak = async (text: string) => {
    try {
      const isSpeaking = await Speech.isSpeakingAsync();
      if (isSpeaking) {
        await Speech.stop();
      }
      
      console.log("Falando:", text); // Debug para ver se a função é chamada
      
      Speech.speak(text, {
        language: 'en-US',
        pitch: 1,
        rate: 0.8, // Aumentei um pouco a velocidade para soar mais natural
        onError: (e) => console.log("Erro no Speech:", e)
      });
    } catch (error) {
      console.log("Erro ao inicializar voz:", error);
    }
  };

  useEffect(() => {
    if (showExample) {
      // Pequeno delay para a animação de flip não "engasgar" o áudio
      const timer = setTimeout(() => speak(example), 500);
      return () => clearTimeout(timer);
    }
  }, [showExample, example]);

  const normalizeText = (text: string) => {
    return text
      .toLowerCase()
      .trim()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "");
  };

  const checkAnswer = () => {
    const userInput = normalizeText(input);
    const correctTranslation = normalizeText(translation);
    const isCorrect = userInput === correctTranslation;
    
    setStatus(isCorrect);
    setDisabled(true);
    
    if (isCorrect) onCorrect();
    else if (onIncorrect) onIncorrect();
    
    flipCard();
  };

  const flipCard = () => {
    Animated.timing(flipAnimation, {
      toValue: 1,
      duration: 800,
      useNativeDriver: true,
    }).start(() => {
      setShowExample(true);
    });
  };

  const rotateY = flipAnimation.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '360deg'],
  });

  return (
    <View style={styles.container}>
      <Animated.View style={[
        styles.card, 
        { transform: [{ rotateY }] },
        status === true && styles.correctCard, 
        status === false && styles.wrongCard
      ]}>
        <View style={styles.cardContent}>
          {status !== null ? (
            <View style={styles.resultContainer}>
              <Text style={status ? styles.correctText : styles.wrongText}>
                {translation}
              </Text>
              
              {showExample && (
                <View style={styles.exampleContainer}>
                  <View style={styles.exampleHeader}>
                    <Text style={styles.exampleTitle}>Exemplo Prático</Text>
                    <TouchableOpacity 
                      onPress={() => speak(example)}
                      style={styles.audioExampleButton}
                    >
                      <Text style={{fontSize: 18}}>🔊</Text>
                    </TouchableOpacity>
                  </View>
                  <Text style={styles.exampleText}>{example}</Text>
                </View>
              )}
            </View>
          ) : (
            <>
              <View style={styles.wordSection}>
                <Text style={styles.word}>{word}</Text>
                <TouchableOpacity 
                  style={styles.audioButton} 
                  onPress={() => speak(word)}
                >
                  <Text style={{marginRight: 8}}>🔊</Text>
                  <Text style={styles.audioButtonText}>Ouvir Pronúncia</Text>
                </TouchableOpacity>
              </View>
              
              <View style={styles.inputSection}>
                <TextInput
                  ref={inputRef}
                  style={styles.input}
                  placeholder="Digite a tradução..."
                  placeholderTextColor="#999"
                  value={input}
                  onChangeText={setInput}
                  editable={!disabled}
                  autoFocus={true}
                  autoCapitalize="none"
                />
              </View>
              
              <TouchableOpacity 
                style={[styles.button, input.length === 0 && { opacity: 0.6 }]} 
                onPress={checkAnswer} 
                disabled={disabled || input.length === 0}
              >
                <Text style={styles.buttonText}>Verificar Resposta</Text>
              </TouchableOpacity>
            </>
          )}
        </View>
      </Animated.View>
    </View>
  );
};

// ... Mantenha seus estilos originais que estão perfeitos ...
const styles = StyleSheet.create({
  container: { alignItems: 'center', justifyContent: 'center', width: '100%' },
  card: { backgroundColor: '#2A2A3A', padding: 25, borderRadius: 16, width: 350, height: 480, justifyContent: 'center', elevation: 8 },
  cardContent: { alignItems: 'center', width: '100%', height: '100%' },
  wordSection: { alignItems: 'center', marginBottom: 30, width: '100%', flex: 1, justifyContent: 'center' },
  word: { fontSize: 32, fontWeight: 'bold', color: '#FFF', textAlign: 'center', marginBottom: 20 },
  audioButton: { backgroundColor: '#4A4A6A', paddingVertical: 12, paddingHorizontal: 20, borderRadius: 8, flexDirection: 'row', alignItems: 'center' },
  audioButtonText: { color: '#FFF', fontWeight: '600' },
  inputSection: { width: '100%', marginBottom: 25 },
  input: { backgroundColor: '#3A3A4A', borderWidth: 1, borderColor: '#4A4A6A', borderRadius: 8, padding: 15, color: '#FFF', fontSize: 18, textAlign: 'center' },
  button: { backgroundColor: '#00A86B', paddingVertical: 16, borderRadius: 12, alignItems: 'center', width: '100%' },
  buttonText: { color: '#FFF', fontWeight: 'bold', fontSize: 16 },
  resultContainer: { alignItems: 'center', justifyContent: 'center', width: '100%', height: '100%' },
  correctText: { fontSize: 28, color: '#4CAF50', fontWeight: 'bold', marginBottom: 20 },
  wrongText: { fontSize: 28, color: '#F44336', fontWeight: 'bold', marginBottom: 20 },
  exampleContainer: { backgroundColor: '#3A3A4A', padding: 20, borderRadius: 16, width: '100%', borderWidth: 2, borderColor: '#00A86B' },
  exampleHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 },
  exampleTitle: { color: '#00A86B', fontWeight: 'bold', fontSize: 16 },
  exampleText: { color: '#FFF', fontSize: 16, lineHeight: 24 },
  audioExampleButton: { backgroundColor: '#00A86B', padding: 8, borderRadius: 50 },
  correctCard: { backgroundColor: '#1B3A1E', borderColor: '#4CAF50', borderWidth: 2 },
  wrongCard: { backgroundColor: '#3A1B1B', borderColor: '#F44336', borderWidth: 2 },
});

export default WordCard;