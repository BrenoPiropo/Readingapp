import { Stack } from "expo-router";
import { ScoreProvider } from "../src/context/ScoreContext";
import { StatusBar } from "expo-status-bar";
import { COLORS } from "../src/styles/theme";

export default function Layout() {
  return (
    <ScoreProvider>
      <StatusBar style="light" backgroundColor={COLORS.background} />
      <Stack screenOptions={{ 
        headerShown: false,
        contentStyle: { backgroundColor: COLORS.background },
        animation: 'fade_from_bottom' 
      }}>
        <Stack.Screen name="index" /> 
        <Stack.Screen name="register" /> 
        <Stack.Screen name="Categories" /> 
        <Stack.Screen name="Home" />
        <Stack.Screen name="AiTutor" />
        <Stack.Screen name="Review" />
        <Stack.Screen name="Quests" />
        <Stack.Screen name="Ranking" />
        <Stack.Screen name="Charade" />
        <Stack.Screen name="Force" />
        <Stack.Screen name="WordScramble" />
        <Stack.Screen name="perfil" />
      </Stack>
    </ScoreProvider>
  );
}