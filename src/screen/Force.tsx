// src/screen/Force.tsx
import React, { useState, useEffect } from 'react';
import { 
  View, 
  Text, 
  TouchableOpacity, 
  StyleSheet, 
  Alert, 
  ScrollView 
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useScore } from '../context/ScoreContext'; 
import Forcelist from '../components/ForceList'; 
import { COLORS, SHADOWS } from '../styles/theme';
import api from '../service/api';
import AsyncStorage from '@react-native-async-storage/async-storage';

import ScreenWrapper from '../components/ScreenWrapper';

const Force = () => {
  const [palavraOculta, setPalavraOculta] = useState<string[]>([]);
  const [tentativasRestantes, setTentativasRestantes] = useState(6);
  const [letrasErradas, setLetrasErradas] = useState<string[]>([]);
  const [letrasCorretas, setLetrasCorretas] = useState<string[]>([]);
  const [jogoTerminado, setJogoTerminado] = useState(false);
  const [palavra, setPalavra] = useState('');
  const [dica, setDica] = useState('');
  const [userId, setUserId] = useState<number | null>(null);

  const { addGlobalScore, totalScore, addScore, updateUserXp } = useScore();
  const router = useRouter();

  const loadUser = async () => {
    try {
      const savedId = await AsyncStorage.getItem('@Minerva:userId');
      if (savedId) setUserId(parseInt(savedId));
    } catch (e) {}
  };

  const escolherPalavra = () => {
    const item = Forcelist[Math.floor(Math.random() * Forcelist.length)];
    const wordUpper = item.palavra.toLowerCase();
    setPalavra(wordUpper);
    setDica(item.dica);
    setPalavraOculta(new Array(wordUpper.length).fill('_'));
    setTentativasRestantes(6);
    setLetrasErradas([]);
    setLetrasCorretas([]);
    setJogoTerminado(false);
  };

  useEffect(() => {
    loadUser();
    escolherPalavra();
  }, []);

  const tentarLetra = (letra: string) => {
    if (jogoTerminado || letrasCorretas.includes(letra) || letrasErradas.includes(letra)) return;

    if (palavra.includes(letra)) {
      const novasCorretas = [...letrasCorretas, letra];
      setLetrasCorretas(novasCorretas);
      
      const novaPalavraOculta = palavra.split('').map((char) => (novasCorretas.includes(char) ? char : '_'));
      setPalavraOculta(novaPalavraOculta);

      if (!novaPalavraOculta.includes('_')) {
        setJogoTerminado(true);
        addScore();
        addGlobalScore();
        updateUserXp(10);
        
        if (userId) {
          api.post('/status/registrar', { id_usuario: userId, id_word: 1, tipo: 'acerto' }).catch(() => {});
        }

        Alert.alert('🎉 Vitória!', `Você acertou a palavra: ${palavra.toUpperCase()}`);
      }
    } else {
      const novasErradas = [...letrasErradas, letra];
      setLetrasErradas(novasErradas);
      const restantes = tentativasRestantes - 1;
      setTentativasRestantes(restantes);

      if (restantes === 0) {
        setJogoTerminado(true);
        Alert.alert('Game Over 💀', `A palavra correta era: ${palavra.toUpperCase()}`);
      }
    }
  };

  const alphabet = 'abcdefghijklmnopqrstuvwxyz'.split('');

  return (
    <ScreenWrapper>
      <View style={styles.header}>
        <TouchableOpacity style={styles.backBtn} onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={24} color={COLORS.text} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Jogo da Forca 🕹️</Text>
        <View style={{ width: 24 }} />
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {/* Tip & Attempts Card */}
        <View style={styles.statsCard}>
          <Text style={styles.dicaLabel}>DICA:</Text>
          <Text style={styles.dicaText}>{dica}</Text>
          
          <View style={styles.attemptsRow}>
            <Text style={styles.attemptsLabel}>Tentativas restantes:</Text>
            <View style={styles.heartsRow}>
              {Array.from({ length: 6 }).map((_, i) => (
                <Ionicons 
                  key={i} 
                  name={i < tentativasRestantes ? "heart" : "heart-outline"} 
                  size={20} 
                  color={COLORS.danger} 
                  style={{ marginHorizontal: 2 }}
                />
              ))}
            </View>
          </View>
        </View>

        {/* Hidden Word Display */}
        <View style={styles.wordContainer}>
          <Text style={styles.wordDisplay}>
            {palavraOculta.join(' ').toUpperCase()}
          </Text>
        </View>

        {/* Digital On-Screen Keyboard */}
        <View style={styles.keyboard}>
          {alphabet.map((char) => {
            const isCorrect = letrasCorretas.includes(char);
            const isWrong = letrasErradas.includes(char);
            const isUsed = isCorrect || isWrong;

            return (
              <TouchableOpacity
                key={char}
                style={[
                  styles.keyBtn,
                  isCorrect && styles.keyCorrect,
                  isWrong && styles.keyWrong,
                  isUsed && styles.keyDisabled,
                ]}
                onPress={() => tentarLetra(char)}
                disabled={isUsed || jogoTerminado}
              >
                <Text style={[styles.keyText, isUsed && styles.keyTextDisabled]}>
                  {char.toUpperCase()}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        {/* Restart Button */}
        <TouchableOpacity style={styles.resetButton} onPress={escolherPalavra}>
          <Ionicons name="refresh" size={18} color="#FFF" style={{ marginRight: 8 }} />
          <Text style={styles.resetButtonText}>NOVA PALAVRA</Text>
        </TouchableOpacity>
      </ScrollView>
    </ScreenWrapper>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  header: { 
    flexDirection: 'row', 
    alignItems: 'center', 
    justifyContent: 'space-between', 
    paddingHorizontal: 20, 
    paddingVertical: 14,
    backgroundColor: COLORS.cardBackground,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  backBtn: { padding: 4 },
  headerTitle: { color: COLORS.text, fontSize: 18, fontWeight: 'bold' },
  scrollContent: { padding: 20, alignItems: 'center' },
  statsCard: {
    backgroundColor: COLORS.cardBackgroundTransparent,
    padding: 18,
    borderRadius: 20,
    width: '100%',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: 24,
    ...SHADOWS.card,
  },
  dicaLabel: { color: COLORS.warning, fontSize: 11, fontWeight: 'bold', letterSpacing: 1, marginBottom: 2 },
  dicaText: { color: COLORS.text, fontSize: 16, fontWeight: 'bold', textAlign: 'center', marginBottom: 14 },
  attemptsRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', width: '100%', paddingTop: 10, borderTopWidth: 1, borderTopColor: COLORS.border },
  attemptsLabel: { color: COLORS.textMuted, fontSize: 12, fontWeight: '600' },
  heartsRow: { flexDirection: 'row' },
  wordContainer: {
    backgroundColor: COLORS.surface,
    paddingVertical: 24,
    paddingHorizontal: 20,
    borderRadius: 20,
    width: '100%',
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: COLORS.border,
    marginBottom: 24,
  },
  wordDisplay: { fontSize: 32, fontWeight: '900', color: COLORS.secondary, letterSpacing: 8 },
  keyboard: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    width: '100%',
    marginBottom: 24,
  },
  keyBtn: {
    width: 38,
    height: 44,
    backgroundColor: COLORS.surfaceLight,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 10,
    margin: 4,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  keyCorrect: { backgroundColor: 'rgba(0, 255, 157, 0.25)', borderColor: COLORS.success },
  keyWrong: { backgroundColor: 'rgba(255, 56, 92, 0.25)', borderColor: COLORS.danger },
  keyDisabled: { opacity: 0.5 },
  keyText: { color: COLORS.text, fontWeight: 'bold', fontSize: 16 },
  keyTextDisabled: { color: COLORS.textMuted },
  resetButton: {
    backgroundColor: COLORS.primary,
    flexDirection: 'row',
    paddingVertical: 16,
    paddingHorizontal: 32,
    borderRadius: 16,
    alignItems: 'center',
    ...SHADOWS.glowPrimary,
  },
  resetButtonText: { color: COLORS.text, fontWeight: 'bold', fontSize: 14, letterSpacing: 1 },
});

export default Force;
