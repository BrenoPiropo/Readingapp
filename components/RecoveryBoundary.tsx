import {recordMetric} from '@/src/services/mobileMetrics';
import React from 'react';
import { Pressable, Text, View, useColorScheme } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import * as SplashScreen from 'expo-splash-screen';
import { palettes } from '@/src/theme/tokens';
import { nextRecoveryEvent, RECOVERY_EVENT_KEY } from '@/src/services/recoveryEvent';

function RecoveryScreen({retry}:{retry:()=>void}) {
  const palette = palettes[useColorScheme() === 'dark' ? 'dark' : 'light'];
  React.useEffect(()=>{void SplashScreen.hideAsync().catch(()=>{});},[]);
  return <SafeAreaProvider><SafeAreaView style={{flex:1,backgroundColor:palette.background,justifyContent:'center',padding:24}}>
    <View style={{gap:16}}>
      <Text accessibilityRole="header" style={{color:palette.text,fontSize:24,fontWeight:'700'}}>Não foi possível abrir esta tela</Text>
      <Text style={{color:palette.text,fontSize:16}}>Tente carregar o aplicativo novamente. Seus dados locais não serão apagados.</Text>
      <Pressable accessibilityRole="button" onPress={retry} style={{minHeight:48,borderWidth:1,borderColor:palette.accent,borderRadius:12,justifyContent:'center',alignItems:'center',padding:12}}>
        <Text style={{color:palette.accent,fontWeight:'600'}}>Tentar novamente</Text>
      </Pressable>
    </View>
  </SafeAreaView></SafeAreaProvider>;
}

export class RecoveryBoundary extends React.Component<{children:React.ReactNode},{failed:boolean;attempt:number}> {
  state={failed:false,attempt:0};
  static getDerivedStateFromError(){return {failed:true};}
  componentDidCatch(){
    void recordMetric('render_failure');
    // Do not send raw exceptions or identifiers to logs or external services.
    void AsyncStorage.getItem(RECOVERY_EVENT_KEY).then(raw=>AsyncStorage.setItem(RECOVERY_EVENT_KEY,JSON.stringify(nextRecoveryEvent(raw)))).catch(()=>{});
  }
  render(){return this.state.failed?<RecoveryScreen retry={()=>this.setState(s=>({failed:false,attempt:s.attempt+1}))}/>:<React.Fragment key={this.state.attempt}>{this.props.children}</React.Fragment>;}
}
