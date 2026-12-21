const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const root=path.join(__dirname,'..'),read=p=>fs.readFileSync(path.join(root,p),'utf8');
const expo=JSON.parse(read('app.json')).expo;
test('Lethe display name changes without altering app identifiers or native icon declarations',()=>{
 assert.equal(expo.name,'Lethe');assert.equal(expo.slug,'ReadingApp');assert.equal(expo.scheme,'readingapp');assert.equal(expo.android.package,'com.brenopiropo.readingapp');
 for(const asset of [expo.icon,expo.android.adaptiveIcon.foregroundImage,expo.android.adaptiveIcon.backgroundImage,expo.android.adaptiveIcon.monochromeImage,expo.web.favicon])assert.ok(fs.existsSync(path.resolve(root,asset)));
 assert.equal(fs.readFileSync(path.resolve(root,expo.icon))[25],2,'iOS icon is RGB without alpha');
 assert.equal(fs.readFileSync(path.resolve(root,expo.android.adaptiveIcon.foregroundImage))[25],6,'Android foreground supports alpha');
 assert.equal(expo.plugins.find(p=>Array.isArray(p)&&p[0]==='expo-splash-screen')[1].backgroundColor,'#151D2A');
});
test('original logo and transparent authentication mark are bundled as reproducible PNG assets',()=>{
 for(const [name,size] of [['assets/brand/lethe-logo.png',2048],['assets/images/lethe-mark.png',512]]){
  const b=fs.readFileSync(path.join(root,name));assert.equal(b.subarray(1,4).toString(),'PNG');assert.equal(b.readUInt32BE(16),size);assert.equal(b.readUInt32BE(20),size);
 }
 assert.match(read('components/LetheBrand.tsx'),/require\('@\/assets\/images\/lethe-mark\.png'\)/);
 assert.match(read('app/sign-in.tsx'),/<LetheBrand\/>/);
});
test('startup waits for layout, assets and preferences, removes itself and respects reduced motion',()=>{
 const layout=read('app/_layout.tsx'),startup=read('components/LetheStartup.tsx');
 assert.match(layout,/SplashScreen\.preventAutoHideAsync/);assert.match(layout,/startupVisible&&<LetheStartup ready=\{contentReady\}/);
 assert.match(startup,/!laidOut\|\|!imageReady\|\|hideStarted\.current/);assert.match(startup,/SplashScreen\.hideAsync/);
 assert.match(startup,/if\(reduced\)\{onFinished\(\);return;\}/);assert.match(startup,/useNativeDriver:true/);assert.match(startup,/return \(\)=>transition\.stop\(\)/);
});
