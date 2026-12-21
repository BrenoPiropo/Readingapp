import {useEffect,useRef,useState} from 'react';
import {Animated,Easing,Image,StyleSheet,Text} from 'react-native';
import * as SplashScreen from 'expo-splash-screen';
import {useMotionPreference} from '@/src/theme/useMotion';
import {letheMark} from './LetheBrand';

export const LETHE_SPLASH_BACKGROUND='#151D2A';

/** Hand off the native static launch screen to one non-interactive animated reveal. */
export function LetheStartup({ready,onFinished}:{ready:boolean;onFinished:()=>void}){
 const {reduced,ready:motionReady}=useMotionPreference();
 const [laidOut,setLaidOut]=useState(false),[imageReady,setImageReady]=useState(false),[nativeHidden,setNativeHidden]=useState(false);
 const hideStarted=useRef(false),opacity=useRef(new Animated.Value(1)).current,scale=useRef(new Animated.Value(1)).current;
 useEffect(()=>{
  if(!laidOut||imageReady)return;
  // A missing platform image callback must not trap the user in the native splash.
  const fallback=setTimeout(()=>setImageReady(true),2500);
  return ()=>clearTimeout(fallback);
 },[laidOut,imageReady]);
 useEffect(()=>{
  if(!laidOut||!imageReady||hideStarted.current)return;
  hideStarted.current=true;
  void SplashScreen.hideAsync().catch(()=>{}).finally(()=>setNativeHidden(true));
 },[laidOut,imageReady]);
 useEffect(()=>{
  if(!nativeHidden||!ready||!motionReady)return;
  if(reduced){onFinished();return;}
  const transition=Animated.parallel([
   Animated.timing(scale,{toValue:1.06,duration:360,easing:Easing.out(Easing.cubic),useNativeDriver:true}),
   Animated.timing(opacity,{toValue:0,duration:360,easing:Easing.inOut(Easing.cubic),useNativeDriver:true}),
  ]);
  transition.start(({finished})=>{if(finished)onFinished();});
  return ()=>transition.stop();
 },[nativeHidden,ready,motionReady,reduced,onFinished,opacity,scale]);
 return <Animated.View onLayout={()=>setLaidOut(true)} style={[styles.overlay,{opacity}]} accessibilityViewIsModal>
  <Animated.View style={{transform:[{scale}]}}>
   <Image source={letheMark} onLoadEnd={()=>setImageReady(true)} onError={()=>setImageReady(true)} style={styles.logo} resizeMode="contain" accessible={false}/>
  </Animated.View>
  <Text accessibilityLiveRegion="polite" style={styles.wordmark}>Lethe</Text>
 </Animated.View>;
}
const styles=StyleSheet.create({overlay:{...StyleSheet.absoluteFillObject,backgroundColor:LETHE_SPLASH_BACKGROUND,alignItems:'center',justifyContent:'center',zIndex:100,elevation:100},logo:{width:132,height:132},wordmark:{color:'#E5F0FF',fontSize:30,fontWeight:'700',letterSpacing:1.6,marginTop:16}});
