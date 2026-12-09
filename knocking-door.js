import {currentAge} from './player-bio.js';
import {jerseySvg} from './jerseys.js';
import {doorHitterTileSample,doorPitcherAflSample} from './door-tile-samples.js';
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const paths={rotation:'Pitching watch',lane:'Needs a lane',development:'Development first'};
const pathExplanations={rotation:'A pitcher who could earn starts or a bullpen role. He still has to beat other options or answer a team need.',lane:'A player with a case for promotion, but no clear place to play yet. An injury, roster move or new position could create an opening.',development:'A player who needs to clear a specific hurdle first—such as contact, command, defense, health or workload—before the call-up case is convincing.'};
export async function showKnockingDoor(app){
 app.innerHTML='<p class="muted">Opening the debut watch…</p>';
 try{
  const data=await loadDoorWatch();if(!data)throw Error();if(location.hash!=='#knocking-on-door')return;
  const orgs=[...new Set(data.players.map(p=>p.mlbOrg))].sort();
  app.innerHTML=`<section class="door-page"><a class="door-back" href="#home">← Back to the Pipeline</a><header class="door-title-ribbon"><div class="door-title-ribbon-top"><span class="eyebrow">THE NEXT WAVE / 2027</span></div><div class="door-title-ribbon-main"><svg aria-hidden="true" viewBox="0 0 24 26" fill="none" stroke="currentColor" stroke-width="1.35"><path d="M5 23V10a7 7 0 0 1 14 0v13M2 23h20M9 23V11a3 3 0 0 1 6 0v12"/><circle cx="13" cy="17" r=".8" fill="currentColor" stroke="none"/></svg><h1>Knocking on the Door.</h1></div><p>The talent. The opening. The last thing to prove.</p><p class="muted">Updated ${esc(data.asOf)} · ${data.players.length} players</p></header><div class="controls door-filters"><select id="door-path" aria-label="Roster path"><option value="">All roster paths</option>${Object.entries(paths).map(([v,label])=>`<option value="${v}">${label}</option>`).join('')}</select><select id="door-org" aria-label="MLB organization"><option value="">All MLB organizations</option>${orgs.map(o=>`<option>${esc(o)}</option>`).join('')}</select><select id="door-type" aria-label="Player type"><option value="">Hitters + pitchers</option><option value="H">Hitters</option><option value="P">Pitchers</option></select><span id="door-count" role="status"></span></div><details class="door-path-key"><summary>What do the roster paths mean? <span>+</span></summary><div><p>All roster paths shows everyone. The other labels describe the main hurdle to a call-up; they are not prospect rankings or promises of a debut.</p><dl>${Object.entries(paths).map(([key,label])=>`<div><dt>${label}</dt><dd>${esc(pathExplanations[key])}</dd></div>`).join('')}</dl></div></details><p class="door-filter-help" id="door-filter-help" role="status" hidden></p><div class="door-deck-heading"><div><h2>The arrival watch</h2><span>Grouped by path · not prospect rank</span></div><div class="door-view-toggle" role="group" aria-label="Watchlist view"><button type="button" data-door-view="tiles" aria-pressed="true">Tiles</button><button type="button" data-door-view="list" aria-pressed="false">List</button></div></div><div class="door-deck" aria-label="Prospect cards"></div>${refreshSummary(data)}<details class="door-method"><summary>Research, dates & what these labels mean <span>+</span></summary><div><p>These ${data.players.length} conditional debut cases are grouped by path, not ranked by debut probability. The review screened ${data.coverage.candidateIdentitiesChecked} existing league prospects and refreshed all ${data.coverage.rosterSnapshots} MLB clubs' 40-man listings through ${esc(data.asOf)}. Every selected player has an exact MLBAM identity and no recorded MLB debut in that check. The watch covers the existing league profile universe rather than every minor leaguer.</p><p>Each breakdown separates readiness from opportunity: a free-agent departure can open a competition, while an addition can narrow it. Neither establishes a guaranteed vacancy. Shared openings are not counted as separate jobs for every prospect. Talent rankings and scouting grades were not changed by this page refresh.</p><p>Roster depth shows up to six individually selected current 40-man role competitors. Unlike the earlier five-game filter, this review includes relevant new signees even when they have no 2026 MLB statistics. Usage is labeled MLB or MiLB and aggregates are used once. These are editorial comparisons, not a final starting lineup. Non-roster invitees and minor-league contracts can add competition beyond these lists.</p><p>Performance retains its own source date; it is not relabeled as new December performance. Hitter tiles use the highest regular-season level with at least 40 PA, with a labeled earlier-season fallback where needed. Recorded Fall League participants use the separately dated AFL line. Regular-season and AFL totals are never combined. Fantasy ownership uses the ${esc(data.players[0]?.ownershipAsOf??'saved')} league snapshot, not a live ownership guarantee.</p><p>Original scouting publication dates remain visible. Development checkpoints are questions to test, not newly measured contact, pitch-shape or command findings. Health-dependent cases require current clearance and workload evidence; a dated injury or return report is not a fresh medical assessment.</p></div></details></section>`;
  const deck=app.querySelector('.door-deck');let view='tiles';try{view=localStorage.getItem('door-watch-view')==='list'?'list':'tiles';}catch{}
  const render=()=>{const path=app.querySelector('#door-path').value,org=app.querySelector('#door-org').value,type=app.querySelector('#door-type').value;const rows=data.players.filter(p=>(!path||p.path===path)&&(!org||p.mlbOrg===org)&&(!type||p.type===type));app.querySelector('#door-count').textContent=`${rows.length} players`;const help=app.querySelector('#door-filter-help');help.hidden=!path;help.textContent=path?`${paths[path]}: ${pathExplanations[path]}`:'';deck.classList.toggle('door-deck-list',view==='list');deck.setAttribute('aria-label',view==='list'?'Prospect list':'Prospect cards');for(const button of app.querySelectorAll('[data-door-view]'))button.setAttribute('aria-pressed',String(button.dataset.doorView===view));deck.innerHTML=(view==='list'?listRows(rows):rows.map(card).join(''))||'<p class="door-empty">No players match those filters. Try another organization or roster path.</p>';};
  for(const s of app.querySelectorAll('.door-filters select'))s.onchange=render;for(const button of app.querySelectorAll('[data-door-view]'))button.onclick=()=>{view=button.dataset.doorView;try{localStorage.setItem('door-watch-view',view);}catch{}render();};render();
 }catch{app.innerHTML='<h1>Debut watch is unavailable.</h1><p>Please refresh to try again.</p><a href="#home">Return home →</a>';}
}
function levelMetrics(p){
 const rows=p.levelSplits,sum=k=>rows.reduce((n,s)=>n+(Number(s[k])||0),0),den=sum(p.type==='P'?'battersFaced':'pa');
 if(p.type==='P')return [['IP',rows.length===1?rows[0].ip:'See splits'],['K − BB%',den?((sum('k')-sum('bb'))/den*100).toFixed(1)+'%':'—'],['BB%',den?(sum('bb')/den*100).toFixed(1)+'%':'—']];
 return [['PA',den],['K%',den?(sum('k')/den*100).toFixed(1)+'%':'—'],['HR',sum('hr')]];
}
function incumbent(p){const field=p.fielding.filter(s=>s.games>=10).sort((a,b)=>b.games-a.games).slice(0,3).map(s=>`${s.position}: ${s.games} games`).join(' · ');const pitch=p.stats.pitching;const hit=p.stats.hitting;return `<li><strong>${esc(p.name)}</strong><span>${esc(field||(pitch?`${pitch.gamesStarted??0} starts`:'Listed roster option'))}${hit?` · ${esc(hit.plateAppearances)} PA, ${esc(hit.ops)} OPS`:''}</span></li>`;}
// Tiles and individual breakdowns share the same stats and level selection.
function displaySample(p){
 const hitter=doorHitterTileSample(p,doorHitterSamples,doorAflSnapshot);
 const fallPitcher=doorPitcherAflSample(p,doorAflSnapshot);
 const metrics=hitter?.metrics??fallPitcher?.metrics??levelMetrics(p);
 const tiny=p.type==='H'?p.levelSplits.reduce((n,s)=>n+s.pa,0)<100:p.levelSplits.reduce((n,s)=>n+(s.battersFaced??0),0)<40;
 const level=hitter?.line.level??(fallPitcher?'AFL':p.level);
 const caption=hitter?.caption??fallPitcher?.caption??`2026 ${p.level} only${tiny?' · tiny sample':''} · saved Oct 6`;
 const html=`<div class="door-metrics">${metrics.map(([label,value])=>`<div><strong>${esc(value)}</strong><span>${label}</span></div>`).join('')}</div>${hitter?`<p class="door-hitter-counts">${esc(hitter.extras)}</p>`:''}<p class="door-stat-caption">${esc(caption)}${hitter?.note?`<br><span class="door-sample-note">${esc(hitter.note)}</span>`:''}</p>`;
 return {level,html};
}
function card(p){
 const sample=displaySample(p);
 return `<article class="door-card"><div class="door-card-top"><span class="door-path">${esc(paths[p.path])}</span><span>${esc(p.mlbOrg)}</span></div><a class="door-card-name door-card-profile-link" href="#october-player/${esc(p.playerId)}" aria-label="View ${esc(p.name)}’s full profile"><span class="door-card-jersey">${jerseySvg(doorJersey(p))}</span><div><h2>${esc(p.name)}</h2><p>${esc(p.position)} · Age ${esc(currentAge(p))} · ${esc(sample.level)}</p></div><span class="door-name-arrow" aria-hidden="true">↗</span></a><div class="door-role"><strong>${esc(p.role)}</strong><span>${esc(p.window)}</span></div>${sample.html}<div class="door-card-footer"><a class="door-breakdown-link" href="${doorBreakdownRoute(p)}" aria-label="Read ${esc(p.name)}’s debut breakdown">Read breakdown ↗</a><span>League owner · ${esc(p.ownershipAsOf??'saved snapshot')}<br><strong>${esc(p.organization)}</strong></span></div></article>`;
}

// Profile sections and ribbons use the exact same watchlist membership as both views.
let doorWatchLoaded,doorWatchPlayers=[],doorJerseyNumbers={},doorHitterSamples={},doorAflSnapshot=null;
export async function loadDoorWatch(){
 doorWatchLoaded??=Promise.all([
  fetch('/data/knocking-door-2027.json').then(r=>{if(!r.ok)throw Error('Debut watch unavailable');return r.json();}),
  fetch('/data/homepage-jerseys.json').then(r=>{if(!r.ok)throw Error('Jersey numbers unavailable');return r.json();}).catch(()=>({players:{}})),
  fetch('/data/door-hitter-samples.json').then(r=>{if(!r.ok)throw Error('Hitter counts unavailable');return r.json();}).catch(()=>({players:{}})),
  fetch('/data/afl/full-2026.json').then(r=>{if(!r.ok)throw Error('AFL snapshot unavailable');return r.json();}).catch(()=>null)
 ]).then(([data,numbers,samples,afl])=>{doorHitterSamples=samples;doorAflSnapshot=afl;doorWatchPlayers=data.players??[];doorJerseyNumbers=numbers.players??{};return data;}).catch(()=>{doorWatchLoaded=null;return null;});
 return doorWatchLoaded;
}
export function findDoorPlayer(player,rows=doorWatchPlayers){
 return rows.find(p=>(player?.playerId&&p.playerId===player.playerId)||(player?.mlbamId&&String(p.mlbamId)===String(player.mlbamId)));
}
export const doorBreakdownRoute=p=>`#october-player/${encodeURIComponent(p.playerId)}/knocking-on-door`;
function doorJersey(p){return {...p,number:doorJerseyNumbers[String(p.mlbamId)]?.number};}
export function doorProfileRibbon(player){
 const member=findDoorPlayer(player);if(!member)return '';
 return `<a class="door-profile-ribbon" href="${doorBreakdownRoute(member)}" aria-label="Knocking on the Door — read ${esc(member.name)}’s debut breakdown"><svg aria-hidden="true" width="19" height="21" viewBox="0 0 24 26" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M5 23V10a7 7 0 0 1 14 0v13M2 23h20M9 23V11a3 3 0 0 1 6 0v12"/><circle cx="13" cy="17" r=".8" fill="currentColor" stroke="none"/></svg><span><strong>Knocking on the Door</strong><small>Read the debut breakdown <span aria-hidden="true">↗</span></small></span></a>`;
}
function breakdownBody(p){return `<div class="door-case"><h3>Why he has a chance</h3><p>${esc(p.why)}</p><h3>The organizational need</h3><p>${esc(p.need)}</p><h3>The route to a call-up</h3><p>${esc(p.opportunity)}</p><div class="door-checkpoint"><h3>What to prove</h3><p>${esc(p.checkpoint)}</p></div></div>`;}
function offseasonReview(p){
 const u=p.offseasonUpdate;if(!u)return '';
 return `<details class="door-report-update"><summary>OFFSEASON OPPORTUNITY REVIEW · ${esc(u.asOf)}</summary><p>${esc(u.summary)}</p><p>${esc(u.interpretation)}</p>${u.sourceUrls.map((url,i)=>`<p><a href="${esc(url)}" target="_blank" rel="noopener">${i?'Official offseason transactions':'Official current 40-man roster'} ↗</a></p>`).join('')}</details>`;
}
function refreshSummary(data){
 const r=data.refresh;if(!r)return '';
 const entry=p=>`<a href="#october-player/${esc(p.playerId)}">${esc(p.name)}</a>`;
 return `<details class="door-method"><summary>December refresh · ${r.added.length} added, ${r.removed.length} removed <span>+</span></summary><div><p>${r.retained} prior members retained; ${r.currentCount} players now on the watch.</p>${r.followupChanges?`<h3>Latest adjustment</h3><p>${esc(r.followupChanges.restored)} restored; ${esc(r.followupChanges.removed)} removed. ${esc(r.followupChanges.reason)}</p>`:''}<h3>Added</h3><p>${r.added.map(entry).join(' · ')}</p><h3>Removed from this watch</h3>${r.removed.map(p=>`<p><strong>${entry(p)}</strong> — ${esc(p.reason)}</p>`).join('')}<p>Profiles stay available. Watch membership controls the page, profile chapter and ribbon together.</p></div></details>`;
}
function reportedUpdate(p){
 const u=p.sourceUpdate;if(!u)return '';
 return `<div class="door-report-update" role="note"><span class="eyebrow">Additional reporting · ${esc(u.date||'checked October 27, 2026')}</span><p>${esc(u.finding)}</p><a href="${esc(u.url)}" target="_blank" rel="noopener">Read the source ↗</a></div>`;
}
function researchAssessment(p){
 const r=p.research;if(!r)return '';
 return `<div class="door-research-assessment"><span class="eyebrow">OUR ASSESSMENT · ${esc(r.reviewedAsOf??'October 27, 2026')}</span><h3>What the record tells us</h3><p>${esc(r.assessment)}</p><h3>${esc(r.firstRoleHeading??'The likely first opportunity')}</h3><p>${esc(r.firstRole)}</p><h3>What would move him closer</h3><ul>${r.checkpoints.map(c=>`<li>${esc(c)}</li>`).join('')}</ul><p class="door-research-note">These are development questions to check, not newly measured pitch data or promises from the club. The dated scouting evidence and saved roster competition are below.</p></div>`;
}
function rosterDepth(p){
 const rows=(p.incumbentEvidence??[]).filter(row=>!p.incumbents?.length||p.incumbents.includes(row.name));
 const usage=row=>{
  const field=(row.fielding??[]).filter(f=>f.games>0).sort((a,b)=>b.games-a.games).slice(0,3).map(f=>`${f.position}: ${f.games} games`).join(' · ');
  const pitch=row.type==='H'?null:row.stats?.pitching,hit=row.type==='P'?null:row.stats?.hitting;
  const positionLine=field||`Listed ${row.position??'position unavailable'}`;
  const pitching=pitch?[pitch.gamesStarted!=null?`${pitch.gamesStarted} GS`:null,pitch.inningsPitched!=null?`${pitch.inningsPitched} IP`:null,pitch.era!=null?`${pitch.era} ERA`:null,pitch.strikeOuts!=null?`${pitch.strikeOuts} K`:null,pitch.baseOnBalls!=null?`${pitch.baseOnBalls} BB`:null].filter(Boolean).join(' · '):'';
  const hitting=hit?[hit.plateAppearances!=null?`${hit.plateAppearances} PA`:null,hit.ops!=null?`${hit.ops} OPS`:null,hit.homeRuns!=null?`${hit.homeRuns} HR`:null,hit.stolenBases!=null?`${hit.stolenBases} SB`:null].filter(Boolean).join(' · '):'';
  const scope=row.scope==='MiLB'?`MiLB${row.levels?.length?' ('+row.levels.join('/')+')':''}`:'MLB';
  return `<span class="door-depth-usage">${esc([scope,positionLine,pitching,hitting,!pitch&&!hit?'No verified 2026 MLB sample in this review':null].filter(Boolean).join(' · '))}</span>`;
 };
 return `<section class="door-roster-depth" aria-label="Roster depth for ${esc(p.name)}"><div class="door-roster-depth-heading"><h3>Roster depth</h3></div><p class="door-depth-caption">Current 40-man role competitors · 2026 MLB or separately labeled MiLB usage where available</p>${rows.length?`<ul>${rows.map(row=>`<li><strong>${row.profileRoute?`<a href="${esc(row.profileRoute)}">${esc(row.name)}</a>`:esc(row.name)}</strong>${usage(row)}</li>`).join('')}</ul>`:'<p class="door-depth-caption">No qualifying positional competitors in the reviewed roster and 2026 game records.</p>'}<a class="door-depth-source" href="${esc(p.rosterUrl)}" target="_blank" rel="noopener">Official 40-man roster</a></section>`;
}
function breakdownEvidence(p){return `<details class="door-evidence"><summary>Evidence & next measurements <span>+</span></summary><div><h4>Reported finding · ${esc(p.scoutDate)}</h4><p>${esc(p.observed)}</p><a href="${esc(p.scoutUrl)}" target="_blank" rel="noopener">Read the dated scouting report ↗</a><h4>What we would measure next</h4><p>${esc(p.monitor)}</p><h4>Level context</h4><p>${p.allLevelSplits.filter(s=>s.group===(p.type==='P'?'pitching':'hitting')).map(s=>`${esc(s.level)} · ${esc(s.team)}: ${p.type==='P'?`${esc(s.ip)} IP, ${esc(s.k)} K, ${esc(s.bb)} BB`:`${esc(s.pa)} PA, ${esc(s.avg)} AVG / ${esc(s.slg)} SLG`}`).join('<br>')}. All-level totals remain in the full profile.</p><a href="${esc(p.statsUrl)}" target="_blank" rel="noopener">Official player season data ↗</a><p>Pipeline league rank (${esc(p.rankAsOf??'saved edition')}): #${esc(p.leagueRank)}. Source profile ETA: ${esc(p.publishedEta??'Unknown')}—context only, not a debut prediction. No MLB debut recorded in the ${esc(p.debutCheckDate)} player check.</p></div></details>`;}
function listRows(rows){
 if(!rows.length)return '';
 return `<ul class="door-player-list">${rows.map(p=>`<li><a class="door-list-player" href="#october-player/${esc(p.playerId)}"><span class="door-list-jersey">${jerseySvg(doorJersey(p))}</span><span><strong>${esc(p.name)}</strong><small>${esc(p.position)} · ${esc(p.mlbOrg)} · ${esc(displaySample(p).level)}</small></span></a><div class="door-list-path"><span>${esc(paths[p.path])}</span><strong>${esc(p.role)}</strong><small>${esc(p.window)}</small></div><a class="door-breakdown-link" href="${doorBreakdownRoute(p)}" aria-label="Read ${esc(p.name)}’s debut breakdown">Read breakdown ↗</a></li>`).join('')}</ul>`;
}
export function doorProfilePage(player){
 const p=findDoorPlayer(player);if(!p)return '';
 const sample=displaySample(p);
 return `<section class="panel door-profile-breakdown" data-door-profile aria-label="${esc(p.name)}’s debut breakdown"><div class="door-profile-heading"><div><span class="eyebrow">KNOCKING ON THE DOOR / 2027</span><h2>The path to his debut</h2><p>${esc(p.role)}</p><span class="door-profile-path">${esc(paths[p.path])} · ${esc(p.window)}</span></div><div class="door-profile-jersey">${jerseySvg(doorJersey(p))}</div></div>${sample.html}${offseasonReview(p)}${reportedUpdate(p)}${breakdownBody(p)}${researchAssessment(p)}${rosterDepth(p)}${breakdownEvidence(p)}<p class="door-profile-context">A possible route, not a promised call-up. Club competition checked ${esc(p.depthReviewedAsOf??'2026-10-27')}; performance and fantasy ownership retain their separately labeled source dates. Health, trades and spring decisions can change the opening.</p><a class="door-all-link" href="#knocking-on-door">← See all ${doorWatchPlayers.length} players on the debut watch</a></section>`;
}
