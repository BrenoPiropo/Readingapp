import {useCallback,useRef,useState} from 'react';
import {AppState} from 'react-native';
import {useFocusEffect} from 'expo-router';
import {getCurrentUser,useSession} from '../auth/SessionProvider';
import {LatestRequest} from './latestRequest';

export function useFocusedReading<T>(load:(signal:AbortSignal)=>Promise<T>,revision:number){
  const {user}=useSession(),id=user?.id;
  const gate=useRef(new LatestRequest<T>()).current;
  const [state,setState]=useState<{owner:number|undefined;data:T|undefined;loading:boolean;error:string|null}>({owner:id,data:undefined,loading:true,error:null});
  const refresh=useCallback(()=>{
    if(id===undefined||getCurrentUser()?.id!==id)return;
    gate.run(load,result=>{
      if(getCurrentUser()?.id!==id)return;
      if(result.status==='loading')setState(prev=>({owner:id,data:prev.owner===id?prev.data:undefined,loading:true,error:null}));
      else if(result.status==='success')setState({owner:id,data:result.data,loading:false,error:null});
      else setState(prev=>({owner:id,data:prev.owner===id?prev.data:undefined,loading:false,error:result.message}));
    });
  },[load,gate,id]);
  useFocusEffect(useCallback(()=>{
    refresh();const sub=AppState.addEventListener('change',s=>{if(s==='active')refresh();});
    return()=>{gate.cancel();sub.remove();};
  },[refresh,gate,revision]));
  return {data:state.owner===id?state.data:undefined,loading:state.owner!==id||state.loading,error:state.owner===id?state.error:null,refresh};
}
