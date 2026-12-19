import { isCivilDate,parsePage } from './readingRules';
export interface HistorySession {id:number;bookId?:number;startPage:number;endPage:number;readAt:string}
export interface HistoryInsight {id:number;content:string;createdAt?:string|null;page?:number|null;sessionId?:number|null;isPublic?:boolean;session?:HistorySession|null}
export type InsightOrder='recent'|'page';
export type SessionFilter='all'|'unlinked'|number;
const time=(date?:string|null)=>{const value=date?Date.parse(date):NaN;return Number.isFinite(value)?value:-Infinity;};
export const orderSessions=<T extends HistorySession>(items:readonly T[])=>[...items].sort((a,b)=>(isCivilDate(b.readAt)?time(b.readAt):-Infinity)-(isCivilDate(a.readAt)?time(a.readAt):-Infinity)||b.id-a.id);
const recent=<T extends HistoryInsight>(a:T,b:T)=>time(b.createdAt)-time(a.createdAt)||b.id-a.id;
export const orderInsights=<T extends HistoryInsight>(items:readonly T[],order:InsightOrder='recent')=>[...items].sort((a,b)=>order==='page'?((a.page??Infinity)-(b.page??Infinity)||recent(a,b)):recent(a,b));
export function sessionForInsight(insight:HistoryInsight,sessions:readonly HistorySession[]):HistorySession|undefined{
  return insight.sessionId==null?undefined:(insight.session&&insight.session.id===insight.sessionId?insight.session:sessions.find(s=>s.id===insight.sessionId));
}
export function insightSessionLabel(insight:HistoryInsight,sessions:readonly HistorySession[]){
  if(insight.sessionId==null)return 'Anotação independente';
  const session=sessionForInsight(insight,sessions);
  return session?'Sessão #'+session.id+' · '+session.readAt.split('-').reverse().join('/')+' · pág. '+Math.max(1,session.startPage)+'–'+session.endPage:'Sessão #'+insight.sessionId+' indisponível';
}
export function validateHistoryFilters(date:string,page:string,total:number){
  const cleanDate=date.trim(),cleanPage=page.trim(),n=cleanPage?parsePage(cleanPage):null;
  if(cleanDate&&!isCivilDate(cleanDate))return {ok:false,error:'Informe uma data válida no formato AAAA-MM-DD.'} as const;
  if(cleanPage&&(n===null||n>total))return {ok:false,error:'Informe uma página inteira de 1 a '+total+'.'} as const;
  return {ok:true,date:cleanDate||null,page:n} as const;
}
export function filterSessions<T extends HistorySession>(items:readonly T[],date:string|null,page:number|null){
  return orderSessions(items).filter(s=>(date===null||s.readAt===date)&&(page===null||Math.max(1,s.startPage)<=page&&s.endPage>=page));
}
export function filterInsights<T extends HistoryInsight>(items:readonly T[],sessions:readonly HistorySession[],filter:{session:SessionFilter;date:string|null;page:number|null;order:InsightOrder}){
  return orderInsights(items,filter.order).filter(i=>{
    const associated=sessionForInsight(i,sessions);
    const creation=i.createdAt&&Number.isFinite(Date.parse(i.createdAt))?new Date(i.createdAt).toISOString().slice(0,10):null;
    // Date is the session's civil reading date for a linked note, UTC creation day for independent notes.
    return (filter.session==='all'||filter.session==='unlinked'&&i.sessionId==null||i.sessionId===filter.session)
      &&(filter.date===null||(associated?.readAt??creation)===filter.date)
      &&(filter.page===null||i.page===filter.page);
  });
}
