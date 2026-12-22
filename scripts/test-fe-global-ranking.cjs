const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const read=p=>fs.readFileSync(path.join(__dirname,'..',p),'utf8');
test('global ranking replaces feed links, but keeps clubs and archived feed separately gated',()=>{
 const clubs=read('app/(private)/clubs.tsx'),profile=read('app/(private)/(tabs)/profile.tsx'),layout=read('app/(private)/_layout.tsx');
 assert.match(clubs,/label="Ranking".*\/leaderboard/);assert.doesNotMatch(clubs,/router\.push\('\/feed'\)/);
 assert.match(profile,/Ranking global de leitura/);assert.doesNotMatch(profile,/label="Comunidade"/);
 assert.match(layout,/guard=\{communityEnabled\}>\s*<Stack.Screen name="feed"/);
 assert.match(layout,/<\/Stack.Protected>\s*<Stack.Screen name="leaderboard"/);
 assert.match(read('src/features/social/scope.ts'),/EXPO_PUBLIC_COMMUNITY_ENABLED === 'true'/);
});
test('ranking displays real pages and position, consent and opt-out, with session-aware refresh',()=>{
 const rank=read('app/(private)/leaderboard.tsx');
 assert.match(rank,/\/gamification\/reading-ranking/);assert.match(rank,/\/participation/);assert.match(rank,/data\.me\.pages/);assert.match(rank,/item\.position/);assert.match(rank,/Sair do ranking/);assert.match(rank,/Alert\.alert\('Participar do ranking global\?'/);assert.match(rank,/useFocusedReading\(loadRanking,confirmedRevision\)/);assert.doesNotMatch(rank,/totalXp|api\.get<.*>\(["']\/gamification\/leaderboard/);
});
