import React, { useState,useCallback,useRef } from 'react';
import { View,Text,TouchableOpacity,FlatList,ActivityIndicator,Alert,StatusBar,Modal,ScrollView,TextInput } from 'react-native';
import { useLocalSearchParams,useRouter,useFocusEffect } from 'expo-router';
import api from '../../services/api';
import { styles } from './styles';
import { LatestRequest,RequestState } from '../../services/latestRequest';
import { validateInsight,contentError,CONTENT_MAX,deletionNotice } from '../../services/contentRules';
import { parsePage } from '../../services/readingRules';
import { RequestError } from '../../../components/RequestError';

interface Insight {id:number;content:string;createdAt:string;page?:number|null;sessionId?:number|null;isPublic?:boolean}
interface BookContext {id:number;totalPages:number;insights:Insight[]}

export function BookInsightsScreen(){
  const {bookId:rawId}=useLocalSearchParams();
  const bookId=parsePage(rawId);
  const router=useRouter();
  const [state,setState]=useState<RequestState<BookContext>>({status:'loading'});
  const [selectedInsight,setSelectedInsight]=useState<Insight|null>(null);
  const [isEditing,setIsEditing]=useState(false);
  const [editedContent,setEditedContent]=useState('');
  const [editedPage,setEditedPage]=useState('');
  const [actionLoading,setActionLoading]=useState(false);
  const busy=useRef(false);
  const gate=useRef(new LatestRequest<BookContext>()).current;
  const fetchInsights=useCallback(()=>{
    if(bookId===null){setState({status:'error',message:'Livro inválido.'});return;}
    gate.run(async signal=>(await api.get<BookContext>('/books/'+bookId,{signal})).data,setState);
  },[bookId,gate]);
  useFocusEffect(useCallback(()=>{fetchInsights();return()=>gate.cancel();},[fetchInsights,gate]));

  const open=(insight:Insight)=>{
    setSelectedInsight(insight);setEditedContent(insight.content);
    setEditedPage(insight.page==null?'':String(insight.page));setIsEditing(false);
  };
  const close=()=>{setSelectedInsight(null);setIsEditing(false);};
  const cancelEdit=()=>{
    if(selectedInsight){setEditedContent(selectedInsight.content);setEditedPage(selectedInsight.page==null?'':String(selectedInsight.page));}
    setIsEditing(false);
  };
  const handleClose=()=>{
    if(busy.current)return;
    if(isEditing)Alert.alert('Descartar alterações?','As alterações ainda não foram salvas.',[{text:'Continuar editando',style:'cancel'},{text:'Descartar',style:'destructive',onPress:close}]);
    else close();
  };
  const run=async(action:()=>Promise<unknown>)=>{
    if(busy.current)return;
    busy.current=true;setActionLoading(true);
    try{await action();close();fetchInsights();}
    catch(error){Alert.alert('Erro na operação',contentError(error));}
    finally{busy.current=false;setActionLoading(false);}
  };
  const save=()=>{
    if(state.status!=='success'||!selectedInsight||busy.current)return;
    let fields;
    try{fields=validateInsight(editedContent,editedPage,state.data.totalPages);}catch(e){Alert.alert('Aviso',(e as Error).message);return;}
    const id=selectedInsight.id;
    void run(()=>api.patch('/insights/'+id,fields));
  };
  const remove=()=>{
    if(!selectedInsight||busy.current)return;
    const id=selectedInsight.id;
    const {title,message}=deletionNotice('insight');
    Alert.alert(title,message,[{text:'Cancelar',style:'cancel'},{text:'Excluir',style:'destructive',onPress:()=>void run(()=>api.delete('/insights/'+id))}]);
  };

  return <View style={styles.container}>
    <StatusBar barStyle="light-content" backgroundColor="#0B0F1A"/>
    <View style={styles.header}>
      <TouchableOpacity onPress={()=>router.back()} style={{padding:8}}><Text style={styles.backText}>Voltar</Text></TouchableOpacity>
      <Text style={styles.headerTitle}>Todos os Insights</Text><View style={{width:40}}/>
    </View>
    {state.status==='loading'&&<View style={styles.loadingCenter}><ActivityIndicator size="large" color="#38BDF8"/></View>}
    {state.status==='error'&&<RequestError message={state.message} retry={fetchInsights}/>}
    {state.status==='success'&&<FlatList data={[...(state.data.insights??[])].reverse()} keyExtractor={item=>String(item.id)} contentContainerStyle={styles.listContent} showsVerticalScrollIndicator={false}
      ListEmptyComponent={<Text style={styles.emptyText}>Você não tem nenhum insight registrado.</Text>}
      renderItem={({item})=><TouchableOpacity accessibilityRole="button" accessibilityLabel="Abrir anotação para editar ou excluir" style={styles.insightCard} activeOpacity={0.7} onPress={()=>open(item)}>
        <View style={styles.insightIndicator}/><View style={{flex:1}}>
          <Text style={styles.insightContent} numberOfLines={3}>{item.content}</Text>
          <View style={styles.insightFooter}><Text style={styles.insightDate}>{item.createdAt?new Date(item.createdAt).toLocaleDateString('pt-BR'):''}</Text>
            {item.page!=null&&<Text style={styles.insightPage}>Pág. {item.page}</Text>}
          </View>
          <Text style={{color:'#7DD3FC',marginTop:6}}>Editar ou excluir</Text>
        </View>
      </TouchableOpacity>}/>}
    <Modal animationType="fade" transparent visible={selectedInsight!==null} onRequestClose={handleClose}>
      <View style={styles.modalOverlay}><View style={styles.modalContent}>
        <View style={styles.modalHeader}>
          <Text style={styles.modalTitle}>{isEditing?'Editar anotação':'Detalhe da anotação'}</Text>
          <TouchableOpacity accessibilityLabel="Fechar" onPress={handleClose} disabled={actionLoading}><Text style={styles.closeIcon}>×</Text></TouchableOpacity>
        </View>
        <ScrollView style={styles.modalScroll} keyboardShouldPersistTaps="handled">
          {isEditing?<View>
            <Text style={{color:'#CBD5E1',marginBottom:5}}>Página de referência (opcional)</Text>
            <TextInput accessibilityLabel="Página de referência" style={[styles.editInput,{minHeight:42,marginBottom:10}]} keyboardType="numeric" value={editedPage} onChangeText={setEditedPage} editable={!actionLoading}/>
            <Text style={{color:'#CBD5E1',marginBottom:5}}>Anotação</Text>
            <TextInput accessibilityLabel="Anotação" style={styles.editInput} multiline value={editedContent} onChangeText={setEditedContent} editable={!actionLoading} maxLength={CONTENT_MAX*2}/>
            {selectedInsight?.isPublic&&<Text style={{color:'#94A3B8',marginTop:8}}>Ao editar, a anotação volta a ser privada.</Text>}
          </View>:<Text style={styles.modalText}>{selectedInsight?.content}</Text>}
        </ScrollView>
        <View style={styles.modalFooter}><Text style={styles.modalDate}>{selectedInsight?.createdAt?new Date(selectedInsight.createdAt).toLocaleDateString('pt-BR'):''}</Text>
          {selectedInsight?.page!=null&&<Text style={styles.insightPage}>Pág. {selectedInsight.page}</Text>}
        </View>
        <View style={styles.actionButtonsContainer}>
          {isEditing?<>
            <TouchableOpacity style={[styles.actionBtn,styles.cancelBtn]} disabled={actionLoading} onPress={cancelEdit}><Text style={styles.cancelBtnText}>Cancelar</Text></TouchableOpacity>
            <TouchableOpacity style={[styles.actionBtn,styles.saveBtn]} disabled={actionLoading} onPress={save}>{actionLoading?<ActivityIndicator color="#FFF"/>:<Text style={styles.saveBtnText}>Salvar</Text>}</TouchableOpacity>
          </>:<>
            <TouchableOpacity style={[styles.actionBtn,styles.deleteBtn]} disabled={actionLoading} onPress={remove}><Text style={styles.deleteBtnText}>Excluir</Text></TouchableOpacity>
            <TouchableOpacity style={[styles.actionBtn,styles.editBtn]} disabled={actionLoading} onPress={()=>setIsEditing(true)}><Text style={styles.editBtnText}>Editar</Text></TouchableOpacity>
          </>}
        </View>
      </View></View>
    </Modal>
  </View>;
}
