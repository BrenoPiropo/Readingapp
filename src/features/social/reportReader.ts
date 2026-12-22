import {Alert} from 'react-native';
import api from '@/src/services/api';
import {requestError} from '@/src/services/latestRequest';
export function reportReader(id:number,messageId?:string){
 const send=async(reason:string)=>{try{await api.post(`/users/${id}/report`,{reason,...(messageId?{messageId}:{})});Alert.alert('Denúncia recebida','O conteúdo será encaminhado para análise.');}catch(e){Alert.alert('Não foi possível denunciar',requestError(e));}};
 Alert.alert('Denunciar','Selecione o motivo da denúncia.',[
  {text:'Assédio',onPress:()=>void send('harassment')},
  {text:'Spam ou conteúdo inadequado',onPress:()=>void send('inappropriate')},
  {text:'Cancelar',style:'cancel'}
 ]);
}
