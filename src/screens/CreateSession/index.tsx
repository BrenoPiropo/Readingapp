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
import { requestError } from '../../services/latestRequest';
import { parsePage } from '../../services/readingRules';
import { SessionSubmission } from '../../services/sessionSubmission';

export function CreateSessionScreen() {
  const { bookId, totalPages } = useLocalSearchParams();
  const router = useRouter();
  
  const [startPage, setStartPage] = useState('');
  const [endPage, setEndPage] = useState('');
  const [loading, setLoading] = useState(false);
  const saving = useRef(false);
  const submission = useRef(new SessionSubmission()).current;

  const handleSaveSession = async () => {
    if (saving.current) return;
    const start = parsePage(startPage);
    const end = parsePage(endPage);
    const total = parsePage(totalPages);
    const id = parsePage(bookId);
    if (id === null || total === null) {
      Alert.alert('Livro inválido', 'Volte aos detalhes e confira o total de páginas.');
      return;
    }
    if (start === null || end === null || end < start || end > total) {
      Alert.alert('Intervalo inválido', 'Informe páginas inteiras de 1 a ' + total + ', com a final maior ou igual à inicial.');
      return;
    }
    saving.current = true;
    setLoading(true);
    try {
      const saved = await submission.submit(id, start, end,
        (payload, key) => api.post('/sessions', payload, { headers: { 'Idempotency-Key': key } }));
      if (!saved) return;

      Alert.alert("Sucesso!", "Sessão registrada com sucesso.");
      router.replace('/');
    } catch (error: any) {

      Alert.alert("Erro ao salvar", requestError(error));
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