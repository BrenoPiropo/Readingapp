import {Image,StyleSheet,Text,View,useWindowDimensions} from 'react-native';
import {usePalette} from '@/src/theme/AppThemeProvider';
import {fonts} from '@/src/theme/tokens';

export const letheMark=require('@/assets/images/lethe-mark.png');

/** Shared identity for all authentication modes. */
export function LetheBrand(){
 const palette=usePalette();
 const {width,height}=useWindowDimensions();
 const compact=height<680||width>height;
 const logoSize=compact?104:144;
 return <View style={styles.brand} accessible accessibilityLabel="Lethe">
  <Image source={letheMark} style={{width:logoSize,height:logoSize}} resizeMode="contain" accessible={false}/>
  <Text style={[styles.wordmark,{color:palette.accent,fontSize:compact?38:44}]}>Lethe</Text>
 </View>;
}
const styles=StyleSheet.create({brand:{alignItems:'center',justifyContent:'center',gap:8,marginBottom:4},wordmark:{fontFamily:fonts.heading,letterSpacing:0.8,textAlign:'center'}});
