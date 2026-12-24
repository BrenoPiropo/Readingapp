import axios from 'axios';
import { apiBaseUrl, publicApi } from '../services/api';

export type AuthUser = { id: number; name: string; email: string };
export type AuthSession = { user: AuthUser; access_token: string; refresh_token?:string };

export function passwordByteLength(password: string) {
  return [...password].reduce((length, character) => {
    const point = character.codePointAt(0)!;
    return length + (point <= 0x7f ? 1 : point <= 0x7ff ? 2 : point <= 0xffff ? 3 : 4);
  }, 0);
}
export function validNewPassword(password: string) {
  return [...password].length >= 8 && passwordByteLength(password) <= 72 &&
    /^(?=.*[a-z])(?=.*[A-Z])(?=.*[0-9]|.*[^a-zA-Z0-9]).+$/u.test(password);
}
export function parseUser(value: unknown): AuthUser {
  const user = value as Partial<AuthUser> | null;
  if (!user || typeof user.id !== 'number' || !Number.isSafeInteger(user.id) || user.id <= 0 || typeof user.name !== 'string' || typeof user.email !== 'string') {
    throw new Error('Resposta de autenticação inválida.');
  }
  return { id: user.id, name: user.name, email: user.email };
}
export function parseSession(value: unknown): AuthSession {
  const session = value as Partial<AuthSession> | null;
  if (!session || typeof session.access_token !== 'string' || !session.access_token.trim()) throw new Error('Token ausente na resposta.');
  return { user: parseUser(session.user), access_token: session.access_token, ...(typeof session.refresh_token==="string"?{refresh_token:session.refresh_token}:{}) };
}
export async function authenticate(email: string, password: string, name?: string) {
  const result = await publicApi.post(name === undefined ? '/auth/login' : '/auth/register',
    name === undefined ? { email, password } : { name, email, password });
  return parseSession(result.data);
}
export async function restoreUser(token: string) {
  const response = await publicApi.get('/auth/profile', { headers: { Authorization: 'Bearer ' + token } });
  return parseUser(response.data?.user);
}
export async function revokeSession(token: string) {
  try { await publicApi.post('/auth/logout', undefined, { headers: { Authorization: 'Bearer ' + token }, timeout: 4000 }); } catch { /* Local credentials must still be removed when offline. */ }
}
export function authError(error: unknown): string {
  if (axios.isAxiosError(error)) {
    if (error.response?.status === 401) return 'E-mail ou senha incorretos, ou sessão expirada.';
    if (error.response?.status === 409) return 'Este e-mail já está cadastrado.';
    if (error.response?.status === 429) return 'Muitas tentativas. Aguarde antes de tentar novamente.';
    if (error.response?.status === 400) return 'Confira os campos e os requisitos de senha.';
    if (!error.response) return 'Não foi possível conectar ao servidor. Verifique a conexão e tente novamente.';
  }
  return 'Não foi possível concluir a operação. Tente novamente.';
}
export function accountScope(user: AuthUser): string { return encodeURIComponent(apiBaseUrl) + ':' + user.id; }

export async function renewSession(token:string){return parseSession((await publicApi.post('/auth/refresh',{token})).data);}
export async function revokeRefresh(token:string){try{await publicApi.post('/auth/revoke',{token},{timeout:4000});}catch{/* expires server-side */}}
