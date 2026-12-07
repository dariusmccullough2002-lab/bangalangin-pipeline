import fs from 'node:fs';
export function integrateDecemberResearch(path){
 let html=fs.readFileSync(path,'utf8');const match=html.match(/script\.textContent\s*=\s*("(?:[^"\\]|\\.)*")/);if(!match)throw Error('Analyzer executable missing');let code=JSON.parse(match[1]);
 const marker="body.append(details);$('detail').showModal();";
 if(!code.includes(marker))throw Error('Analyzer detail hook missing');
 code=code.replace(marker,"if(a.decemberResearch){const d=a.decemberResearch;body.append(el('h3','','December ranking research'),tableRows([['Pipeline prospect rank',d.decemberPipelineRank??'Not on rostered prospect board'],['Separate DD overall dynasty input',d.overallDynastyResearchRank??'No source rank'],['Source date',d.overallSourceDate]]),el('p','subtle',d.pricePolicy));}if(a.audit.kind==='pick'&&window.PipelineDraftCapital){const d=a.draftCapitalScenario??window.PipelineDraftCapital.evaluate(a);body.append(el('h3','','Draft class and position'),tableRows([['Fantasy draft year',d.year],['Round',d.round],['Original owner',d.originalOwner??'Hypothetical slot'],['Current owner',d.currentOwner??'Unowned'],['Position range',d.positionRange.join('–')],['Class model',d.classScenario],['Expected value',fmt(d.value)],['Downside / upside',fmt(d.low)+' / '+fmt(d.high)]]),el('p','subtle',d.confidence+' '+d.timePolicy+' '+d.rosterPolicy));}"+marker);
 html=html.replace(match[1],JSON.stringify(code));
 const prefix=html.indexOf("const packed='");if(prefix<0)throw Error('Analyzer payload missing');html=html.slice(0,prefix).replaceAll('November Rankings','December Rankings').replaceAll('October Rankings','December Rankings')+html.slice(prefix);
 fs.writeFileSync(path,html);
}
