const {spawnSync}=require('node:child_process');
const fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'..');
const packagePath=path.join(root,'package.json'),lockPath=path.join(root,'package-lock.json');
const originalPackage=fs.readFileSync(packagePath),originalLock=fs.readFileSync(lockPath);
const result=spawnSync(process.platform==='win32'?'npx.cmd':'npx',['expo','install','expo-notifications','expo-crypto'],{cwd:root,stdio:'inherit',shell:process.platform==='win32'});
if(result.status!==0){fs.writeFileSync(packagePath,originalPackage);fs.writeFileSync(lockPath,originalLock);console.error('Native push setup failed; default adapter preserved.');process.exit(1);}
const appPath=path.join(root,'app.json'),app=JSON.parse(fs.readFileSync(appPath,'utf8'));
app.expo.plugins=app.expo.plugins||[];
if(!app.expo.plugins.some(p=>(Array.isArray(p)?p[0]:p)==='expo-notifications'))app.expo.plugins.push('expo-notifications');
fs.writeFileSync(appPath,JSON.stringify(app,null,2)+'\n');
fs.copyFileSync(path.join(__dirname,'nativePush.expo.template.txt'),path.join(root,'src/auth/nativePush.ts'));
console.log('Native adapter enabled. Configure EAS project and FCM/APNs credentials, then rebuild the app.');
