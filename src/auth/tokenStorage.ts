import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';
import { apiBaseUrl } from '../services/api';

const key = 'readingapp.jwt.' + apiBaseUrl.replace(/[^a-zA-Z0-9._-]/g, character => '_' + character.charCodeAt(0).toString(16) + '_');
let webToken: string | null = null;

// Web não possui o SecureStore nativo: sessão somente em memória (não localStorage).
export async function readToken() {
  return Platform.OS === 'web' ? webToken : SecureStore.getItemAsync(key);
}
export async function persistToken(token: string | null) {
  if (Platform.OS === 'web') { webToken = token; return; }
  if (token === null) await SecureStore.deleteItemAsync(key);
  else await SecureStore.setItemAsync(key, token);
}

const refreshKey=key+'.refresh';
let webRefresh:string|null=null;
export async function readRefresh(){return Platform.OS==='web'?webRefresh:SecureStore.getItemAsync(refreshKey);}
export async function persistRefresh(token:string|null){if(Platform.OS==='web'){webRefresh=token;return;}if(token===null)await SecureStore.deleteItemAsync(refreshKey);else await SecureStore.setItemAsync(refreshKey,token);}

const identityKey=key+'.identity';
let webIdentity:string|null=null;
export async function saveIdentity(user:unknown|null){const raw=user===null?null:JSON.stringify({user,at:Date.now()});if(Platform.OS==='web'){webIdentity=raw;return;}if(raw===null)await SecureStore.deleteItemAsync(identityKey);else await SecureStore.setItemAsync(identityKey,raw);}
export async function readIdentity(){const raw=Platform.OS==='web'?webIdentity:await SecureStore.getItemAsync(identityKey);if(!raw)return null;const v=JSON.parse(raw);return Date.now()-v.at<=86400000?v.user:null;}
