import React,{useEffect,useRef} from 'react';
import {Platform,StyleProp,View,ViewStyle,StyleSheet} from 'react-native';
import Animated,{cancelAnimation,Easing,FadeInDown,FadeIn,FadeOut,LinearTransition,ReduceMotion,useAnimatedStyle,useSharedValue,withTiming} from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';
import {useReducedMotion} from './useMotion';
import {motion} from './motion';

export function MotionView({children,style,delay=0,duration=motion.entry,fadeOnly=false,layoutMotion=false,animateExit=false}:{children:React.ReactNode;style?:StyleProp<ViewStyle>;delay?:number;duration?:number;fadeOnly?:boolean;layoutMotion?:boolean;animateExit?:boolean}){
 const reduced=useReducedMotion();
 const entering=fadeOnly?FadeIn.duration(duration):FadeInDown.duration(duration).withInitialValues({opacity:0,transform:[{translateY:motion.offset}]});
 return <Animated.View style={style} entering={reduced?undefined:entering.delay(delay).easing(Easing.out(Easing.cubic)).reduceMotion(ReduceMotion.System)} exiting={!reduced&&animateExit?FadeOut.duration(motion.modal).reduceMotion(ReduceMotion.System):undefined} layout={!reduced&&layoutMotion?LinearTransition.duration(motion.modal).reduceMotion(ReduceMotion.System):undefined}>{children}</Animated.View>;
}

/** Only animate confirmed changes; initial server values are immediately visible. */
export function SelectionMarker({active,children,style}:{active:boolean;children:React.ReactNode;style?:StyleProp<ViewStyle>}){
 const reduced=useReducedMotion(),scale=useSharedValue(1),previous=useRef(active);
 useEffect(()=>{
  cancelAnimation(scale);
  if(reduced||!active||previous.current===active)scale.value=1;
  else {scale.value=.84;scale.value=withTiming(1,{duration:motion.calendar,easing:Easing.out(Easing.cubic),reduceMotion:ReduceMotion.System});}
  previous.current=active;
  return()=>cancelAnimation(scale);
 },[active,reduced,scale]);
 const animated=useAnimatedStyle(()=>({transform:[{scale:scale.value}]}));
 return <Animated.View style={[style,animated]}>{children}</Animated.View>;
}

export function useReadingHaptic(){
 const reduced=useReducedMotion();
 return ()=>{if(!reduced&&Platform.OS!=='web')void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(()=>{});};
}

/** For specialized Pressables that keep their own disabled and accessibility contract. */
export function PressFeedback({pressed,children,style}:{pressed:boolean;children:React.ReactNode;style?:StyleProp<ViewStyle>}){
 const reduced=useReducedMotion(),scale=useSharedValue(1);
 useEffect(()=>{cancelAnimation(scale);scale.value=reduced?1:withTiming(pressed?motion.pressScale:1,{duration:motion.press,easing:Easing.out(Easing.cubic),reduceMotion:ReduceMotion.System});return()=>cancelAnimation(scale);},[pressed,reduced,scale]);
 const animated=useAnimatedStyle(()=>({transform:[{scale:scale.value}]}));
 return <Animated.View style={[style,animated]}>{children}</Animated.View>;
}

/** A non-interactive transition layer, without remounting the navigation tree. */
export function ThemeTransition({mode,background,children}:{mode:string;background:string;children:React.ReactNode}){
 const reduced=useReducedMotion(),previous=useRef(mode),opacity=useSharedValue(0);
 useEffect(()=>{cancelAnimation(opacity);if(!reduced&&previous.current!==mode){opacity.value=.10;opacity.value=withTiming(0,{duration:motion.entry,reduceMotion:ReduceMotion.System});}else opacity.value=0;previous.current=mode;return()=>cancelAnimation(opacity);},[mode,reduced,opacity]);
 const animated=useAnimatedStyle(()=>({opacity:opacity.value}));
 return <View style={{flex:1,backgroundColor:background}}>{children}<Animated.View pointerEvents="none" accessibilityElementsHidden importantForAccessibility="no-hide-descendants" style={[StyleSheet.absoluteFill,{backgroundColor:background},animated]}/></View>;
}
