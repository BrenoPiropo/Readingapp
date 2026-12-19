import React from 'react';
import { View,Text,Pressable,StyleSheet,ScrollView,Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useSession } from '@/src/auth/SessionProvider';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { palette,TOUCH_TARGET } from '@/src/theme/tokens';

export default function ProfileScreen(){
  const {user,signOut}=useSession(),router=useRouter();
  return <SafeAreaView style={styles.screen} edges={['top','left','right']}>
    <ScrollView contentContainerStyle={styles.body}>
      <Text accessibilityRole="header" style={styles.title}>Seu perfil</Text>
      <View style={styles.card}>
        <Ionicons accessible={false} name="person-circle-outline" size={70} color={palette.accent}/>
        <Text accessibilityRole="header" style={styles.name}>{user?.name??'Leitor'}</Text>
        <Text selectable style={styles.email}>{user?.email}</Text>
      </View>
      <Pressable accessibilityRole="button" style={styles.action} onPress={()=>router.navigate('/')}><Text style={styles.actionText}>Ir para minha estante</Text></Pressable>
      <Pressable accessibilityRole="button" style={styles.action} onPress={()=>router.navigate('/explore')}><Text style={styles.actionText}>Buscar livros no catálogo</Text></Pressable>
      <Pressable accessibilityRole="button" style={styles.action} onPress={()=>router.push('/xp')}><Text style={styles.actionText}>Meu progresso e XP</Text></Pressable>
      <Pressable accessibilityRole="button" style={styles.action} onPress={()=>router.push('/feed')}><Text style={styles.actionText}>Comunidade</Text></Pressable>
      <Pressable accessibilityRole="button" style={styles.action} onPress={()=>router.push('/account-data')}><Text style={styles.actionText}>Privacidade e meus dados</Text></Pressable>
      <Pressable accessibilityRole="button" style={styles.action} onPress={()=>router.push('/sync')}><Text style={styles.actionText}>Sincronizacao</Text></Pressable>
      <Pressable accessibilityRole="button" style={[styles.action,{borderColor:'#7F1D1D'}]} onPress={()=>Alert.alert('Sair da conta?','Sua sessão será encerrada.',[{text:'Cancelar',style:'cancel'},{text:'Sair',style:'destructive',onPress:()=>void signOut()}])}><Text style={[styles.actionText,{color:palette.danger}]}>Sair da conta</Text></Pressable>
    </ScrollView>
  </SafeAreaView>;
}
const styles=StyleSheet.create({screen:{flex:1,backgroundColor:palette.background},body:{padding:20,gap:16},title:{fontSize:28,fontWeight:'800',color:palette.text},card:{backgroundColor:palette.surface,padding:20,borderRadius:18,borderWidth:1,borderColor:palette.border,alignItems:'center',gap:8},name:{fontSize:22,fontWeight:'700',color:palette.text,textAlign:'center'},email:{fontSize:15,color:palette.secondary,textAlign:'center'},action:{minHeight:TOUCH_TARGET,padding:14,backgroundColor:palette.surface,borderRadius:12,borderWidth:1,borderColor:palette.border,justifyContent:'center'},actionText:{fontSize:15,color:palette.accent,fontWeight:'600'}});
