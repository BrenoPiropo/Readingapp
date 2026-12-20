import { StyleSheet } from 'react-native';

const Colors = {
  background: '#0B0F1A',
  cardBackground: '#161B2B',
  cardBackgroundLight: '#1a2035',
  accent: '#38BDF8',
  accentDark: '#0EA5E9',
  textPrimary: '#F8FAFC',
  textSecondary: '#CBD5E1',
  textMuted: '#94A3B8',
  border: '#1E293B',
  borderLight: 'rgba(30, 41, 59, 0.6)',
  trackBg: '#0F172A',
};

export { Colors };

export const CoverGradients = [
  ['#1e3a5f', '#0d2137'],
  ['#3d1f3d', '#1a0f1a'],
  ['#1f3d2f', '#0f1a12'],
  ['#3d2d1f', '#1a1510'],
  ['#2d1f3d', '#151020'],
  ['#1f2d3d', '#0f151a'],
  ['#3d1f2d', '#1a1015'],
  ['#2d3d1f', '#151a10'],
];

export const getCoverGradient = (title: string): string[] => {
  let hash = 0;
  for (let i = 0; i < title.length; i++) {
    hash = title.charCodeAt(i) + ((hash << 5) - hash);
  }
  const index = Math.abs(hash) % CoverGradients.length;
  return CoverGradients[index];
};

export const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },

  // === HEADER ===
  header: {
    paddingHorizontal: 20,
    paddingTop: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 20,
  },
  backButton: {
    minWidth: 48,
    minHeight: 48,
    borderRadius: 14,
    backgroundColor: 'rgba(22, 27, 43, 0.8)',
    borderWidth: 1,
    borderColor: Colors.borderLight,
    justifyContent: 'center',
    alignItems: 'center',
  },
  backIcon: {
    color: Colors.accent,
    fontSize: 20,
    fontWeight: '600',
  },
  headerTitle: {
    flex:1, marginLeft:12,
    fontSize: 16,
    fontWeight: '700',
    color: Colors.textPrimary,
    letterSpacing: 0.5,
  },

  // === SEARCH INPUT ===
  searchContainer: {
    paddingHorizontal: 20,
    marginBottom: 16,
  },
  searchInputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.cardBackground,
    borderRadius: 16,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderWidth: 1,
    borderColor: Colors.borderLight,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 4,
  },
  searchIcon: {
    fontSize: 18,
    marginRight: 10,
  },
  searchInput: {
    minHeight:48,
    flex: 1,
    color: Colors.textPrimary,
    fontSize: 15,
    fontWeight: '500',
    paddingVertical: 4,
  },
  clearIcon: {
    color: Colors.textSecondary,
    fontSize: 14,
    fontWeight: '700',
    padding: 4,
  },

  // === LOADING ===
  loadingContainer: {
    alignItems: 'center',
    paddingVertical: 30,
  },
  loadingText: {
    color: Colors.textSecondary,
    fontSize: 14,
    marginTop: 10,
    fontWeight: '500',
  },

  // === RESULTS ===
  resultsSection: {
    paddingHorizontal: 20,
  },
  sectionLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: Colors.textSecondary,
    textTransform: 'uppercase',
    letterSpacing: 1.5,
    marginBottom: 12,
  },

  // === SEARCH CARD ===
  searchCard: {
    flexDirection: 'row',
    backgroundColor: Colors.cardBackground,
    borderRadius: 16,
    padding: 12,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: Colors.borderLight,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 3,
  },
  searchCardInfo: {
    flex: 1,
    marginLeft: 14,
  },
  searchCardTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: Colors.textPrimary,
    lineHeight: 20,
    marginBottom: 2,
  },
  searchCardAuthor: {
    fontSize: 13,
    color: Colors.textSecondary,
    marginBottom: 4,
  },
  searchCardPages: {
    fontSize: 11,
    color: Colors.accent,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },

  // === COVER ===
  coverImage: {
    borderRadius: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 5,
  },
  coverFallback: {
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 5,
    position: 'relative',
    overflow: 'hidden',
  },
  coverSpine: {
    position: 'absolute',
    left: 0,
    top: 0,
    bottom: 0,
    width: 4,
    backgroundColor: 'rgba(255,255,255,0.08)',
    borderTopLeftRadius: 10,
    borderBottomLeftRadius: 10,
  },
  coverEmoji: {
    fontSize: 24,
  },

  // === SELECTED PREVIEW ===
  selectedPreview: {
    paddingHorizontal: 20,
    marginTop: 8,
    marginBottom: 20,
  },
  previewCard: {
    flexDirection: 'row',
    backgroundColor: Colors.cardBackground,
    borderRadius: 20,
    padding: 16,
    borderWidth: 1,
    borderColor: Colors.borderLight,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.25,
    shadowRadius: 16,
    elevation: 6,
  },
  previewInfo: {
    flex: 1,
    marginLeft: 16,
    justifyContent: 'center',
  },
  previewTitle: {
    fontSize: 17,
    fontWeight: '800',
    color: Colors.textPrimary,
    lineHeight: 24,
    marginBottom: 4,
  },
  previewAuthor: {
    fontSize: 14,
    color: Colors.textSecondary,
    marginBottom: 8,
  },
  previewPages: {
    fontSize: 13,
    color: Colors.accent,
    fontWeight: '700',
    marginBottom: 16,
  },
  confirmButton: {
    minHeight:48, justifyContent:"center",
    backgroundColor: Colors.accent,
    borderRadius: 14,
    paddingVertical: 12,
    paddingHorizontal: 20,
    alignItems: 'center',
    shadowColor: Colors.accent,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 10,
    elevation: 5,
  },
  confirmButtonText: {
    color: Colors.background,
    fontSize: 15,
    fontWeight: '700',
  },

  // === SUGGESTED SECTION ===
  suggestedSection: {
    paddingHorizontal: 20,
  },
  suggestedGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  suggestedCard: {
    width: '30%',
    backgroundColor: Colors.cardBackground,
    borderRadius: 14,
    padding: 10,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Colors.borderLight,
    marginBottom: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 3,
  },
  suggestedTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: Colors.textPrimary,
    textAlign: 'center',
    marginTop: 8,
    lineHeight: 19,
    minHeight: 38,
  },
  suggestedAuthor: {
    fontSize: 13,
    color: Colors.textSecondary,
    textAlign: 'center',
    marginTop: 2,
  },

  // === EMPTY SEARCH ===
  emptySearch: {
    alignItems: 'center',
    paddingVertical: 40,
    paddingHorizontal: 20,
  },
  emptyIcon: {
    fontSize: 48,
    opacity: 0.4,
    marginBottom: 12,
  },
  emptyTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: Colors.textMuted,
  },
  emptySubtitle: {
    fontSize: 13,
    color: Colors.textSecondary,
    marginTop: 4,
  },
});