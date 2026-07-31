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
import { registerReading } from '../../services/streakService';

export function CreateSessionScreen() {
  const { bookId } = useLocalSearchParams();
  const router = useRouter();
  
  const [startPage, setStartPage] = useState('');
  const [endPage, setEndPage] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSaveSession = async () => {
    const start = parseInt(startPage, 10);
    const end = parseInt(endPage, 10);
    if (isNaN(start) || isNaN(end)) {
      Alert.alert("Campos vazios", "Preencha as páginas de início e fim.");
      return;
    }

    if (end <= start) {
      Alert.alert("Sequência inválida", "A página final deve ser maior que a inicial.");
      return;
    }

    setLoading(true);
    try {
      // FORMATAÇÃO DA DATA PARA O MYSQL (YYYY-MM-DD)
      const result = await registerReading();
      if (result.isNewRecord) Alert.alert('🏆 Novo Recorde!', `${result.streak} dias!`);
      const today = new Date();
      const formattedDate = today.toISOString().split('T')[0]; // Pega apenas '2026-03-19'

      const payload = {
        bookId: Number(bookId),
        startPage: start,
        endPage: end,
        durationMinutes: 0,
        readAt: formattedDate // Agora enviamos no formato que o MySQL aceita
      };

      await api.post('/sessions', payload);

      Alert.alert("Sucesso!", "Sessão registrada com sucesso.");
      router.replace('/(tabs)'); 
    } catch (error: any) {
      console.log("Erro detalhado do Backend:", error.response?.data);
      Alert.alert("Erro ao salvar", "O servidor rejeitou os dados. Verifique o console.");
    } finally {
      setLoading(false);
    }
  };

  return (
    
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" />
      <KeyboardAvoidingView 
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={{ flex: 1 }}
      >
        <ScrollView contentContainerStyle={{ flexGrow: 1 }}>
          <View style={styles.content}>
            
            <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
              <Text style={{ color: '#007AFF', fontSize: 16, fontWeight: '600' }}>✕ Cancelar</Text>
            </TouchableOpacity>

            <View style={styles.header}>
              <Text style={styles.title}>Nova Sessão</Text>
              <Text style={styles.subtitle}>Onde você parou na leitura hoje?</Text>
            </View>

            <View style={styles.form}>
              <View style={styles.row}>
                <View style={styles.inputGroup}>
                  <Text style={styles.label}>Página Inicial</Text>
                  <TextInput 
                    style={styles.input}
                    placeholder="Início"
                    keyboardType="numeric"
                    value={startPage}
                    onChangeText={setStartPage}
                  />
                </View>

                <View style={styles.inputGroup}>
                  <Text style={styles.label}>Página Final</Text>
                  <TextInput 
                    style={styles.input}
                    placeholder="Fim"
                    keyboardType="numeric"
                    value={endPage}
                    onChangeText={setEndPage}
                  />
                </View>
              </View>

              <TouchableOpacity 
                style={[styles.saveButton, loading && { opacity: 0.7 }]} 
                onPress={handleSaveSession}
                disabled={loading}
              >
                {loading ? (
                  <ActivityIndicator color="#FFF" />
                ) : (
                  <Text style={styles.saveButtonText}>Salvar Sessão</Text>
                )}
              </TouchableOpacity>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}