import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';
import {futureClassRows,futurePlayerCard,futurePathway,futureJersey} from '../future-draft.js';
const data=JSON.parse(fs.readFileSync(new URL('../data/future-draft-research.json',import.meta.url)));
test('class tabs keep verified research and unresolved identities separate',()=>{
 const before=JSON.stringify(data);assert.equal(futureClassRows(data.players).length,39);assert.equal(futureClassRows(data.players,{year:'2028'}).length,0);
 const review=futureClassRows(data.players,{year:'unresolved'});assert.equal(review.length,0);const easton=data.players.find(p=>p.canonicalName==='Easton Morgan');assert.equal(easton.verificationBasis,'official-school-2027-class');assert.ok(easton.verificationHistory.length);assert.equal(JSON.stringify(data),before);
 assert.ok(data.players.every(p=>p.eligibleForActive2027FYPD===false));
});
test('search and combined filters find schools, positions and pathways without assigning talent ranks',()=>{
 const texas=futureClassRows(data.players,{query:'TEXAS',position:'P',pathway:'college'});assert.ok(texas.length);assert.ok(texas.every(p=>p.school.includes('Texas')&&p.position==='P'&&futurePathway(p)==='college'));
 assert.equal(futureClassRows(data.players,{query:'does not exist'}).length,0);
 const rows=futureClassRows(data.players,{pathway:'prep',sort:'school'});assert.ok(rows.length);assert.ok(rows.every(p=>futurePathway(p)==='prep'));assert.equal(rows[0].school,'Aquinas HS');
});
test('every player card retains sourced research and has a school jersey without an invented number',()=>{
 for(const p of data.players){const html=futurePlayerCard(p);assert.ok(html.includes('future-jersey'));assert.ok(html.includes(p.canonicalName));assert.ok(html.includes('Development checkpoint'));assert.ok(html.includes('Scouting &amp; performance'));for(const s of p.sources)assert.ok(html.includes(s.url.replaceAll('&','&amp;')));assert.ok(futureJersey(p).includes('data-uniform-school'));assert.ok(!futureJersey(p).includes('FUTURE CLASS'));}
 const html=futurePlayerCard({...data.players[0],canonicalName:'<script>test</script>'});assert.ok(!html.includes('<script>'));assert.ok(html.includes('&lt;script&gt;'));
});

import {futureProfileHtml} from '../future-player.js';
import {publicAssets} from '../scripts/public-assets.js';
const research=JSON.parse(fs.readFileSync(new URL('../data/future-draft-profiles.json',import.meta.url)));
test('all 39 candidates have distinct sourced profiles, checkpoints and board links',()=>{
 assert.equal(research.profiles.length,39);assert.equal(new Set(research.profiles.map(r=>r.id)).size,39);
 assert.equal(new Set(research.profiles.map(r=>r.report)).size,39);
 for(const p of data.players){
  const r=research.profiles.find(r=>r.id===p.id);assert.ok(r,p.canonicalName);assert.equal(r.name,p.canonicalName);assert.equal(r.FYPDyear,p.FYPDyear);assert.equal(p.FYPDyear,2028);
  assert.equal(r.checkpoints.length,2);assert.ok(r.sources.length);assert.ok(r.sources.every(s=>s.url.startsWith('https://')&&s.reviewedAt==='2026-12-09'));
  const html=futureProfileHtml(p,r,futureJersey(p));assert.ok(html.includes('2028 FYPD'));assert.ok(html.includes('development-checkpoint'));assert.ok(html.includes('metricssection'));assert.ok(html.includes('Pipeline interpretation'));assert.ok(html.includes('href="#future-draft"'));assert.ok(!html.includes('gradebar'));assert.ok(!html.includes('Entry into pro baseball'));
  assert.ok(futurePlayerCard(p,r).includes('#future-player/'+p.id));
 }
 for(const asset of ['future-player.js','data/future-draft-profiles.json'])assert.ok(publicAssets.includes(asset));
 const p=data.players[0],r=research.profiles[0];const html=futureProfileHtml({...p,canonicalName:'<script>x</script>'},{...r,report:'<img src=x onerror=alert(1)>'},futureJersey(p));assert.ok(!html.includes('<script>'));assert.ok(html.includes('&lt;img'));
});

import {buildProfileIndex,findProfiles} from '../home-search.js';
test('all future scouting files are discoverable in global search under their own class',()=>{
 const index=buildProfileIndex({rankings:[]},{rankings:[]},[],undefined,undefined,undefined,undefined,undefined,undefined,data);
 for(const p of data.players){const hit=findProfiles(index,p.canonicalName);assert.equal(hit.length,1);assert.equal(hit[0].route,'#future-player/'+p.id);assert.ok(hit[0].context.includes('2028 FYPD'));}
});
