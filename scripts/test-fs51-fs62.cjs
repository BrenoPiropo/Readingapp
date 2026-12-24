const {test}=require('node:test');
const assert=require('node:assert/strict');
const config=require('../app.config.js');
test('EAS preview and production fail closed with incorrect origin or stage',()=>{
 const saved={...process.env};
 try{
  process.env.EAS_BUILD_PROFILE='preview';
  process.env.EXPO_PUBLIC_APP_ENV='production';
  assert.throws(()=>config({config:{}}));
  process.env.EXPO_PUBLIC_APP_ENV='staging';
  process.env.EXPO_PUBLIC_API_URL='http://10.0.2.2:3000';
  assert.throws(()=>config({config:{}}));
  process.env.EXPO_PUBLIC_API_URL='https://staging.example.invalid';
  process.env.EXPO_PUBLIC_SOCIAL_ENABLED='true';
  assert.throws(()=>config({config:{}}));
  process.env.EXPO_PUBLIC_SOCIAL_ENABLED='false';
  assert.deepEqual(config({config:{name:'ReadingApp'}}),{name:'ReadingApp'});
 }finally{
  for(const key of ['EAS_BUILD_PROFILE','EXPO_PUBLIC_APP_ENV','EXPO_PUBLIC_API_URL','EXPO_PUBLIC_SOCIAL_ENABLED']){
   if(saved[key]===undefined)delete process.env[key];else process.env[key]=saved[key];
  }
 }
});
