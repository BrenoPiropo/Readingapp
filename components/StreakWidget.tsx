import React, { useState, useEffect, useCallback } from 'react';
import { View, Text, StyleSheet, Animated } from 'react-native';
import { useFocusEffect } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  loadStreak,
  getWeekStreakStatus,
  StreakData,
} from '../../ReadingApp/src/services/streakService';

const StreakColors = {
  flame: '#F87171',
  flameDark: '#EF4444',
  flameGlow: 'rgba(239, 68, 68, 0.15)',
  flameBorder: 'rgba(239, 68, 68, 0.3)',
  flameHighlight: 'rgba(239, 68, 68, 0.5)',
  cardBg: '#1a0f0f',
  cardBgLight: '#2d1a1a',
  todayBorder: 'rgba(56, 189, 248, 0.4)',
};

export function StreakWidget() {
  const insets = useSafeAreaInsets();
  const [streakData, setStreakData] = useState<StreakData | null>(null);
  const [weekDays, setWeekDays] = useState<
    { date: string; label: string; read: boolean; isToday: boolean }[]
  >([]);
  const [flameScale] = useState(new Animated.Value(1));

  const loadData = useCallback(async () => {
    const streak = await loadStreak();
    const week = await getWeekStreakStatus();
    setStreakData(streak);
    setWeekDays(week);
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadData();
    }, [loadData])
  );

  useEffect(() => {
    if (streakData && streakData.currentStreak > 0) {
      Animated.loop(
        Animated.sequence([
          Animated.timing(flameScale, { toValue: 1.15, duration: 600, useNativeDriver: true }),
          Animated.timing(flameScale, { toValue: 1, duration: 600, useNativeDriver: true }),
        ])
      ).start();
    }
  }, [streakData?.currentStreak]);

  if (!streakData) return null;

  const { currentStreak, longestStreak } = streakData;
  const remaining = Math.max(longestStreak + 1 - currentStreak, 0);

  return (
    <View style={[styles.container, { paddingTop: insets.top + 16 }]}>
      {/* HEADER: Nome + Badge */}
      <View style={styles.headerRow}>
        <View>
          <Text style={styles.greeting}>Bem-vindo de volta</Text>
          <Text style={styles.userName}>Breno Piropo</Text>
        </View>

        {currentStreak > 0 && (
          <View style={styles.badge}>
            <View style={styles.badgeGlow} />
            <Animated.Text style={[styles.flame, { transform: [{ scale: flameScale }] }]}>
              🔥
            </Animated.Text>
            <View style={styles.badgeInfo}>
              <Text style={styles.badgeCount}>{currentStreak}</Text>
              <Text style={styles.badgeLabel}>dias</Text>
            </View>
          </View>
        )}
      </View>

      {/* WEEK CALENDAR */}
      <View style={styles.weekContainer}>
        <Text style={styles.weekLabel}>Sua semana</Text>
        <View style={styles.weekDays}>
          {weekDays.map((day, index) => (
            <View
              key={index}
              style={[
                styles.dayPill,
                day.read && styles.dayPillActive,
                day.isToday && styles.dayPillToday,
              ]}
            >
              <Text style={[styles.dayLetter, day.read && styles.dayLetterActive]}>
                {day.label}
              </Text>
              <Text style={styles.dayIcon}>
                {day.read ? '🔥' : day.isToday ? '📖' : '·'}
              </Text>
            </View>
          ))}
        </View>
      </View>

      {/* MILESTONE */}
      <View style={styles.milestone}>
        <Text style={styles.milestoneIcon}>
          {currentStreak === 0 ? '🎯' : remaining === 0 ? '🏆' : '🏆'}
        </Text>
        <Text style={styles.milestoneText}>
          {currentStreak === 0
            ? 'Comece hoje sua ofensiva de leitura!'
            : remaining === 0
            ? 'Novo recorde! Você está no seu melhor streak!'
            : `Faltam ${remaining} dias para bater seu recorde de ${longestStreak}!`}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginBottom: 8,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 16,
  },
  greeting: {
    fontSize: 11,
    color: '#64748B',
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 2,
    marginBottom: 4,
  },
  userName: {
    fontSize: 26,
    fontWeight: '800',
    color: '#F8FAFC',
  },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: StreakColors.cardBg,
    borderRadius: 16,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderWidth: 1,
    borderColor: StreakColors.flameBorder,
    position: 'relative',
    overflow: 'hidden',
  },
  badgeGlow: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 1,
    backgroundColor: StreakColors.flameHighlight,
  },
  flame: {
    fontSize: 24,
    marginRight: 6,
  },
  badgeInfo: {
    alignItems: 'center',
  },
  badgeCount: {
    fontSize: 20,
    fontWeight: '800',
    color: StreakColors.flame,
    lineHeight: 22,
  },
  badgeLabel: {
    fontSize: 9,
    color: StreakColors.flameDark,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  weekContainer: {
    marginBottom: 16,
  },
  weekLabel: {
    fontSize: 11,
    color: '#64748B',
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 1.5,
    marginBottom: 10,
  },
  weekDays: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 6,
  },
  dayPill: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 10,
    paddingHorizontal: 2,
    borderRadius: 14,
    backgroundColor: '#161B2B',
    borderWidth: 1,
    borderColor: 'rgba(30, 41, 59, 0.6)',
  },
  dayPillActive: {
    backgroundColor: StreakColors.cardBg,
    borderColor: StreakColors.flameBorder,
  },
  dayPillToday: {
    borderColor: StreakColors.todayBorder,
    backgroundColor: '#1a2035',
  },
  dayLetter: {
    fontSize: 10,
    fontWeight: '700',
    color: '#64748B',
    textTransform: 'uppercase',
    marginBottom: 6,
  },
  dayLetterActive: {
    color: StreakColors.flame,
  },
  dayIcon: {
    fontSize: 16,
  },
  milestone: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#161B2B',
    borderRadius: 16,
    padding: 14,
    borderWidth: 1,
    borderColor: 'rgba(30, 41, 59, 0.6)',
    marginBottom: 20,
    gap: 12,
  },
  milestoneIcon: {
    fontSize: 24,
  },
  milestoneText: {
    fontSize: 13,
    color: '#64748B',
    fontWeight: '600',
    flex: 1,
  },
});