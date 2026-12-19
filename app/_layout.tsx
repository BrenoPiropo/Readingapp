import { Stack } from 'expo-router';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { ActivityIndicator, Pressable, Text, View } from 'react-native';
import { SafeAreaProvider,SafeAreaView } from 'react-native-safe-area-context';
import { SessionProvider, useSession } from '@/src/auth/SessionProvider';

function Navigation() {
  const { user, loading, restoreError, retry, signOut } = useSession();
  if (loading || restoreError) return (
    <SafeAreaView style={{ flex: 1, backgroundColor: '#0B0F1A', alignItems: 'center', justifyContent: 'center', padding: 24, gap: 18 }}>
      {loading ? <ActivityIndicator color="#38BDF8" size="large" /> : <>
        <Text style={{ color: '#fff', textAlign: 'center' }}>Não foi possível verificar ou limpar sua sessão.</Text>
        <Pressable accessibilityRole="button" style={{minHeight:48,justifyContent:"center"}} onPress={() => void retry()}><Text style={{ color: '#38BDF8' }}>Tentar novamente</Text></Pressable>
        <Pressable accessibilityRole="button" style={{minHeight:48,justifyContent:"center"}} onPress={() => void signOut()}><Text style={{ color: '#fff' }}>Limpar sessão</Text></Pressable>
      </>}
    </SafeAreaView>
  );
  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Protected guard={!user}><Stack.Screen name="sign-in" /></Stack.Protected>
      <Stack.Protected guard={!!user}><Stack.Screen name="(private)" /></Stack.Protected>
    </Stack>
  );
}
export default function RootLayout() {
  return <GestureHandlerRootView style={{ flex: 1 }}><SafeAreaProvider><SessionProvider><Navigation /></SessionProvider></SafeAreaProvider></GestureHandlerRootView>;
}
