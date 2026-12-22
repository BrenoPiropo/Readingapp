import {usePalette} from '@/src/theme/AppThemeProvider';
import {useReducedMotion} from '@/src/theme/useMotion';
import { socialEnabled,communityEnabled } from '@/src/features/social/scope';
import { SyncProvider } from '@/src/offline/SyncProvider';
import { Stack } from 'expo-router';
import {motion} from '@/src/theme/motion';


export default function PrivateLayout(){
  const palette=usePalette();

  const reduced=useReducedMotion();
  return <SyncProvider><Stack initialRouteName="(tabs)" screenOptions={{headerShown:false,animation:reduced?"none":"slide_from_right",animationDuration:motion.modal,contentStyle:{backgroundColor:palette.background}}}>
    <Stack.Screen name="(tabs)"/>
    <Stack.Screen name="book/[id]"/>
    <Stack.Screen name="create-book"/>
    <Stack.Screen name="edit-book"/>
    <Stack.Screen name="create-session"/>
    <Stack.Screen name="create-insight"/>
    <Stack.Screen name="book-insights"/>
    <Stack.Screen name="create-review"/>
  <Stack.Screen name="sync"/>
    <Stack.Protected guard={communityEnabled}>
      <Stack.Screen name="feed"/>
    </Stack.Protected>
    <Stack.Protected guard={socialEnabled}>
      <Stack.Screen name="clubs"/>
      <Stack.Screen name="club/[id]/index"/>
      <Stack.Screen name="club/[id]/messages"/>
    </Stack.Protected>
    <Stack.Screen name="leaderboard"/>
    <Stack.Screen name="reader/[id]"/>
    <Stack.Screen name="edit-profile"/><Stack.Screen name="blocked-readers"/>
    <Stack.Screen name="xp"/>
    <Stack.Screen name="reading-goals"/>
    <Stack.Screen name="reading-stats"/>
    <Stack.Screen name="account-data"/>
    <Stack.Screen name="leadership"/>
  </Stack></SyncProvider>;
}
