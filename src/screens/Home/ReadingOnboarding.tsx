import React,{useEffect,useState} from 'react';
import {Text} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {useRouter} from 'expo-router';
import {Button,Card,useUI} from '@/components/ui';
export function ReadingOnboarding({userId}:{userId?:number}){
 const ui=useUI(),router=useRouter(),[visible,setVisible]=useState(false);
 const key=userId===undefined?null:`lethe:onboarding:v1:${userId}`;
 useEffect(()=>{let active=true;setVisible(false);if(key)void AsyncStorage.getItem(key).then(v=>{if(active)setVisible(v!=='done');}).catch(()=>{});return()=>{active=false;};},[key]);
 function dismiss(){setVisible(false);if(key)void AsyncStorage.setItem(key,'done').catch(()=>{});}
 if(!visible)return null;
 return <Card><Text style={[ui.text,{fontWeight:'700',fontSize:19}]}>Sua jornada no Lethe</Text>
 <Text style={ui.muted}>Encontre um livro, coloque-o na estante e registre as páginas lidas. Cada sessão atualiza suas metas automaticamente.</Text>
 <Button label="Explorar livros" icon="search-outline" onPress={()=>{dismiss();router.navigate('/explore');}}/>
 <Button label="Definir minhas metas" variant="secondary" onPress={()=>{dismiss();router.push('/reading-goals');}}/>
 <Button label="Agora não" variant="ghost" onPress={dismiss}/></Card>;
}
