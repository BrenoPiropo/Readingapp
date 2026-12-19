import { Drawer } from 'expo-router/drawer';
import { Pressable, SafeAreaView, Text, View } from 'react-native';
import { useSession } from '@/src/auth/SessionProvider';

function DrawerContent() {
  const { user, signOut } = useSession();
  return <SafeAreaView style={{ flex: 1, padding: 20, paddingTop: 50, gap: 12 }}>
    <View><Text style={{ fontSize: 20, fontWeight: 'bold' }}>{user?.name}</Text><Text>{user?.email}</Text></View>
    <Pressable accessibilityRole="button" onPress={() => void signOut()}><Text style={{ color: '#B91C1C', paddingVertical: 12 }}>Sair da conta</Text></Pressable>
  </SafeAreaView>;
}
export default function PrivateLayout() {
  return <Drawer drawerContent={() => <DrawerContent />} screenOptions={{ headerShown: false, drawerStyle: { width: 260 } }}>
    <Drawer.Screen name="(tabs)" options={{ drawerLabel: 'Estante' }} />
  </Drawer>;
}
