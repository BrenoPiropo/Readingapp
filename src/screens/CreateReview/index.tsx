import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, Alert, ActivityIndicator, ScrollView } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import api from '../../services/api';
import { styles } from './styles';

export function CreateReviewScreen() {
  const { bookId } = useLocalSearchParams();
  const router = useRouter();
  
  const [rating, setRating] = useState(0);
  // 1. Mudamos de 'comment' para 'content' para bater com o DTO
  const [content, setContent] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSaveReview = async () => {
    // Validação de nota
    if (rating === 0) {
      Alert.alert("Aviso", "Por favor, selecione uma nota de 1 a 5 estrelas.");
      return;
    }

    // 2. Nova validação: O texto precisa ter no mínimo 10 caracteres
    if (content.trim().length < 10) {
      Alert.alert("Aviso", "Sua resenha deve ter pelo menos 10 caracteres.");
      return;
    }

    setLoading(true);
    try {
      // 3. Enviando 'content' com o nome exato que o NestJS pede
      await api.post('/reviews', {
        bookId: Number(bookId),
        rating: rating,
        content: content.trim(),
      });

      Alert.alert("Sucesso", "Sua avaliação foi publicada!");
      router.back();
    } catch (error: any) {
      // Melhorando a captura de erro para o alerta
      const serverMessage = error.response?.data?.message;
      const displayMessage = Array.isArray(serverMessage) ? serverMessage[0] : serverMessage;
      
      Alert.alert("Erro ao Salvar", displayMessage || "Você já avaliou este livro ou ocorreu um erro de conexão.");
      console.log("ERRO NESTJS:", error.response?.data);
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.content}>
        <TouchableOpacity onPress={() => router.back()} style={{ marginBottom: 20 }}>
          <Text style={{ color: '#38BDF8', fontSize: 16 }}>✕ Cancelar</Text>
        </TouchableOpacity>

        <View style={styles.header}>
          <Text style={styles.title}>Avaliação</Text>
          <Text style={styles.subtitle}>O que você achou desta leitura?</Text>
        </View>

        <Text style={styles.label}>Sua nota</Text>
        <View style={styles.ratingContainer}>
          {[1, 2, 3, 4, 5].map((star) => (
            <TouchableOpacity key={star} onPress={() => setRating(star)}>
              <Text style={[styles.star, { opacity: star <= rating ? 1 : 0.3 }]}>
                ⭐
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        <View style={styles.inputGroup}>
          {/* Atualizamos o label para instruir o usuário */}
          <Text style={styles.label}>Resenha (Mín. 10 caracteres)</Text>
          <TextInput 
            style={styles.textArea}
            placeholder="Escreva sua opinião detalhada sobre o livro..."
            placeholderTextColor="#64748B"
            multiline
            value={content}
            onChangeText={setContent}
          />
        </View>

        <TouchableOpacity 
          style={[styles.saveButton, loading && { opacity: 0.7 }]} 
          onPress={handleSaveReview}
          disabled={loading}
        >
          {loading ? <ActivityIndicator color="#FFF" /> : <Text style={styles.saveButtonText}>Publicar Review</Text>}
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}