import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {weightedRank,fypdRank} from '../scripts/december-consensus.js';
import {pickExpectation,positionDistribution} from '../trade-analyzer-beta/draft-capital.js';
const read=p=>JSON.parse(fs.readFileSync(new URL('../'+p,import.meta.url)));
test('Publication formulas renormalize actual evidence and preserve missingness',()=>{
 assert.equal(weightedRank({dd:null,pl:10}),10);assert.equal(weightedRank({dd:null}),null);
 assert.equal(weightedRank({dd:10,pl:10,fg:10,jb:10,ba:10}),10);
 assert.equal(fypdRank({dd:10,ba:20}),13);assert.equal(fypdRank({dd:null,ba:20}),20);
});
test('December ranks, attribution, ownership and all twelve farms are internally consistent',()=>{
 const d=read('data/editions/december-2026.json'),old=read('data/editions/october-2026.json'),changes=read('data/december-ranking-changes.json');
 assert.equal(d.rankings.length,260);assert.equal(new Set(d.rankings.map(p=>p.mlbamId)).size,260);assert.equal(d.farms.length,12);
 assert.equal(d.rankings.reduce((n,p)=>n+!!p.mlbDebutDate,0),0);
 for(const [i,p]of d.rankings.entries()){assert.equal(p.leagueRank,i+1);assert.deepEqual(p.scoutingGrades,old.rankings.find(x=>x.playerId===p.playerId).scoutingGrades);assert.equal(Object.values(p.decemberAttribution).reduce((a,b)=>a+b,0),p.decemberLeagueMovement);}
 assert.equal(changes.scoutingGradesChanged,0);assert.equal(d.farms.reduce((s,f)=>s+f.eligibleCount,0),260);
});
test('Full current domestic class exists once, with mixed/domestic distinction and no future amateurs',()=>{
 const d=read('data/draft/2026.json'),dom=d.players.filter(p=>p.sourceRanks.ddDecemberDomesticFypd);
 assert.equal(dom.length,147);assert.equal(new Set(dom.map(p=>p.mlbamId)).size,147);assert.deepEqual(dom.map(p=>p.sourceRanks.ddDecemberDomesticFypd).sort((a,b)=>a-b),Array.from({length:147},(_,i)=>i+1));
 assert.ok(d.players.every(p=>p.draftYear===2026));assert.equal(d.players.find(p=>p.name==='Grady Emerson').sourceRanks.ddDecemberMixedFypd,3);
 assert.equal(d.players.find(p=>p.mlbamId===826852).type,'P');
});
test('Future class eligibility is explicit and unknowns cannot leak into current class',()=>{
 const f=read('data/future-draft-research.json');assert.equal(f.players.length,39);assert.equal(f.players.filter(p=>p.verificationStatus==='verified').length,38);assert.ok(f.players.every(p=>p.eligibleForActive2027FYPD===false));assert.equal(f.players.find(p=>p.name==='Easton Morgan').expectedMLBDraftYear,null);
});
test('Class EV uses valid twelve-slot probabilities, remains monotone and stays on the neutral scale',()=>{
 const data=read('data/draft-capital-curves.json');for(const curve of [...Object.values(data.baseSlotValues),...Object.values(data.classResearchSlotValues)]){
  for(let i=1;i<curve.length;i++)assert.ok(curve[i]<=curve[i-1]);
  for(let round=1;round<=5;round++){const values=['early','middle','late'].map(mode=>pickExpectation({curve,round,probabilities:positionDistribution(mode)}).value);assert.ok(values[0]>=values[1]&&values[1]>=values[2]);const u=pickExpectation({curve,round});assert.ok(u.value>=u.low&&u.value<=u.high);}
 }
 assert.throws(()=>positionDistribution('owner',[1,1]));assert.throws(()=>positionDistribution('owner',Array(12).fill(.2)));
 const curve=data.baseSlotValues['2028'];assert.equal(pickExpectation({curve,round:1,knownOverall:8}).value,curve[7]);
});
