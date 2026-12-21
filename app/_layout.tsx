import {MotionProvider,useReducedMotion} from '@/src/theme/useMotion';
import { DarkTheme, DefaultTheme, ThemeProvider } from '@react-navigation/native';
import { AppThemeProvider,useAppTheme,usePalette } from '@/src/theme/AppThemeProvider';
import { StatusBar } from 'expo-status-bar';
import { Stack } from 'expo-router';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { ActivityIndicator, Pressable, Text } from 'react-native';
import { SafeAreaProvider,SafeAreaView } from 'react-native-safe-area-context';
import { SessionProvider, useSession } from '@/src/auth/SessionProvider';

function Navigation() {
  const palette=usePalette();
  const reduced=useReducedMotion();
  const { user, loading, restoreError, retry, signOut } = useSession();
  const base=palette.mode==='dark'?DarkTheme:DefaultTheme;
  if (loading || restoreError) return (
    <SafeAreaView style={{ flex:1,backgroundColor:palette.background,alignItems:'center',justifyContent:'center',padding:24,gap:18 }}>
      {loading ? <ActivityIndicator color={palette.accent} size="large" /> : <>
        <Text style={{color:palette.text,textAlign:'center'}}>Não foi possível verificar ou limpar sua sessão.</Text>
        <Pressable accessibilityRole="button" style={{minHeight:48,justifyContent:'center'}} onPress={()=>void retry()}><Text style={{color:palette.accent}}>Tentar novamente</Text></Pressable>
        <Pressable accessibilityRole="button" style={{minHeight:48,justifyContent:'center'}} onPress={()=>void signOut()}><Text style={{color:palette.text}}>Limpar sessão</Text></Pressable>
      </>}
    </SafeAreaView>
  );
  return (
    <ThemeProvider value={{...base, colors:{...base.colors,background:palette.background,card:palette.surface,text:palette.text,border:palette.border,primary:palette.accent,notification:palette.danger}}}>
      <Stack screenOptions={{headerShown:false,animation:reduced?'none':'default',contentStyle:{backgroundColor:palette.background}}}>
        <Stack.Protected guard={!user}><Stack.Screen name="sign-in"/></Stack.Protected>
        <Stack.Protected guard={!!user}><Stack.Screen name="(private)"/></Stack.Protected>
      </Stack>
    </ThemeProvider>
  );
}
function AppContent(){
 const {palette,ready}=useAppTheme();
 return <GestureHandlerRootView style={{flex:1,backgroundColor:palette.background}}><SafeAreaProvider>
  <StatusBar style={palette.mode==='dark'?'light':'dark'}/>
  {ready?<MotionProvider><SessionProvider><Navigation/></SessionProvider></MotionProvider>:<SafeAreaView style={{flex:1,alignItems:'center',justifyContent:'center',backgroundColor:palette.background}}><ActivityIndicator color={palette.accent}/></SafeAreaView>}
 </SafeAreaProvider></GestureHandlerRootView>;
}
export default function RootLayout(){return <AppThemeProvider><AppContent/></AppThemeProvider>;}
