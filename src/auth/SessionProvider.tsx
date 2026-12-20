import { createContext, useContext, useEffect, useRef, useState, type PropsWithChildren } from 'react';
import axios from 'axios';
import { getAccessToken, setAccessToken, setUnauthorizedHandler, setRefreshHandler, replaceAccessToken } from '../services/api';
import { authenticate, restoreUser, revokeSession, renewSession, revokeRefresh, parseUser, type AuthUser } from './contract';
import { pushLifecycle } from './pushLifecycle';
import { readToken, persistToken, readRefresh, persistRefresh, saveIdentity, readIdentity } from './tokenStorage';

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
  function save(token: string | null, refresh?:string|null) {
    const operation = storageQueue.current.catch(() => {}).then(async () => {if(refresh!==undefined)await persistRefresh(refresh);await persistToken(token);});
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
    const refreshPromise=readRefresh();
    clearPending.current = true;
    setAccessToken(null);
    void pushLifecycle.stop();
    publish(null, true);
    // Local logout never depends on connectivity. Server revocation is best-effort.
    const remote = refreshPromise.then(refresh=>refresh?revokeRefresh(refresh):token?revokeSession(token):undefined).catch(()=>{});
    try { await save(null,null); await saveIdentity(null); await remote; clearPending.current = false; publish(null); }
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
      let user:AuthUser,active=token;
      try{user=await restoreUser(token);}catch(e){
        if(!axios.isAxiosError(e)||e.response?.status!==401)throw e;
        const renewed=await refreshCurrent(epoch);if(!renewed)throw e;active=renewed;user=await restoreUser(active);
      }
      if (epoch !== generation.current) return;
      setAccessToken(active);
      await saveIdentity(user);if(epoch!==generation.current)return;
      publish(user);
      pushLifecycle.start(active);
    } catch (error) {
      if (epoch !== generation.current) return;
      if (axios.isAxiosError(error) && error.response?.status === 401) await signOut();
      else if(axios.isAxiosError(error)&&(!error.response||error.response.status>=500)){
        try{const saved=await readIdentity(),token=await readToken(),refresh=await readRefresh();
          if(epoch===generation.current&&saved&&token&&refresh){setAccessToken(token);publish(parseUser(saved));return;}
        }catch{/* no offline identity */}
        if(epoch===generation.current)publish(null,false,true);
      }else publish(null, false, true);
    }
  }
  async function signIn(email: string, password: string, name?: string) {
    const epoch = ++generation.current;
    const session = await authenticate(email, password, name);
    if (epoch !== generation.current) return;
    await save(session.access_token,session.refresh_token??null);
    if (epoch !== generation.current) return;
    setAccessToken(session.access_token);
    await saveIdentity(session.user);if(epoch!==generation.current)return;
    publish(session.user);
    pushLifecycle.start(session.access_token);
  }
  async function refreshCurrent(epoch=generation.current){
    const token=await readRefresh();if(!token||epoch!==generation.current)return null;
    try{const result=await renewSession(token);if(epoch!==generation.current)return null;
      await save(result.access_token,result.refresh_token??null);if(epoch!==generation.current)return null;
      replaceAccessToken(result.access_token);pushLifecycle.start(result.access_token);return result.access_token;
    }catch(e){if(axios.isAxiosError(e)&&e.response?.status===401)return null;throw e;}
  }
  const initial = useRef(false);
  useEffect(() => {
    setUnauthorizedHandler(() => { void signOut(); });
    setRefreshHandler(()=>refreshCurrent());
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
