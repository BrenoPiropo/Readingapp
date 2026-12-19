import type { Href,Router } from 'expo-router';
export function backOrReplace(router:Pick<Router,'canGoBack'|'back'|'replace'>,fallback:Href='/'){
  if(router.canGoBack())router.back();else router.replace(fallback);
}
export function bookRoute(id:number){return {pathname:'/book/[id]' as const,params:{id:String(id)}};}
