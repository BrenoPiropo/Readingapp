const assert = require('node:assert/strict');
const { test } = require('node:test');
const fs = require('node:fs');
const Module = require('node:module');
const ts = require('typescript');
const axios = require('axios');
const originalLoad = Module._load;
const secure = new Map();
let platform = 'android';
const native = { Platform: { get OS() { return platform; } } };
Module._load = function (id, ...args) {
  if (id === 'react-native') return native;
  if (id === 'expo-secure-store') return {
    getItemAsync: async key => secure.get(key) ?? null,
    setItemAsync: async (key, value) => { secure.set(key, value); },
    deleteItemAsync: async key => { secure.delete(key); },
  };
  return originalLoad.call(this, id, ...args);
};
require.extensions['.ts'] = (mod, file) => mod._compile(ts.transpileModule(fs.readFileSync(file, 'utf8'), {
  compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022, esModuleInterop: true },
}).outputText, file);
global.__DEV__ = true;
process.env.EXPO_PUBLIC_API_URL = 'http://localhost:3000';
const { resolveApiUrl } = require('../src/services/apiUrl.ts');
const { default: api, publicApi, setAccessToken, setUnauthorizedHandler } = require('../src/services/api.ts');
const { authenticate, restoreUser, parseSession, revokeSession, passwordByteLength, validNewPassword } = require('../src/auth/contract.ts');
const { readToken, persistToken } = require('../src/auth/tokenStorage.ts');

const respond = (config, data) => ({ data, status: 200, statusText: 'OK', headers: {}, config });
test('URL resolves /api exactly once, dev hosts, production HTTPS and rejects unexpected paths', () => {
  assert.equal(resolveApiUrl(undefined, true, true), 'http://10.0.2.2:3000/api');
  assert.equal(resolveApiUrl(undefined, true, false), 'http://localhost:3000/api');
  assert.equal(resolveApiUrl('https://reader.example/api/', false, false), 'https://reader.example/api');
  assert.throws(() => resolveApiUrl('http://reader.example', false, false));
  assert.throws(() => resolveApiUrl(undefined, false, false));
  assert.throws(() => resolveApiUrl('https://reader.example/other', false, false));
});
test('login and register use public endpoints, profile carries bearer, response validation projects fields', async () => {
  const user = { id: 7, name: 'Reader', email: 'reader@example.test', password: 'not-for-client' };
  publicApi.defaults.adapter = async config => {
    assert.equal(config.baseURL, 'http://localhost:3000/api');
    if (config.url === '/auth/profile') {
      assert.equal(config.headers.get('Authorization'), 'Bearer fake-token');
      return respond(config, { user });
    }
    const data = JSON.parse(config.data);
    assert.deepEqual(Object.keys(data).sort(), config.url === '/auth/register' ? ['email','name','password'] : ['email','password']);
    assert.equal(config.headers.get('Authorization'), undefined);
    return respond(config, { user, access_token: 'fake-token' });
  };
  assert.equal((await authenticate('reader@example.test', 'test-password')).user.id, 7);
  assert.equal((await authenticate('reader@example.test', 'test-password', 'Reader')).user.name, 'Reader');
  assert.deepEqual(await restoreUser('fake-token'), { id: 7, name: 'Reader', email: 'reader@example.test' });
  assert.throws(() => parseSession({ user, access_token: '' }));
});
test('private request attaches current bearer; a stale 401 cannot log out new session; current 401 clears token', async () => {
  let invalidations = 0;
  setUnauthorizedHandler(() => invalidations++);
  setAccessToken('old-token');
  let rejectOld, announce;
  const started = new Promise(resolve => { announce = resolve; });
  api.defaults.adapter = config => new Promise((_resolve, reject) => {
    assert.equal(config.headers.get('Authorization'), 'Bearer old-token');
    rejectOld = () => reject(new axios.AxiosError('unauthorized', 'ERR_BAD_REQUEST', config, null, { status: 401, config }));
    announce();
  });
  const old = api.get('/books');
  const oldFailure = assert.rejects(old);
  await started;
  setAccessToken('new-token');
  rejectOld(); await oldFailure;
  assert.equal(invalidations, 0);
  api.defaults.adapter = async config => {
    assert.equal(config.headers.get('Authorization'), 'Bearer new-token');
    throw new axios.AxiosError('unauthorized', 'ERR_BAD_REQUEST', config, null, { status: 401, config });
  };
  await assert.rejects(api.get('/books'));
  assert.equal(invalidations, 1);
  api.defaults.adapter = async config => {
    assert.equal(config.headers.get('Authorization'), undefined);
    return respond(config, []);
  };
  await api.get('/books');
});
test('native token uses SecureStore and logout removes it; web token stays in memory', async () => {
  await persistToken('native-token');
  assert.equal(await readToken(), 'native-token');
  assert.equal(secure.size, 1);
  await persistToken(null);
  assert.equal(await readToken(), null);
  assert.equal(secure.size, 0);
  platform = 'web';
  await persistToken('web-token');
  assert.equal(await readToken(), 'web-token');
  assert.equal(secure.size, 0);
  await persistToken(null);
  assert.equal(await readToken(), null);
  platform = 'android';
});

test('logout tries server revocation with captured bearer and tolerates offline failure', async () => {
  publicApi.defaults.adapter = async config => {
    assert.equal(config.url, '/auth/logout');
    assert.equal(config.headers.get('Authorization'), 'Bearer logout-token');
    assert.equal(config.timeout, 4000);
    return respond(config, undefined);
  };
  await revokeSession('logout-token');
  publicApi.defaults.adapter = async () => { throw new Error('offline'); };
  await revokeSession('logout-token');
});

test('registration enforces password policy including unicode UTF-8 byte length', () => {
  assert.equal(passwordByteLength('á🙂'), 6);
  assert.ok(validNewPassword('Test123!'));
  assert.ok(!validNewPassword('short1A'));
  assert.ok(!validNewPassword('NoDigitsHere'));
  assert.ok(!validNewPassword('Aa1!' + '🙂'.repeat(18)));
});
test('concurrent 401 responses share one refresh and retry only with renewed access',async()=>{
 const {setRefreshHandler,replaceAccessToken}=require('../src/services/api.ts');
 let calls=0,resolveRefresh;
 const gate=new Promise(resolve=>resolveRefresh=resolve);
 setAccessToken('expiring');
 setRefreshHandler(async()=>{calls++;await gate;replaceAccessToken('renewed');return 'renewed';});
 api.defaults.adapter=async config=>{
  if(config.headers.get('Authorization')==='Bearer expiring')throw new axios.AxiosError('expired','ERR_BAD_REQUEST',config,null,{status:401,config});
  assert.equal(config.headers.get('Authorization'),'Bearer renewed');return respond(config,{ok:true});
 };
 const first=api.get('/books'),second=api.get('/books');
 await new Promise(resolve=>setImmediate(resolve));assert.equal(calls,1);resolveRefresh();
 assert.equal((await first).data.ok,true);assert.equal((await second).data.ok,true);assert.equal(calls,1);
 setAccessToken(null);
});
