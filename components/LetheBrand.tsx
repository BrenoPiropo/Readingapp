import {Image,StyleSheet,Text,View} from 'react-native';
import {usePalette} from '@/src/theme/AppThemeProvider';
import {fonts} from '@/src/theme/tokens';

export const letheMark=require('@/assets/images/lethe-mark.png');

/** Shared identity for all authentication modes. */
export function LetheBrand(){
 const palette=usePalette();
 return <View style={styles.row}>
  <Image source={letheMark} style={styles.mark} resizeMode="contain" accessible={false}/>
  <Text style={[styles.wordmark,{color:palette.accent}]}>Lethe</Text>
 </View>;
}
const styles=StyleSheet.create({row:{flexDirection:'row',alignItems:'center',gap:12,marginBottom:4},mark:{width:56,height:56},wordmark:{fontFamily:fonts.heading,fontSize:28,flexShrink:1}});
