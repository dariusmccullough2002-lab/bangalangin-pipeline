import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';import{execFileSync}from'node:child_process';import{internationalStatus}from'../amateurs.js';import{professionalProfile}from'../international-professionals.js';
const read=f=>JSON.parse(fs.readFileSync(f)),pro=read('data/international/professionals-2026.json'),j15=read('data/international/2027.json'),audit=read('reports/international-status-audit-2026-12-06.json');
test('all 103 identities have a dated evidence-limited status audit and retain rankings',()=>{
 assert.equal(audit.players.length,103);assert.equal(new Set(audit.players.map(p=>p.section+':'+p.id)).size,103);
 for(const[file,d]of[['professionals-2026.json',pro],['2027.json',j15]]){
  const old=JSON.parse(execFileSync('git',['show','35c7422:data/international/'+file],{encoding:'utf8',maxBuffer:4000000}));
  assert.deepEqual(d.players.map(p=>[p.id,p.pipelineRank]),old.players.map(p=>[p.id,p.pipelineRank]));
  for(const p of d.players){assert.equal(p.statusAudit.asOf,'2026-12-06');assert.ok(p.statusAudit.sourceUrls.length);}
 }
});
test('six reported amateur signings now have official identity-backed completion without changing fantasy eligibility',()=>{
 const expected={'raider-sanchez-trutie':845255,'kosei-hiroike':845265,'harris-miller-jackson':845278,'omar-guerra':845218,'raymer-moreno':845234,'edenis-cruz':845273};
 const old=JSON.parse(execFileSync('git',['show','35c7422:data/international/2027.json'],{encoding:'utf8',maxBuffer:4000000}));
 for(const[id,mlbam]of Object.entries(expected)){
  const p=j15.players.find(p=>p.id===id),a=old.players.find(p=>p.id===id);assert.equal(p.mlbamId,mlbam);assert.ok(p.signingDate);assert.equal(internationalStatus(p).kind,'signed');assert.equal(p.fypdEligibility,a.fypdEligibility);assert.equal(p.projectedSigningBonusUSD,a.projectedSigningBonusUSD);
 }
 assert.equal(j15.players.find(p=>p.id==='luis-garcia-nicaragua-2027').mlbamId,null);
 assert.equal(j15.players.find(p=>p.id==='alfredo-sena').officialOrganization,null);
});
test('Thompson overview exposes the agreement card and scouting; long detail stays in its tabs',()=>{
 const p=pro.players.find(p=>p.id==='riley-thompson'),h=professionalProfile(pro,p);
 assert.ok(h.indexOf('professional-agreement')<h.indexOf(p.summary));assert.ok(h.includes('<h3>Scouting strengths</h3>'));assert.ok(h.includes('development-material'));assert.ok(h.includes('metricssection'));assert.ok(h.includes('profile-disclosure'));
});
