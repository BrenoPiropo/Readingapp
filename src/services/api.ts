import axios from 'axios';
import { Platform } from 'react-native';
import { resolveApiUrl } from './apiUrl';

export const apiBaseUrl = resolveApiUrl(process.env.EXPO_PUBLIC_API_URL, __DEV__, Platform.OS === 'android');
const config = { baseURL: apiBaseUrl, timeout: 15000, allowAbsoluteUrls: false };
export const publicApi = axios.create(config);
const api = axios.create(config);
let accessToken: string | null = null;
let refresh: (()=>Promise<string|null>)|undefined;
let authEpoch=0;
let renewal:Promise<string|null>|null=null;
export function setRefreshHandler(handler:()=>Promise<string|null>){refresh=handler;}
let unauthorized: (() => void) | undefined;

export function getAccessToken() { return accessToken; }
export function setAccessToken(token: string | null) { if(token!==accessToken)authEpoch++; accessToken = token; }
export function replaceAccessToken(token:string){accessToken=token;}
export function setUnauthorizedHandler(handler: () => void) { unauthorized = handler; }

api.interceptors.request.use(request => {
  (request as any)._authEpoch=authEpoch;
  if (accessToken) request.headers.set('Authorization', 'Bearer ' + accessToken);
  return request;
});
api.interceptors.response.use(response => response, async error => {
  // Respostas atrasadas de uma sessão antiga não podem encerrar a sessão atual.
  const sent = error.config?.headers?.get?.('Authorization');
  if(axios.isAxiosError(error)&&error.response?.status===401&&accessToken&&sent!== 'Bearer '+accessToken&&(error.config as any)?._authEpoch===authEpoch&&!(error.config as any)?._retried){
    (error.config as any)._retried=true;return api.request(error.config!);
  }
  if (axios.isAxiosError(error) && error.response?.status === 401 && accessToken && sent === 'Bearer ' + accessToken) {
    const epoch=authEpoch;
    if(refresh&&!(error.config as any)?._retried){
      if(!renewal)renewal=refresh().finally(()=>{renewal=null;});
      // A transport failure must not destroy locally stored credentials.
      const token=await renewal;
      if(token&&epoch===authEpoch){(error.config as any)._retried=true;return api.request(error.config!);}
      if(epoch!==authEpoch)throw error;
    }
    setAccessToken(null);
    unauthorized?.();
  }
  return Promise.reject(error);
});
export default api;
