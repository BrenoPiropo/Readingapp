import axios from 'axios';
import { Platform } from 'react-native';
import { resolveApiUrl } from './apiUrl';

export const apiBaseUrl = resolveApiUrl(process.env.EXPO_PUBLIC_API_URL, __DEV__, Platform.OS === 'android');
const config = { baseURL: apiBaseUrl, timeout: 15000, allowAbsoluteUrls: false };
export const publicApi = axios.create(config);
const api = axios.create(config);
let accessToken: string | null = null;
let unauthorized: (() => void) | undefined;

export function getAccessToken() { return accessToken; }
export function setAccessToken(token: string | null) { accessToken = token; }
export function setUnauthorizedHandler(handler: () => void) { unauthorized = handler; }

api.interceptors.request.use(request => {
  if (accessToken) request.headers.set('Authorization', 'Bearer ' + accessToken);
  return request;
});
api.interceptors.response.use(response => response, error => {
  // Respostas atrasadas de uma sessão antiga não podem encerrar a sessão atual.
  const sent = error.config?.headers?.get?.('Authorization');
  if (axios.isAxiosError(error) && error.response?.status === 401 && accessToken && sent === 'Bearer ' + accessToken) {
    setAccessToken(null);
    unauthorized?.();
  }
  return Promise.reject(error);
});
export default api;
