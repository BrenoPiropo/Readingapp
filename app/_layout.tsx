import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { Drawer } from 'expo-router/drawer';
import { View, Image, StyleSheet, SafeAreaView, Text } from 'react-native';
import { useEffect } from 'react';
import * as SplashScreen from 'expo-splash-screen';

SplashScreen.preventAutoHideAsync();

function CustomDrawerContent() {
  return (
    <SafeAreaView style={styles.drawerContainer}>
      <View style={styles.profileSection}>
        {/* Foto de Perfil com borda destacada */}
        <Image 
          source={{ uri: 'https://github.com/brenopiropo.png' }} 
          style={styles.profileImage}
        />
        <Text style={styles.profileName}>Breno Piropo</Text>
      </View>
    </SafeAreaView>
  );
}

export default function RootLayout() {
  useEffect(() => {
    SplashScreen.hideAsync();
  }, []);

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <Drawer 
        drawerContent={() => <CustomDrawerContent />}
        screenOptions={{
          // Isso remove o título/header de TODAS as telas do Drawer
          headerShown: false, 
          drawerStyle: {
            width: 140, 
            backgroundColor: '#FFFFFF',
          },
        }}
      >
        <Drawer.Screen
          name="(tabs)" 
          options={{
            drawerLabel: 'Hoe',
            // O título aqui é removido visualmente pelo headerShown: false acima
          }}
        />
      </Drawer>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  drawerContainer: {
    flex: 1,
    alignItems: 'center',
    paddingTop: 50,
    backgroundColor: '#FFF',
  },
  profileSection: {
    alignItems: 'center',
  },
  profileImage: {
    width: 70,
    height: 70,
    borderRadius: 35,
    borderWidth: 3,
    borderColor: '#007AFF',
    marginBottom: 10,
  },
  profileName: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#1C1C1E',
    textAlign: 'center',
  },
});