export interface FeedPost {id:string;type:'resenha'|'insight';user:{id:number;name:string;avatarUrl?:string|null};book:{id:number;title:string;author:string;coverUrl:string|null};content:string;rating:number;createdAt:string}
export interface Rank {tier:string;label:string;minXp:number;maxXp:number|null}
export interface Mission {code:string;title:string;description:string;target:number;reward:number;progress:number;completed:boolean}
export interface XpProfile {totalXp:number;rank:Rank;nextRank:Rank|null;rankProgress:number;stats:{totalBooks:number;booksFinished:number;totalPagesRead:number;uniquePagesRead:number;totalPosition:number};missions:Mission[]}
