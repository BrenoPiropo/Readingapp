/** Shared width rules in device-independent units, testable without React Native. */
export const MAX_CONTENT=760;
export const MAX_FORM=580;
export function layoutMetrics(width:number,fontScale=1,max=MAX_CONTENT){
 const w=Number.isFinite(width)&&width>0?width:320;
 const scale=Number.isFinite(fontScale)&&fontScale>0?fontScale:1;
 const content=Math.min(w,max),padding=content<360?12:content>=600?28:20;
 const available=Math.max(0,content-padding*2);
 return {content,padding,available,compact:available<340||scale>=1.3,largeText:scale>=1.3,
  columns:scale>=1.3||available<320?1:available>=620?3:2,
  calendarGrid:available>=336&&scale<1.3};
}
export function cardWidth(available:number,columns:number,gap=12){return Math.max(0,(available-gap*(columns-1))/columns);}
export function progressValue(value:number){return Math.round(Math.min(100,Math.max(0,Number.isFinite(value)?value:0)));}
