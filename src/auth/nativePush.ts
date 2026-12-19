export type NativePush = {
  getExistingKey():Promise<string|null>;
  getOrCreateKey():Promise<string|null>;
  getToken():Promise<{token:string;platform:'android'|'ios';timeZone?:string}|null>;
  subscribe(refresh:()=>void):()=>void;
};
// Default build remains usable without optional native push dependencies.
// scripts/enable-push.cjs replaces this adapter after Expo installs them successfully.
export const nativePush:NativePush={
  getExistingKey:async()=>null,getOrCreateKey:async()=>null,getToken:async()=>null,subscribe:()=>()=>{},
};
