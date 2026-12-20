import {Field,Button,Skeleton,Notice} from '@/components/ui';
import {useDebounced} from '@/src/services/useDebounced';
import {confirmDiscard} from '@/src/services/useUnsaved';
import { useSync } from '../../offline/SyncProvider';
import { socialEnabled } from '@/src/features/social/scope';
import React, { useState,useCallback,useRef,useEffect } from 'react';
import { View,Text,TouchableOpacity,FlatList,ActivityIndicator,Alert,StatusBar,Modal,ScrollView,TextInput,KeyboardAvoidingView,Platform,Pressable } from 'react-native';
import { useLocalSearchParams,useRouter,useFocusEffect } from 'expo-router';
import api from '../../services/api';
import { styles } from './styles';
import { LatestRequest,RequestState } from '../../services/latestRequest';
import { validateInsight,contentError,CONTENT_MAX,deletionNotice } from '../../services/contentRules';
import { parsePage } from '../../services/readingRules';
import { SafeAreaView } from 'react-native-safe-area-context';
import { HistoryFilterFields } from '../../../components/HistoryFilterFields';
import { HistoryInsight,HistorySession,InsightOrder,SessionFilter,validateHistoryFilters,insightSessionLabel } from '../../services/historyPresentation';
import { backOrReplace,bookRoute } from '../../services/navigation';
import { palette,TOUCH_TARGET } from '../../theme/tokens';
import { useCursorPage } from '../../services/useCursorPage';
import { RequestError } from '../../../components/RequestError';

type Insight=HistoryInsight;
interface BookContext {id:number;totalPages:number;insightCount:number}

export function BookInsightsScreen(){
  const {bookId:rawId,sessionId:rawSession}=useLocalSearchParams();
  const bookId=parsePage(rawId);
  const router=useRouter();
  const {confirmedRevision}=useSync();
  const back=()=>backOrReplace(router,bookId===null?'/':bookRoute(bookId));
  const [sessionFilter,setSessionFilter]=useState<SessionFilter>(parsePage(rawSession)??'all');
  useEffect(()=>setSessionFilter(parsePage(rawSession)??'all'),[rawSession]);
  const [search,setSearch]=useState("");
  const searchQ=useDebounced(search.trim());
  const [showFilters,setShowFilters]=useState(false);
  const [date,setDate]=useState(''),[page,setPage]=useState(''),[order,setOrder]=useState<InsightOrder>('recent');
  const [state,setState]=useState<RequestState<BookContext>>({status:'loading'});
  const [selectedInsight,setSelectedInsight]=useState<Insight|null>(null);
  const [isEditing,setIsEditing]=useState(false);
  const [editedContent,setEditedContent]=useState('');
  const [editedPage,setEditedPage]=useState('');
  const [actionLoading,setActionLoading]=useState(false);
  const busy=useRef(false);
  const gate=useRef(new LatestRequest<BookContext>()).current;
  const fetchInsights=useCallback(()=>{
    if(bookId===null||(rawSession!==undefined&&parsePage(rawSession)===null)){setState({status:'error',message:'Livro inválido.'});return;}
    gate.run(async signal=>(await api.get<BookContext>('/books/'+bookId+'/summary',{signal})).data,setState);
  },[bookId,rawSession,gate]);
  useFocusEffect(useCallback(()=>{fetchInsights();return()=>gate.cancel();},[fetchInsights,gate,confirmedRevision]));

  const filters=state.status==='success'?validateHistoryFilters(date,page,state.data.totalPages):null;
  const query=filters?.ok?['order='+order,searchQ?'q='+encodeURIComponent(searchQ):'',filters.date?'date='+encodeURIComponent(filters.date):'',filters.page?'page='+filters.page:'',sessionFilter==='all'?'':'session='+sessionFilter].filter(Boolean).join('&'):'';
  const paged=useCursorPage<Insight>('/insights/book/'+bookId+'/page?'+query,state.status==='success'&&!!filters?.ok,confirmedRevision);
  const sessions:HistorySession[]=[];
  const visible=filters?.ok?paged.items:[];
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
    try{await action();close();fetchInsights();paged.refresh();}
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
  const share=()=>{if(!selectedInsight)return;const item=selectedInsight,publish=!item.isPublic;
    Alert.alert(publish?'Publicar anotacao?':'Tornar privada?',publish?'Seu nome, livro e anotacao ficarao visiveis na comunidade.':'A anotacao sera retirada da comunidade.',[{text:'Cancelar'},{text:'Confirmar',onPress:()=>void run(()=>api.patch('/insights/'+item.id+'/visibility',{isPublic:publish}))}]);
  };
  const remove=()=>{
    if(!selectedInsight||busy.current)return;
    const id=selectedInsight.id;
    const {title,message}=deletionNotice('insight');
    Alert.alert(title,message,[{text:'Cancelar',style:'cancel'},{text:'Excluir',style:'destructive',onPress:()=>void run(()=>api.delete('/insights/'+id))}]);
  };


  const chip=(label:string,selected:boolean,onPress:()=>void)=><Pressable accessibilityRole="button" accessibilityState={{selected}} onPress={onPress} style={{minHeight:TOUCH_TARGET,justifyContent:'center',padding:10,borderWidth:1,borderColor:selected?palette.accent:palette.border,borderRadius:10}}><Text style={{color:selected?palette.accent:palette.secondary,fontWeight:'600'}}>{label}</Text></Pressable>;
  return <SafeAreaView style={styles.container} edges={['top','bottom','left','right']}>
    <StatusBar barStyle="light-content" backgroundColor="#0B0F1A"/>
    <View style={styles.header}>
      <TouchableOpacity accessibilityRole="button" onPress={back} style={{padding:12,minHeight:TOUCH_TARGET,justifyContent:"center"}}><Text style={styles.backText}>Voltar</Text></TouchableOpacity>
      <Text accessibilityRole="header" style={[styles.headerTitle,{flex:1,textAlign:"center"}]}>Anotações</Text>
    </View>
    {state.status==='loading'&&<View style={styles.loadingCenter}><Skeleton rows={3}/></View>}
    {state.status==='error'&&<RequestError message={state.message} retry={fetchInsights}/>}
    {state.status==='success'&&<FlatList keyboardShouldPersistTaps="handled" data={visible} keyExtractor={item=>String(item.id)} contentContainerStyle={styles.listContent} showsVerticalScrollIndicator={false}
      ListHeaderComponent={<View style={{gap:10}}>
        <Field label="Buscar anotações" value={search} onChangeText={setSearch} placeholder="Palavra ou trecho" maxLength={120}/>
        <Button label={showFilters?"Ocultar filtros":"Filtrar anotações"} variant="secondary" onPress={()=>setShowFilters(v=>!v)}/>
        {paged.error&&visible.length>0&&<RequestError message={paged.error} retry={paged.refresh}/>}
        {showFilters&&<>
        <View style={{flexDirection:'row',flexWrap:'wrap',gap:8,marginBottom:12}}>
          {chip('Todas',sessionFilter==='all',()=>setSessionFilter('all'))}
          {chip('Independentes',sessionFilter==='unlinked',()=>setSessionFilter('unlinked'))}
          {typeof sessionFilter==='number'&&chip('Leitura selecionada',true,()=>setSessionFilter('all'))}
        </View>
        <View style={{flexDirection:'row',flexWrap:'wrap',gap:8,marginBottom:12}}>
          {chip('Mais recentes',order==='recent',()=>setOrder('recent'))}
          {chip('Por página',order==='page',()=>setOrder('page'))}
        </View>
        <HistoryFilterFields date={date} page={page} setDate={setDate} setPage={setPage} dateLabel="Data da sessão ou da anotação (UTC)" error={filters&&!filters.ok?filters.error:undefined}/>
        </>}
      </View>}
      ListFooterComponent={paged.cursor?<TouchableOpacity accessibilityRole="button" style={{minHeight:48,justifyContent:"center"}} disabled={paged.loading} onPress={paged.more}><Text style={{color:palette.accent}}>Carregar mais</Text></TouchableOpacity>:null}
      ListEmptyComponent={paged.loading?<Skeleton rows={2}/>:paged.error?<RequestError message={paged.error} retry={paged.refresh}/>:filters?.ok?<Text style={styles.emptyText}>{state.data.insightCount?'Nenhuma anotação corresponde aos filtros.':'Você não tem nenhuma anotação registrada.'}</Text>:null}
      renderItem={({item})=><TouchableOpacity accessibilityRole="button" accessibilityLabel={"Abrir anotação: "+item.content+"; "+insightSessionLabel(item,sessions).replace(/^Sessão #\d+ · /,"Leitura · ").replace(/^Sessão #\d+ indisponível$/,"Leitura indisponível")} style={styles.insightCard} activeOpacity={0.7} onPress={()=>open(item)}>
        <View style={styles.insightIndicator}/><View style={{flex:1}}>
          <Text style={styles.insightContent} numberOfLines={3}>{item.content}</Text>
          <View style={styles.insightFooter}><Text style={styles.insightDate}>{item.createdAt?new Date(item.createdAt).toLocaleDateString('pt-BR',{timeZone:'UTC'}):''}</Text>
            {item.page!=null&&<Text style={styles.insightPage}>Pág. {item.page}</Text>}
          </View>
          <Text style={{color:palette.muted,marginTop:6}}>{insightSessionLabel(item,sessions).replace(/^Sessão #\d+ · /,"Leitura · ").replace(/^Sessão #\d+ indisponível$/,"Leitura indisponível")}</Text>
          <Text style={{color:palette.accent,marginTop:6}}>Editar ou excluir</Text>
        </View>
      </TouchableOpacity>}/>}
    <Modal animationType="fade" transparent visible={selectedInsight!==null} onRequestClose={handleClose}>
      <KeyboardAvoidingView behavior={Platform.OS==='ios'?'padding':'height'} style={{flex:1}}><SafeAreaView style={styles.modalOverlay}><View style={styles.modalContent} accessibilityViewIsModal>
        <View style={styles.modalHeader}>
          <Text style={styles.modalTitle}>{isEditing?'Editar anotação':'Detalhe da anotação'}</Text>
          <TouchableOpacity accessibilityRole="button" accessibilityLabel="Fechar anotação" style={{minHeight:TOUCH_TARGET,minWidth:TOUCH_TARGET,justifyContent:"center",alignItems:"center"}} onPress={handleClose} disabled={actionLoading}><Text style={styles.closeIcon}>×</Text></TouchableOpacity>
        </View>
        <ScrollView style={styles.modalScroll} keyboardShouldPersistTaps="handled">
          {isEditing?<View>
            <Text style={{color:'#CBD5E1',marginBottom:5}}>Página de referência (opcional)</Text>
            <TextInput accessibilityLabel="Página de referência" style={[styles.editInput,{minHeight:48,marginBottom:10}]} keyboardType="numeric" value={editedPage} onChangeText={setEditedPage} editable={!actionLoading}/>
            <Text style={{color:'#CBD5E1',marginBottom:5}}>Anotação</Text>
            <TextInput accessibilityLabel="Anotação" style={styles.editInput} multiline value={editedContent} onChangeText={setEditedContent} editable={!actionLoading} maxLength={CONTENT_MAX*2}/>
            <Text style={{color:palette.secondary}}>{[...editedContent].length} / {CONTENT_MAX} caracteres</Text>
            {selectedInsight?.isPublic&&<Text style={{color:'#94A3B8',marginTop:8}}>Ao editar, a anotação volta a ser privada.</Text>}
          </View>:<Text style={styles.modalText}>{selectedInsight?.content}</Text>}
        </ScrollView>
        <View style={styles.modalFooter}><Text style={styles.modalDate}>{selectedInsight?.createdAt?new Date(selectedInsight.createdAt).toLocaleDateString('pt-BR',{timeZone:'UTC'}):''}</Text>
          {selectedInsight?.page!=null&&<Text style={styles.insightPage}>Pág. {selectedInsight.page}</Text>}
        </View>
        {selectedInsight&&<Text style={{color:palette.muted,marginBottom:12}}>{insightSessionLabel(selectedInsight,sessions).replace(/^Sessão #\d+ · /,"Leitura · ").replace(/^Sessão #\d+ indisponível$/,"Leitura indisponível")}</Text>}
        <View style={styles.actionButtonsContainer}>
          {isEditing?<>
            <TouchableOpacity accessibilityRole="button" style={[styles.actionBtn,styles.cancelBtn]} disabled={actionLoading} onPress={()=>confirmDiscard(editedContent!==selectedInsight?.content||editedPage!==(selectedInsight?.page==null?"":String(selectedInsight.page)),cancelEdit)}><Text style={styles.cancelBtnText}>Cancelar</Text></TouchableOpacity>
            <TouchableOpacity accessibilityRole="button" style={[styles.actionBtn,styles.saveBtn]} disabled={actionLoading} onPress={save}>{actionLoading?<ActivityIndicator color="#0B0F1A"/>:<Text style={styles.saveBtnText}>Salvar</Text>}</TouchableOpacity>
          </>:<>
            <TouchableOpacity accessibilityRole="button" style={[styles.actionBtn,styles.deleteBtn]} disabled={actionLoading} onPress={remove}><Text style={styles.deleteBtnText}>Excluir</Text></TouchableOpacity>
            {(socialEnabled||selectedInsight?.isPublic)&&<TouchableOpacity accessibilityRole="button" style={[styles.actionBtn,styles.editBtn]} disabled={actionLoading} onPress={share}><Text style={styles.editBtnText}>{selectedInsight?.isPublic?"Tornar privada":"Publicar"}</Text></TouchableOpacity>}
            <TouchableOpacity accessibilityRole="button" style={[styles.actionBtn,styles.editBtn]} disabled={actionLoading} onPress={()=>setIsEditing(true)}><Text style={styles.editBtnText}>Editar</Text></TouchableOpacity>
          </>}
        </View>
      </View></SafeAreaView></KeyboardAvoidingView>
    </Modal>
  </SafeAreaView>;
}
