import { StyleSheet, Platform, StatusBar } from 'react-native';

export const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  content: {
    flex: 1,
    paddingHorizontal: 24,
    paddingTop: Platform.OS === 'ios' ? 50 : (StatusBar.currentHeight || 0) + 20,
  },
  header: {
    marginBottom: 32,
  },
  title: {
    fontSize: 28,
    fontWeight: '800',
    color: '#1C1C1E',
  },
  subtitle: {
    fontSize: 16,
    color: '#8E8E93',
    marginTop: 8,
  },
  label: {
    fontSize: 12,
    fontWeight: '700',
    color: '#3A3A3C',
    marginBottom: 12,
    textTransform: 'uppercase',
  },
  ratingContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 10,
    marginBottom: 30,
    backgroundColor: '#F2F2F7',
    padding: 20,
    borderRadius: 16,
  },
  star: {
    fontSize: 32,
  },
  inputGroup: {
    marginBottom: 20,
  },
  textArea: {
    backgroundColor: '#F2F2F7',
    borderRadius: 16,
    padding: 20,
    fontSize: 16,
    color: '#1C1C1E',
    height: 150,
    textAlignVertical: 'top',
  },
  saveButton: {
    backgroundColor: '#AF52DE', // Roxo para Reviews (distinto de Insight e Sessão)
    borderRadius: 16,
    padding: 20,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 20,
  },
  saveButtonText: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '700',
  },
});