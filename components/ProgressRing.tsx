import {useThemedStyles,usePalette} from '@/src/theme/AppThemeProvider';
import type {Palette} from '@/src/theme/tokens';
import React,{useEffect} from 'react';
import { View,Text,StyleSheet } from 'react-native';
import Svg,{Circle} from 'react-native-svg';
import { ringGeometry } from '../src/services/progressPresentation';
import Animated,{cancelAnimation,Easing,ReduceMotion,useAnimatedProps,useSharedValue,withTiming} from 'react-native-reanimated';
import {useReducedMotion} from '@/src/theme/useMotion';
import {motion} from '@/src/theme/motion';
const AnimatedCircle=Animated.createAnimatedComponent(Circle);


export function ProgressRing({percentage,size=56,strokeWidth=5,label='Posição de leitura'}:{percentage:number;size?:number;strokeWidth?:number;label?:string}){
  const palette=usePalette();
  const styles=useStyles();

  const g=ringGeometry(percentage,size,strokeWidth);
  const reduced=useReducedMotion(),ratio=useSharedValue(g.percent/100);
  useEffect(()=>{cancelAnimation(ratio);ratio.value=reduced?g.percent/100:withTiming(g.percent/100,{duration:motion.progress,easing:Easing.out(Easing.cubic),reduceMotion:ReduceMotion.System});return()=>cancelAnimation(ratio);},[g.percent,reduced,ratio]);
  const animatedProps=useAnimatedProps(()=>({strokeDashoffset:g.circumference*(1-ratio.value)}));
  return <View accessible accessibilityRole="progressbar" accessibilityLabel={label}
    accessibilityValue={{min:0,max:100,now:g.displayPercent,text:g.displayPercent+'%'}} style={[styles.ring,{width:size,height:size}]}>
    <Svg width={size} height={size} accessible={false}>
      <Circle cx={g.center} cy={g.center} r={g.radius} stroke={palette.track} strokeWidth={g.stroke} fill="none"/>
      <AnimatedCircle cx={g.center} cy={g.center} r={g.radius} stroke={palette.accent} strokeWidth={g.stroke}
        fill="none" strokeLinecap="butt" strokeDasharray={[g.circumference,g.circumference]} animatedProps={animatedProps}
        rotation={-90} originX={g.center} originY={g.center}/>
    </Svg>
    <View pointerEvents="none" style={styles.center} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      <Text style={[styles.value,{fontSize:size>=90?21:12}]} adjustsFontSizeToFit numberOfLines={1}>{g.displayPercent}%</Text>
    </View>
  </View>;
}
const makeStyles=(palette:Palette)=>StyleSheet.create({ring:{alignItems:'center',justifyContent:'center'},center:{position:'absolute',left:'13%',right:'13%',alignItems:'center'},value:{fontWeight:'800',color:palette.accent,textAlign:'center'}});
function useStyles(){return useThemedStyles(makeStyles);}
