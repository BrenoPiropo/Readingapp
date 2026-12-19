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
