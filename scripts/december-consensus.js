// External publication evidence only. Independent scouting remains a separate layer.
export const prospectWeights=Object.freeze({dd:.60,pl:.15,fg:.10,jb:.10,ba:.05});
export const fypdWeights=Object.freeze({dd:.70,ba:.30});
export function fypdRank(ranks){
 const weights=availableWeights(ranks,fypdWeights);
 return Object.keys(weights).length?Number(Object.entries(weights).reduce((sum,[s,w])=>sum+w*ranks[s],0).toFixed(6)):null;
}
export function weightedRank(ranks,weights=prospectWeights){
 const present=Object.entries(weights).filter(([s,w])=>w>0&&Number.isFinite(ranks[s])&&ranks[s]>0);
 const total=present.reduce((sum,[,w])=>sum+w,0);
 return total?Number(Math.exp(present.reduce((sum,[s,w])=>sum+w*Math.log(ranks[s]),0)/total).toFixed(6)):null;
}
export function availableWeights(ranks,weights=prospectWeights){
 const present=Object.entries(weights).filter(([s,w])=>w>0&&Number.isFinite(ranks[s])&&ranks[s]>0),total=present.reduce((s,[,w])=>s+w,0);
 return Object.fromEntries(present.map(([s,w])=>[s,w/total]));
}
