import React from 'react';
import {RefreshControl,ScrollView,StyleSheet,Text,View} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import {useRouter} from 'expo-router';
import {Button,Card,Header,Notice,SettingsGroup,SettingsRow,Skeleton,useBody,useUI} from '@/components/ui';
import {usePalette,useThemedStyles} from '@/src/theme/AppThemeProvider';
import type {Palette} from '@/src/theme/tokens';
import {useSync} from '@/src/offline/SyncProvider';
import {useFocusedReading} from '@/src/services/useFocusedReading';
import {loadReadingStats} from '@/src/services/readingDashboard';
import {backOrReplace} from '@/src/services/navigation';

export default function ReadingStatsScreen(){
  const palette=usePalette(),styles=useThemedStyles(makeStyles),ui=useUI(),body=useBody(),router=useRouter(),{confirmedRevision}=useSync();
  const {data,loading,error,refresh}=useFocusedReading(loadReadingStats,confirmedRevision);
  return <SafeAreaView style={ui.screen}><ScrollView contentContainerStyle={body} refreshControl={<RefreshControl refreshing={loading&&!!data} onRefresh={refresh} tintColor={palette.accent} colors={[palette.accent]}/> }>
    <Header title="Estatísticas" onBack={()=>backOrReplace(router,'/profile')}/>
    {data?<View style={styles.grid}>{[['Livros na estante',data.books],['Em leitura',data.reading],['Páginas lidas',data.pagesRead],['Páginas únicas',data.uniquePagesRead]].map(([label,value])=><View key={String(label)} style={styles.metric}><Text style={styles.value}>{value}</Text><Text style={ui.muted}>{label}</Text></View>)}</View>:loading?<Skeleton label="Carregando estatísticas" rows={2}/>:null}
    {!!error&&<Card><Notice error text={(data?'Dados anteriores. ':'')+error}/><Button label="Tentar novamente" variant="secondary" onPress={refresh}/></Card>}
    <SettingsGroup><SettingsRow label="Livros finalizados" icon="checkmark-circle-outline" onPress={()=>router.navigate({pathname:'/shelf',params:{status:'finished',resetSearch:String(Date.now())}})}/></SettingsGroup>
    <Text style={ui.muted}>Páginas lidas incluem releituras; páginas únicas contam cada página do livro uma só vez.</Text>
  </ScrollView></SafeAreaView>;
}
const makeStyles=(p:Palette)=>StyleSheet.create({grid:{flexDirection:'row',flexWrap:'wrap',gap:12},metric:{backgroundColor:p.surface,borderColor:p.border,borderWidth:1,borderRadius:16,padding:16,gap:6,flexBasis:'45%',flexGrow:1,minWidth:115},value:{fontSize:30,fontWeight:'700',color:p.text}});
