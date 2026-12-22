export type ReaderGoal={period:'daily'|'weekly'|'monthly';target:number|null;pagesRead:number;remaining:number|null;completed:boolean};
export type ReaderProfile={id:number;name:string;bio:string|null;avatarUrl:string|null;publicProfile:boolean;goals:ReaderGoal[]|null;totalXp:number|null;currentStreak:number|null;longestStreak:number|null};
export type ReaderBook={id:number;title:string;author:string;coverUrl:string|null;status:string;isbn?:string|null;editionKey?:string|null};
export type ShelfFilter='finished'|'reading'|'to_read';
export const shelfFilters:{value:ShelfFilter;label:string}[]=[{value:'finished',label:'Lidos'},{value:'reading',label:'Em leitura'},{value:'to_read',label:'Desejados'}];
export const goalLabels={daily:'Diária',weekly:'Semanal',monthly:'Mensal'};
