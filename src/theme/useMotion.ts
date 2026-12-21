import React,{createContext,useContext,useEffect,useState} from 'react';
import {AccessibilityInfo} from 'react-native';
const MotionContext=createContext(true);
/** A single listener shares platform preference across all screens and buttons. */
export function MotionProvider({children}:{children:React.ReactNode}){
 const [reduced,setReduced]=useState(true);
 useEffect(()=>{let live=true,changed=false;
  const sub=AccessibilityInfo.addEventListener('reduceMotionChanged',v=>{changed=true;if(live)setReduced(v);});
  void AccessibilityInfo.isReduceMotionEnabled().then(v=>{if(live&&!changed)setReduced(v);}).catch(()=>{});
  return()=>{live=false;sub.remove();};
 },[]);
 return React.createElement(MotionContext.Provider,{value:reduced},children);
}
export function useReducedMotion(){return useContext(MotionContext);}
