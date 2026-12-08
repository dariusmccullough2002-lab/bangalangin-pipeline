// External publication evidence only. Independent scouting remains a separate layer.
export const prospectWeights=Object.freeze({dd:.60,pl:.15,fg:.10,jb:.10,ba:.05});
export const fypdWeights=Object.freeze({dd:.70,ba:.30});
export function fypdRank(ranks){
 const weights=availableWeights(ranks,fypdWeights);
 return Object.keys(weights).length?Number(Object.entries(weights).reduce((sum,[s,w])=>sum+w*ranks[s],0).toFixed(6)):null;
}
// Diagnostic external level only: never use without a reviewed anchor to order sparse-coverage prospects.
export function weightedRank(ranks,weights=prospectWeights){
 const present=Object.entries(weights).filter(([s,w])=>w>0&&Number.isFinite(ranks[s])&&ranks[s]>0);
 const total=present.reduce((sum,[,w])=>sum+w,0);
 return total?Number(Math.exp(present.reduce((sum,[s,w])=>sum+w*Math.log(ranks[s]),0)/total).toFixed(6)):null;
}
export function availableWeights(ranks,weights=prospectWeights){
 const present=Object.entries(weights).filter(([s,w])=>w>0&&Number.isFinite(ranks[s])&&ranks[s]>0),total=present.reduce((s,[,w])=>s+w,0);
 return Object.fromEntries(present.map(([s,w])=>[s,w/total]));
}
// Prior Pipeline evaluation is the anchor, not an invented current publication rank.
// Sparse evidence shrinks rank innovations toward zero through its fixed weight.
export function anchoredRank(anchor,previous,current,weights=prospectWeights){
 if(!Number.isFinite(anchor)||anchor<=0)throw Error('A positive reviewed Pipeline anchor is required');
 let change=0;for(const [s,w]of Object.entries(weights))if(Number.isFinite(previous[s])&&previous[s]>0&&Number.isFinite(current[s])&&current[s]>0)change+=w*Math.log(current[s]/previous[s]);
 return Number((anchor*Math.exp(change)).toFixed(6));
}
export function coverageConfidence(ranks,weights=prospectWeights){
 const present=Object.entries(weights).filter(([s])=>Number.isFinite(ranks[s])&&ranks[s]>0),mass=present.reduce((n,[,w])=>n+w,0);
 return {publicationCount:present.length,coveredWeight:mass,uncoveredWeight:1-mass,effectiveSourceCount:mass?mass*mass/present.reduce((n,[,w])=>n+w*w,0):0,label:present.length<=1?'Very limited':present.length<=2?'Limited':present.length<=3?'Partial':'Broad',meaning:'Coverage diagnostic, not a calibrated probability or a scouting-grade penalty. Source dates remain separate.'};
}
