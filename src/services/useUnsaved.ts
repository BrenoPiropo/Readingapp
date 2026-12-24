import {useRef} from 'react';
import {Alert} from 'react-native';
import {useNavigation,usePreventRemove} from '@react-navigation/native';
export function useUnsaved(dirty:boolean){
 const navigation=useNavigation(),allow=useRef(false);
 usePreventRemove(dirty,({data})=>{
  if(allow.current){navigation.dispatch(data.action);return;}
  Alert.alert('Descartar alterações?','As alterações ainda não foram salvas.',[{text:'Continuar editando',style:'cancel'},{text:'Descartar',style:'destructive',onPress:()=>navigation.dispatch(data.action)}]);
 });
 return ()=>{allow.current=true;};
}
export function confirmDiscard(dirty:boolean,action:()=>void){
 if(!dirty){action();return;}
 Alert.alert('Descartar alterações?','As alterações ainda não foram salvas.',[{text:'Continuar editando',style:'cancel'},{text:'Descartar',style:'destructive',onPress:action}]);
}
