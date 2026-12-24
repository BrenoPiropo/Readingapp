import {useThemedStyles} from '@/src/theme/AppThemeProvider';
import type {Palette} from '@/src/theme/tokens';
import { StyleSheet } from 'react-native';

const makeStyles=(palette:Palette)=>StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: palette.background,
  },
  loadingCenter: {
    flex: 1,
    backgroundColor: palette.background,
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
    borderBottomColor: palette.surfaceRaised,
    backgroundColor: palette.background,
  },
  backText: {
    color: palette.accent,
    fontSize: 16,
    fontWeight: '600',
  },
  headerTitle: {
    color: palette.text,
    fontSize: 18,
    fontWeight: '700',
  },
  listContent: {
    padding: 20,
    paddingBottom: 40, width:'100%', maxWidth:760, alignSelf:'center',
  },
  insightCard: {
    flexDirection: 'row', flexWrap: 'wrap',
    backgroundColor: palette.surfaceRaised,
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
  },
  insightIndicator: {
    width: 4,
    backgroundColor: palette.accent,
    borderRadius: 4,
    marginRight: 12,
  },
  insightContent: {
    color: palette.text,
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
    color: palette.secondary,
    fontSize: 12,
  },
  insightPage: {
    color: palette.accent,
    fontSize: 12,
    fontWeight: '600',
    backgroundColor: palette.accentSoft,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  emptyText: {
    color: palette.secondary,
    fontSize: 14,
    textAlign: 'center',
    marginTop: 40,
  },
  
  /* ================= ESTILOS DO MODAL ================= */
  modalOverlay: {
    flex: 1,
    backgroundColor: palette.overlay, 
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  modalContent: {
    backgroundColor: palette.surfaceRaised, 
    borderRadius: 16,
    width: '100%',
    maxHeight: '96%',
    padding: 16, maxWidth:580,
  },
  modalHeader: {
    flexDirection: 'row', flexWrap: 'wrap',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: palette.border,
    paddingBottom: 12,
  },
  modalTitle: {
    flex:1,
    color: palette.text,
    fontSize: 18,
    fontWeight: '700',
  },
  closeIcon: {
    color: palette.muted,
    fontSize: 20,
    fontWeight: 'bold',
    padding: 4,
  },
  modalScroll: {
    marginBottom: 16,
  },
  modalText: {
    color: palette.text,
    fontSize: 16,
    lineHeight: 28,
  },
  editInput: {
    backgroundColor: palette.background,
    color: palette.text,
    fontSize: 16,
    lineHeight: 24,
    padding: 16,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: palette.accent,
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
    color: palette.secondary,
    fontSize: 14,
  },
  
  /* ================= BOTÕES DE AÇÃO DO MODAL ================= */
  actionButtonsContainer: {
    flexDirection: 'row', flexWrap: 'wrap',
    justifyContent: 'flex-end',
    gap: 12,
    borderTopWidth: 1,
    borderTopColor: palette.border,
    paddingTop: 16,
  },
  actionBtn: {
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 8,
    minWidth: 90, flexGrow:1, minHeight:48,justifyContent:"center",
    alignItems: 'center',
  },
  editBtn: {
    backgroundColor: palette.accentSoft,
  },
  editBtnText: {
    color: palette.accent,
    fontWeight: '600',
  },
  deleteBtn: {
    backgroundColor: palette.dangerSoft,
  },
  deleteBtnText: {
    color: palette.danger,
    fontWeight: '600',
  },
  saveBtn: {
    backgroundColor: palette.accent,
  },
  saveBtnText: {
    color: palette.accentText,
    fontWeight: '600',
  },
  cancelBtn: {
    backgroundColor: 'transparent',
  },
  cancelBtnText: {
    color: palette.muted,
    fontWeight: '600',
  }
});
export function useStyles(){return useThemedStyles(makeStyles);}