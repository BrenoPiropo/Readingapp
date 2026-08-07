// src/components/cards.tsx
import React, { useState, useRef, useEffect } from 'react';
import { View, Text, TextInput, StyleSheet, TouchableOpacity, Animated } from 'react-native';
import * as Speech from 'expo-speech';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, SHADOWS } from '../styles/theme';

interface WordCardProps {
  onCorrect: () => void;
  onIncorrect?: () => void;
  word: string;
  translation: string;
  example?: string;
}

const WordCard: React.FC<WordCardProps> = ({ onCorrect, onIncorrect, word, translation, example = '' }) => {
  const [input, setInput] = useState('');
  const inputRef = useRef<TextInput>(null);
  const [status, setStatus] = useState<boolean | null>(null);
  const [disabled, setDisabled] = useState(false);
  const flipAnimation = useRef(new Animated.Value(0)).current;
  const [showExample, setShowExample] = useState(false);

  const speak = async (text: string) => {
    if (!text) return;
    try {
      const isSpeaking = await Speech.isSpeakingAsync();
      if (isSpeaking) {
        await Speech.stop();
      }
      
      Speech.speak(text, {
        language: 'en-US',
        pitch: 1,
        rate: 0.8,
        onError: (e) => console.log("Erro no Speech:", e)
      });
    } catch (error) {
      console.log("Erro ao inicializar voz:", error);
    }
  };

  useEffect(() => {
    if (showExample && example) {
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

  const getTranslationVariations = (targetTranslation: string): string[] => {
    const normalized = normalizeText(targetTranslation);
    const results = new Set<string>();
    results.add(normalized);

    // Separar por barras, vírgulas ou "ou" / "or"
    const parts = normalized.split(/[\/,]|\bou\b|\bor\b/).map(s => s.trim()).filter(Boolean);
    parts.forEach(p => results.add(p));

    // Lidar com variações entre parênteses como "amigo(a)" ou "obrigado(a)"
    if (normalized.includes('(') && normalized.includes(')')) {
      const baseWithoutParens = normalized.replace(/\(.*?\)/g, '').trim();
      if (baseWithoutParens) results.add(baseWithoutParens);

      const genderSub = normalized.replace(/(\w+)\((a|o|s)\)/g, '$1$2').trim();
      if (genderSub) results.add(genderSub);

      const strippedParens = normalized.replace(/[\(\)]/g, '').trim();
      if (strippedParens) results.add(strippedParens);
    }

    parts.forEach(part => {
      if (part.includes('(') && part.includes(')')) {
        const base = part.replace(/\(.*?\)/g, '').trim();
        if (base) results.add(base);
        const sub = part.replace(/(\w+)\((a|o|s)\)/g, '$1$2').trim();
        if (sub) results.add(sub);
      }
    });

    return Array.from(results);
  };

  const isFlexibleTranslationMatch = (userInputRaw: string, targetTranslationRaw: string): boolean => {
    const userNorm = normalizeText(userInputRaw);
    if (!userNorm) return false;

    const variations = getTranslationVariations(targetTranslationRaw);
    return variations.some(v => v === userNorm);
  };

  const checkAnswer = () => {
    const isCorrect = isFlexibleTranslationMatch(input, translation);
    
    setStatus(isCorrect);
    setDisabled(true);
    
    if (isCorrect) onCorrect();
    else if (onIncorrect) onIncorrect();
    
    flipCard();
  };

  const flipCard = () => {
    Animated.timing(flipAnimation, {
      toValue: 1,
      duration: 700,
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
              <Ionicons 
                name={status ? "checkmark-circle" : "close-circle"} 
                size={54} 
                color={status ? COLORS.success : COLORS.danger} 
              />
              <Text style={styles.resultHeaderTitle}>
                {status ? "RESPOSTA CORRETA!" : "RESPOSTA INCORRETA"}
              </Text>
              
              <Text style={status ? styles.correctText : styles.wrongText}>
                {translation}
              </Text>
              
              {showExample && Boolean(example) && (
                <View style={styles.exampleContainer}>
                  <View style={styles.exampleHeader}>
                    <Text style={styles.exampleTitle}>Exemplo Prático</Text>
                    <TouchableOpacity 
                      onPress={() => speak(example)}
                      style={styles.audioExampleButton}
                    >
                      <Ionicons name="volume-medium" size={20} color={COLORS.text} />
                    </TouchableOpacity>
                  </View>
                  <Text style={styles.exampleText}>"{example}"</Text>
                </View>
              )}
            </View>
          ) : (
            <>
              <View style={styles.wordSection}>
                <Text style={styles.wordHeaderLabel}>PALAVRA EM INGLÊS</Text>
                <Text style={styles.word}>{word}</Text>
                <TouchableOpacity 
                  style={styles.audioButton} 
                  onPress={() => speak(word)}
                >
                  <Ionicons name="volume-high" size={20} color={COLORS.secondary} style={{ marginRight: 8 }} />
                  <Text style={styles.audioButtonText}>Ouvir Pronúncia</Text>
                </TouchableOpacity>
              </View>
              
              <View style={styles.inputSection}>
                <TextInput
                  ref={inputRef}
                  style={styles.input}
                  placeholder="Digite a tradução em português..."
                  placeholderTextColor={COLORS.textMuted}
                  value={input}
                  onChangeText={setInput}
                  editable={!disabled}
                  autoFocus={true}
                  autoCapitalize="none"
                />
              </View>
              
              <TouchableOpacity 
                style={[styles.button, input.trim().length === 0 && { opacity: 0.5 }]} 
                onPress={checkAnswer} 
                disabled={disabled || input.trim().length === 0}
              >
                <Text style={styles.buttonText}>VERIFICAR RESPOSTA</Text>
              </TouchableOpacity>
            </>
          )}
        </View>
      </Animated.View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { alignItems: 'center', justifyContent: 'center', width: '100%' },
  card: { 
    backgroundColor: COLORS.cardBackgroundTransparent, 
    padding: 24, 
    borderRadius: 24, 
    width: '100%', 
    maxWidth: 360, 
    height: 480, 
    justifyContent: 'center', 
    borderWidth: 1.5,
    borderColor: COLORS.border,
    ...SHADOWS.card,
  },
  cardContent: { alignItems: 'center', width: '100%', height: '100%', justifyContent: 'space-between' },
  wordSection: { alignItems: 'center', marginTop: 15, width: '100%', flex: 1, justifyContent: 'center' },
  wordHeaderLabel: { color: COLORS.textMuted, fontSize: 11, fontWeight: 'bold', letterSpacing: 1.5, marginBottom: 8 },
  word: { fontSize: 34, fontWeight: '900', color: COLORS.text, textAlign: 'center', marginBottom: 20, letterSpacing: 0.5 },
  audioButton: { 
    backgroundColor: COLORS.surface, 
    paddingVertical: 12, 
    paddingHorizontal: 20, 
    borderRadius: 14, 
    flexDirection: 'row', 
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  audioButtonText: { color: COLORS.secondary, fontWeight: 'bold', fontSize: 13 },
  inputSection: { width: '100%', marginBottom: 20 },
  input: { 
    backgroundColor: COLORS.surface, 
    borderWidth: 1, 
    borderColor: COLORS.border, 
    borderRadius: 16, 
    padding: 16, 
    color: COLORS.text, 
    fontSize: 16, 
    textAlign: 'center' 
  },
  button: { 
    backgroundColor: COLORS.primary, 
    paddingVertical: 16, 
    borderRadius: 16, 
    alignItems: 'center', 
    width: '100%',
    ...SHADOWS.glowPrimary,
  },
  buttonText: { color: COLORS.text, fontWeight: 'bold', fontSize: 15, letterSpacing: 1 },
  resultContainer: { alignItems: 'center', justifyContent: 'center', width: '100%', height: '100%', paddingVertical: 10 },
  resultHeaderTitle: { color: COLORS.textSecondary, fontSize: 12, fontWeight: 'bold', letterSpacing: 1.5, marginTop: 10, marginBottom: 5 },
  correctText: { fontSize: 28, color: COLORS.success, fontWeight: '900', textAlign: 'center', marginBottom: 15 },
  wrongText: { fontSize: 28, color: COLORS.danger, fontWeight: '900', textAlign: 'center', marginBottom: 15 },
  exampleContainer: { 
    backgroundColor: COLORS.surface, 
    padding: 18, 
    borderRadius: 18, 
    width: '100%', 
    borderWidth: 1.5, 
    borderColor: COLORS.borderSuccess,
    marginTop: 10,
  },
  exampleHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
  exampleTitle: { color: COLORS.success, fontWeight: 'bold', fontSize: 13 },
  exampleText: { color: COLORS.text, fontSize: 15, lineHeight: 22, fontStyle: 'italic' },
  audioExampleButton: { backgroundColor: COLORS.primary, padding: 8, borderRadius: 20 },
  correctCard: { backgroundColor: 'rgba(0, 255, 157, 0.08)', borderColor: COLORS.success, borderWidth: 2 },
  wrongCard: { backgroundColor: 'rgba(255, 56, 92, 0.08)', borderColor: COLORS.danger, borderWidth: 2 },
});

export default WordCard;