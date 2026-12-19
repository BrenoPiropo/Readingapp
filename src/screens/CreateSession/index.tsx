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
import { useSync } from '../../offline/SyncProvider';
import { styles } from './styles';
import { SafeAreaView } from 'react-native-safe-area-context';
import { backOrReplace,bookRoute } from '../../services/navigation';
import { requestError } from '../../services/latestRequest';
import { parsePage } from '../../services/readingRules';
import { SessionSubmission } from '../../services/sessionSubmission';

export function CreateSessionScreen() {
  const { bookId, totalPages } = useLocalSearchParams();
  const router = useRouter();
  const {enqueue}=useSync();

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
        (payload,key)=>enqueue({kind:'session',payload,key}));
      if (!saved) return;

      Alert.alert("Registro salvo no dispositivo", "A estante sera atualizada depois da sincronizacao.");
      backOrReplace(router,bookRoute(id));
    } catch (error: any) {

      Alert.alert("Erro ao salvar", requestError(error));
    } finally {
      saving.current = false;
      setLoading(false);
    }
  };

  return (

    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" />
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={{ flex: 1 }}
      >
        <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ flexGrow: 1 }}>
          <View style={styles.content}>

            <TouchableOpacity accessibilityRole="button" disabled={loading} accessibilityState={{disabled:loading}} onPress={() => backOrReplace(router,parsePage(bookId)!==null?bookRoute(parsePage(bookId)!):'/')} style={styles.backButton}>
              <Text style={{ color: '#38BDF8', fontSize: 16, fontWeight: '600' }}>✕ Cancelar</Text>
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
                    accessibilityLabel="Página inicial" editable={!loading} placeholderTextColor="#94A3B8"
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
                    accessibilityLabel="Página final" editable={!loading} placeholderTextColor="#94A3B8"
                    placeholder="Fim"
                    keyboardType="numeric"
                    value={endPage}
                    onChangeText={setEndPage}
                  />
                </View>
              </View>

              <TouchableOpacity
                accessibilityState={{disabled:loading,busy:loading}} accessibilityRole="button" style={[styles.saveButton, loading && { opacity: 0.7 }]}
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
    </SafeAreaView>
  );
}
