import axios from 'axios';
import { apiBaseUrl, publicApi } from '../services/api';

export type AuthUser = { id: number; name: string; email: string };
export type AuthSession = { user: AuthUser; access_token: string };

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
  return { user: parseUser(session.user), access_token: session.access_token };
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
