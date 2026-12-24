import {usePalette} from '@/src/theme/AppThemeProvider';
import {useWindowDimensions,Easing,View} from 'react-native';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import { Tabs } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';

import { socialEnabled } from '@/src/features/social/scope';
import {useReducedMotion} from '@/src/theme/useMotion';
import {SelectionMarker} from '@/src/theme/MotionView';
import {motion} from '@/src/theme/motion';

function TabIcon({name,color,size,focused}:{name:React.ComponentProps<typeof Ionicons>['name'];color:string;size:number;focused:boolean}){
 const p=usePalette();return <SelectionMarker active={focused} style={{width:52,height:32,borderRadius:16,backgroundColor:focused?p.accentSoft:'transparent',alignItems:'center',justifyContent:'center'}}><Ionicons name={name} color={color} size={Math.min(size,24)} accessible={false}/></SelectionMarker>;
}

export default function TabLayout(){
  const palette=usePalette(),reduced=useReducedMotion();

  const {fontScale,width}=useWindowDimensions(),insets=useSafeAreaInsets();const tall=fontScale>=1.3||width<360;
  return <Tabs initialRouteName="index" screenOptions={{headerShown:false,tabBarActiveTintColor:palette.accent,tabBarInactiveTintColor:palette.muted,animation:reduced?'none':'fade',transitionSpec:reduced?undefined:{animation:'timing',config:{duration:motion.tab,easing:Easing.out(Easing.cubic)}},
    tabBarStyle:{backgroundColor:palette.surface,borderTopColor:palette.border,height:Math.max(64,Math.ceil(44+18*fontScale))+insets.bottom,paddingBottom:Math.max(6,insets.bottom)},tabBarLabelStyle:{fontSize:width<400?11:12,fontWeight:"600"},tabBarLabelPosition:"below-icon",tabBarAllowFontScaling:true,tabBarHideOnKeyboard:true,sceneStyle:{backgroundColor:palette.background}}}>
    <Tabs.Screen name="index" options={{title:'Início',tabBarAccessibilityLabel:'Início',tabBarIcon:props=><TabIcon name="home-outline" {...props}/>}}/>
    <Tabs.Screen name="shelf" options={{title:'Estante',tabBarAccessibilityLabel:'Sua estante',tabBarIcon:props=><TabIcon name="library-outline" {...props}/>}}/>
    <Tabs.Screen name="explore" options={{title:'Explorar',tabBarAccessibilityLabel:'Explorar catálogo de livros',tabBarIcon:props=><TabIcon name="search-outline" {...props}/>}}/>
    <Tabs.Screen name="clubs-tab" options={{title:'Clubes',href:socialEnabled?undefined:null,tabBarAccessibilityLabel:'Clubes de leitura',tabBarIcon:props=><TabIcon name="people-outline" {...props}/>}}/>
    <Tabs.Screen name="profile" options={{title:'Perfil',tabBarAccessibilityLabel:'Perfil da conta',tabBarIcon:props=><TabIcon name="person-outline" {...props}/>}}/>
  </Tabs>;
}
