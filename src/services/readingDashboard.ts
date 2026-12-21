import api from './api';
import type {ReadingMetrics} from './readingRules';

export type ReadingBook={id:number;title:string;author:string;totalPages:number;currentPage:number;readingMetrics:ReadingMetrics;status:string;coverUrl:string|null;isbn?:string|null;editionKey?:string|null};
export type ReadingStats={books:number;reading:number;pagesRead:number;uniquePagesRead:number};

export async function loadCurrentReading(signal:AbortSignal){
  const {data}=await api.get<{items:ReadingBook[]}>('/books/page',{signal,params:{status:'reading',limit:1}});
  return data.items[0]??null;
}
export async function loadReadingDates(signal:AbortSignal){
  const {data}=await api.get<{readDates:string[]}>('/sessions/streak',{signal});return data.readDates;
}
export async function loadReadingStats(signal:AbortSignal){return (await api.get<ReadingStats>('/books/stats',{signal})).data;}
