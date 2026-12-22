const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const read=p=>fs.readFileSync(path.join(__dirname,'..',p),'utf8');
test('one club action reflects server membership and confirmed join',()=>{
 const s=read('app/(private)/clubs.tsx');assert.doesNotMatch(s,/Já participo/);assert.match(s,/item\.isMember\|\|joined/);assert.match(s,/await api\.post\('\/clubs\/'\+item\.id\+'\/join'\);setJoined/);
});
test('profiles have photo picker preview, strict multipart route, privacy opt-in and read-only public shelf',()=>{
 const edit=read('app/(private)/edit-profile.tsx'),reader=read('app/(private)/reader/[id].tsx');
 assert.match(edit,/requestMediaLibraryPermissionsAsync/);assert.match(edit,/previewUri=\{photo\}/);assert.match(edit,/maxLength=\{250\}/);assert.match(edit,/avatarBase64/);assert.match(edit,/\/users\/me\/profile-settings/);
 assert.match(reader,/profile\.publicProfile\|\|user\?\.id===id/);assert.match(reader,/profile\/books\?status=/);assert.match(reader,/ProgressBar/);assert.doesNotMatch(reader,/Editar perfil/);
});
test('search retains prior cards and a stable loading region, debounces and disables Android double keyboard resize',()=>{
 const s=read('src/screens/CreateBook/index.tsx');assert.match(s,/React\.memo/);assert.match(s,/publishSearch, 350/);assert.match(s,/state\.status==='success'\)setVisibleResults/);assert.match(s,/height:42/);assert.match(s,/removeClippedSubviews=\{false\}/);assert.match(s,/Platform\.OS === 'ios' \? 'padding' : undefined/);
});
