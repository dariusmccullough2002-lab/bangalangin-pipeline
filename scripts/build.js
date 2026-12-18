import './build-model-safeguards.mjs';
import {cp,mkdir,rm,readFile} from 'node:fs/promises';
import {dirname,join} from 'node:path';
import {publicAssets} from './public-assets.js';
const output=process.argv[2]??'dist';
const internationalBoard=JSON.parse(await readFile('data/international/2027.json','utf8'));
// Never invent an organization. Ranked players may be Team TBD when the record explicitly identifies them as unsigned; Oda remains the separate route-conditional exception.
if(internationalBoard.players.some(p=>!p.expectedOrganization&&!p.officialOrganization&&!(p.id==='shoki-oda'&&(p.ranking?.conditional||p.defaultActive2027Planning===false&&p.reportedDestination==='Yomiuri Giants'))&&!p.signingStatus?.startsWith('Unsigned')))throw Error('International entries without a reported destination must be explicitly labeled unsigned or use the conditional Oda exception.');
await rm(output,{recursive:true,force:true});await mkdir(output,{recursive:true});
for(const file of publicAssets){const destination=join(output,file);await mkdir(dirname(destination),{recursive:true});await cp(file,destination);}
console.log('Static publication built from the deployment allowlist.');
const {integrateCurrentOwnership}=await import('./integrate-current-ownership.mjs');
integrateCurrentOwnership(output);
// Responsive QA renders the same public application at explicit viewport widths.
if(['preview','production'].includes(process.env.VERCEL_ENV)){
 const {writeFile}=await import('node:fs/promises');
 await writeFile(join(output,'ui-review.html'),`<!doctype html><meta name="viewport" content="width=device-width,initial-scale=1"><title>Pipeline responsive review</title><style>body{font:14px Arial;margin:12px}label{display:inline-block;margin:0 16px 12px 0}iframe{display:block;border:1px solid #aaa;height:1100px}</style><label>Viewport width <select id="width"><option value="390">Mobile 390</option><option value="320">Mobile 320</option><option value="768">Tablet 768</option><option value="1200">Desktop 1200</option><option value="1366">Desktop 1366</option><option value="1728">Desktop 1728</option></select></label><label>Page <select id="page"><option value="/trade-analyzer-beta/">Trade Analyzer</option><option value="/">Home</option><option value="/#afl">Arizona Fall League</option><option value="/#international">J15 Candidates</option><option value="/#international-player/sebastian-perez-acuna">Pérez Acuña</option><option value="/#international-player/shoki-oda">Shoki Oda</option><option value="/#october">Rankings</option><option value="/#draft">Draft</option><option value="/#october-player/fantrax-0662o">Player profile</option></select></label><iframe id="review" title="Responsive page review" width="390" src="/trade-analyzer-beta/"></iframe><script>document.querySelector('#width').onchange=e=>document.querySelector('#review').width=e.target.value;document.querySelector('#page').onchange=e=>document.querySelector('#review').src=e.target.value;</script>`);
}
const {integrateSharedForecast}=await import('./integrate-shared-forecast.mjs');
integrateSharedForecast(join(output,'trade-analyzer-beta/index.html'));
const {integrateSafeguards}=await import('./integrate-model-safeguards.mjs');
integrateSafeguards(join(output,'trade-analyzer-beta/index.html'));
const {integrateStrategyValues}=await import('./integrate-strategy-values.mjs');
integrateStrategyValues(join(output,'trade-analyzer-beta/index.html'));
const {integrateDecemberResearch}=await import('./integrate-december-research.mjs');
integrateDecemberResearch(join(output,'trade-analyzer-beta/index.html'));

const {correctDraftRules}=await import('./correct-draft-rules.mjs');
correctDraftRules(output);

const {integrateSiteUsability}=await import('./integrate-site-usability.mjs');
integrateSiteUsability(output);

// Version the shared stylesheet so existing browser sessions receive this build.
const {createHash}=await import('node:crypto');
const cssVersion=createHash('sha256').update(await readFile(join(output,'styles.css'))).digest('hex').slice(0,12);
const {writeFile}=await import('node:fs/promises');
for(const page of ['index.html','trade-analyzer-beta/index.html']){const file=join(output,page);const html=await readFile(file,'utf8');await writeFile(file,html.replace(/href="(\/?styles\.css)(?:\?[^"\s]*)?"/g,(_,path)=>`href="${path}?v=${cssVersion}"`));}
