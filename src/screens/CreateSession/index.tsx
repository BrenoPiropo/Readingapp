import React, { useState, useRef } from 'react';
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
import { SessionSubmission } from '../../services/sessionSubmission';

export function CreateSessionScreen() {
  const { bookId } = useLocalSearchParams();
  const router = useRouter();
  
  const [startPage, setStartPage] = useState('');
  const [endPage, setEndPage] = useState('');
  const [loading, setLoading] = useState(false);
  const saving = useRef(false);
  const submission = useRef(new SessionSubmission()).current;

  const handleSaveSession = async () => {
    if (saving.current) return;
    const start = Number(startPage);
    const end = Number(endPage);
    if (!startPage.trim() || !endPage.trim() || !Number.isInteger(start) || !Number.isInteger(end) || start < 0 || end < 1) {
      Alert.alert("Campos vazios", "Preencha as páginas de início e fim.");
      return;
    }

    if (end < start) {
      Alert.alert("Sequência inválida", "A página final não pode ser menor que a inicial.");
      return;
    }

    saving.current = true;
    setLoading(true);
    try {
      const saved = await submission.submit(Number(bookId), start, end,
        (payload, key) => api.post('/sessions', payload, { headers: { 'Idempotency-Key': key } }));
      if (!saved) return;

      Alert.alert("Sucesso!", "Sessão registrada com sucesso.");
      router.replace('/');
    } catch (error: any) {
      console.log("Erro detalhado do Backend:", error.response?.data);
      Alert.alert("Erro ao salvar", "Não foi possível confirmar a sessão. Tente novamente com os mesmos dados.");
    } finally {
      saving.current = false;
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