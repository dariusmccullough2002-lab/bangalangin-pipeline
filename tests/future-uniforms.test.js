import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {futureUniforms,schoolJersey,uniformReference} from '../future-uniforms.js';
import {futurePathway} from '../future-draft.js';
import {publicAssets} from '../scripts/public-assets.js';
const players=JSON.parse(fs.readFileSync(new URL('../data/future-draft-research.json',import.meta.url))).players;
const sprite=fs.readFileSync(new URL('../assets/future-uniform-marks.svg',import.meta.url),'utf8');
test('every amateur resolves to a dated, reviewable uniform and a published lettering symbol',()=>{
 assert.equal(Object.keys(futureUniforms).length,30);
 for(const p of players){
  const u=futureUniforms[p.school];assert.ok(u,p.school);assert.equal(u.reviewedAt,'2026-12-10');assert.ok(u.sourceUrl.startsWith('https://'));assert.ok(sprite.includes('id="'+u.markId+'"'));
  assert.equal(futurePathway(p),u.pathway);
  const html=schoolJersey(p);assert.ok(html.includes('/assets/future-uniform-marks.svg#'+u.markId));assert.ok(!html.includes('FUTURE CLASS'));assert.ok(!html.includes('>2028<'));assert.ok(uniformReference(p).includes('View uniform reference'));
 }
 for(const a of ['future-uniforms.js','assets/future-uniform-marks.svg'])assert.ok(publicAssets.includes(a));
});
test('prep identities and showcase evidence do not get silently converted into college or school kits',()=>{
 assert.ok(futureUniforms['Brother Rice HS'].label.includes('Chicago, IL'));
 assert.ok(futureUniforms['St. Francis HS'].label.includes('Mountain View, CA'));
 assert.equal(futureUniforms['The Bennett School'].wordmark,'Rebels');
 const p=players.find(p=>p.canonicalName==='Malachi Butler');assert.equal(futurePathway(p),'prep');assert.equal(futureUniforms[p.school].cut,'tee');assert.ok(uniformReference(p).includes('not labeled as a school jersey'));
 assert.ok(schoolJersey({school:'Unknown'}).includes('Uniform reference pending'));
});
test('repeated schools use distinct SVG definitions and preserve safe attributes',()=>{
 const a=schoolJersey({school:'Texas',id:'one'}),b=schoolJersey({school:'Texas',id:'two'});
 assert.ok(a.includes('id="fu-one-clip"'));assert.ok(b.includes('id="fu-two-clip"'));assert.ok(!a.includes('fu-two'));
 assert.equal(futureUniforms['Norco HS'].stripe,'#123D83');assert.equal(futureUniforms['NC State'].stripe,'#CC0000');
});
