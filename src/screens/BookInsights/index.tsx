import React, { useState, useCallback } from 'react';
import { 
  View, 
  Text, 
  TouchableOpacity, 
  FlatList, 
  ActivityIndicator, 
  Alert,
  StatusBar,
  Modal, 
  ScrollView,
  TextInput
} from 'react-native';
import { useLocalSearchParams, useRouter, useFocusEffect } from 'expo-router';
import api from '../../services/api';
import { styles } from './styles';

interface Insight {
  id: number;
  content: string;
  createdAt: string;
  page?: number;
}

export function BookInsightsScreen() {
  const { bookId } = useLocalSearchParams();
  const router = useRouter();
  
  const [insights, setInsights] = useState<Insight[]>([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);

  // Estados do Modal
  const [modalVisible, setModalVisible] = useState(false);
  const [selectedInsight, setSelectedInsight] = useState<Insight | null>(null);

  // Estados de Edição
  const [isEditing, setIsEditing] = useState(false);
  const [editedContent, setEditedContent] = useState('');

  const fetchInsights = async () => {
    try {
      const response = await api.get(`/books/${bookId}`);
      const reversedInsights = response.data.insights ? [...response.data.insights].reverse() : [];
      setInsights(reversedInsights);
    } catch (error) {
      console.error(error);
      Alert.alert("Erro", "Falha ao carregar os insights.");
    } finally {
      setLoading(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      fetchInsights();
    }, [bookId])
  );

  // ================= FUNÇÕES DO MODAL =================
  const handleOpenInsight = (insight: Insight) => {
    setSelectedInsight(insight);
    setEditedContent(insight.content); // Prepara o texto para uma possível edição
    setIsEditing(false);
    setModalVisible(true);
  };

  const handleCloseModal = () => {
    if (isEditing) {
      Alert.alert("Cancelar", "Deseja descartar as alterações?", [
        { text: "Não", style: "cancel" },
        { text: "Sim", style: "destructive", onPress: () => forceClose() }
      ]);
    } else {
      forceClose();
    }
  };

  const forceClose = () => {
    setModalVisible(false);
    setSelectedInsight(null);
    setIsEditing(false);
  };

  // ================= DELETAR =================
  const handleDeleteInsight = () => {
    Alert.alert("Excluir Insight", "Tem certeza que deseja apagar esta anotação para sempre?", [
      { text: "Cancelar", style: "cancel" },
      { 
        text: "Excluir", 
        style: "destructive", 
        onPress: async () => {
          setActionLoading(true);
          try {
            await api.delete(`/insights/${selectedInsight?.id}`);
            forceClose();
            fetchInsights(); // Atualiza a lista
          } catch (error) {
            Alert.alert("Erro", "Não foi possível excluir a anotação.");
          } finally {
            setActionLoading(false);
          }
        }
      }
    ]);
  };

  // ================= SALVAR EDIÇÃO =================
  const handleSaveEdit = async () => {
    if (editedContent.trim().length < 3) {
      Alert.alert("Aviso", "A anotação deve ter pelo menos 3 caracteres.");
      return;
    }

    setActionLoading(true);
    try {
      // Supondo que a sua rota de atualização do NestJS seja PATCH /insights/:id
      await api.patch(`/insights/${selectedInsight?.id}`, {
        content: editedContent.trim()
      });
      
      // Atualiza o estado local para refletir no modal imediatamente
      if (selectedInsight) {
        setSelectedInsight({ ...selectedInsight, content: editedContent.trim() });
      }
      
      setIsEditing(false);
      fetchInsights(); // Atualiza a lista de fundo
    } catch (error) {
      Alert.alert("Erro", "Não foi possível salvar as alterações.");
    } finally {
      setActionLoading(false);
    }
  };

  if (loading) {
    return (
      <View style={styles.loadingCenter}>
        <ActivityIndicator size="large" color="#38BDF8" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#0B0F1A" />
      
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={{ padding: 8 }}>
          <Text style={styles.backText}>← Voltar</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Todos os Insights</Text>
        <View style={{ width: 40 }} />
      </View>

      {/* Lista de Insights */}
      <FlatList
        data={insights}
        keyExtractor={(item) => String(item.id)}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        renderItem={({ item }) => (
          <TouchableOpacity 
            style={styles.insightCard} 
            activeOpacity={0.7}
            onPress={() => handleOpenInsight(item)}
          >
            <View style={styles.insightIndicator} />
            <View style={{ flex: 1 }}>
              <Text style={styles.insightContent} numberOfLines={3}>
                "{item.content}"
              </Text>
              <View style={styles.insightFooter}>
                <Text style={styles.insightDate}>
                  {item.createdAt ? new Date(item.createdAt).toLocaleDateString('pt-BR') : ''}
                </Text>
                {item.page && (
                  <Text style={styles.insightPage}>Pág. {item.page}</Text>
                )}
              </View>
            </View>
          </TouchableOpacity>
        )}
        ListEmptyComponent={
          <Text style={styles.emptyText}>Você não tem nenhum insight registrado.</Text>
        }
      />

      {/* ================= MODAL DO INSIGHT ================= */}
      <Modal
        animationType="fade"
        transparent={true}
        visible={modalVisible}
        onRequestClose={handleCloseModal}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>
                {isEditing ? "Editar Anotação" : "Detalhe da Anotação"}
              </Text>
              <TouchableOpacity onPress={handleCloseModal} disabled={actionLoading}>
                <Text style={styles.closeIcon}>✕</Text>
              </TouchableOpacity>
            </View>

            <ScrollView style={styles.modalScroll} showsVerticalScrollIndicator={false}>
              {isEditing ? (
                <TextInput
                  style={styles.editInput}
                  multiline
                  autoFocus
                  value={editedContent}
                  onChangeText={setEditedContent}
                />
              ) : (
                <Text style={styles.modalText}>"{selectedInsight?.content}"</Text>
              )}
            </ScrollView>

            <View style={styles.modalFooter}>
              <Text style={styles.modalDate}>
                {selectedInsight?.createdAt ? new Date(selectedInsight.createdAt).toLocaleDateString('pt-BR') : ''}
              </Text>
              {selectedInsight?.page && (
                <Text style={styles.insightPage}>Pág. {selectedInsight.page}</Text>
              )}
            </View>

            {/* BARRA DE AÇÕES (BOTOES MUDAM SE ESTIVER EDITANDO) */}
            <View style={styles.actionButtonsContainer}>
              {isEditing ? (
                <>
                  <TouchableOpacity 
                    style={[styles.actionBtn, styles.cancelBtn]} 
                    onPress={() => setIsEditing(false)}
                    disabled={actionLoading}
                  >
                    <Text style={styles.cancelBtnText}>Cancelar</Text>
                  </TouchableOpacity>
                  <TouchableOpacity 
                    style={[styles.actionBtn, styles.saveBtn]} 
                    onPress={handleSaveEdit}
                    disabled={actionLoading}
                  >
                    {actionLoading ? (
                      <ActivityIndicator color="#FFF" size="small" />
                    ) : (
                      <Text style={styles.saveBtnText}>Salvar</Text>
                    )}
                  </TouchableOpacity>
                </>
              ) : (
                <>
                  <TouchableOpacity 
                    style={[styles.actionBtn, styles.deleteBtn]} 
                    onPress={handleDeleteInsight}
                    disabled={actionLoading}
                  >
                    <Text style={styles.deleteBtnText}>Excluir</Text>
                  </TouchableOpacity>
                  <TouchableOpacity 
                    style={[styles.actionBtn, styles.editBtn]} 
                    onPress={() => setIsEditing(true)}
                    disabled={actionLoading}
                  >
                    <Text style={styles.editBtnText}>Editar</Text>
                  </TouchableOpacity>
                </>
              )}
            </View>

          </View>
        </View>
      </Modal>
    </View>
  );
}