import React,{createContext,useContext,useEffect,useState} from 'react';
import {AccessibilityInfo} from 'react-native';
const MotionContext=createContext({reduced:true,ready:false});
/** A single listener shares platform preference across all screens and buttons. */
export function MotionProvider({children}:{children:React.ReactNode}){
 const [reduced,setReduced]=useState(true);
 const [ready,setReady]=useState(false);
 useEffect(()=>{let live=true,changed=false;
  const sub=AccessibilityInfo.addEventListener('reduceMotionChanged',v=>{changed=true;if(live){setReduced(v);setReady(true);}});
  void AccessibilityInfo.isReduceMotionEnabled().then(v=>{if(live&&!changed)setReduced(v);}).catch(()=>{}).finally(()=>{if(live)setReady(true);});
  return()=>{live=false;sub.remove();};
 },[]);
 return React.createElement(MotionContext.Provider,{value:{reduced,ready}},children);
}
export function useReducedMotion(){return useContext(MotionContext).reduced;}
export function useMotionPreference(){return useContext(MotionContext);}
