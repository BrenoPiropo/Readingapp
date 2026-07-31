import React, { useState } from 'react';
import { 
  View, 
  Text, 
  TextInput, 
  TouchableOpacity, 
  Alert, 
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StatusBar
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import api from '../../services/api';
import { styles } from './styles';

export function CreateInsightScreen() {
  // Recebe o bookId (obrigatório) e o sessionId (opcional) vindos da tela de Detalhes
  const { bookId, sessionId } = useLocalSearchParams(); 
  const router = useRouter();
  
  const [content, setContent] = useState('');
  const [page, setPage] = useState(''); 
  const [loading, setLoading] = useState(false);

  const handleSaveInsight = async () => {
    // 1. Validação com base no seu backend (mínimo de 3 caracteres)
    if (content.trim().length < 3) {
      Alert.alert("Aviso", "O insight deve ter pelo menos 3 caracteres.");
      return;
    }

    const pageNumber = Number(page);

    setLoading(true);
    try {
      // 2. Payload Dinâmico: A mágica acontece aqui! 
      // Ele só adiciona 'sessionId' e 'page' no objeto se eles realmente existirem e forem válidos.
      await api.post('/insights', {
        bookId: Number(bookId),
        ...(sessionId && !isNaN(Number(sessionId)) ? { sessionId: Number(sessionId) } : {}),
        ...(pageNumber > 0 ? { page: pageNumber } : {}),
        content: content.trim()
      });

      Alert.alert("Sucesso", "Insight salvo com sucesso!");
      router.back();
    } catch (error: any) {
      console.error("ERRO NESTJS:", error.response?.data);
      const serverMessage = error.response?.data?.message;
      const displayMessage = Array.isArray(serverMessage) ? serverMessage[0] : serverMessage;
      Alert.alert("Erro ao salvar", displayMessage || "Verifique sua conexão e tente novamente.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#0B0F1A" />
      <KeyboardAvoidingView 
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={{ flex: 1 }}
      >
        <ScrollView contentContainerStyle={{ flexGrow: 1 }} keyboardShouldPersistTaps="handled">
          <View style={styles.content}>
            
            <TouchableOpacity onPress={() => router.back()} style={{ marginBottom: 20 }}>
              <Text style={{ color: '#38BDF8', fontSize: 16, fontWeight: '600' }}>✕ Cancelar</Text>
            </TouchableOpacity>

            <View style={styles.header}>
              <Text style={styles.title}>Novo Insight</Text>
              <Text style={styles.subtitle}>Anote uma frase marcante ou um pensamento.</Text>
            </View>

            {/* CAMPO AGORA É DE FATO OPCIONAL */}
            <View style={{ marginBottom: 16 }}>
              <Text style={styles.label}>Página de referência (Opcional)</Text>
              <TextInput 
                style={[styles.textArea, { height: 60 }]} 
                placeholder="Ex: 42"
                placeholderTextColor="#64748B"
                keyboardType="numeric"
                value={page}
                onChangeText={setPage}
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>Sua anotação</Text>
              <TextInput 
                style={styles.textArea}
                placeholder="O que você aprendeu?"
                placeholderTextColor="#64748B"
                multiline
                numberOfLines={8}
                value={content}
                onChangeText={setContent}
                textAlignVertical="top"
              />
            </View>

            <TouchableOpacity 
              style={[styles.saveButton, loading && { opacity: 0.7 }]} 
              onPress={handleSaveInsight}
              disabled={loading}
            >
              {loading ? (
                <ActivityIndicator color="#FFF" />
              ) : (
                <Text style={styles.saveButtonText}>Salvar Insight</Text>
              )}
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}