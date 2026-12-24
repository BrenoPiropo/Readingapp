const assert=require('node:assert/strict'),{test}=require('node:test'),fs=require('node:fs'),path=require('node:path'),ts=require('typescript');
require.extensions['.ts']=(m,f)=>m._compile(ts.transpileModule(fs.readFileSync(f,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText,f);
const {goalDeadline,safeWebLink,clubCoverPath}=require('../src/features/social/clubContracts.ts');
const read=f=>fs.readFileSync(path.join(__dirname,'..',f),'utf8');
test('club periods derive editable defaults and meeting links never open custom schemes',()=>{
 assert.equal(goalDeadline('2026-12-28','WEEKLY'),'2027-01-03');assert.equal(goalDeadline('2026-12-21','MONTHLY'),'2027-01-19');
 assert.equal(safeWebLink('https://meet.google.com/abc'), 'https://meet.google.com/abc');
 for(const value of ['javascript:alert(1)','file:///secret','https://user:pass@example.com','https://evil.com\\@example.com','Biblioteca'])assert.equal(safeWebLink(value),null);
 assert.ok(clubCoverPath('/clubs/12345678-1234-1234-1234-123456789012/cover?v=0123456789abcdef'));
 assert.equal(clubCoverPath('https://evil.example/clubs/12345678-1234-1234-1234-123456789012/cover?v=0123456789abcdef'),false);
});
test('leader tools include goals without active book, invitation, promotion, removal and free meeting details',()=>{
 const management=read('src/features/social/components/ClubManagementPanel.tsx');
 assert.doesNotMatch(management,/leader && club\.currentReading/);assert.match(management,/\/members\/.*\/promote/);assert.match(management,/\/invite\/rotate/);assert.match(management,/Share\.share/);assert.match(management,/Confirmar remoção/);
 const meeting=read('src/features/social/components/ClubMeetingsPanel.tsx');assert.match(meeting,/Local ou link/);assert.doesNotMatch(meeting,/!httpsUrl|!validCivilDate\(date\)/);assert.match(meeting,/showCalendar&&<DateField/);
 const cover=read('src/features/social/components/ClubCoverEditor.tsx');assert.match(cover,/launchImageLibraryAsync/);assert.match(cover,/imageBase64/);assert.match(cover,/coverImage:null/);
});
