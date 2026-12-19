import { createContext, useContext, useEffect, useRef, useState, type PropsWithChildren } from 'react';
import axios from 'axios';
import { getAccessToken, setAccessToken, setUnauthorizedHandler } from '../services/api';
import { authenticate, restoreUser, revokeSession, type AuthUser } from './contract';
import { pushLifecycle } from './pushLifecycle';
import { readToken, persistToken } from './tokenStorage';

type SessionState = { user: AuthUser | null; loading: boolean; restoreError: boolean };
type SessionContext = SessionState & {
  signIn(email: string, password: string, name?: string): Promise<void>;
  signOut(): Promise<void>;
  retry(): Promise<void>;
};
const Context = createContext<SessionContext | null>(null);
let currentUser: AuthUser | null = null;
export function getCurrentUser() { return currentUser; }

export function SessionProvider({ children }: PropsWithChildren) {
  const [state, setState] = useState<SessionState>({ user: null, loading: true, restoreError: false });
  const generation = useRef(0);
  const clearPending = useRef(false);
  const storageQueue = useRef(Promise.resolve());
  function save(token: string | null) {
    const operation = storageQueue.current.catch(() => {}).then(() => persistToken(token));
    storageQueue.current = operation;
    return operation;
  }
  function publish(user: AuthUser | null, loading = false, restoreError = false) {
    currentUser = user;
    setState({ user, loading, restoreError });
  }
  async function signOut() {
    const token = getAccessToken();
    ++generation.current;
    clearPending.current = true;
    setAccessToken(null);
    void pushLifecycle.stop();
    publish(null, true);
    // Local logout never depends on connectivity. Server revocation is best-effort.
    const remote = token ? revokeSession(token) : Promise.resolve();
    try { await save(null); await remote; clearPending.current = false; publish(null); }
    catch { publish(null, false, true); }
  }
  async function retry() {
    if (clearPending.current) { await signOut(); return; }
    const epoch = ++generation.current;
    setAccessToken(null);
    publish(null, true);
    try {
      const token = await readToken();
      if (epoch !== generation.current) return;
      if (!token) { void pushLifecycle.stop(); publish(null); return; }
      const user = await restoreUser(token);
      if (epoch !== generation.current) return;
      setAccessToken(token);
      publish(user);
      pushLifecycle.start(token);
    } catch (error) {
      if (epoch !== generation.current) return;
      if (axios.isAxiosError(error) && error.response?.status === 401) await signOut();
      else publish(null, false, true);
    }
  }
  async function signIn(email: string, password: string, name?: string) {
    const epoch = ++generation.current;
    const session = await authenticate(email, password, name);
    if (epoch !== generation.current) return;
    await save(session.access_token);
    if (epoch !== generation.current) return;
    setAccessToken(session.access_token);
    publish(session.user);
    pushLifecycle.start(session.access_token);
  }
  const initial = useRef(false);
  useEffect(() => {
    setUnauthorizedHandler(() => { void signOut(); });
    if (!initial.current) { initial.current = true; void retry(); }
    // SessionProvider is mounted once at the root.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return <Context.Provider value={{ ...state, signIn, signOut, retry }}>{children}</Context.Provider>;
}
export function useSession() {
  const value = useContext(Context);
  if (!value) throw new Error('SessionProvider ausente.');
  return value;
}
