import React from 'react';
import {Modal,Pressable,ScrollView,StyleSheet,Text,View} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import {Ionicons} from '@expo/vector-icons';
import {Button,Notice} from './ui';
import {usePalette,useThemedStyles} from '@/src/theme/AppThemeProvider';
import type {Palette} from '@/src/theme/tokens';
import {deletionNotice} from '@/src/services/contentRules';
import {useReducedMotion} from '@/src/theme/useMotion';

export type BookOptionsMode='options'|'confirm';
type Props={title:string;mode:BookOptionsMode;busy:boolean;error:string|null;onClose:()=>void;onEdit:()=>void;onAskDelete:()=>void;onConfirmDelete:()=>void;onBack:()=>void};

export function BookOptions({title,mode,busy,error,onClose,onEdit,onAskDelete,onConfirmDelete,onBack}:Props){
  const palette=usePalette(),styles=useThemedStyles(makeStyles),reduced=useReducedMotion();
  const confirming=mode==='confirm';
  const notice=deletionNotice('book');
  const dismiss=()=>{if(!busy)(confirming?onBack:onClose)();};
  return <Modal transparent visible animationType={reduced?'none':'fade'} onRequestClose={dismiss}>
    <SafeAreaView style={styles.overlay} edges={['top','bottom','left','right']}>
      <Pressable style={StyleSheet.absoluteFill} onPress={dismiss} accessible={false} importantForAccessibility="no" disabled={busy}/>
      <View style={styles.sheet} accessibilityViewIsModal>
        <ScrollView bounces={false} contentContainerStyle={styles.content}>
          <View style={[styles.icon,confirming&&{backgroundColor:palette.dangerSoft}]}>
            <Ionicons accessible={false} name={confirming?'trash-outline':'book-outline'} size={25} color={confirming?palette.danger:palette.accent}/>
          </View>
          <Text accessibilityRole="header" style={styles.heading}>{confirming?notice.title:'Opções do livro'}</Text>
          <Text style={styles.bookTitle} numberOfLines={3}>{title}</Text>
          {confirming?<>
            <Text style={styles.description}>{notice.message}</Text>
            {!!error&&<Notice error text={error}/>}
            <Button label="Excluir" icon="trash-outline" variant="danger" busy={busy} onPress={onConfirmDelete} testID="confirm-delete-book"/>
            <Button label="Cancelar" variant="secondary" disabled={busy} onPress={onBack}/>
          </>:<>
            <Button label="Editar livro" icon="create-outline" variant="secondary" onPress={onEdit} testID="edit-book-option"/>
            <Button label="Excluir livro" icon="trash-outline" variant="danger" onPress={onAskDelete} testID="delete-book-option"/>
            <Button label="Cancelar" variant="ghost" onPress={onClose}/>
          </>}
        </ScrollView>
      </View>
    </SafeAreaView>
  </Modal>;
}

const makeStyles=(p:Palette)=>StyleSheet.create({
  overlay:{flex:1,backgroundColor:p.overlay,justifyContent:'flex-end',alignItems:'center',padding:16},
  sheet:{width:'100%',maxWidth:480,maxHeight:'90%',backgroundColor:p.surface,borderColor:p.border,borderWidth:1,borderRadius:20,overflow:'hidden'},
  content:{padding:20,gap:12},
  icon:{width:48,height:48,borderRadius:14,backgroundColor:p.accentSoft,alignItems:'center',justifyContent:'center'},
  heading:{fontSize:23,fontWeight:'700',color:p.text},
  bookTitle:{fontSize:16,fontWeight:'600',color:p.secondary,marginBottom:4},
  description:{fontSize:15,lineHeight:23,color:p.text,marginBottom:4},
});
