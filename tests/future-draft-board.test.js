import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';
import {futureClassRows,futurePlayerCard,futurePathway,futureJersey} from '../future-draft.js';
const data=JSON.parse(fs.readFileSync(new URL('../data/future-draft-research.json',import.meta.url)));
test('class tabs keep verified research and unresolved identities separate',()=>{
 const before=JSON.stringify(data);assert.equal(futureClassRows(data.players).length,38);assert.equal(futureClassRows(data.players,{year:'2028'}).length,0);
 const review=futureClassRows(data.players,{year:'unresolved'});assert.equal(review.length,1);assert.equal(review[0].canonicalName,'Easton Morgan');assert.equal(JSON.stringify(data),before);
 assert.ok(data.players.every(p=>p.eligibleForActive2027FYPD===false));
});
test('search and combined filters find schools, positions and pathways without assigning talent ranks',()=>{
 const texas=futureClassRows(data.players,{query:'TEXAS',position:'P',pathway:'college'});assert.ok(texas.length);assert.ok(texas.every(p=>p.school.includes('Texas')&&p.position==='P'&&futurePathway(p)==='college'));
 assert.equal(futureClassRows(data.players,{query:'does not exist'}).length,0);
 const rows=futureClassRows(data.players,{pathway:'prep',sort:'school'});assert.ok(rows.length);assert.ok(rows.every(p=>futurePathway(p)==='prep'));assert.equal(rows[0].school,'Aquinas HS');
});
test('every player card retains sourced research and has a school jersey without an invented number',()=>{
 for(const p of data.players){const html=futurePlayerCard(p);assert.ok(html.includes('future-jersey'));assert.ok(html.includes(p.canonicalName));assert.ok(html.includes('Development checkpoint'));assert.ok(html.includes('Scouting &amp; performance'));for(const s of p.sources)assert.ok(html.includes(s.url.replaceAll('&','&amp;')));assert.ok(futureJersey(p).includes('FUTURE CLASS'));}
 const html=futurePlayerCard({...data.players[0],canonicalName:'<script>test</script>'});assert.ok(!html.includes('<script>'));assert.ok(html.includes('&lt;script&gt;'));
});
