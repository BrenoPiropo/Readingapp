const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const Module = require('node:module');
const ts = require('typescript');
for (const ext of ['.ts', '.tsx']) require.extensions[ext] = (mod, file) => mod._compile(ts.transpileModule(fs.readFileSync(file, 'utf8'), {
  compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022, esModuleInterop: true },
}).outputText, file);
let serverDates = [];
let fail = false;
const originalLoad = Module._load;
Module._load = function(id, ...args) {
  if (id === './api') return { get: async route => {
    assert.equal(route, '/sessions/streak');
    if (fail) throw Error('HTTP 500');
    return { data: { readDates: serverDates } };
  }};
  return originalLoad.call(this, id, ...args);
};
const { calculateStreak, loadStreak } = require('../src/services/streakService.tsx');
const { SessionSubmission } = require('../src/services/sessionSubmission.ts');
test('only persisted distinct days count; gaps, deletion and edits recalculate', () => {
  const dates = ['2026-12-15','2026-12-16','2026-12-18','2026-12-18','2026-12-19'];
  assert.deepEqual(calculateStreak(dates, '2026-12-19'), { currentStreak:2, longestStreak:2,lastReadDate:'2026-12-19',readDates:['2026-12-15','2026-12-16','2026-12-18','2026-12-19'] });
  assert.equal(calculateStreak(dates.filter(d => d !== '2026-12-18'), '2026-12-19').currentStreak,1);
  assert.equal(calculateStreak(dates, '2026-12-20').currentStreak,2);
  assert.equal(calculateStreak(dates, '2026-12-21').currentStreak,0);
  assert.equal(calculateStreak([], '2026-12-19').longestStreak,0);
});
test('failed save leaves streak unchanged and retry reuses key and payload', async () => {
  const submission = new SessionSubmission();
  let first;
  await assert.rejects(submission.submit(1, 1, 10, async (payload, key) => { first = {payload,key}; throw Error('network'); }));
  assert.equal((await loadStreak()).currentStreak,0);
  await submission.submit(1,1,10,async (payload,key) => {
    assert.deepEqual({payload,key},first);
    serverDates = [payload.readAt];
  });
  assert.equal((await loadStreak()).currentStreak,1);
  fail = true;
  await assert.rejects(loadStreak(), /HTTP 500/);
  fail = false;
});
test('simultaneous taps only send one request; changed input uses a fresh key', async () => {
  const submission = new SessionSubmission();
  let release, firstKey, count = 0;
  const pending = submission.submit(1,1,10,async (_payload,key) => {
    count++; firstKey = key; await new Promise(resolve => { release = resolve; });
  });
  assert.equal(await submission.submit(1,1,10,async () => { count++; }),false);
  release(); assert.equal(await pending,true); assert.equal(count,1);
  await submission.submit(1,1,11,async (_payload,key) => assert.notEqual(key,firstKey));
});
