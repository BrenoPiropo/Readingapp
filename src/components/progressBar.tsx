import React, { useEffect, useRef } from 'react';
import { View, Text, StyleSheet, Animated } from 'react-native';

const ProgressBar = ({ progress }: { progress: number }) => {
  // Lógica de Nível: Cada 100 XP = 1 Nível
  const currentLevel = Math.floor(progress / 100) + 1;
  const xpInCurrentLevel = progress % 100; // O que sobra para a barra
  
  const animatedWidth = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.spring(animatedWidth, {
      toValue: xpInCurrentLevel,
      bounciness: 10,
      useNativeDriver: false,
    }).start();
  }, [xpInCurrentLevel]);

  const barColor = animatedWidth.interpolate({
    inputRange: [0, 100],
    outputRange: ['#6C63FF', '#00FF88'],
  });

  return (
    <View style={styles.container}>
      <View style={styles.headerRow}>
        <View style={styles.levelBadge}>
          <Text style={styles.levelText}>LVL {currentLevel}</Text>
        </View>
        <Text style={styles.xpInfo}>{xpInCurrentLevel} / 100 XP</Text>
      </View>

      <View style={styles.track}>
        <Animated.View 
          style={[
            styles.fill, 
            { 
              width: animatedWidth.interpolate({
                inputRange: [0, 100],
                outputRange: ['0%', '100%'],
              }),
              backgroundColor: barColor 
            }
          ]} 
        >
          <View style={styles.gloss} />
        </Animated.View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { width: '100%', paddingHorizontal: 5, marginBottom: 20 },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  levelBadge: {
    backgroundColor: '#6C63FF',
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 8,
  },
  levelText: {
    color: '#FFF',
    fontSize: 14,
    fontWeight: '900',
    letterSpacing: 1,
  },
  xpInfo: {
    color: '#AAA',
    fontSize: 12,
    fontWeight: 'bold',
  },
  track: {
    height: 12,
    width: '100%',
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 20,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
  },
  fill: { height: '100%', borderRadius: 20 },
  gloss: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: '40%',
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
  },
});

export default ProgressBar;