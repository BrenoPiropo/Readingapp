import {isCivilDate} from '../services/readingRules';
export function shiftMonth(month:string,offset:number){
 const [year,m]=month.split('-').map(Number);
 const d=new Date(Date.UTC(year,m-1+offset,1));
 if(d.getUTCFullYear()<1000||d.getUTCFullYear()>9999)return month;
 return d.toISOString().slice(0,7);
}
export function calendarDates(month:string,today:string,maxToday:boolean){
 const [year,m]=month.split('-').map(Number);
 if(!isCivilDate(month+'-01'))return {first:0,days:[]};
 const first=new Date(Date.UTC(year,m-1,1)).getUTCDay(),count=new Date(Date.UTC(year,m,0)).getUTCDate();
 return {first,days:Array.from({length:count},(_,i)=>{const date=month+'-'+String(i+1).padStart(2,'0');return {date,day:i+1,disabled:maxToday&&date>today};})};
}

/** The date picker uses a Monday-first, stable six-row grid. */
export function calendarWeeks(month:string,today:string,maxToday:boolean){
 const {first,days}=calendarDates(month,today,maxToday);
 if(!days.length)return [];
 const offset=(first+6)%7;
 const cells=Array.from({length:42},(_,i)=>days[i-offset]??null);
 return Array.from({length:6},(_,i)=>cells.slice(i*7,i*7+7));
}

/** Maximize space on mobile while preserving 48dp touch targets. */
export function calendarPanelMetrics(safeWidth:number,fontScale:number){
 const width=Number.isFinite(safeWidth)&&safeWidth>0?safeWidth:320;
 const gutter=width<380?6:16;
 const panelWidth=Math.min(440,Math.max(0,width-2*gutter));
 const gridInset=4,gridWidth=Math.max(0,panelWidth-2-2*gridInset);
 return {gutter,panelWidth,gridInset,gridWidth,grid:fontScale<1.3&&gridWidth>=7*48};
}

export function canSelectCalendarDate(value:unknown,today:string,maxToday:boolean):value is string{
 return isCivilDate(value)&&(!maxToday||value<=today);
}
export function initialCalendarDate(value:string,today:string,maxToday:boolean){
 return canSelectCalendarDate(value,today,maxToday)?value:today;
}
export function calendarMonthEnabled(month:string,today:string,maxToday:boolean){
 return isCivilDate(month+'-01')&&(!maxToday||month<=today.slice(0,7));
}
