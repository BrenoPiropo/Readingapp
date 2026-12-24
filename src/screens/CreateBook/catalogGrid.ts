import {cardWidth} from '../../theme/responsive';

/** The catalog uses its measured container width, not the device viewport. */
export function catalogGridMetrics(available:number,fontScale=1){
 const width=Number.isFinite(available)&&available>0?available:0;
 const scale=Number.isFinite(fontScale)&&fontScale>0?fontScale:1;
 const gap=12;
 const columns=scale>=1.3||width<260?1:width>=560?3:2;
 // Round down to avoid wrapping a card due to fractional pixel calculations.
 const size=Math.floor(cardWidth(width,columns,gap)*100)/100;
 return {columns,gap,cardSize:size,largeText:scale>=1.3};
}
