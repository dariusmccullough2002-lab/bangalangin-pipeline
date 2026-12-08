// Reproducible import. Complete source boards and official audit inputs are private.
// node scripts/refresh-december.mjs /absolute/private-input-directory /absolute/official-roster-records.json
import fs from 'node:fs';
import crypto from 'node:crypto';
import {rankEquivalent as legacyRank} from './ranking-model.js';
import {weightedRank,availableWeights,fypdRank,anchoredRank,prospectWeights} from './december-consensus.js';
import {scoreFarms} from './farm-model.js';
import {applyCurrentEdition} from '../current-ownership.js';
const [privateDir,officialPath]=process.argv.slice(2);
if(!privateDir||!officialPath)throw Error('Explicit private input and official roster paths required');
const read=p=>JSON.parse(fs.readFileSync(p,'utf8')),write=(p,x)=>fs.writeFileSync(p,JSON.stringify(x,null,2)+'\n');
const hash=p=>crypto.createHash('sha256').update(fs.readFileSync(p)).digest('hex');
const boards=Object.fromEntries(['prospects','overall','fypd'].map(k=>[k,read(`${privateDir}/dd-${k}-2026-12-07.json`)]));
for(const [key,n]of [['prospects',505],['overall',528],['fypd',150]]){
 const a=boards[key].entries;if(a.length!==n||new Set(a.map(x=>x.mlbamId)).size!==n||a.some((x,i)=>x.rank!==i+1||x.identityStatus!=='verified'||!x.mlbamId))throw Error('Invalid board '+key);
}
const config=read('data/ranking-source-config.json'),orgs=read('data/organizations.json'),owners=read('data/ownership-snapshots/current.json');
const previousPath='data/editions/october-2026.json',previous=read(previousPath),old=applyCurrentEdition(previous,owners,orgs),edition=structuredClone(old);
const people=new Map(read(officialPath).map(p=>[p.id,p])),dd=new Map(boards.prospects.entries.map(p=>[p.mlbamId,p]));
if(people.size!==previous.summary.rosterPlayersAudited)throw Error('Incomplete official roster audit');
const stage=(rows,score)=>[...rows].sort((a,b)=>score(a)-score(b)||a.playerId.localeCompare(b.playerId)).map((p,i)=>({...p,leagueRank:i+1}));
const leagueMap=a=>new Map(a.map(p=>[p.playerId,p.leagueRank]));
const orgMap=a=>{const m=new Map();for(const o of orgs)a.filter(p=>p.organizationId===o.id).sort((a,b)=>a.leagueRank-b.leagueRank).forEach((p,i)=>m.set(p.playerId,i+1));return m};
for(const p of edition.rankings){
 const d=dd.get(p.mlbamId),r={...p.sourceRanks,dd:d?.rank??null},before={...p.sourceRanks};
 p.previousDecemberRefresh={leagueRank:p.leagueRank,organizationRank:p.organizationRank,sourceRanks:before,orderingScore:p.orderingScore};
 p.sourceRanks=r;p.ddTier=d?.tier??null;p.sourceEvidenceCount=Object.values(r).filter(Number.isFinite).length;
 p.externalConsensusScore=weightedRank(r,config.prospects.weights);p.effectiveExternalWeights={...prospectWeights};
 const anchored=Number.isFinite(p.modelRankEquivalent)&&p.modelRankEquivalent>0;
 p.independentScoutingMultiplier=anchored?(p.orderingScore??p.modelRankEquivalent)/p.modelRankEquivalent:null;
 p.sourceOnlyOrderingScore=anchored?(legacyRank(r)??p.modelRankEquivalent)*p.independentScoutingMultiplier:p.orderingScore;
 p.orderingScore=anchoredRank(p.orderingScore??p.modelRankEquivalent,before,r);p.sourceOnlyOrderingScore=p.orderingScore;
 p.modelRankEquivalent=p.externalConsensusScore;
 p.rankingBasis=anchored?'60% DD / 40% alternative external consensus; prior independent scouting adjustment retained':'Independent supplemental placement retained; external coverage displayed separately';
 p.rankingNote=anchored?'Available-weight publication consensus refreshed December 7; no tool grade changes.':'Existing independent editorial anchor retained. Newly available source coverage does not silently replace the scouting evaluation.';
 const official=people.get(p.mlbamId);if(!official)throw Error('Missing official player '+p.mlbamId);
 p.eligibilityCheckedAsOf='2026-12-07';p.mlbDebutDate=official.mlbDebutDate??null;
 if(p.mlbDebutDate){p.eligibility='excluded';p.eligibilityReason='Official MLB debut '+p.mlbDebutDate+'; league ranking excludes every debuted player.';}
 p.age=p.birthDate?Number(((Date.parse('2026-12-07')-Date.parse(p.birthDate))/(365.2425*86400000)).toFixed(1)):p.age;
}
const removed=edition.rankings.filter(p=>p.mlbDebutDate),remaining=edition.rankings.filter(p=>!p.mlbDebutDate);
const sourceStage=stage(old.rankings,p=>edition.rankings.find(x=>x.playerId===p.playerId).sourceOnlyOrderingScore),sourceRanks=leagueMap(sourceStage),sourceOrg=orgMap(sourceStage);
const methodStage=stage(edition.rankings,p=>p.orderingScore),methodRanks=leagueMap(methodStage),methodOrg=orgMap(methodStage);
edition.rankings=stage(remaining,p=>p.orderingScore);const finalOrg=orgMap(edition.rankings);
const changes=[];for(const p of edition.rankings){const before=p.previousDecemberRefresh;
 p.organizationRank=finalOrg.get(p.playerId);p.decemberLeagueMovement=before.leagueRank-p.leagueRank;p.decemberOrganizationMovement=before.organizationRank-p.organizationRank;
 p.decemberAttribution={sourceData:before.leagueRank-sourceRanks.get(p.playerId),weightAndCoverageMethod:sourceRanks.get(p.playerId)-methodRanks.get(p.playerId),eligibility:methodRanks.get(p.playerId)-p.leagueRank,independentScoutingReassessment:0};
 p.decemberOrganizationAttribution={sourceData:before.organizationRank-sourceOrg.get(p.playerId),weightAndCoverageMethod:sourceOrg.get(p.playerId)-methodOrg.get(p.playerId),eligibility:methodOrg.get(p.playerId)-p.organizationRank,independentScoutingReassessment:0};
 changes.push({playerId:p.playerId,mlbamId:p.mlbamId,name:p.name,organization:p.organization,previousRank:before.leagueRank,rank:p.leagueRank,movement:p.decemberLeagueMovement,previousOrganizationRank:before.organizationRank,organizationRank:p.organizationRank,attribution:p.decemberAttribution,organizationAttribution:p.decemberOrganizationAttribution,previousDD:before.sourceRanks.dd,newDD:p.sourceRanks.dd,independentScoutingReassessment:false});
 delete p.sourceOnlyOrderingScore;
}
edition.excluded.push(...removed);edition.id='december-2026';edition.label='December Rankings';edition.asOf='2026-12-07';edition.status='Published December refresh; source dates remain explicit';
edition.summary={...edition.summary,eligiblePlayers:remaining.length,rankedPlayers:remaining.length,debutedOrIneligibleExcluded:edition.excluded.length,supplementalEvaluations:remaining.filter(p=>p.independentScoutingMultiplier===null).length,profilesWithPublishedGrades:remaining.filter(p=>p.scoutingGrades).length,profilesWithSeasonStats:remaining.filter(p=>p.seasonStats).length};
edition.methodology={...edition.methodology,formula:config.formula,missingSupport:config.missingRankPolicy,unlistedDD:'DD omissions stay null. Renormalize remaining publication weights. Supplemental independent anchors remain explicit.',movement:'December versus the preserved previous edition, with source-data, weight/coverage-method, eligibility and independent scouting effects separately disclosed.',externalOnly:true,scoutingChanges:0,priorSnapshot:'data/editions/october-2026.json',weightNote:'Nominal weights already summed to DD60/alternatives40 before refresh. The December change replaces baseline-relative clipping and implicit DD501 with available-weight normalization; weights themselves are unchanged.'};
for(const s of edition.sources)if(s.id==='dd')Object.assign(s,{date:'2026-12-05',retrievedDate:'2026-12-07',coverage:505,context:'Complete supplied December board: all505 identities verified. Source omissions staynull. Full private source snapshot is not redistributed.'});else if(s.id==='mlb-stats-api')Object.assign(s,{retrievedDate:'2026-12-07',context:'Official player identity and debut audit for all827 rostered players; dated statistics retain their original source dates.'});
edition.farms=scoreFarms(edition.rankings,orgs);
edition.inputHashes.decemberSources=Object.fromEntries(Object.keys(boards).map(k=>[k,hash(`${privateDir}/dd-${k}-2026-12-07.json`)]));
write('data/editions/december-2026.json',edition);
const farmChanges=edition.farms.map(f=>({organization:f.name,organizationId:f.organizationId,previousRank:old.farms.find(x=>x.organizationId===f.organizationId)?.rank,rank:f.rank,previousIndex:old.farms.find(x=>x.organizationId===f.organizationId)?.index,index:f.index,eligibleCount:f.eligibleCount}));
write('data/december-ranking-changes.json',{asOf:edition.asOf,previousSnapshot:previousPath,previousSnapshotSha256:hash(previousPath),attributionOrder:['new DD source under prior formula','available-weight formula without clipping','verified debut exclusions','independent scouting reassessment (none)'],formulaWeightChange:'Nominal prospect weights unchanged at60/15/10/10/5; normalization/missing-rank handling changed.',sourceValidation:{prospects:505,overallDynasty:528,fypdMixed:150,verifiedIdentities:true},scoutingGradesChanged:0,removed:removed.map(p=>({name:p.name,mlbamId:p.mlbamId,mlbDebutDate:p.mlbDebutDate})),players:changes,organizations:farmChanges});
// Draft page: verified actual2026 draftees. Mixed DD ranks never become domestic ranks unchanged.
const draftSnapshot=`${privateDir}/pipeline-draft-before-2026-12-07.json`;const draft=read(fs.existsSync(draftSnapshot)?draftSnapshot:'data/draft/2026.json');if(!fs.existsSync(draftSnapshot))write(draftSnapshot,draft);
const picks=read(`${privateDir}/official-2026-draft.json`).drafts.rounds.flatMap(x=>x.picks),pickById=new Map(picks.map(p=>[p.person?.id,p]));
const internationalIds=new Set([831664,838343,...boards.fypd.entries.filter(p=>p.name==='Hiromi Itoh').map(p=>p.mlbamId)]);
const domestic=boards.fypd.entries.filter(p=>!internationalIds.has(p.mlbamId));if(domestic.length!==147)throw Error('Domestic scope mismatch');
const byId=new Map(draft.players.map(p=>[p.mlbamId,p]));
for(const [i,r] of domestic.entries()){
 const pick=pickById.get(r.mlbamId);if(!pick||Number(pick.year)!==2026)throw Error('Unverified2026draft '+r.name);
 let p=byId.get(r.mlbamId);if(!p){const person=pick.person,pos=person.primaryPosition?.abbreviation??r.officialPosition??r.position;
  p={id:r.name.normalize('NFD').replace(/\p{M}/gu,'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,''),name:r.name,position:pos,type:pos==='P'?'P':'H',playerType:'2026 MLB Draft',draftYear:2026,draftOrganization:r.organization,draftTeamName:pick.team.name,mlbamId:r.mlbamId,birthDate:person.birthDate??r.birthDate,bats:person.batSide?.code??null,throws:person.pitchHand?.code??null,height:person.height??null,weight:person.weight??null,school:pick.school?.name??null,mlbDraftPick:pick.pickNumber,mlbDraftRound:pick.pickRound,signingBonus:pick.signingBonus?Number(pick.signingBonus):null,scoutingParagraphs:[`${r.name} was selected by ${pick.team.name} in the2026 MLB Draft (pick${pick.pickNumber}) out of ${pick.school?.name??'an unverified school'}. Identity, draft route and position are corroborated by the official draft record.`,`The December publication input provides market context. Pipeline has not completed an independent tool-grade or developmental-outcome assessment for this added profile; neither is inferred from draft position or ranking movement.`],sourceRanks:{},consensusRank:null,pipelineRank:null,actualFypdPick:null,sourceIds:['mlb-draft-2026-official','dd-december-fypd'],sourceUrl:'https://statsapi.mlb.com/api/v1/draft/2026',profileContext:'New profile; verified official biography. Scouting and performance coverage remain incomplete.',seasonStats:null,level:null,outcomes:null};draft.players.push(p);byId.set(r.mlbamId,p);
 }
 p.sourceRanks.ddDecemberMixedFypd=r.rank;p.sourceRanks.ddDecemberDomesticFypd=i+1;p.sourcePosition=r.position;
 if(r.sourcePositionDiscrepancy){p.position='P';p.type='P';}
}
for(const p of draft.players){
 const priorRank=p.pipelineRank,priorConsensus=p.consensusRank;p.previousDecemberRefresh={pipelineRank:priorRank,consensusRank:priorConsensus,consensusScore:p.consensusScore??null};
 p.consensusScore=fypdRank({dd:p.sourceRanks.ddDecemberDomesticFypd??null,ba:p.sourceRanks.baFypd??null});
 p.independentRankAdjustment=Number.isFinite(priorRank)&&Number.isFinite(priorConsensus)?priorRank-priorConsensus:0;
 p.editorialOrderingScore=p.consensusScore===null?(priorRank??999):Math.max(.01,p.consensusScore+p.independentRankAdjustment);
 p.effectiveExternalWeights=availableWeights({dd:p.sourceRanks.ddDecemberDomesticFypd??null,ba:p.sourceRanks.baFypd??null},{dd:.7,ba:.3});
}
[...draft.players].filter(p=>p.consensusScore!==null).sort((a,b)=>a.consensusScore-b.consensusScore||a.id.localeCompare(b.id)).forEach((p,i)=>p.consensusRank=i+1);
draft.players.sort((a,b)=>a.editorialOrderingScore-b.editorialOrderingScore||a.id.localeCompare(b.id));draft.players.forEach((p,i)=>{p.pipelineRank=i+1;p.decemberMovement=p.previousDecemberRefresh.pipelineRank==null?null:p.previousDecemberRefresh.pipelineRank-p.pipelineRank});
draft.asOf='2026-12-07';draft.methodology='Current2026MLBdraftees /2027FYPD: external domestic consensus is70%DDDecemberdomestic rank and30%BAFYPD rank (arithmetic weighted rank, available weights renormalized). DD mixed150 rank and domestic147 rank are distinct. Independent prior editorial rank differences are preserved as an explicit separate adjustment. No new tool grades or illustrative statistical outcomes are inferred from publication movement. New profiles require further independent scouting. Future amateurs are excluded.';
draft.sources.push({id:'dd-december-fypd',name:'Dynasty Dugout December7FYPD research input',date:'2026-12-07',context:'Full150 mixed board imported privately;147verified2026domesticdraftees. Source ranks and Pipelineconsensus remain distinct.'},{id:'mlb-draft-2026-official',name:'Official2026MLBDraft record',date:'2026-12-07',url:'https://statsapi.mlb.com/api/v1/draft/2026'});
draft.rankingSnapshots??=[];draft.rankingSnapshots.push({asOf:'2026-12-06',label:'BeforeDecemberrefresh',privateSnapshotSha256:hash(`${privateDir}/pipeline-draft-before-2026-12-07.json`),players:read(`${privateDir}/pipeline-draft-before-2026-12-07.json`).players.map(p=>({id:p.id,pipelineRank:p.pipelineRank,consensusRank:p.consensusRank,sourceRanks:p.sourceRanks}))});
draft.rankingReview={...draft.rankingReview,asOf:'2026-12-07',basis:'70/30externalrefresh; preserve prior independentrankadjustments',previousReview:draft.rankingReview};
draft.ddDecemberFypd={sourceDate:'2026-12-07',mixedEntries:150,domesticEntries:147,privateSourceSha256:hash(`${privateDir}/dd-fypd-2026-12-07.json`)};
write('data/draft/2026.json',draft);
write(`${privateDir}/refresh-summary.json`,{asOf:'2026-12-07',prospects:505,overall:528,fypd:150,domestic:147,draftProfiles:draft.players.length,addedProfiles:draft.players.filter(p=>p.previousDecemberRefresh.pipelineRank===null).length,rosterAudit:people.size,ranked:edition.rankings.length,removed:removed.map(p=>p.name),farms:farmChanges,changes});
console.log(JSON.stringify({ranked:edition.rankings.length,removed:removed.map(p=>p.name),draftProfiles:draft.players.length,farms:farmChanges},null,2));
