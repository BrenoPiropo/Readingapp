// src/components/ScreenWrapper.tsx
import React from 'react';
import { StyleSheet, SafeAreaView, Platform, StatusBar, ViewStyle, StatusBarStyle } from 'react-native';
import { StatusBar as ExpoStatusBar } from 'expo-status-bar';
import { COLORS } from '../styles/theme';

interface ScreenWrapperProps {
  children: React.ReactNode;
  style?: ViewStyle;
  statusBarStyle?: StatusBarStyle;
  backgroundColor?: string;
}

export const ScreenWrapper: React.FC<ScreenWrapperProps> = ({
  children,
  style,
  statusBarStyle = 'light-content',
  backgroundColor = COLORS.background,
}) => {
  return (
    <SafeAreaView style={[styles.container, { backgroundColor }, style]}>
      <ExpoStatusBar style="light" backgroundColor={backgroundColor} />
      {children}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingTop: Platform.OS === 'android' ? (StatusBar.currentHeight || 24) : 0,
  },
});

export default ScreenWrapper;
