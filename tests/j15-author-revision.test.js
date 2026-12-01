import test from 'node:test';import assert from 'node:assert/strict';import fs from'node:fs';import{execFileSync}from'node:child_process';
const file='data/international/2027.json',d=JSON.parse(fs.readFileSync(file));
test('author top fifteen and named placements are exact, contiguous and unique',()=>{
 assert.deepEqual(d.players.slice(0,15).map(p=>p.id),['alfredo-sena','miguel-grullon','mairon-de-la-rosa','jose-tarifa','camilo-gutierrez','jesus-arteaga','shoki-oda','junior-fortunato','dylan-rodriguez','nicolas-quintero','eddy-hernandez','antonio-figueroa','fernando-marmolejos','joh-sung-chul','cesar-montero']);
 assert.deepEqual(d.players.map(p=>p.pipelineRank),Array.from({length:d.players.length},(_,i)=>i+1));
 for(const[id,rank]of Object.entries({'wilson-reyes':21,'sebastian-perez-acuna':22,'euniel-de-la-cruz':25,'yoel-king':33,'snaiker-garcia':19,'eudi-yuten':24}))assert.equal(d.players.find(p=>p.id===id).pipelineRank,rank+(rank>=16?1:0));
 for(const p of d.players)assert.equal(p.pipelineDynastyRank,p.pipelineRank);
});
test('bonus ranks, measurements, estimates, evidence and acquisition status are preserved',()=>{
 const old=JSON.parse(execFileSync('git',['show','45092c5:'+file],{encoding:'utf8',maxBuffer:4*1024*1024}));
 for(const p of d.players.filter(p=>p.id!=='jen-yu-liu')){const a=old.players.find(x=>x.id===p.id);for(const key of ['baBonusRank','baBonusTier','projectedSigningBonusUSD','birthDate','measurements','officialOrganization','expectedOrganization','signingStatus','fypdEligibility','baScoutingUpdate','amateurPerformanceReport'])assert.deepEqual(p[key],a[key],p.id+' '+key);}
 assert.match(d.players[0].scoutingParagraphs[0],/Clear top-tier anchor/);assert.equal(d.players[0].ranking.confidence,'High');assert.match(d.players[3].ranking.rationale,/narrowly behind/);
});
