import React, { useRef } from 'react';
import { TouchableOpacity,View, Text, StyleSheet, Animated } from 'react-native';

interface CategoryCardProps {
  name: string;
  color: string;
  onPress: () => void;
  disabled: boolean;
}

const CategoryCard: React.FC<CategoryCardProps> = ({ name, color, onPress, disabled }) => {
  const scaleAnim = useRef(new Animated.Value(1)).current;

  const handlePressIn = () => {
    Animated.spring(scaleAnim, { toValue: 0.92, useNativeDriver: true }).start();
  };

  const handlePressOut = () => {
    Animated.spring(scaleAnim, { toValue: 1, friction: 3, tension: 40, useNativeDriver: true }).start();
  };

  return (
    <Animated.View style={[
      styles.categoryBox, 
      { backgroundColor: color, transform: [{ scale: scaleAnim }] },
      disabled && styles.disabledBox
    ]}>
      <TouchableOpacity
        style={styles.touchable}
        onPress={onPress}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        activeOpacity={1}
        disabled={disabled}
      >
        <Text style={styles.categoryText}>{name}</Text>
        <View style={styles.cardGlow} />
      </TouchableOpacity>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  categoryBox: {
    width: '44%', // Ocupa quase metade da tela (2 colunas)
    aspectRatio: 1, // Mantém quadrado perfeito
    borderRadius: 24,
    margin: '3%',
    overflow: 'hidden',
    elevation: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 8,
  },
  touchable: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 15,
  },
  disabledBox: {
    backgroundColor: '#333',
    opacity: 0.6,
  },
  categoryText: {
    fontSize: 20,
    color: '#FFF',
    fontWeight: '800',
    letterSpacing: 0.5,
    textShadowColor: 'rgba(0, 0, 0, 0.2)',
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 2,
  },
  cardGlow: { // Simula uma leve luz no topo do card
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: '50%',
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
  }
});
  export default CategoryCard;
