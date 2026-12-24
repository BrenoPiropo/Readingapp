import {MotionProvider,useReducedMotion} from '@/src/theme/useMotion';
import { DarkTheme, DefaultTheme, ThemeProvider } from '@react-navigation/native';
import { AppThemeProvider,useAppTheme,usePalette } from '@/src/theme/AppThemeProvider';
import { StatusBar } from 'expo-status-bar';
import { Stack, usePathname } from 'expo-router';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { ActivityIndicator, Pressable, Text } from 'react-native';
import { SafeAreaProvider,SafeAreaView } from 'react-native-safe-area-context';
import { SessionProvider, useSession } from '@/src/auth/SessionProvider';
import {ThemeTransition} from '@/src/theme/MotionView';
import {useFonts} from 'expo-font';
import {Inter_400Regular} from '@expo-google-fonts/inter/400Regular';
import {Inter_600SemiBold} from '@expo-google-fonts/inter/600SemiBold';
import {Inter_700Bold} from '@expo-google-fonts/inter/700Bold';
import {Manrope_700Bold} from '@expo-google-fonts/manrope/700Bold';
import {useCallback,useState,useEffect,useRef} from 'react';
import {recordMetric,flushMetrics,screenCategory,initMetrics,installFatalDiagnostics} from '@/src/services/mobileMetrics';
import * as SplashScreen from 'expo-splash-screen';
import {LetheStartup,LETHE_SPLASH_BACKGROUND} from '@/components/LetheStartup';
import {RecoveryBoundary} from '@/components/RecoveryBoundary';

import api from '@/src/services/api';
import {configureCatalogGateway} from '@/src/services/bookSearchApi';
configureCatalogGateway(async (route,params,signal)=>(await api.get(route,{params,signal,timeout:11000})).data);
void SplashScreen.preventAutoHideAsync().catch(()=>{});

function Navigation() {
  const palette=usePalette();
  const reduced=useReducedMotion();
  const { user, loading, restoreError, retry, signOut } = useSession();
  const pathname=usePathname(); const marker=useRef({path:'',started:0}); if(marker.current.path!==pathname)marker.current={path:pathname,started:performance.now()};
  useEffect(()=>{if(!user||loading)return;const started=marker.current.started;const frame=requestAnimationFrame(()=>{void recordMetric('screen_ready',screenCategory(pathname),Math.min(60000,Math.max(0,Math.round(performance.now()-started)))).then(flushMetrics);});return()=>cancelAnimationFrame(frame);},[pathname,!!user,loading]);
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
      <Stack screenOptions={{headerShown:false,animation:reduced?'none':'fade',animationDuration:250,contentStyle:{backgroundColor:palette.background}}}>
        <Stack.Protected guard={!user}><Stack.Screen name="sign-in"/></Stack.Protected>
        <Stack.Protected guard={!!user}><Stack.Screen name="(private)"/></Stack.Protected>
      </Stack>
    </ThemeProvider>
  );
}
function AppContent(){
 useEffect(()=>{void initMetrics().catch(()=>{});return installFatalDiagnostics();},[]);
 const {palette,ready}=useAppTheme();
 const [fontsReady,fontError]=useFonts({Inter_400Regular,Inter_600SemiBold,Inter_700Bold,Manrope_700Bold});
 const [startupVisible,setStartupVisible]=useState(true);
 const finishStartup=useCallback(()=>setStartupVisible(false),[]);
 const contentReady=ready&&(fontsReady||!!fontError);
 return <GestureHandlerRootView style={{flex:1,backgroundColor:startupVisible?LETHE_SPLASH_BACKGROUND:palette.background}}><SafeAreaProvider><MotionProvider>
  <StatusBar style={startupVisible||palette.mode==='dark'?'light':'dark'}/>
  {contentReady?<SessionProvider><ThemeTransition mode={palette.mode} background={palette.background}><Navigation/></ThemeTransition></SessionProvider>:<SafeAreaView style={{flex:1,backgroundColor:palette.background}}/>}
  {startupVisible&&<LetheStartup ready={contentReady} onFinished={finishStartup}/>}
 </MotionProvider></SafeAreaProvider></GestureHandlerRootView>;
}
export default function RootLayout(){return <RecoveryBoundary><AppThemeProvider><AppContent/></AppThemeProvider></RecoveryBoundary>;}
