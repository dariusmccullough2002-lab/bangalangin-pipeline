import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';
import {loadDoorWatch,doorProfileRibbon,doorProfilePage} from '../knocking-door.js';
const read=f=>JSON.parse(fs.readFileSync(new URL('../'+f,import.meta.url)));
const watch=read('data/knocking-door-2027.json'),old=read('docs/door-opportunity-research-20261209/Previous_Watch.json'),evidence=read('docs/door-opportunity-research-20261209/Evidence_Snapshot.json');
test('all 45 current members have verified identity, debut screening and current roster competitors',()=>{
 assert.equal(watch.players.length,45);assert.equal(evidence.teamCount,30);assert.equal(evidence.candidateCount,260);
 assert.equal(new Set(watch.players.map(p=>p.mlbamId)).size,45);
 for(const p of watch.players){
  const person=evidence.people.find(x=>x.id===p.mlbamId),team=evidence.teams.find(t=>t.id===p.teamId);
  assert.ok(person,p.name);assert.equal(person.mlbDebutDate,null,p.name);assert.equal(p.debutCheckDate,'2026-12-09');
  assert.equal(person.currentTeam.parentOrgId??person.currentTeam.id,p.teamId,p.name);
  assert.ok(p.offseasonUpdate.summary.length>60,p.name);assert.equal(p.research.checkpoints.length,2);
  assert.ok(p.incumbentEvidence.length>0&&p.incumbentEvidence.length<=6,p.name);
  for(const incumbent of p.incumbentEvidence){assert.notEqual(incumbent.id,p.mlbamId);assert.ok(team.players.some(r=>r.id===incumbent.id),p.name+' / '+incumbent.name);assert.equal(incumbent.on40Man,true);}
 }
});
test('all additions receive ribbons and chapters; all removals lose both while retaining normal profiles',async()=>{
 const fetch=globalThis.fetch;globalThis.fetch=async url=>({ok:true,json:async()=>read(String(url).replace(/^\//,''))});try{await loadDoorWatch();}finally{globalThis.fetch=fetch;}
 const profiles=read('data/editions/december-2026.json').rankings;
 assert.equal(watch.refresh.added.length,17);assert.equal(watch.refresh.removed.length,2);assert.equal(watch.refresh.retained,28);
 for(const row of watch.refresh.added){const p=profiles.find(p=>p.playerId===row.playerId);assert.ok(p);assert.ok(doorProfileRibbon(p));const h=doorProfilePage(p);assert.match(h,/OFFSEASON OPPORTUNITY REVIEW/);assert.match(h,/See all 45 players/);assert.doesNotMatch(h,/October 27 player check/);}
 for(const row of watch.refresh.removed){const p=profiles.find(p=>p.playerId===row.playerId);assert.ok(p,row.name);assert.equal(doorProfileRibbon(p),'');assert.equal(doorProfilePage(p),'');}
 assert.deepEqual(old.players.filter(p=>!watch.players.some(x=>x.mlbamId===p.mlbamId)).map(p=>p.name).sort(),watch.refresh.removed.map(p=>p.name).sort());
});
test('offseason narratives distinguish specific openings from crowded routes',()=>{
 const p=n=>watch.players.find(p=>p.name===n);
 assert.match(p('Caden Bodine').need,/Fortes.*Boston/);assert.match(p('Luke Adams').need,/Bauers/);
 assert.ok(p('Jaxon Wiggins').incumbents.includes('Hiromi Itoh'));assert.ok(p('Jaxon Wiggins').incumbents.includes('Trevor Rogers'));
 assert.ok(!p('Aidan Miller').incumbents.includes('Alec Bohm'));assert.match(p('Aidan Miller').need,/Kansas City/);
 assert.ok(!p('Max Anderson').incumbents.includes('Gleyber Torres'));assert.ok(p('Enrique Bradfield Jr.').incumbents.includes('Luis Robert Jr.'));
});

test('De Vries replaces Lin and every newcomer has a sourced jersey number',async()=>{
 const fetch=globalThis.fetch;globalThis.fetch=async url=>({ok:true,json:async()=>read(String(url).replace(/^\//,''))});try{await loadDoorWatch();}finally{globalThis.fetch=fetch;}
 const deVries=watch.players.find(p=>p.mlbamId===815888);assert.ok(deVries);assert.equal(watch.players.find(p=>p.mlbamId===827734),undefined);
 assert.ok(doorProfileRibbon({mlbamId:815888}));assert.ok(doorProfilePage({mlbamId:815888}));assert.equal(doorProfileRibbon({mlbamId:827734}),'');assert.equal(doorProfilePage({mlbamId:827734}),'');
 const jerseys=read('data/homepage-jerseys.json');for(const p of watch.refresh.added){const j=jerseys.players[String(p.mlbamId)];assert.match(j.number,/^\d{1,3}$/,p.name);assert.ok(j.source.startsWith('https://statsapi.mlb.com/'),p.name);const html=doorProfilePage(p);assert.ok(html.includes('>'+j.number+'<'),p.name);}
});
