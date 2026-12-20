import type {HistorySession} from '../services/historyPresentation';
type BookMeta={id:number;totalPages:number;title?:string};
const books=new Map<string,BookMeta>(),sessions=new Map<string,HistorySession>();
const key=(userId:number,bookId:number)=>userId+':'+bookId;
export function rememberBook(userId:number,book:BookMeta){books.set(key(userId,book.id),book);}
export function rememberSessions(userId:number,bookId:number,rows:readonly HistorySession[]){for(const s of rows)if(s.bookId===undefined||s.bookId===bookId)sessions.set(key(userId,bookId)+':'+s.id,s);}
export function knownBook(userId:number,bookId:number){return books.get(key(userId,bookId));}
export function knownSession(userId:number,bookId:number,sessionId:number){return sessions.get(key(userId,bookId)+':'+sessionId);}
export function canUseOffline(error:unknown){const status=(error as {response?:{status?:number}})?.response?.status;return !status||status>=500||status===408||status===429;}

export function forgetAccount(userId:number){const prefix=userId+':';for(const k of books.keys())if(k.startsWith(prefix))books.delete(k);for(const k of sessions.keys())if(k.startsWith(prefix))sessions.delete(k);}
