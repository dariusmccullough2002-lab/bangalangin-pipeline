import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {profile,pipelineJ15GradesCard} from '../amateurs.js';
const read=p=>JSON.parse(fs.readFileSync(p));
const d=read('data/international/2027.json'),old=read('research/2026-12-18-scouting/baseline-international.json');
const by=id=>d.players.find(p=>p.id===id);
test('December sleeper review preserves identities, prior eligibility and domestic-only draft dataset',()=>{
 assert.equal(d.players.length,147);assert.deepEqual(d.players.map(p=>p.id).sort(),old.players.map(p=>p.id).sort());
 assert.equal(d.players.filter(p=>p.scoutingUpdate?.asOf==='2026-12-18').length,20);
 const current=read('data/draft/2026.json'),prior=read('research/2026-12-18-scouting/baseline-domestic.json');const clean=d=>({...d,players:d.players.map(({affiliationUpdate,...p})=>p)});assert.deepEqual(clean(current),clean(prior));
 for(const p of d.players){const o=old.players.find(z=>z.id===p.id);for(const k of ['fypdEligibility','officialOrganization','signingDate','signingBonus','baBonusRank','defaultActive2027Planning']){if(['anthony-calderon','jeremi-raymond'].includes(p.id)&&['officialOrganization','signingDate'].includes(k)){assert.equal(p.officialOrganization,'ATL');assert.equal(p.signingEvidence.clubRecordVerified,true);}else assert.deepEqual(p[k],o[k],p.id+':'+k);}assert.equal(p.previousPipelineRank,o.pipelineRank);assert.equal(p.rankingMovement,o.pipelineRank-p.pipelineRank);}
 const revised=new Set(Object.keys(d.decemberSleeperReview.independentTargets));
 assert.deepEqual(d.players.filter(p=>!revised.has(p.id)).map(p=>p.id),old.players.filter(p=>!revised.has(p.id)).sort((a,b)=>a.pipelineRank-b.pipelineRank).map(p=>p.id));
 assert.deepEqual(d.players.map(p=>p.pipelineRank),Array.from({length:147},(_,i)=>i+1));
});
test('identity holds keep namesake biography and results separate',()=>{
 assert.equal(by('loren-gutierrez').birthDate,'2010-01-07');assert.equal(by('starlin-de-los-santos').birthDate,'2010-06-05');
 assert.equal(by('enmanuel-castro').birthDate,null);assert.equal(by('enmanuel-castro').position,'SS');
 assert.equal(by('flenix-ramirez').birthDate,null);assert.equal(by('flenix-ramirez').mlbamId,null);
 assert.equal(by('wolibel-quezada').birthDate,null);assert.equal(by('wolibel-quezada').identityReview.mergedBirthDate,false);
 assert.ok(by('cristopher-paniagua').scoutingUpdate.evidence.some(e=>e.detail.includes('No final-event PA')));
 assert.equal(by('gabriel-valdez').mlbamId,null);assert.equal(by('angel-herrera').mlbamId,null);
});
test('shared full profiles display dated evidence, honest tools and actual velocity without undefined fields',()=>{
 for(const p of d.players.filter(p=>p.scoutingUpdate)){
  const app={innerHTML:'',querySelector:()=>null,querySelectorAll:()=>[]};profile(app,d,'international',p.id);
  for(const text of ['Amateur history & evidence','Pipeline scouting estimates','2026-12-18','Not yet available','Developmental outcomes'])assert.ok(app.innerHTML.includes(text),p.id+':'+text);
  assert.ok(!app.innerHTML.includes('undefined'),p.id);for(const id of p.sourceIds)assert.ok(d.sources.some(s=>s.id===id),id);
 }
 assert.equal(by('loren-gutierrez').editorialToolView.futurePotential.Hit,55);
 assert.equal(by('loren-gutierrez').editorialToolView.present.Hit,null);
 const leo=by('leonel-rodriguez');assert.ok(!pipelineJ15GradesCard(leo).includes('>Fastball<'));assert.ok(leo.pitchArsenal[0].velocity.includes('96 mph'));assert.equal(leo.editorialToolView.futurePotential.Command,'Not yet verified');
});
