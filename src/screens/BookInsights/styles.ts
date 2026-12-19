import { StyleSheet } from 'react-native';

export const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0B0F1A',
  },
  loadingCenter: {
    flex: 1,
    backgroundColor: '#0B0F1A',
    justifyContent: 'center',
    alignItems: 'center',
  },
  header: {
    flexDirection: 'row', flexWrap: 'wrap',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 12,
    paddingBottom: 20,
    paddingHorizontal: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#1E293B',
    backgroundColor: '#0B0F1A',
  },
  backText: {
    color: '#38BDF8',
    fontSize: 16,
    fontWeight: '600',
  },
  headerTitle: {
    color: '#F8FAFC',
    fontSize: 18,
    fontWeight: '700',
  },
  listContent: {
    padding: 20,
    paddingBottom: 40,
  },
  insightCard: {
    flexDirection: 'row', flexWrap: 'wrap',
    backgroundColor: '#1E293B',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
  },
  insightIndicator: {
    width: 4,
    backgroundColor: '#38BDF8',
    borderRadius: 4,
    marginRight: 12,
  },
  insightContent: {
    color: '#F8FAFC',
    fontSize: 16,
    lineHeight: 24,
    fontStyle: 'italic',
    marginBottom: 8,
  },
  insightFooter: {
    flexDirection: 'row', flexWrap: 'wrap',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  insightDate: {
    color: '#CBD5E1',
    fontSize: 12,
  },
  insightPage: {
    color: '#38BDF8',
    fontSize: 12,
    fontWeight: '600',
    backgroundColor: 'rgba(56, 189, 248, 0.1)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  emptyText: {
    color: '#CBD5E1',
    fontSize: 14,
    textAlign: 'center',
    marginTop: 40,
  },
  
  /* ================= ESTILOS DO MODAL ================= */
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.7)', 
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  modalContent: {
    backgroundColor: '#1E293B', 
    borderRadius: 16,
    width: '100%',
    maxHeight: '85%', 
    padding: 20,
  },
  modalHeader: {
    flexDirection: 'row', flexWrap: 'wrap',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#334155',
    paddingBottom: 12,
  },
  modalTitle: {
    flex:1,
    color: '#F8FAFC',
    fontSize: 18,
    fontWeight: '700',
  },
  closeIcon: {
    color: '#94A3B8',
    fontSize: 20,
    fontWeight: 'bold',
    padding: 4,
  },
  modalScroll: {
    marginBottom: 16,
  },
  modalText: {
    color: '#F8FAFC',
    fontSize: 16,
    lineHeight: 28,
  },
  editInput: {
    backgroundColor: '#0F172A',
    color: '#F8FAFC',
    fontSize: 16,
    lineHeight: 24,
    padding: 16,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#38BDF8',
    minHeight: 100,
    textAlignVertical: 'top',
  },
  modalFooter: {
    flexDirection: 'row', flexWrap: 'wrap',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  modalDate: {
    color: '#64748B',
    fontSize: 14,
  },
  
  /* ================= BOTÕES DE AÇÃO DO MODAL ================= */
  actionButtonsContainer: {
    flexDirection: 'row', flexWrap: 'wrap',
    justifyContent: 'flex-end',
    gap: 12,
    borderTopWidth: 1,
    borderTopColor: '#334155',
    paddingTop: 16,
  },
  actionBtn: {
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 8,
    minWidth: 90, minHeight:48,justifyContent:"center",
    alignItems: 'center',
  },
  editBtn: {
    backgroundColor: 'rgba(56, 189, 248, 0.1)',
  },
  editBtnText: {
    color: '#38BDF8',
    fontWeight: '600',
  },
  deleteBtn: {
    backgroundColor: 'rgba(239, 68, 68, 0.1)',
  },
  deleteBtnText: {
    color: '#FCA5A5',
    fontWeight: '600',
  },
  saveBtn: {
    backgroundColor: '#38BDF8',
  },
  saveBtnText: {
    color: '#0B0F1A',
    fontWeight: '600',
  },
  cancelBtn: {
    backgroundColor: 'transparent',
  },
  cancelBtnText: {
    color: '#94A3B8',
    fontWeight: '600',
  }
});