import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {filterProfessionals,professionalProfile,professionalCards} from '../international-professionals.js';
import {buildProfileIndex,findProfiles} from '../home-search.js';
import {publicAssets} from '../scripts/public-assets.js';
const read=p=>JSON.parse(fs.readFileSync(`data/${p}`,'utf8'));
const data=read('international/professionals-2026.json');
test('professional edition has sourced full profiles, unique identities and distinct availability pools',()=>{
 assert.equal(data.players.length,16);
 assert.equal(new Set(data.players.map(p=>p.id)).size,16);
 const ranked=data.players.filter(p=>p.pool==='candidates');
 assert.deepEqual(ranked.map(p=>p.pipelineRank),Array.from({length:12},(_,i)=>i+1));
 assert.equal(data.players.filter(p=>p.pool==='watchlist'&&p.pipelineRank===null).length,4);
 for(const p of data.players){
  assert.ok(p.statusDetail.length>70);
  assert.equal(p.reportSections.length,3);
  assert.ok(p.reportSections.every(s=>s.title&&s.text.trim()&&Array.isArray(s.sourceIds)));
  assert.ok(p.sourceIds.every(id=>data.sources.some(s=>s.id===id)));
  assert.ok(p.sourceIds.includes(p.performance.sourceId));
  if(p.status.toLowerCase().includes('posted'))assert.ok(p.sourceIds.some(id=>id.startsWith('posting-confirmed-')));
  assert.equal(p.scoutingGrades,undefined);
  const html=professionalProfile(data,p);
  assert.ok(html.includes(p.name));
  assert.ok(html.includes('Native-league performance'));
  for(const [label,value] of Object.entries(p.performance.stats))assert.ok(p.id==='riley-thompson'?html.includes(`<th scope="row">${label}</th><td>${value}</td>`):html.includes(`<span>${label}</span><b>${value}</b>`));
 }
 assert.ok(publicAssets.includes('international-professionals.js'));
 assert.ok(publicAssets.includes('data/international/professionals-2026.json'));
});
test('professional filters handle name aliases, countries, leagues and watchlist',()=>{
 assert.equal(filterProfessionals(data.players,{query:'Noh Si-hwan'})[0].name,'Roh Si-hwan');
 assert.equal(filterProfessionals(data.players,{query:'Livan Moinelo'})[0].name,'Liván Moinelo');
 assert.equal(filterProfessionals(data.players,{league:'KBO'}).length,4);
 assert.equal(filterProfessionals(data.players,{query:'panama',pool:'candidates'})[0].name,'Ariel Jurado');
 assert.equal(filterProfessionals(data.players,{pool:'watchlist'}).length,4);
 assert.equal(filterProfessionals(data.players,{type:'H'}).length,4);
 assert.equal(filterProfessionals(data.players,{query:'no such player'}).length,0);
 assert.equal((professionalCards(data.players).match(/Read full scouting profile/g)||[]).length,16);
});
test('all professional profiles are discoverable in home search without replacing current identities',()=>{
 const current=read('editions/october-2026.json'),archive=read('editions/august-2026.json'),players=read('players.json'),draft=read('draft/2026.json'),intl=read('international/2027.json'),dsl=read('dsl/2026.json');
 const index=buildProfileIndex(current,archive,players,draft,intl,dsl,data);
 for(const p of data.players)assert.ok(findProfiles(index,p.name).some(row=>row.route===`#international-pro-player/${p.id}`));
 assert.ok(findProfiles(index,'Noh Si-hwan').some(row=>row.name==='Roh Si-hwan'));
 assert.ok(findProfiles(index,'Hiromi Ito').some(row=>row.name==='Hiromi Itoh'));
 assert.equal(new Set(index.map(p=>p.route)).size,index.length);
 const duplicate={...data.players[0],mlbamId:current.rankings[0].mlbamId};
 const dedup=buildProfileIndex(current,archive,players,draft,intl,dsl,{players:[duplicate]});
 assert.ok(!dedup.some(p=>p.route===`#international-pro-player/${duplicate.id}`));
});

test('Sato and Taira show sourced reported contracts without asserting completed signings',()=>{
 const sato=data.players.find(p=>p.id==='teruaki-sato'),taira=data.players.find(p=>p.id==='kaima-taira');
 assert.equal(sato.reportedMlbTeam,'Chicago Cubs');assert.equal(sato.agreement.years,6);assert.equal(sato.agreement.valueUsd,120000000);
 assert.equal(taira.reportedMlbTeam,'Toronto Blue Jays');assert.equal(taira.agreement.years,5);assert.equal(taira.agreement.valueUsd,80000000);assert.equal(taira.agreement.optOutAfterYear,3);
 for(const p of [sato,taira]){assert.match(p.status,/Reported agreement/);assert.equal(p.statusReviewedAsOf,'2026-11-24');assert.ok(p.agreement.sourceIds.every(id=>data.sources.some(s=>s.id===id)));const html=professionalProfile(data,p);assert.ok(html.includes(p.reportedMlbTeam));assert.ok(!html.includes('No MLB destination is assigned'));assert.ok(html.includes('awaiting club confirmation'));}
 assert.equal(filterProfessionals(data.players,{query:'Toronto Blue Jays'})[0].id,'kaima-taira');assert.equal(filterProfessionals(data.players,{query:'Chicago Cubs'})[0].id,'teruaki-sato');
 assert.ok(professionalCards([sato,taira]).includes('$120M'));assert.ok(professionalCards([sato,taira]).includes('$80M'));
});
test('Itoh updates the existing identity with Cubs report and verified NPB counts without invented terms or grades',()=>{
 const p=data.players.find(p=>p.id==='hiromi-itoh');assert.equal(data.players.filter(p=>p.mlbamId===808955).length,1);assert.equal(p.pipelineRank,5);assert.equal(p.reportedMlbOrganization,'CHC');assert.equal(p.agreement.years,null);assert.equal(p.agreement.valueUsd,null);assert.equal(p.performance.stats.BF,'731');assert.equal(p.performance.stats['H allowed'],'184');assert.equal(p.performance.stats.IP,'172.2');assert.equal(p.jersey.number,'17');assert.equal(p.jersey.club,'Chicago Cubs');
 const h=professionalProfile(data,p),cards=professionalCards([p]);assert.ok(h.includes('TBD'));assert.ok(h.includes('Final 2026 NPB'));assert.ok(!h.includes('null'));assert.ok(!cards.includes('null'));assert.ok(cards.includes('Term not disclosed'));assert.ok(!h.includes('Grade basis'));assert.ok(!/pipeline-grade-value">\d/.test(h));
 const e=read('player-entry-history.json').entries['international-pro-player/hiromi-itoh'];assert.equal(e.kind,'reported');assert.equal(e.team,'Chicago Cubs');assert.equal(e.signingDate,undefined);
});

test('Thompson keeps one identity while official Mets status, conditional role and baseball innings render consistently',()=>{
 const p=data.players.find(p=>p.id==='riley-thompson'),h=professionalProfile(data,p);
 assert.equal(data.players.filter(p=>p.mlbamId===663929).length,1);
 assert.equal(p.officialOrganization,'NYM');assert.equal(p.previousClub,'NC Dinos');assert.equal(p.jersey.number,'30');
 assert.equal(p.agreement.official,true);assert.equal(p.agreement.valueUsd,7000000);
 assert.equal(p.performanceHistory[1].stats.IP,'305.2');assert.equal(p.performanceHistory[1].stats.K,'378');
 assert.deepEqual(Object.values(p.editorialGrades.rows),[45,45,55,50,50,45,50]);
 assert.ok(!('Command' in p.editorialGrades.rows));
 assert.ok(h.includes('Official MLB signing'));assert.ok(h.includes('guaranteed'));assert.ok(h.includes('only if established as a regular MLB starter'));
 assert.ok(!h.includes('awaiting club confirmation'));assert.ok(!h.includes('No MLB destination'));assert.ok(!h.includes('undefined'));assert.ok(!h.includes('NaN'));
 assert.ok(h.includes('Pipeline editorial scouting grades'));assert.ok(h.includes('classified')||h.includes('classifications'));
 const e=read('player-entry-history.json').entries['international-pro-player/riley-thompson'];assert.equal(e.team,'Chicago Cubs');assert.equal(e.year,'2018');assert.equal(e.signingBonusUsd,200000);assert.equal(p.agreement.signingDate,'2026-12-01');
});
