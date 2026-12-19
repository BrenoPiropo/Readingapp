import type { ReadingMetrics } from './readingRules';
const nonnegative=(value:unknown)=>typeof value==='number'&&Number.isFinite(value)?Math.max(0,value):0;
export function readingProgress(totalPages:number,currentPage:number,metrics?:ReadingMetrics|null){
  const total=nonnegative(totalPages);
  const position=Math.min(total,nonnegative(metrics?.position??currentPage));
  const percentage=total>0?100*position/total:0;
  return {total,position,remaining:total-position,percentage,displayPercent:percentage>=100?100:Math.floor(percentage),
    pagesRead:nonnegative(metrics?.pagesRead),uniquePagesRead:Math.min(total,nonnegative(metrics?.uniquePagesRead)),
    unreadPages:Math.min(total,nonnegative(metrics?.unreadPages??total))};
}
export function ringGeometry(percentage:number,size:number,strokeWidth:number){
  const percent=Math.min(100,nonnegative(percentage));
  const diameter=Math.max(1,nonnegative(size));
  const stroke=Math.min(diameter/2,Math.max(1,nonnegative(strokeWidth)));
  const radius=(diameter-stroke)/2,circumference=2*Math.PI*radius;
  return {percent,radius,center:diameter/2,circumference,offset:circumference*(1-percent/100),stroke,
    displayPercent:percent>=100?100:Math.floor(percent)};
}
export function shelfStats(books:readonly {status:string;readingMetrics?:ReadingMetrics|null;currentPage:number;totalPages:number}[]){
  return books.reduce((sum,b)=>{
    const m=readingProgress(b.totalPages,b.currentPage,b.readingMetrics);
    return {books:sum.books+1,reading:sum.reading+Number(b.status==='reading'||b.status==='lendo'),
      pagesRead:sum.pagesRead+m.pagesRead,uniquePagesRead:sum.uniquePagesRead+m.uniquePagesRead};
  },{books:0,reading:0,pagesRead:0,uniquePagesRead:0});
}
