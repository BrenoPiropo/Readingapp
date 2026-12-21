import {requestError} from './latestRequest';

export const GOAL_PERIODS=['daily','weekly','monthly'] as const;
export type GoalPeriod=typeof GOAL_PERIODS[number];
export const GOAL_LABELS:Record<GoalPeriod,string>={daily:'Diária',weekly:'Semanal',monthly:'Mensal'};
export const GOAL_MAX:Record<GoalPeriod,number>={daily:500,weekly:3500,monthly:15500};
export type GoalTargets={daily:number;weekly:number|null;monthly:number|null};
export type GoalDraft=Record<GoalPeriod,string>;
export type Goal={period:GoalPeriod;start:string;end:string;target:number|null;pagesRead:number;remaining:number|null;completed:boolean};
export type GoalsSummary={today:string;timeZone:string;goals:Goal[]};
export function goalsForMode(summary:GoalsSummary,mode:'daily'|'full'){return mode==='daily'?summary.goals.filter(g=>g.period==='daily'):summary.goals;}

export function draftFromGoals(summary:GoalsSummary):GoalDraft{
  const value=(period:GoalPeriod)=>String(summary.goals.find(g=>g.period===period)?.target??'');
  return {daily:value('daily'),weekly:value('weekly'),monthly:value('monthly')};
}

export function validateGoals(draft:GoalDraft):{ok:true;targets:GoalTargets}|{ok:false;errors:Partial<Record<GoalPeriod,string>>}{
  const errors:Partial<Record<GoalPeriod,string>>={},targets:GoalTargets={daily:1,weekly:null,monthly:null};
  for(const period of GOAL_PERIODS){
    const value=draft[period].trim();
    if(!value&&period!=='daily')continue;
    const number=Number(value);
    if(!/^\d+$/.test(value)||!Number.isSafeInteger(number)||number<1||number>GOAL_MAX[period]){
      errors[period]='Informe de 1 a '+GOAL_MAX[period]+' páginas.';continue;
    }
    targets[period]=number;
  }
  return Object.keys(errors).length?{ok:false,errors}:{ok:true,targets};
}

export function goalPercent(goal:Goal){return goal.target?Math.min(100,Math.max(0,goal.pagesRead/goal.target*100)):0;}
export function goalRequestError(error:unknown){
  if((error as {response?:{status?:number}}|null)?.response?.status===404){
    return 'O servidor ainda não disponibiliza as metas de leitura. Atualize ou reinicie o backend e tente novamente.';
  }
  return requestError(error);
}
