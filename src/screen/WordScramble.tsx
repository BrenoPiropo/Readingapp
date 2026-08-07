// src/screen/WordScramble.tsx
import React, { useState, useEffect } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  TouchableOpacity, 
  ScrollView, 
  Alert 
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, SHADOWS } from '../styles/theme';
import { useScore } from '../context/ScoreContext';
import wordDictionary from '../components/lista';
import api from '../service/api';
import AsyncStorage from '@react-native-async-storage/async-storage';
import ScreenWrapper from '../components/ScreenWrapper';

interface Tile {
  id: number;
  letter: string;
}

const WordScramble = () => {
  const router = useRouter();
  const { addScore, addGlobalScore } = useScore();
  
  const [currentWordObj, setCurrentWordObj] = useState({ key: 'ENGLISH', result: 'Inglês' });
  const [scrambledTiles, setScrambledTiles] = useState<Tile[]>([]);
  const [selectedTiles, setSelectedTiles] = useState<Tile[]>([]);
  const [feedback, setFeedback] = useState<'idle' | 'correct' | 'wrong'>('idle');
  const [userId, setUserId] = useState<number | null>(null);

  const loadUser = async () => {
    try {
      const savedId = await AsyncStorage.getItem('@Minerva:userId');
      if (savedId) setUserId(parseInt(savedId));
    } catch (e) {}
  };

  const setupNextWord = () => {
    const random = wordDictionary[Math.floor(Math.random() * wordDictionary.length)];
    const wordClean = random.key.toUpperCase().replace(/[^A-Z]/g, '');
    
    // Scramble letters
    const tiles: Tile[] = wordClean.split('').map((char, index) => ({ id: index, letter: char }));
    
    let shuffled = [...tiles];
    while (shuffled.map(t => t.letter).join('') === wordClean && wordClean.length > 1) {
      shuffled.sort(() => Math.random() - 0.5);
    }

    setCurrentWordObj({ key: random.key, result: random.result });
    setScrambledTiles(shuffled);
    setSelectedTiles([]);
    setFeedback('idle');
  };

  useEffect(() => {
    loadUser();
    setupNextWord();
  }, []);

  const handleTilePress = (tile: Tile) => {
    if (selectedTiles.find(t => t.id === tile.id)) {
      // Remove from selected
      setSelectedTiles(prev => prev.filter(t => t.id !== tile.id));
    } else {
      // Add to selected
      setSelectedTiles(prev => [...prev, tile]);
    }
  };

  const checkAnswer = async () => {
    const formedWord = selectedTiles.map(t => t.letter).join('').toLowerCase();
    const targetWord = currentWordObj.key.toLowerCase().replace(/[^a-z]/g, '');

    if (formedWord === targetWord) {
      setFeedback('correct');
      addScore();
      addGlobalScore();

      if (userId) {
        try {
          await api.post('/status/registrar', {
            id_usuario: userId,
            id_word: 1,
            tipo: 'acerto'
          });
        } catch (e) {}
      }

      setTimeout(() => {
        setupNextWord();
      }, 1200);
    } else {
      setFeedback('wrong');
      setTimeout(() => setFeedback('idle'), 1500);
    }
  };

  return (
    <ScreenWrapper>
      <View style={styles.header}>
        <TouchableOpacity style={styles.backBtn} onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={24} color={COLORS.text} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Embaralhar Palavras 🧩</Text>
        <View style={{ width: 24 }} />
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent}>
        <Text style={styles.instruction}>Ordene as letras para formar a palavra em inglês!</Text>

        {/* Translation Hint Card */}
        <View style={styles.hintCard}>
          <Text style={styles.hintLabel}>TRADUÇÃO EM PORTUGUÊS</Text>
          <Text style={styles.hintText}>{currentWordObj.result}</Text>
        </View>

        {/* Selected Letter Slots */}
        <View style={[
          styles.slotsArea,
          feedback === 'correct' && styles.slotsCorrect,
          feedback === 'wrong' && styles.slotsWrong,
        ]}>
          {selectedTiles.length === 0 ? (
            <Text style={styles.emptySlotText}>Toque nas letras abaixo...</Text>
          ) : (
            selectedTiles.map((tile) => (
              <TouchableOpacity 
                key={tile.id} 
                style={styles.selectedTile} 
                onPress={() => handleTilePress(tile)}
              >
                <Text style={styles.tileText}>{tile.letter}</Text>
              </TouchableOpacity>
            ))
          )}
        </View>

        {/* Available Scrambled Tiles */}
        <View style={styles.tilesContainer}>
          {scrambledTiles.map((tile) => {
            const isUsed = Boolean(selectedTiles.find(t => t.id === tile.id));

            return (
              <TouchableOpacity
                key={tile.id}
                style={[styles.tile, isUsed && styles.tileDisabled]}
                onPress={() => !isUsed && handleTilePress(tile)}
                disabled={isUsed}
              >
                <Text style={[styles.tileText, isUsed && styles.tileTextDisabled]}>
                  {tile.letter}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        {/* Buttons */}
        <View style={styles.actionsRow}>
          <TouchableOpacity 
            style={styles.clearBtn} 
            onPress={() => setSelectedTiles([])}
          >
            <Text style={styles.clearBtnText}>LIMPAR</Text>
          </TouchableOpacity>

          <TouchableOpacity 
            style={[styles.checkBtn, selectedTiles.length === 0 && { opacity: 0.5 }]}
            onPress={checkAnswer}
            disabled={selectedTiles.length === 0 || feedback === 'correct'}
          >
            <Text style={styles.checkBtnText}>
              {feedback === 'correct' ? 'CORRETO! 🎉' : 'VERIFICAR'}
            </Text>
          </TouchableOpacity>
        </View>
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
  instruction: { color: COLORS.textSecondary, fontSize: 14, textAlign: 'center', marginBottom: 20 },
  hintCard: {
    backgroundColor: COLORS.cardBackgroundTransparent,
    padding: 20,
    borderRadius: 20,
    width: '100%',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: 24,
    ...SHADOWS.card,
  },
  hintLabel: { color: COLORS.secondary, fontSize: 11, fontWeight: 'bold', letterSpacing: 1, marginBottom: 4 },
  hintText: { color: COLORS.text, fontSize: 24, fontWeight: '900' },
  slotsArea: {
    minHeight: 70,
    width: '100%',
    backgroundColor: COLORS.surface,
    borderRadius: 20,
    borderWidth: 2,
    borderColor: COLORS.border,
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 10,
    marginBottom: 30,
  },
  slotsCorrect: { borderColor: COLORS.success, backgroundColor: 'rgba(0, 255, 157, 0.1)' },
  slotsWrong: { borderColor: COLORS.danger, backgroundColor: 'rgba(255, 56, 92, 0.1)' },
  emptySlotText: { color: COLORS.textMuted, fontSize: 14, fontStyle: 'italic' },
  selectedTile: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 14,
    margin: 4,
    ...SHADOWS.glowPrimary,
  },
  tilesContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    width: '100%',
    marginBottom: 30,
  },
  tile: {
    backgroundColor: COLORS.surfaceLight,
    paddingHorizontal: 18,
    paddingVertical: 14,
    borderRadius: 16,
    margin: 6,
    borderWidth: 1,
    borderColor: COLORS.borderGlow,
    ...SHADOWS.card,
  },
  tileDisabled: {
    backgroundColor: 'rgba(255,255,255,0.05)',
    borderColor: 'transparent',
    elevation: 0,
  },
  tileText: { color: COLORS.text, fontSize: 20, fontWeight: 'bold' },
  tileTextDisabled: { color: COLORS.textMuted, opacity: 0.3 },
  actionsRow: { flexDirection: 'row', width: '100%', justifyContent: 'space-between' },
  clearBtn: { 
    backgroundColor: COLORS.surface, 
    padding: 16, 
    borderRadius: 16, 
    width: '30%', 
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  clearBtnText: { color: COLORS.textSecondary, fontWeight: 'bold', fontSize: 13 },
  checkBtn: { 
    backgroundColor: COLORS.primary, 
    padding: 16, 
    borderRadius: 16, 
    width: '66%', 
    alignItems: 'center',
    ...SHADOWS.glowPrimary,
  },
  checkBtnText: { color: COLORS.text, fontWeight: 'bold', fontSize: 15, letterSpacing: 1 },
});

export default WordScramble;
