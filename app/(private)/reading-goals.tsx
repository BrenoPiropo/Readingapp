import React from 'react';
import {ScrollView} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import {useRouter} from 'expo-router';
import {Header,useBody,useUI} from '@/components/ui';
import {ReadingGoals} from '@/components/ReadingGoals';
import {useSync} from '@/src/offline/SyncProvider';
import {useSession} from '@/src/auth/SessionProvider';
import {backOrReplace} from '@/src/services/navigation';

export default function ReadingGoalsScreen(){
  const ui=useUI(),body=useBody(),router=useRouter(),{confirmedRevision}=useSync(),{user}=useSession();
  return <SafeAreaView style={ui.screen}><ScrollView contentContainerStyle={body}>
    <Header title="Metas de leitura" onBack={()=>backOrReplace(router,'/profile')}/>
    <ReadingGoals key={user?.id} revision={confirmedRevision} refreshVersion={0}/>
  </ScrollView></SafeAreaView>;
}
