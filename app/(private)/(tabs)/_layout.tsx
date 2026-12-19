import { Tabs } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { palette } from '@/src/theme/tokens';

export default function TabLayout(){
  return <Tabs screenOptions={{headerShown:false,tabBarActiveTintColor:palette.accent,tabBarInactiveTintColor:palette.muted,
    tabBarStyle:{backgroundColor:palette.surface,borderTopColor:palette.border},tabBarAllowFontScaling:true,tabBarHideOnKeyboard:true,sceneStyle:{backgroundColor:palette.background}}}>
    <Tabs.Screen name="index" options={{title:'Estante',tabBarAccessibilityLabel:'Sua estante',tabBarIcon:({color,size})=><Ionicons name="library-outline" color={color} size={size}/>}}/>
    <Tabs.Screen name="explore" options={{title:'Explorar',tabBarAccessibilityLabel:'Explorar catálogo de livros',tabBarIcon:({color,size})=><Ionicons name="search-outline" color={color} size={size}/>}}/>
    <Tabs.Screen name="profile" options={{title:'Perfil',tabBarAccessibilityLabel:'Perfil da conta',tabBarIcon:({color,size})=><Ionicons name="person-circle-outline" color={color} size={size}/>}}/>
  </Tabs>;
}
