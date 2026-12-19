const assert=require('node:assert/strict');
const {test}=require('node:test');
const fs=require('node:fs'),Module=require('node:module'),ts=require('typescript');
const load=Module._load;Module._load=function(id,...args){if(id==='react-native')return {Platform:{OS:'android'}};return load.call(this,id,...args);};
require.extensions['.ts']=(mod,file)=>mod._compile(ts.transpileModule(fs.readFileSync(file,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022,esModuleInterop:true}}).outputText,file);
global.__DEV__=true;process.env.EXPO_PUBLIC_API_URL='http://localhost:3000';
const {createPushLifecycle}=require('../src/auth/pushLifecycle.ts');
const key='a'.repeat(64),device={token:'ExpoPushToken[FAKE]',platform:'android'};
test('serializes registration, revocation and account switch',async()=>{
  const calls=[],native={getExistingKey:async()=>key,getOrCreateKey:async()=>key,getToken:async()=>device,subscribe:()=>()=>{}};
  const lifecycle=createPushLifecycle(native,{register:async(jwt,k,d)=>{calls.push(['register',jwt,k,d]);},revoke:async k=>{calls.push(['revoke',k]);}});
  lifecycle.start('A');await lifecycle.refresh();await lifecycle.stop();lifecycle.start('B');await lifecycle.refresh();
  assert.deepEqual(calls.map(c=>c[0]==='register'?c[1]:'revoke'),['A','A','revoke','B','B']);
});
test('late native token cannot bind after logout',async()=>{
  let resolve,started;const called=new Promise(r=>{started=r;});
  const calls=[],native={getExistingKey:async()=>key,getOrCreateKey:async()=>key,getToken:()=>{started();return new Promise(r=>{resolve=r;});},subscribe:()=>()=>{}};
  const lifecycle=createPushLifecycle(native,{register:async()=>calls.push('register'),revoke:async()=>calls.push('revoke')});
  lifecycle.start('A');await called;const stop=lifecycle.stop();resolve(device);await stop;assert.deepEqual(calls,['revoke']);
});
test('permission revoked or disabled adapter removes previous binding',async()=>{
  const calls=[],native={getExistingKey:async()=>key,getOrCreateKey:async()=>key,getToken:async()=>null,subscribe:()=>()=>{}};
  const lifecycle=createPushLifecycle(native,{register:async()=>calls.push('register'),revoke:async()=>calls.push('revoke')});
  lifecycle.start('A');await lifecycle.refresh();assert.deepEqual(calls,['revoke','revoke']);
});
