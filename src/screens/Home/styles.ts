import { StyleSheet } from 'react-native';
import { palette,TOUCH_TARGET } from '../../theme/tokens';
export const Colors={background:palette.background,cardBackground:palette.surface,accent:palette.accent,textPrimary:palette.text,textSecondary:palette.muted,success:palette.success};
const covers=['#23435F','#46314C','#234A3A','#493923','#3B3D64'];
export const getCoverGradient=(title:string)=>{let hash=0;for(const c of title)hash=(hash*31+c.charCodeAt(0))|0;return [covers[Math.abs(hash)%covers.length]];};
export const styles=StyleSheet.create({
  container:{flex:1,backgroundColor:palette.background},loadingScreen:{flex:1,justifyContent:'center',alignItems:'center'},list:{padding:16,paddingBottom:24},
  heading:{flexDirection:'row',alignItems:'center',gap:12,marginBottom:20},greeting:{fontSize:14,color:palette.secondary},title:{fontSize:28,fontWeight:'800',color:palette.text,marginTop:2},
  add:{minHeight:TOUCH_TARGET,backgroundColor:palette.accent,borderRadius:14,paddingHorizontal:12,paddingVertical:10,flexDirection:'row',alignItems:'center',justifyContent:'center',gap:4},addText:{color:palette.accentText,fontWeight:'700',flexShrink:1},
  stats:{flexDirection:'row',flexWrap:'wrap',gap:10,marginBottom:20},statCard:{flexBasis:'47%',flexGrow:1,backgroundColor:palette.surface,padding:14,borderRadius:14,borderWidth:1,borderColor:palette.border,gap:4},statValue:{fontSize:23,fontWeight:'800',color:palette.text},statLabel:{fontSize:14,color:palette.secondary},
  sectionTitle:{fontSize:17,fontWeight:'700',color:palette.text,marginBottom:12},
  card:{flexDirection:'row',alignItems:'center',backgroundColor:palette.surface,borderRadius:16,padding:12,gap:12,marginBottom:12,borderWidth:1,borderColor:palette.border},
  cover:{width:56,height:82,borderRadius:8,flexShrink:0},bookInfo:{flex:1,minWidth:0,gap:4},bookTitle:{fontSize:16,fontWeight:'700',color:palette.text},bookAuthor:{color:palette.secondary,fontSize:13},status:{color:palette.accent,fontWeight:'600',fontSize:12},progressText:{color:palette.muted,fontSize:12},
  empty:{alignItems:'center',paddingVertical:28,gap:10},emptyTitle:{color:palette.text,fontSize:17,fontWeight:'700',textAlign:'center'},emptySubtitle:{color:palette.secondary,textAlign:'center',fontSize:14}
});
