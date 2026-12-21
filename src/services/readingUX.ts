import {civilToday,isCivilDate,parsePage} from './readingRules';
export const shelfFilters=[['Todos',''],['Lendo','reading'],['Quero ler','to_read'],['Finalizados','finished'],['Pausados','paused']] as const;
export function shelfStatus(value:unknown){return typeof value==='string'&&shelfFilters.some(([,status])=>status===value)?value:'';}
export function shelfPath(query:string,status:string){const args=[query.trim()?'q='+encodeURIComponent(query.trim().slice(0,120)):'',status?'status='+encodeURIComponent(status):''].filter(Boolean);return '/books/page'+(args.length?'?'+args.join('&'):'');}
export function nextPage(position:number,total:number){return String(Math.min(Math.max(1,position+1),total));}
export function sessionFields(start:string,end:string,date:string,duration:string,total:number){
 const a=parsePage(start),b=parsePage(end);
 if(a===null||b===null||b<a||b>total)throw Error('Informe um intervalo válido de 1 a '+total+' páginas.');
 if(!isCivilDate(date)||date>civilToday())throw Error('Informe uma data válida que não esteja no futuro.');
 const minutes=duration.trim()===''?0:Number(duration);
 if(!/^\d*$/.test(duration.trim())||!Number.isSafeInteger(minutes)||minutes<0||minutes>2147483647)throw Error('Informe a duração em minutos inteiros.');
 return {startPage:a,endPage:b,readAt:date,durationMinutes:minutes};
}
export function percent(value:number,target:number){return target>0?Math.min(100,Math.max(0,value/target*100)):0;}
