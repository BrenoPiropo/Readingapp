// src/screen/AiTutor.tsx
import React, { useState, useRef } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  TextInput, 
  TouchableOpacity, 
  FlatList, 
  SafeAreaView, 
  KeyboardAvoidingView, 
  Platform, 
  ActivityIndicator,
  Keyboard
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import * as Speech from 'expo-speech';
import { COLORS, SHADOWS } from '../styles/theme';
import { chatWithAiTutor, ChatMessage } from '../service/aiService';
import ScreenWrapper from '../components/ScreenWrapper';

import { useScore } from '../context/ScoreContext';

const AiTutor = () => {
  const router = useRouter();
  const { addGlobalScore, addScore } = useScore();
  const [inputText, setInputText] = useState('');
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: '1',
      sender: 'ai',
      text: "Hello! I'm Minerva, your AI English Tutor. How are you feeling today? Tell me something about your day!",
      translation: "Olá! Eu sou a Minerva, sua tutora de inglês com IA. Como você está se sentindo hoje? Me conte algo sobre o seu dia!",
      timestamp: new Date(),
    }
  ]);

  const flatListRef = useRef<FlatList>(null);

  const speakText = (text: string) => {
    try {
      Speech.stop();
      Speech.speak(text, { language: 'en-US', pitch: 1, rate: 0.85 });
    } catch (e) {
      console.log("Speech error:", e);
    }
  };

  const handleSend = async () => {
    if (!inputText.trim()) return;

    const userMsg: ChatMessage = {
      id: Date.now().toString(),
      sender: 'user',
      text: inputText.trim(),
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, userMsg]);
    const currentInput = inputText;
    setInputText('');
    setLoading(true);

    try {
      const response = await chatWithAiTutor(currentInput, messages);
      
      const aiMsg: ChatMessage = {
        id: (Date.now() + 1).toString(),
        sender: 'ai',
        text: response.reply,
        translation: response.translation,
        correction: response.correction,
        timestamp: new Date(),
      };

      setMessages((prev) => [...prev, aiMsg]);
      addScore();
      addGlobalScore();

      setTimeout(() => {
        speakText(response.reply);
      }, 400);

    } catch (error) {
      console.error("Erro no AI Tutor:", error);
    } finally {
      setLoading(false);
    }
  };

  const renderMessageItem = ({ item }: { item: ChatMessage }) => {
    const isUser = item.sender === 'user';

    return (
      <View style={[styles.messageWrapper, isUser ? styles.userWrapper : styles.aiWrapper]}>
        <View style={[styles.bubble, isUser ? styles.userBubble : styles.aiBubble]}>
          <Text style={[styles.messageText, isUser ? styles.userText : styles.aiText]}>
            {item.text}
          </Text>

          {!isUser && item.translation ? (
            <View style={styles.translationContainer}>
              <Text style={styles.translationText}>💡 {item.translation}</Text>
            </View>
          ) : null}

          {!isUser && item.correction ? (
            <View style={styles.correctionContainer}>
              <Text style={styles.correctionTitle}>✏️ Dica de Gramática:</Text>
              <Text style={styles.correctionText}>{item.correction}</Text>
            </View>
          ) : null}

          {!isUser ? (
            <TouchableOpacity style={styles.audioBubbleBtn} onPress={() => speakText(item.text)}>
              <Ionicons name="volume-medium" size={16} color={COLORS.secondary} />
              <Text style={styles.audioBubbleText}>Ouvir Resposta</Text>
            </TouchableOpacity>
          ) : null}
        </View>
      </View>
    );
  };

  const suggestionChips = [
    "Hi Minerva, let's practice!",
    "Can you ask me a question?",
    "How do I say 'obrigado'?",
  ];

  return (
    <ScreenWrapper>
      <KeyboardAvoidingView 
        behavior={Platform.OS === 'ios' ? 'padding' : undefined} 
        style={{ flex: 1 }}
      >
        {/* Top Header */}
        <View style={styles.header}>
          <TouchableOpacity style={styles.backBtn} onPress={() => router.back()}>
            <Ionicons name="arrow-back" size={24} color={COLORS.text} />
          </TouchableOpacity>

          <View style={styles.headerTitleContainer}>
            <Text style={styles.headerTitle}>AI Tutor Minerva 🤖</Text>
            <Text style={styles.headerSubtitle}>Pratique conversação em inglês</Text>
          </View>

          <View style={{ width: 24 }} />
        </View>

        {/* Message History */}
        <FlatList
          ref={flatListRef}
          data={messages}
          keyExtractor={(item) => item.id}
          renderItem={renderMessageItem}
          contentContainerStyle={styles.listContent}
          onContentSizeChange={() => flatListRef.current?.scrollToEnd({ animated: true })}
        />

        {/* Quick Suggestion Chips */}
        {messages.length < 3 && (
          <View style={styles.chipsRow}>
            {suggestionChips.map((chip, i) => (
              <TouchableOpacity key={i} style={styles.chip} onPress={() => setInputText(chip)}>
                <Text style={styles.chipText}>{chip}</Text>
              </TouchableOpacity>
            ))}
          </View>
        )}

        {/* Input Bar */}
        <View style={styles.inputBar}>
          <TextInput
            style={styles.textInput}
            placeholder="Escreva em inglês ou português..."
            placeholderTextColor={COLORS.textMuted}
            value={inputText}
            onChangeText={setInputText}
            onSubmitEditing={handleSend}
            returnKeyType="send"
          />

          <TouchableOpacity 
            style={[styles.sendBtn, (!inputText.trim() || loading) && { opacity: 0.5 }]} 
            onPress={handleSend}
            disabled={!inputText.trim() || loading}
          >
            {loading ? (
              <ActivityIndicator size="small" color="#FFF" />
            ) : (
              <Ionicons name="send" size={20} color="#FFF" />
            )}
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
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
  headerTitleContainer: { alignItems: 'center' },
  headerTitle: { color: COLORS.text, fontSize: 18, fontWeight: 'bold' },
  headerSubtitle: { color: COLORS.secondary, fontSize: 11 },
  listContent: { padding: 18, paddingBottom: 10 },
  messageWrapper: { marginBottom: 16, width: '100%' },
  userWrapper: { alignItems: 'flex-end' },
  aiWrapper: { alignItems: 'flex-start' },
  bubble: { 
    maxWidth: '85%', 
    padding: 16, 
    borderRadius: 20, 
    borderWidth: 1,
    ...SHADOWS.card
  },
  userBubble: { 
    backgroundColor: COLORS.primary, 
    borderColor: COLORS.primaryGlow,
    borderBottomRightRadius: 4,
  },
  aiBubble: { 
    backgroundColor: COLORS.surface, 
    borderColor: COLORS.border,
    borderBottomLeftRadius: 4,
  },
  messageText: { fontSize: 15, lineHeight: 22 },
  userText: { color: COLORS.text, fontWeight: '500' },
  aiText: { color: COLORS.text },
  translationContainer: { 
    marginTop: 10, 
    paddingTop: 10, 
    borderTopWidth: 1, 
    borderTopColor: COLORS.border 
  },
  translationText: { color: COLORS.textSecondary, fontSize: 13, fontStyle: 'italic' },
  correctionContainer: { 
    marginTop: 10, 
    backgroundColor: 'rgba(255, 184, 0, 0.1)', 
    padding: 10, 
    borderRadius: 10,
    borderWidth: 1,
    borderColor: COLORS.warning
  },
  correctionTitle: { color: COLORS.warning, fontSize: 11, fontWeight: 'bold', marginBottom: 2 },
  correctionText: { color: COLORS.text, fontSize: 12 },
  audioBubbleBtn: { flexDirection: 'row', alignItems: 'center', marginTop: 10 },
  audioBubbleText: { color: COLORS.secondary, fontSize: 12, fontWeight: 'bold', marginLeft: 4 },
  chipsRow: { flexDirection: 'row', flexWrap: 'wrap', paddingHorizontal: 16, marginBottom: 8 },
  chip: { 
    backgroundColor: COLORS.surface, 
    paddingHorizontal: 12, 
    paddingVertical: 6, 
    borderRadius: 14, 
    borderWidth: 1, 
    borderColor: COLORS.border,
    marginRight: 8,
    marginBottom: 6,
  },
  chipText: { color: COLORS.textSecondary, fontSize: 12 },
  inputBar: { 
    flexDirection: 'row', 
    alignItems: 'center', 
    padding: 14, 
    backgroundColor: COLORS.cardBackground,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },
  textInput: { 
    flex: 1, 
    backgroundColor: COLORS.surface, 
    color: COLORS.text, 
    paddingHorizontal: 16, 
    paddingVertical: 12, 
    borderRadius: 20, 
    borderWidth: 1, 
    borderColor: COLORS.border,
    fontSize: 15,
    marginRight: 10,
  },
  sendBtn: { 
    backgroundColor: COLORS.primary, 
    width: 46, 
    height: 46, 
    borderRadius: 23, 
    justifyContent: 'center', 
    alignItems: 'center',
    ...SHADOWS.glowPrimary,
  },
});

export default AiTutor;
