
import { StyleSheet, Platform, StatusBar, Dimensions } from 'react-native';

const { width } = Dimensions.get('window');

const Colors = {
  background: '#0B0F1A',
  cardBackground: '#161B2B',
  cardBackgroundLight: '#1a2035',
  accent: '#38BDF8',
  accentDark: '#0EA5E9',
  accentGlow: 'rgba(56, 189, 248, 0.15)',
  textPrimary: '#F8FAFC',
  textSecondary: '#64748B',
  textMuted: '#475569',
  border: '#1E293B',
  borderLight: 'rgba(30, 41, 59, 0.6)',
  success: '#22C55E',
  warning: '#F59E0B',
  danger: '#EF4444',
  trackBg: '#0F172A',
  reviewBg: '#1E1B4B',
  reviewBorder: 'rgba(49, 46, 129, 0.4)',
  insightBg: '#1C1917',
  insightBorder: 'rgba(41, 37, 36, 0.5)',
  insightIndicator: '#F59E0B',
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
  // === CONTAINER PRINCIPAL ===
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },

  // === HERO SECTION ===
  hero: {
    paddingTop: Platform.OS === 'ios' ? 50 : (StatusBar.currentHeight || 40) + 10,
    paddingBottom: 24,
    paddingHorizontal: 20,
    backgroundColor: Colors.cardBackground,
    borderBottomLeftRadius: 32,
    borderBottomRightRadius: 32,
    overflow: 'hidden',
    position: 'relative',
  },
  heroGlow: {
    position: 'absolute',
    top: -80,
    left: width / 2 - 150,
    width: 300,
    height: 300,
    borderRadius: 150,
    backgroundColor: Colors.accentGlow,
  },

  // === NAV BAR ===
  navBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  backButton: {
    width: 40,
    height: 40,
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
  navTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: Colors.textPrimary,
    letterSpacing: 0.5,
  },
  menuButton: {
    width: 40,
    height: 40,
    borderRadius: 14,
    backgroundColor: 'rgba(22, 27, 43, 0.8)',
    borderWidth: 1,
    borderColor: Colors.borderLight,
    justifyContent: 'center',
    alignItems: 'center',
  },
  menuIcon: {
    color: Colors.textSecondary,
    fontSize: 18,
    fontWeight: '700',
  },

  // === HERO CENTER ===
  heroCenter: {
    alignItems: 'center',
  },
  cover3D: {
    width: 120,
    height: 170,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.4,
    shadowRadius: 20,
    elevation: 10,
    position: 'relative',
    overflow: 'hidden',
  },
  coverSpine: {
    position: 'absolute',
    left: 0,
    top: 0,
    bottom: 0,
    width: 5,
    backgroundColor: 'rgba(255,255,255,0.08)',
    borderTopLeftRadius: 12,
    borderBottomLeftRadius: 12,
  },
  coverEmoji: {
    fontSize: 48,
  },
  title: {
    fontSize: 22,
    fontWeight: '800',
    color: Colors.textPrimary,
    textAlign: 'center',
    lineHeight: 28,
  },
  author: {
    fontSize: 14,
    color: Colors.textSecondary,
    marginTop: 4,
    fontWeight: '500',
  },

  // === RING PROGRESS HERO ===
  ringHeroContainer: {
    width: 90,
    height: 90,
    marginTop: 16,
    justifyContent: 'center',
    alignItems: 'center',
    alignSelf: 'center',
  },
  ringHeroOuter: {
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
  },
  ringHeroInner: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  ringHeroText: {
    position: 'absolute',
    alignItems: 'center',
    justifyContent: 'center',
  },
  ringHeroPct: {
    fontSize: 20,
    fontWeight: '800',
    color: Colors.accent,
  },
  ringHeroLabel: {
    fontSize: 9,
    color: Colors.textSecondary,
    textTransform: 'uppercase',
    letterSpacing: 1,
    fontWeight: '700',
    marginTop: 2,
  },

  // === STATS ROW HERO ===
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 32,
    marginTop: 20,
  },
  statBox: {
    alignItems: 'center',
  },
  statBoxValue: {
    fontSize: 18,
    fontWeight: '800',
    color: Colors.textPrimary,
  },
  statBoxLabel: {
    fontSize: 10,
    color: Colors.textSecondary,
    textTransform: 'uppercase',
    letterSpacing: 1,
    fontWeight: '600',
    marginTop: 2,
  },

  // === CONTENT ===
  content: {
    flex: 1,
    paddingHorizontal: 20,
    paddingTop: 20,
  },

  // === ACTIONS GRID ===
  actionsGrid: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 24,
  },
  actionPill: {
    flex: 1,
    backgroundColor: Colors.cardBackground,
    borderRadius: 16,
    paddingVertical: 14,
    paddingHorizontal: 8,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Colors.borderLight,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 4,
  },
  actionPillPrimary: {
    backgroundColor: Colors.accent,
    borderColor: Colors.accent,
  },
  actionIcon: {
    fontSize: 22,
    marginBottom: 6,
  },
  actionIconPrimary: {
    color: Colors.background,
  },
  actionLabel: {
    fontSize: 11,
    color: Colors.textSecondary,
    fontWeight: '600',
    textAlign: 'center',
  },
  actionLabelPrimary: {
    color: Colors.background,
    fontWeight: '700',
  },

  // === SEGMENTED CONTROL ===
  segmentedControl: {
    flexDirection: 'row',
    backgroundColor: Colors.trackBg,
    borderRadius: 14,
    padding: 4,
    marginBottom: 20,
    gap: 4,
  },
  segmentButton: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 12,
    alignItems: 'center',
  },
  segmentButtonActive: {
    backgroundColor: Colors.cardBackground,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 6,
    elevation: 3,
  },
  segmentText: {
    fontSize: 13,
    fontWeight: '600',
    color: Colors.textSecondary,
  },
  segmentTextActive: {
    color: Colors.textPrimary,
    fontWeight: '700',
  },

  // === SECTION ===
  section: {
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: Colors.textSecondary,
    textTransform: 'uppercase',
    letterSpacing: 1.5,
    marginBottom: 12,
  },

  // === REVIEW CARD ===
  reviewCard: {
    backgroundColor: Colors.reviewBg,
    borderRadius: 18,
    padding: 20,
    borderWidth: 1,
    borderColor: Colors.reviewBorder,
    position: 'relative',
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.2,
    shadowRadius: 12,
    elevation: 5,
  },
  reviewHighlight: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 1,
    backgroundColor: 'rgba(99, 102, 241, 0.3)',
  },
  reviewQuote: {
    fontSize: 32,
    color: 'rgba(99, 102, 241, 0.3)',
    lineHeight: 32,
    marginBottom: 4,
    fontWeight: '700',
  },
  reviewStars: {
    fontSize: 16,
    marginBottom: 8,
  },
  reviewComment: {
    fontSize: 14,
    color: '#E2E8F0',
    lineHeight: 22,
    fontStyle: 'italic',
  },

  // === INSIGHT CARD ===
  insightCard: {
    backgroundColor: Colors.insightBg,
    borderRadius: 16,
    padding: 16,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: Colors.insightBorder,
    position: 'relative',
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 3,
  },
  insightIndicator: {
    position: 'absolute',
    left: 0,
    top: 16,
    bottom: 16,
    width: 3,
    backgroundColor: Colors.insightIndicator,
    borderTopRightRadius: 2,
    borderBottomRightRadius: 2,
  },
  insightContent: {
    fontSize: 14,
    color: '#E2E8F0',
    lineHeight: 22,
    paddingLeft: 12,
    fontStyle: 'italic',
  },
  insightDate: {
    fontSize: 11,
    color: Colors.textSecondary,
    marginTop: 8,
    paddingLeft: 12,
    fontWeight: '600',
  },

  // === TIMELINE ===
  timeline: {
    paddingLeft: 24,
    position: 'relative',
  },
  timelineLine: {
    position: 'absolute',
    left: 7,
    top: 8,
    bottom: 8,
    width: 2,
    backgroundColor: Colors.trackBg,
    borderRadius: 2,
  },
  timelineLineFill: {
    position: 'absolute',
    left: 7,
    top: 8,
    width: 2,
    backgroundColor: Colors.accent,
    borderRadius: 2,
  },
  timelineItem: {
    position: 'relative',
    marginBottom: 14,
  },
  timelineDot: {
    position: 'absolute',
    left: -24,
    top: 6,
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: Colors.accent,
    borderWidth: 2,
    borderColor: Colors.background,
    shadowColor: Colors.accent,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.5,
    shadowRadius: 6,
    elevation: 4,
  },
  timelineCard: {
    backgroundColor: Colors.cardBackground,
    borderRadius: 14,
    padding: 14,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Colors.borderLight,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 3,
  },
  timelineDate: {
    fontSize: 13,
    fontWeight: '700',
    color: Colors.textPrimary,
  },
  timelinePages: {
    fontSize: 12,
    color: Colors.textSecondary,
    marginTop: 2,
  },
  timelineBadge: {
    backgroundColor: 'rgba(56, 189, 248, 0.1)',
    borderWidth: 1,
    borderColor: 'rgba(56, 189, 248, 0.2)',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
  },
  timelineBadgeText: {
    color: Colors.accent,
    fontSize: 11,
    fontWeight: '700',
  },

  // === SEE ALL ===
  seeAllButton: {
    alignItems: 'center',
    paddingVertical: 12,
    marginTop: 4,
  },
  seeAllText: {
    color: Colors.accent,
    fontSize: 14,
    fontWeight: '600',
  },

  // === EMPTY STATES ===
  emptyContainer: {
    alignItems: 'center',
    paddingVertical: 30,
    paddingHorizontal: 20,
  },
  emptyIcon: {
    fontSize: 40,
    opacity: 0.4,
    marginBottom: 8,
  },
  emptyTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: Colors.textMuted,
    textAlign: 'center',
  },
  emptySubtitle: {
    fontSize: 13,
    color: Colors.textSecondary,
    textAlign: 'center',
    marginTop: 4,
  },

  // === LOADING ===
  loadingCenter: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: Colors.background,
  },

  // === SKELETON ===
  skeletonHero: {
    paddingTop: Platform.OS === 'ios' ? 50 : (StatusBar.currentHeight || 40) + 10,
    paddingBottom: 24,
    paddingHorizontal: 20,
    backgroundColor: Colors.cardBackground,
    borderBottomLeftRadius: 32,
    borderBottomRightRadius: 32,
  },
  skeletonCover: {
    width: 120,
    height: 170,
    borderRadius: 12,
    backgroundColor: Colors.trackBg,
    alignSelf: 'center',
    marginBottom: 16,
  },
  skeletonTitle: {
    width: 200,
    height: 24,
    borderRadius: 8,
    backgroundColor: Colors.trackBg,
    alignSelf: 'center',
    marginBottom: 8,
  },
  skeletonAuthor: {
    width: 140,
    height: 16,
    borderRadius: 6,
    backgroundColor: Colors.trackBg,
    alignSelf: 'center',
  },
  skeletonRing: {
    width: 90,
    height: 90,
    borderRadius: 45,
    backgroundColor: Colors.trackBg,
    alignSelf: 'center',
    marginTop: 16,
  },
  skeletonStats: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 32,
    marginTop: 20,
  },
  skeletonStat: {
    width: 60,
    height: 40,
    borderRadius: 8,
    backgroundColor: Colors.trackBg,
  },
  skeletonPill: {
    flex: 1,
    height: 70,
    borderRadius: 16,
    backgroundColor: Colors.cardBackground,
  },
  skeletonCard: {
    height: 80,
    borderRadius: 16,
    backgroundColor: Colors.cardBackground,
    marginBottom: 10,
  },
});
