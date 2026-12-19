import { publicApi } from '../services/api';
import { nativePush, type NativePush } from './nativePush';

type Transport={
  register(token:string,key:string,device:{token:string;platform:'android'|'ios';timeZone?:string}):Promise<unknown>;
  revoke(key:string):Promise<unknown>;
};
const transport:Transport={
  register:(jwt,installationKey,device)=>publicApi.post('/notifications/tokens',{installationKey,...device},{headers:{Authorization:'Bearer '+jwt},timeout:7000}),
  revoke:installationKey=>publicApi.delete('/notifications/installation',{data:{installationKey},timeout:4000}),
};
export function createPushLifecycle(native:NativePush,network:Transport){
  let generation=0,queue=Promise.resolve(),dispose=()=>{},activeToken:string|null=null;
  function schedule(action:()=>Promise<void>){const next=queue.catch(()=>{}).then(action).catch(()=>{});queue=next;return next;}
  function refresh(){const epoch=generation,token=activeToken;if(!token)return Promise.resolve();return schedule(async()=>{
    if(epoch!==generation)return;
    const device=await native.getToken();
    if(epoch!==generation)return;
    if(!device){const key=await native.getExistingKey();if(key&&epoch===generation)await network.revoke(key);return;}
    const key=await native.getOrCreateKey();if(key&&epoch===generation)await network.register(token,key,device);
  });}
  function start(token:string){if(activeToken===token)return;dispose();generation++;activeToken=token;try{dispose=native.subscribe(()=>void refresh());}catch{dispose=()=>{};}void refresh();}
  function stop(){generation++;activeToken=null;dispose();dispose=()=>{};return schedule(async()=>{const key=await native.getExistingKey();if(key)await network.revoke(key);});}
  return {start,stop,refresh};
}
export const pushLifecycle=createPushLifecycle(nativePush,transport);
