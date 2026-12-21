import {usePalette} from '@/src/theme/AppThemeProvider';
import {useWindowDimensions} from 'react-native';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import { Tabs } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';

import { socialEnabled } from '@/src/features/social/scope';

export default function TabLayout(){
  const palette=usePalette();

  const {fontScale,width}=useWindowDimensions(),insets=useSafeAreaInsets();const tall=fontScale>=1.3||width<360;
  return <Tabs initialRouteName="index" screenOptions={{headerShown:false,tabBarActiveTintColor:palette.accent,tabBarInactiveTintColor:palette.muted,
    tabBarStyle:{backgroundColor:palette.surface,borderTopColor:palette.border,height:Math.max(64,Math.ceil(40+18*fontScale))+insets.bottom,paddingBottom:Math.max(6,insets.bottom)},tabBarLabelStyle:{fontSize:width<400?11:12,fontWeight:"600"},tabBarLabelPosition:tall?"below-icon":undefined,tabBarAllowFontScaling:true,tabBarHideOnKeyboard:true,sceneStyle:{backgroundColor:palette.background}}}>
    <Tabs.Screen name="index" options={{title:'Início',tabBarAccessibilityLabel:'Início',tabBarIcon:({color,size})=><Ionicons name="home-outline" color={color} size={size}/>}}/>
    <Tabs.Screen name="shelf" options={{title:'Estante',tabBarAccessibilityLabel:'Sua estante',tabBarIcon:({color,size})=><Ionicons name="library-outline" color={color} size={size}/>}}/>
    <Tabs.Screen name="explore" options={{title:'Explorar',tabBarAccessibilityLabel:'Explorar catálogo de livros',tabBarIcon:({color,size})=><Ionicons name="search-outline" color={color} size={size}/>}}/>
    <Tabs.Screen name="clubs-tab" options={{title:'Clubes',href:socialEnabled?undefined:null,tabBarAccessibilityLabel:'Clubes de leitura',tabBarIcon:({color,size})=><Ionicons name="people-outline" color={color} size={size}/>}}/>
    <Tabs.Screen name="profile" options={{title:'Perfil',tabBarAccessibilityLabel:'Perfil da conta',tabBarIcon:({color,size})=><Ionicons name="person-circle-outline" color={color} size={size}/>}}/>
  </Tabs>;
}
