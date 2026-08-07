// src/components/progressBar.tsx
import React, { useEffect, useRef } from 'react';
import { View, Text, StyleSheet, Animated } from 'react-native';
import { COLORS, SHADOWS } from '../styles/theme';

interface ProgressBarProps {
  progress: number;
  maxGoal?: number;
  label?: string;
}

const ProgressBar: React.FC<ProgressBarProps> = ({ progress, maxGoal = 100, label }) => {
  const animatedWidth = useRef(new Animated.Value(0)).current;
  const percentage = Math.min(100, Math.max(0, (progress % maxGoal) / maxGoal * 100));

  useEffect(() => {
    Animated.timing(animatedWidth, {
      toValue: percentage,
      duration: 600,
      useNativeDriver: false,
    }).start();
  }, [percentage]);

  const widthInterpolation = animatedWidth.interpolate({
    inputRange: [0, 100],
    outputRange: ['0%', '100%'],
  });

  return (
    <View style={styles.container}>
      <View style={styles.headerRow}>
        <Text style={styles.label}>{label || `META DIÁRIA`}</Text>
        <Text style={styles.valueText}>{progress % maxGoal} / {maxGoal} XP</Text>
      </View>
      <View style={styles.track}>
        <Animated.View style={[styles.fill, { width: widthInterpolation }]} />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    width: '100%',
    marginVertical: 8,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  label: {
    color: COLORS.textSecondary,
    fontSize: 11,
    fontWeight: 'bold',
    letterSpacing: 1,
  },
  valueText: {
    color: COLORS.secondary,
    fontSize: 12,
    fontWeight: 'bold',
  },
  track: {
    height: 12,
    backgroundColor: COLORS.surface,
    borderRadius: 6,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  fill: {
    height: '100%',
    backgroundColor: COLORS.success,
    borderRadius: 6,
    ...SHADOWS.glowSuccess,
  },
});

export default ProgressBar;