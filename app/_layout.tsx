import { Stack } from "expo-router";
import { ScoreProvider } from "../src/context/ScoreContext";

export default function Layout() {
  return (
    <ScoreProvider>
      <Stack screenOptions={{ headerShown: false }}>
        {/* 'index' é a tela de Categorias */}
        <Stack.Screen name="index" /> 
        {/* 'Home' é a tela de Estudo (Words) */}
        <Stack.Screen name="Home" />
        {/*  ADICIONE ESTA LINHA: 'Review' é a sua nova tela de erros */}
        <Stack.Screen name="Review" />
        
        <Stack.Screen name="Ranking" />

      </Stack>
    </ScoreProvider>
  );
}