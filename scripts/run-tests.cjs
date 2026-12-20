const fs=require('node:fs'),path=require('node:path'),{spawnSync}=require('node:child_process');
const files=fs.readdirSync(__dirname).filter(name=>/^test-(?:fs|fe).*\.cjs$/.test(name)).sort().map(name=>path.join(__dirname,name));
if(!files.length)throw new Error('No tests discovered');
const result=spawnSync(process.execPath,['--test',...files],{stdio:'inherit'});process.exitCode=result.status??1;
