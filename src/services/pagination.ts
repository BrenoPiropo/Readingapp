export interface CursorPage<T>{items:T[];nextCursor:string|null}
export function appendPage<T extends {id:string|number}>(items:readonly T[],page:readonly T[]){
 const seen=new Set(items.map(i=>i.id));return [...items,...page.filter(i=>{if(seen.has(i.id))return false;seen.add(i.id);return true;})];
}
