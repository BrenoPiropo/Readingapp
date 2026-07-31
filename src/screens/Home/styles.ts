import { StyleSheet, Platform, StatusBar, Dimensions } from 'react-native';

const { width } = Dimensions.get('window');

export const Colors = {
  background: '#0B0F1A',
  cardBackground: '#161B2B',
  cardBackgroundLight: '#1a2035',
  accent: '#38BDF8',
  accentDark: '#0EA5E9',
  textPrimary: '#F8FAFC',
  textSecondary: '#64748B',
  textMuted: '#475569',
  border: '#1E293B',
  borderLight: 'rgba(30, 41, 59, 0.6)',
  success: '#22C55E',
  warning: '#F59E0B',
  trackBg: '#0F172A',
  flame: '#F87171',
  flameDark: '#EF4444',
};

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
  return CoverGradients[Math.abs(hash) % CoverGradients.length];
};

export const styles = StyleSheet.create({
  // === CONTAINER ===
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  content: {
    flex: 1,
    paddingHorizontal: 20,
  },
  loadingScreen: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: Colors.background,
  },

  // === SECTION ===
  sectionTitle: {
    fontSize: 12,
    fontWeight: '700',
    color: Colors.textSecondary,
    textTransform: 'uppercase',
    letterSpacing: 1.5,
    marginBottom: 14,
    marginTop: 4,
  },

  // === STATS ROW ===
  statsRow: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 24,
  },
  statCard: {
    flex: 1,
    backgroundColor: Colors.cardBackground,
    borderRadius: 16,
    paddingVertical: 14,
    paddingHorizontal: 4,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Colors.borderLight,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 4,
  },
  statCardHot: {
    borderColor: 'rgba(239, 68, 68, 0.3)',
  },
  statValue: {
    fontSize: 20,
    fontWeight: '800',
    color: Colors.textPrimary,
  },
  statValueHot: {
    color: Colors.flame,
  },
  statLabel: {
    fontSize: 10,
    color: Colors.textSecondary,
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginTop: 4,
    fontWeight: '600',
  },

  // === CARD ===
  card: {
    backgroundColor: Colors.cardBackground,
    borderRadius: 20,
    padding: 16,
    marginBottom: 14,
    flexDirection: 'row',
    alignItems: 'stretch',
    borderWidth: 1,
    borderColor: Colors.borderLight,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.3,
    shadowRadius: 16,
    elevation: 6,
    position: 'relative',
    overflow: 'hidden',
  },
  cardHighlight: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 1,
    backgroundColor: 'rgba(56, 189, 248, 0.15)',
  },

  // === COVER (REAL + FALLBACK) ===
  bookCoverImage: {
    width: 70,
    height: 100,
    borderRadius: 10,
    marginRight: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 8,
    elevation: 5,
  },
  bookCoverPlaceholder: {
    width: 70,
    height: 100,
    borderRadius: 10,
    marginRight: 16,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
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
    fontSize: 28,
  },

  // === BOOK INFO ===
  bookInfo: {
    flex: 1,
    justifyContent: 'space-between',
    minHeight: 96,
  },
  bookTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: Colors.textPrimary,
    lineHeight: 22,
    marginBottom: 2,
  },
  bookAuthor: {
    fontSize: 13,
    color: Colors.textSecondary,
    marginBottom: 10,
  },

  // === PROGRESS ===
  progressBarContainer: {
    height: 5,
    backgroundColor: Colors.trackBg,
    borderRadius: 10,
    width: '100%',
    overflow: 'hidden',
  },
  progressBar: {
    height: '100%',
    borderRadius: 10,
    backgroundColor: Colors.accent,
    shadowColor: Colors.accent,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.6,
    shadowRadius: 6,
    elevation: 3,
  },
  progressMeta: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 8,
  },
  progressText: {
    fontSize: 11,
    fontWeight: '800',
    color: Colors.accent,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },

  // === RING PROGRESS ===
  ringContainer: {
    width: 42,
    height: 42,
    marginLeft: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
  ringTrack: {
    position: 'absolute',
    width: 42,
    height: 42,
    borderRadius: 21,
    borderWidth: 4,
    borderColor: Colors.trackBg,
  },
  ringProgress: {
    position: 'absolute',
    width: 42,
    height: 42,
    borderRadius: 21,
    borderWidth: 4,
    borderColor: 'transparent',
    borderTopColor: Colors.accent,
  },
  ringCenter: {
    position: 'absolute',
    justifyContent: 'center',
    alignItems: 'center',
  },
  ringText: {
    fontSize: 10,
    fontWeight: '800',
    color: Colors.accent,
  },

  // === BADGES ===
  badgeBase: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
    borderWidth: 1,
  },
  badgeCyan: {
    backgroundColor: 'rgba(56, 189, 248, 0.12)',
    borderColor: 'rgba(56, 189, 248, 0.25)',
  },
  badgeCyanText: {
    color: Colors.accent,
    fontSize: 9,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  badgeGreen: {
    backgroundColor: 'rgba(34, 197, 94, 0.12)',
    borderColor: 'rgba(34, 197, 94, 0.25)',
  },
  badgeGreenText: {
    color: Colors.success,
    fontSize: 9,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  badgeGray: {
    backgroundColor: 'rgba(148, 163, 184, 0.12)',
    borderColor: 'rgba(148, 163, 184, 0.25)',
  },
  badgeGrayText: {
    color: Colors.textSecondary,
    fontSize: 9,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },

  // === FAB ===
  fab: {
    position: 'absolute',
    right: 20,
    bottom: 28,
    backgroundColor: Colors.accent,
    width: 56,
    height: 56,
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: Colors.accent,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 16,
    elevation: 10,
  },
  fabIcon: {
    color: Colors.background,
    fontSize: 28,
    fontWeight: '300',
  },

  // === EMPTY ===
  emptyContainer: {
    alignItems: 'center',
    marginTop: 60,
    paddingHorizontal: 30,
  },
  emptyIcon: {
    fontSize: 56,
    opacity: 0.4,
    marginBottom: 16,
  },
  emptyTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: Colors.textMuted,
    textAlign: 'center',
  },
  emptySubtitle: {
    fontSize: 14,
    color: Colors.textSecondary,
    textAlign: 'center',
    marginTop: 6,
  },

  // === SKELETON ===
  skeletonCard: {
    backgroundColor: Colors.cardBackground,
    borderRadius: 20,
    padding: 16,
    marginBottom: 14,
    flexDirection: 'row',
    borderWidth: 1,
    borderColor: Colors.borderLight,
    overflow: 'hidden',
  },
  skeletonCover: {
    width: 70,
    height: 100,
    borderRadius: 10,
    marginRight: 16,
    backgroundColor: Colors.trackBg,
  },
  skeletonInfo: {
    flex: 1,
    justifyContent: 'center',
  },
  skeletonTitle: {
    width: '70%',
    height: 18,
    borderRadius: 6,
    backgroundColor: Colors.trackBg,
    marginBottom: 10,
  },
  skeletonAuthor: {
    width: '50%',
    height: 14,
    borderRadius: 6,
    backgroundColor: Colors.trackBg,
    marginBottom: 24,
  },
  skeletonBar: {
    width: '100%',
    height: 5,
    borderRadius: 10,
    backgroundColor: Colors.trackBg,
  },
});