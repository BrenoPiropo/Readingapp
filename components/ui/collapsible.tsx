import { PropsWithChildren, useState } from 'react';
import { StyleSheet, Text, TouchableOpacity, View, useColorScheme } from 'react-native';
import { IconSymbol } from './icon-symbol';

export function Collapsible({ children, title }: PropsWithChildren & { title: string }) {
  const [isOpen, setIsOpen] = useState(false);
  const color = useColorScheme() === 'dark' ? '#ECEDEE' : '#11181C';
  return (
    <View>
      <TouchableOpacity style={styles.heading} onPress={() => setIsOpen(value => !value)}
        accessibilityRole="button" accessibilityState={{ expanded: isOpen }} activeOpacity={0.8}>
        <IconSymbol name="chevron.right" size={18} weight="medium" color={color}
          style={{ transform: [{ rotate: isOpen ? '90deg' : '0deg' }] }} />
        <Text style={{ color, fontWeight: '600' }}>{title}</Text>
      </TouchableOpacity>
      {isOpen && <View style={styles.content}>{children}</View>}
    </View>
  );
}
const styles = StyleSheet.create({
  heading: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  content: { marginTop: 6, marginLeft: 24 },
});
