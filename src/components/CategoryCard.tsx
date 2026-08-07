// src/components/CategoryCard.tsx
import React from 'react';
import { TouchableOpacity, Text, StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { COLORS, SHADOWS } from '../styles/theme';

interface CategoryCardProps {
  name: string;
  subtitle?: string;
  iconName?: keyof typeof Ionicons.glyphMap;
  color?: string;
  disabled?: boolean;
  onPress: () => void;
  badgeText?: string;
}

const CategoryCard: React.FC<CategoryCardProps> = ({
  name,
  subtitle,
  iconName = 'sparkles-outline',
  color = COLORS.primary,
  disabled = false,
  onPress,
  badgeText
}) => {
  const handlePress = () => {
    try {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    } catch (e) {}
    onPress();
  };

  return (
    <TouchableOpacity
      activeOpacity={0.85}
      style={[
        styles.card,
        { borderColor: color || COLORS.border },
        disabled && styles.disabledCard
      ]}
      onPress={handlePress}
      disabled={disabled}
    >
      <View style={styles.cardHeader}>
        <View style={[styles.iconContainer, { backgroundColor: `${color}25` }]}>
          <Ionicons name={iconName} size={28} color={color} />
        </View>

        {badgeText ? (
          <View style={[styles.badge, { borderColor: color }]}>
            <Text style={[styles.badgeText, { color }]}>{badgeText}</Text>
          </View>
        ) : null}
      </View>

      <View style={styles.content}>
        <Text style={styles.title}>{name}</Text>
        {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
      </View>

      <View style={styles.footer}>
        <Text style={[styles.actionText, { color }]}>ACESSAR MODO</Text>
        <Ionicons name="arrow-forward-circle" size={20} color={color} />
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  card: {
    width: '48%',
    backgroundColor: COLORS.cardBackgroundTransparent,
    borderRadius: 20,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1.5,
    justifyContent: 'space-between',
    minHeight: 145,
    ...SHADOWS.card,
  },
  disabledCard: {
    opacity: 0.5,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  iconContainer: {
    width: 44,
    height: 44,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
  },
  badge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 10,
    borderWidth: 1,
    backgroundColor: 'rgba(0,0,0,0.3)',
  },
  badgeText: {
    fontSize: 9,
    fontWeight: 'bold',
  },
  content: {
    flex: 1,
    marginBottom: 12,
  },
  title: {
    color: COLORS.text,
    fontSize: 16,
    fontWeight: 'bold',
  },
  subtitle: {
    color: COLORS.textMuted,
    fontSize: 11,
    marginTop: 2,
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  actionText: {
    fontSize: 10,
    fontWeight: 'bold',
    letterSpacing: 0.5,
  },
});

export default CategoryCard;
