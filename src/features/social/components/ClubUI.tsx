import React from "react";
import {
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  TextInputProps,
  View,
  ActivityIndicator,
} from "react-native";
import { palette } from "@/src/theme/tokens";
export function ClubAction({
  label,
  onPress,
  disabled = false,
  danger = false,
}: {
  label: string;
  onPress: () => void;
  disabled?: boolean;
  danger?: boolean;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      style={[
        styles.button,
        disabled && { opacity: 0.5 },
        danger && { borderColor: palette.danger },
      ]}
    >
      <Text style={[styles.action, danger && { color: palette.danger }]}>
        {label}
      </Text>
    </Pressable>
  );
}
export function ClubField({
  label,
  ...props
}: TextInputProps & { label: string }) {
  return (
    <View style={{ gap: 6 }}>
      <Text style={styles.label}>{label}</Text>
      <TextInput
        {...props}
        accessibilityLabel={label}
        placeholderTextColor={palette.secondary}
        style={[
          styles.input,
          props.multiline && { minHeight: 90, textAlignVertical: "top" },
        ]}
      />
    </View>
  );
}
export function ClubCard({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <View style={styles.card}>
      <Text accessibilityRole="header" style={styles.title}>
        {title}
      </Text>
      {children}
    </View>
  );
}
export function ClubText({ children }: { children: React.ReactNode }) {
  return <Text style={styles.text}>{children}</Text>;
}
export function ClubError({ message }: { message: string | null }) {
  return message ? (
    <Text accessibilityRole="alert" style={styles.error}>
      {message}
    </Text>
  ) : null;
}
export function ClubLoading() {
  return (
    <ActivityIndicator color={palette.accent} accessibilityLabel="Carregando" />
  );
}
export const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: palette.background },
  body: { padding: 18, gap: 16, paddingBottom: 42 },
  card: {
    padding: 16,
    borderWidth: 1,
    borderColor: palette.border,
    backgroundColor: palette.surface,
    borderRadius: 14,
    gap: 12,
  },
  title: { color: palette.text, fontSize: 21, fontWeight: "700" },
  heading: { color: palette.text, fontSize: 30, fontWeight: "800" },
  text: { color: palette.secondary, fontSize: 16 },
  label: { color: palette.text, fontWeight: "600" },
  input: {
    color: palette.text,
    borderWidth: 1,
    borderColor: palette.border,
    borderRadius: 10,
    padding: 12,
    minHeight: 48,
    backgroundColor: palette.background,
  },
  button: {
    minHeight: 48,
    borderWidth: 1,
    borderColor: palette.border,
    borderRadius: 10,
    padding: 12,
    justifyContent: "center",
  },
  action: { color: palette.accent, fontWeight: "700", textAlign: "center" },
  error: { color: palette.danger },
  row: { flexDirection: "row", flexWrap: "wrap", gap: 10 },
});
