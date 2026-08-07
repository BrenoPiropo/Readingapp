// src/components/AppLogo.tsx
import React from 'react';
import { View, Text, StyleSheet, Image, ImageSourcePropType } from 'react-native';
import { COLORS, SHADOWS } from '../styles/theme';

const defaultLogoImg = require('../../assets/images/minerva-logo.png');

interface AppLogoProps {
  size?: 'small' | 'medium' | 'large';
  showTagline?: boolean;
  imageSource?: ImageSourcePropType;
  showText?: boolean;
}

export const AppLogo: React.FC<AppLogoProps> = ({ 
  size = 'medium', 
  showTagline = true,
  imageSource = defaultLogoImg,
  showText = true
}) => {
  const getLogoDimensions = () => {
    switch (size) {
      case 'small': return { imageWidth: 54, imageHeight: 54, fontSize: 20 };
      case 'large': return { imageWidth: 130, imageHeight: 130, fontSize: 36 };
      default: return { imageWidth: 90, imageHeight: 90, fontSize: 28 };
    }
  };

  const dim = getLogoDimensions();

  return (
    <View style={styles.container}>
      <View style={[styles.imageWrapper, { width: dim.imageWidth, height: dim.imageHeight }]}>
        <Image 
          source={imageSource} 
          style={styles.imageLogo} 
          resizeMode="contain" 
        />
      </View>

      {showText && (
        <Text style={[styles.logoTitle, { fontSize: dim.fontSize }]}>
          MINERVA
        </Text>
      )}

      {showTagline && (
        <Text style={styles.tagline}>
          Aprenda Inglês de Forma Gamificada
        </Text>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: 10,
  },
  imageWrapper: {
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
    borderRadius: 20,
    overflow: 'hidden',
  },
  imageLogo: {
    width: '100%',
    height: '100%',
  },
  logoTitle: {
    fontWeight: '900',
    color: COLORS.primaryGlow,
    letterSpacing: 6,
    textShadowColor: 'rgba(0, 229, 255, 0.4)',
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 10,
  },
  tagline: {
    color: COLORS.textSecondary,
    fontSize: 13,
    marginTop: 4,
    fontWeight: '500',
    letterSpacing: 0.5,
  },
});

export default AppLogo;
