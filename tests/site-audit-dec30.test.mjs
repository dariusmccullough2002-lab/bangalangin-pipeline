import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {profile, internationalStatus} from '../amateurs.js';
import {professionalProfile} from '../international-professionals.js';
const read=p=>JSON.parse(fs.readFileSync(p));
const intl=read('data/international/2027.json'),draft=read('data/draft/2026.json'),pros=read('data/international/professionals-2026.json');
const render=(d,k,id)=>{const app={innerHTML:'',querySelector:()=>null,querySelectorAll:()=>[]};profile(app,d,k,id);return app.innerHTML;};
test('all international and domestic profiles render; J15 pages omit jerseys',()=>{
 for(const [d,k]of[[intl,'international'],[draft,'draft']])for(const p of d.players){const h=render(d,k,p.id);assert.ok(h.includes(p.name.replaceAll('&','&amp;')),p.id);assert.ok(!h.includes('Profile not found'),p.id);if(k==='international')assert.ok(!h.includes('international-profile-jersey'),p.id);}
 for(const p of pros.players)assert.ok(professionalProfile(pros,p).includes('Scouting context & dynasty outlook'),p.id);
});
test('Oda NPB contract is visible without inventing an MLB signing or changing league eligibility',()=>{
 const p=intl.players.find(p=>p.id==='shoki-oda'),h=render(intl,'international',p.id);
 assert.equal(p.overseasContract.signedDate,'2026-12-22');assert.equal(p.officialOrganization,null);assert.equal(p.signingDate,undefined);assert.equal(p.defaultActive2027Planning,false);assert.equal(p.leagueEligibility.eligible,true);assert.equal(internationalStatus(p).label,'Signed · NPB');assert.ok(h.includes('Signed with Yomiuri Giants on 2026-12-22'));assert.ok(!h.includes('Unsigned amateur'));assert.ok(h.includes('future MLB watch'));
});
test('official signing completions retain reported bonus and fantasy eligibility distinctions',()=>{
 for(const[id,pid,date]of[['anthony-calderon',845395,'2026-12-09'],['jeremi-raymond',834325,'2026-12-11']]){const p=intl.players.find(p=>p.id===id);assert.equal(p.mlbamId,pid);assert.equal(p.signingDate,date);assert.equal(p.officialOrganization,'ATL');assert.equal(p.signingEvidence.clubRecordVerified,true);assert.equal(internationalStatus(p).kind,'signed');}
 assert.equal(intl.players.find(p=>p.id==='alfredo-sena').officialOrganization,null);
});
test('current organization updates retain historical draft destinations',()=>{
 for(const[id,old,current]of[['nathan-taylor','SEA','NYY'],['ryan-lynch','SD','BOS'],['alex-conover','SD','BOS']]){const p=draft.players.find(p=>p.id===id);assert.equal(p.draftOrganization,old);assert.equal(p.currentOrganization,current);const h=render(draft,'draft',id);assert.ok(h.includes('Current organization '+current));assert.ok(h.includes('drafted by '+old));}
 const h=read('data/editions/december-2026.json').rankings.find(p=>p.name==='Tink Hence');assert.equal(h.mlbOrg,'LAD');assert.equal(h.affiliationUpdate.previousOrganization,'STL');
});
test('Jurado renewal is official while Stewart remains a reported plan',()=>{
 const j=pros.players.find(p=>p.id==='ariel-jurado');assert.equal(j.overseasContract.guaranteedUsd,1600000);assert.equal(j.overseasContract.maximumUsd,1700000);assert.match(j.status,/Re-signed/);const s=pros.players.find(p=>p.id==='carter-stewart-jr');assert.match(s.status,/completion unverified/);assert.equal(s.agreement,undefined);
});
test('all winter leagues validate after individually verified count corrections',()=>{
 const w=read('data/winter/2026.json');assert.deepEqual(w.errors,[]);assert.equal(w.leagues.length,4);assert.ok(w.leagues.every(l=>!l.stale));const r=read('reports/winter-corrections-2026-12-30.json');const corrections=r.flatMap(x=>x.regressions);assert.equal(corrections.length,2);assert.ok(corrections.every(x=>x.verified&&x.gameLogGames>0));
});
