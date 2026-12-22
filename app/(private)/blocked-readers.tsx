import React,{useCallback,useState} from 'react';
import {Alert,ScrollView,Text} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import {useRouter} from 'expo-router';
import {Button,Card,Header,Notice,Skeleton,useBody,useUI} from '@/components/ui';
import {useFocusedReading} from '@/src/services/useFocusedReading';
import {requestError} from '@/src/services/latestRequest';
import api from '@/src/services/api';
import {backOrReplace} from '@/src/services/navigation';
export default function BlockedReaders(){
 const ui=useUI(),body=useBody(),router=useRouter();
 const load=useCallback(async(signal:AbortSignal)=>(await api.get<{id:number;name:string}[]>('/users/me/blocks',{signal})).data,[]);
 const result=useFocusedReading(load,0),[pending,setPending]=useState<number|null>(null);
 async function unblock(id:number){setPending(id);try{await api.delete(`/users/${id}/block`);result.refresh();}catch(e){Alert.alert('Não foi possível desbloquear',requestError(e));}finally{setPending(null);}}
 return <SafeAreaView style={ui.screen}><ScrollView contentContainerStyle={body}><Header title="Leitores bloqueados" onBack={()=>backOrReplace(router,'/profile')}/>
 {result.loading?<Skeleton rows={2}/>:result.error?<><Notice error text={result.error}/><Button label="Tentar novamente" onPress={result.refresh}/></>:result.data?.length?result.data.map(reader=><Card key={reader.id}><Text style={ui.text}>{reader.name}</Text><Button label="Desbloquear" variant="secondary" disabled={pending!==null} busy={pending===reader.id} onPress={()=>void unblock(reader.id)}/></Card>):<Card><Text style={ui.muted}>Nenhum leitor bloqueado.</Text></Card>}
 </ScrollView></SafeAreaView>;
}
