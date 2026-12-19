import { parsePage } from './readingRules';
import { requestError } from './latestRequest';

export const INSIGHT_MIN=3;
export const REVIEW_MIN=10;
export const CONTENT_MAX=10000;

function text(value:string,minimum:number):string{
  const cleaned=value.trim();
  const length=[...cleaned].length;
  if(length<minimum||length>CONTENT_MAX)throw new Error('O conteúdo deve ter entre '+minimum+' e '+CONTENT_MAX+' caracteres.');
  return cleaned;
}

export function validateInsight(content:string,page:string,total:number){
  const value=page.trim();
  const number=value?parsePage(value):null;
  if(value&&(number===null||!Number.isInteger(total)||number>total))throw new Error('Informe uma página inteira de 1 a '+total+', ou deixe em branco.');
  return {content:text(content,INSIGHT_MIN),page:number};
}

export function validateReview(content:string,rating:number){
  if(!Number.isInteger(rating)||rating<1||rating>5)throw new Error('Selecione uma nota de 1 a 5.');
  return {rating,content:text(content,REVIEW_MIN)};
}

export interface ReviewData {id:number;rating:number;content?:string|null;isPublic?:boolean}
export function reviewDraft(review?:ReviewData|null){
  return {rating:review?.rating??0,content:review?.content??'',reviewId:review?.id??null};
}
export function reviewRequest(bookId:number,reviewId:number|null,draft:{rating:number;content:string}){
  return reviewId===null
    ? {method:'POST' as const,path:'/reviews',body:{bookId,...draft}}
    : {method:'PATCH' as const,path:'/reviews/'+reviewId,body:draft};
}

export function contentError(error:unknown):string{
  const info=error as {response?:{status?:number;data?:{message?:unknown}}};
  const message=info?.response?.data?.message;
  if(info?.response?.status===400){
    if(typeof message==='string')return message;
    if(Array.isArray(message)&&typeof message[0]==='string')return message[0];
  }
  return requestError(error);
}

export function deletionNotice(kind:'session'|'book'|'insight'|'review'){
  switch(kind){
    case 'session':return {title:'Excluir sessão',message:'O progresso será recalculado. As anotações vinculadas serão preservadas no livro.'};
    case 'book':return {title:'Excluir livro permanentemente',message:'Todas as sessões, anotações e resenha deste livro serão apagadas. Esta ação não pode ser desfeita.'};
    case 'insight':return {title:'Excluir anotação',message:'Esta anotação será apagada permanentemente.'};
    case 'review':return {title:'Excluir resenha',message:'Sua resenha será apagada permanentemente.'};
  }
}
