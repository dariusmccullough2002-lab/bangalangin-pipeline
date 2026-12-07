import test from'node:test';import assert from'node:assert/strict';import fs from'node:fs';import{execFileSync}from'node:child_process';import{profile,amateurPerformanceReportHtml,pipelineJ15GradesCard,amateurPitchingReviewHtml,amateurSearchText}from'../amateurs.js';
const d=JSON.parse(fs.readFileSync('data/international/2027.json')),p=d.players.find(p=>p.id==='jen-yu-liu');
test('Liu has one discoverable identity, conditional agreement and no fabricated bonus or current weight',()=>{
 assert.equal(d.players.length,87);assert.equal(d.players.filter(p=>p.name==='Jen-Yu Liu').length,1);assert.equal(p.pipelineRank,16);assert.equal(d.players.find(p=>p.id==='shoki-oda').pipelineRank,7);assert.ok(p.pipelineRank<d.players.find(p=>p.id==='yoel-king').pipelineRank);
 for(const term of ['liu ren-you','liu renyou','劉任右'])assert.ok(amateurSearchText(p).includes(term));assert.equal(p.officialOrganization,null);assert.equal(p.projectedSigningBonusUSD,null);assert.equal(p.baBonusRank,null);assert.equal(p.measurements.weightKg,undefined);assert.equal(p.measurements.weightLb,undefined);assert.equal(p.measurements.height,'187 cm');assert.ok(p.sourceIds.every(id=>d.sources.some(s=>s.id===id)));
});
test('profile has separated baseball-notation samples and explicitly internal grades with specific editorial grades',()=>{
 const h=amateurPerformanceReportHtml(p);assert.ok(h.includes('12.1'));assert.ok(h.includes('4.2'));assert.ok(h.includes('7-inning basis'));assert.ok(h.includes('BB + HBP'));assert.ok(h.includes('154 km/h'));assert.ok(h.includes('156 km/h'));
 const g=pipelineJ15GradesCard(p);assert.ok(g.includes('Future Value'));assert.ok(g.includes('Internal provisional estimates'));assert.ok(!g.includes('NaN'));assert.equal(p.editorialToolView.present['Future Value'],45);assert.ok(!('Fastball overall' in p.editorialToolView.present));assert.ok(Object.values(p.editorialToolView.present).every(Number.isFinite));assert.ok(g.includes('pipeline-grade-fill--plus'));assert.ok(g.includes('pipeline-grade-fill--average'));assert.ok(!amateurPitchingReviewHtml(p).includes('<table'));assert.ok(amateurPitchingReviewHtml(p).includes('Possible development paths'));
 const app={querySelector:()=>null,querySelectorAll:()=>[]};profile(app,d,'international',p.id);assert.ok(app.innerHTML.includes('Entry Into Pro Baseball'));assert.ok(!app.innerHTML.includes('Pitch arsenal & development'));assert.ok(app.innerHTML.includes('Performance evidence'));assert.ok(!app.innerHTML.includes('undefined'));
});
test('all existing profiles retain relative order, data, and grades after the insertion',()=>{
 const inserted=JSON.parse(execFileSync('git',['show','9150b4a:data/international/2027.json'],{encoding:'utf8',maxBuffer:4*1024*1024}));
 const old=JSON.parse(execFileSync('git',['show','014eb85:data/international/2027.json'],{encoding:'utf8',maxBuffer:4*1024*1024}));
 assert.deepEqual(inserted.players.filter(x=>x.id!==p.id).map(x=>x.id),old.players.map(x=>x.id));
 for(const a of old.players){const b=inserted.players.find(x=>x.id===a.id);assert.equal(b.pipelineRank,a.pipelineRank+(a.pipelineRank>=16?1:0));for(const k of ['baBonusRank','scoutingParagraphs','measurements','fypdEligibility','amateurPerformanceReport'])assert.deepEqual(b[k],a[k]);}
});
test('home search resolves Latin aliases and the native name to the same profile',async()=>{
 const{buildProfileIndex,findProfiles}=await import('../home-search.js');const index=buildProfileIndex({rankings:[]},{rankings:[]},[],{players:[]},d);
 for(const q of ['Jen-Yu Liu','Liu Ren-You','劉任右'])assert.ok(findProfiles(index,q).some(r=>r.route==='#international-player/jen-yu-liu'));
});
