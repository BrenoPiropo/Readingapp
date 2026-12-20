import { socialEnabled } from '@/src/features/social/scope';
import { SyncProvider } from '@/src/offline/SyncProvider';
import { Stack } from 'expo-router';
import { palette } from '@/src/theme/tokens';

export default function PrivateLayout(){
  return <SyncProvider><Stack initialRouteName="(tabs)" screenOptions={{headerShown:false,contentStyle:{backgroundColor:palette.background}}}>
    <Stack.Screen name="(tabs)"/>
    <Stack.Screen name="book/[id]"/>
    <Stack.Screen name="create-book"/>
    <Stack.Screen name="edit-book"/>
    <Stack.Screen name="create-session"/>
    <Stack.Screen name="create-insight"/>
    <Stack.Screen name="book-insights"/>
    <Stack.Screen name="create-review"/>
  <Stack.Screen name="sync"/>
    <Stack.Protected guard={socialEnabled}>
      <Stack.Screen name="feed"/>
      <Stack.Screen name="clubs"/>
      <Stack.Screen name="club/[id]/index"/>
      <Stack.Screen name="club/[id]/messages"/>
      <Stack.Screen name="leaderboard"/>
    </Stack.Protected>
    <Stack.Screen name="xp"/>
    <Stack.Screen name="account-data"/>
    <Stack.Screen name="leadership"/>
  </Stack></SyncProvider>;
}
