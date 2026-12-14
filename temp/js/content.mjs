import {contentSection,currentLanguage,t} from './copy.mjs?v=utc-69';
const localized=value=>value?.[currentLanguage()]??'';
const el=(tag,text)=>{const node=document.createElement(tag);if(text!==undefined)node.textContent=text;return node;};
const statuses={
 acquisition:()=>{const list=el('ul');list.className='acquisition-list';for(const id of ['coverage','monitoring']){const item=el('li');item.id=id;if(id==='coverage')item.textContent=t('about.dynamic.dataSources.states.loading');list.append(item);}return list;},
 'token-address':()=>{const p=el('p',t('about.dynamic.token.mintLabel'));p.append(el('code',t('about.dynamic.token.mintAddress')));return p;}
};
function blockNode(block,config){
 if(block.type==='paragraph'){const p=el('p',localized(block.text));if(block.variant==='lead')p.className='about-tagline';return p;}
 if(block.type==='list'){const list=el(block.ordered?'ol':'ul');block.items.forEach(item=>list.append(el('li',localized(item))));return list;}
 if(block.type==='image'){
  const figure=el('figure');figure.className='content-image';const image=el('img');image.src=block.src;image.alt=localized(block.alt);image.loading='lazy';image.decoding='async';figure.append(image);
  if(block.caption)figure.append(el('figcaption',localized(block.caption)));return figure;
 }
 if(block.type==='links'){
  const p=el('p');p.id='operator-links';
  for(const item of Array.isArray(config.operator?.links)?config.operator.links:[]){
   let url;try{url=new URL(item.url);if(url.protocol!=='https:')continue;}catch{continue;}
   const label=typeof item.label==='string'?item.label:localized(item.label)||item.label?.ja||item.label?.en;
   if(!label)continue;if(p.childNodes.length)p.append(el('br'));const link=el('a',label);link.href=url.href;link.target='_blank';link.rel='noopener noreferrer';p.append(link);
  }
  p.hidden=!p.childNodes.length;return p;
 }
 if(statuses[block.source])return statuses[block.source]();
 const p=el('p');p.id=block.source;if(block.source==='coverage-note')p.hidden=true;if(block.source==='history-reconciliation')p.setAttribute('role','status');return p;
}
const legacyClasses={operator:'operator',operations:'operational-status',precautions:'precautions',token:'mint-address'};
function appendSection(parent,section,level,config){
 const node=el('div');node.className='content-section '+(legacyClasses[section.id]||'');node.id='content-'+section.id;
 if(section.title)node.append(el('h'+Math.min(level,6),localized(section.title)));
 section.blocks.forEach(block=>node.append(blockNode(block,config)));
 for(const child of section.sections||[])appendSection(node,child,level+1,config);
 parent.append(node);
}
export function renderContent(config={}){
 const about=document.getElementById('about-content');
 if(about){
  const section=contentSection('about');about.replaceChildren();
  const intro=el('div');intro.className='about-intro';section.blocks.forEach(block=>intro.append(blockNode(block,config)));about.append(intro);
  const grid=el('div');grid.className='about-grid';about.append(grid);
  for(const child of section.sections||[])appendSection(grid,child,3,config);
 }
 const burns=document.getElementById('moeneko-burns-content');
 if(burns){burns.replaceChildren();const section=contentSection('moenekoBurns');section.blocks.forEach(block=>burns.append(blockNode(block,config)));for(const child of section.sections||[])appendSection(burns,child,3,config);}
}
