import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';import{execFileSync}from'node:child_process';import{baScoutingUpdateHtml}from'../amateurs.js';
const file='data/international/2027.json',data=JSON.parse(fs.readFileSync(file));
test('handoff adds attributed scouting reports to 23 existing profiles',()=>{
 const rows=data.players.filter(p=>p.baScoutingUpdate);assert.equal(rows.length,23);
 for(const p of rows){const u=p.baScoutingUpdate,h=baScoutingUpdateHtml(p);assert.equal(u.publishedAt,'2026-11-25');assert.ok(h.includes('Reported biography'));assert.ok(h.includes('Development & uncertainty'));assert.ok(h.includes('Baseball America'));assert.ok(!h.includes('undefined'));if(p.id!=='shoki-oda')assert.equal(Number(u.reportedBio['BA Bonus Rank']),p.baBonusRank);}
 assert.equal(baScoutingUpdateHtml({}),'');
});
test('original handoff import preserved rankings and existing evidence before the subsequent author revision',()=>{
 const data=JSON.parse(execFileSync('git',['show','45092c5:'+file],{encoding:'utf8',maxBuffer:4*1024*1024}));
 const before=JSON.parse(execFileSync('git',['show','4d84bb3:'+file],{encoding:'utf8',maxBuffer:4*1024*1024}));
 assert.equal(before.players.length,data.players.length);
 for(let i=0;i<before.players.length;i++){const old=structuredClone(before.players[i]),now=structuredClone(data.players[i]);delete now.baScoutingUpdate;now.sourceIds=now.sourceIds.filter(s=>s!=='ba-scouting-handoff-20261130');assert.deepEqual(now,old,now.id);}
});
test('eligibility and projection caveats remain visible without converting them to ranks or signings',()=>{
 const get=id=>baScoutingUpdateHtml(data.players.find(p=>p.id===id));assert.match(get('markus-rodriguez'),/Acquisition route \/ eligibility unresolved/);assert.match(get('shoki-oda'),/not a talent ranking/);assert.match(get('jose-tarifa'),/17 after October 1/);assert.match(get('yoel-king'),/93–97 mph/);assert.match(get('miguel-grullon'),/outfielder/);
});
