const assert=require('node:assert/strict'),{test}=require('node:test'),fs=require('node:fs'),ts=require('typescript');
require.extensions['.ts']=(m,f)=>m._compile(ts.transpileModule(fs.readFileSync(f,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022,esModuleInterop:true}}).outputText,f);
const {validateClubDraft,wholeNumber,validCivilDate,validInvite}=require('../src/features/social/clubContracts.ts');
test('club draft rejects short or whitespace input; validates actual limits',()=>{
 const draft={name:'Book club',genre:'Fiction',description:'Readers discussing books',visibility:'PRIVATE',readingPeriod:'MONTHLY'};
 assert.equal(validateClubDraft(draft),true);assert.equal(validateClubDraft({...draft,name:'   '}),false);assert.equal(validateClubDraft({...draft,description:'x'.repeat(5001)}),false);
});
test('progress and goals reject fractional, negative and overflow values; allow zero progress',()=>{
 for(const input of ['1.5','-1','1e3','','101'])assert.equal(wholeNumber(input,0,100),null);
 assert.equal(wholeNumber('0',0,100),0);assert.equal(wholeNumber('0',1,100),null);assert.equal(wholeNumber(' 42 ',0,100),42);
});
test('goal dates and invite codes are validated without silently normalizing impossible dates',()=>{
 assert.equal(validCivilDate('2028-02-29'),true);assert.equal(validCivilDate('2026-02-29'),false);assert.equal(validCivilDate('2026-12-32'),false);
 assert.equal(validInvite('abcdef123456'),true);assert.equal(validInvite('invalid-code'),false);
});
