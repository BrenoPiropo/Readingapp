import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';

export function RequestError({ message, retry, back, backLabel = 'Voltar' }: {
  message: string; retry: () => void; back?: () => void; backLabel?: string;
}) {
  return <View style={styles.box} accessibilityRole="alert">
    <Text style={styles.title}>Não foi possível carregar</Text>
    <Text style={styles.message}>{message}</Text>
    <TouchableOpacity accessibilityRole="button" onPress={retry} style={styles.button}>
      <Text style={styles.buttonText}>Tentar novamente</Text>
    </TouchableOpacity>
    {back && <TouchableOpacity accessibilityRole="button" onPress={back} style={styles.button}>
      <Text style={styles.buttonText}>{backLabel}</Text>
    </TouchableOpacity>}
  </View>;
}
const styles = StyleSheet.create({
  box: { alignItems: 'center', justifyContent: 'center', padding: 24, gap: 12 },
  title: { color: '#F8FAFC', fontWeight: '700', fontSize: 18, textAlign: 'center' },
  message: { color: '#CBD5E1', textAlign: 'center', fontSize: 14 },
  button: { backgroundColor: '#162C3E', borderRadius: 12, paddingHorizontal: 20, paddingVertical: 12, minHeight:48, justifyContent:"center" },
  buttonText: { color: '#7DD3FC', fontWeight: '600' },
});
