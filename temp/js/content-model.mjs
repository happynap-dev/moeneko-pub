// Structured content validation; no HTML or executable expressions.
export const statusSources=new Set(['acquisition','coverage-note','supply-update','monitoring-update','history-reconciliation','token-address']);
export function validateSection(section,path='section',depth=0,ids=new Set(),sources=new Set()){
 const fail=message=>{throw Error(path+': '+message);};
 const object=value=>value&&typeof value==='object'&&!Array.isArray(value);
 const localized=(value,label)=>{
  if(!object(value)||typeof value.ja!=='string'||typeof value.en!=='string')fail(label+' requires ja/en strings');
  const slots=text=>[...text.matchAll(/\{([a-zA-Z0-9_]+)\}/g)].map(m=>m[1]).sort().join(',');
  if(slots(value.ja)!==slots(value.en))fail(label+' placeholders differ');
 };
 if(!object(section)||!/^([a-z][a-z0-9]*)(-[a-z0-9]+)*$/.test(section.id))fail('invalid id');
 if(ids.has(section.id))fail('duplicate section id '+section.id);ids.add(section.id);
 if(depth>2)fail('at most three heading levels are supported');
 if(section.title!==undefined)localized(section.title,'title');
 if(!Array.isArray(section.blocks))fail('blocks must be an array');
 section.blocks.forEach((block,i)=>{
  if(!object(block))fail('invalid block '+i);
  if(block.type==='paragraph'){localized(block.text,'paragraph text');if(block.variant!==undefined&&block.variant!=='lead')fail('invalid paragraph variant');}
  else if(block.type==='list'){
   if(typeof block.ordered!=='boolean'||!Array.isArray(block.items))fail('list needs ordered and items');
   block.items.forEach(item=>localized(item,'list item'));
  }else if(block.type==='image'){
   if(typeof block.src!=='string'||!/^assets\/images\/[a-zA-Z0-9_./-]+$/.test(block.src)||block.src.split('/').includes('..'))fail('image src must be inside assets/images');
   localized(block.alt,'image alt');if(block.caption!==undefined)localized(block.caption,'image caption');
  }else if(block.type==='links'){if(block.source!=='operator.links')fail('unsupported links source');}
  else if(block.type==='status'){if(!statusSources.has(block.source))fail('unsupported status source');}
  else fail('unsupported block type '+block.type);
  if(block.type==='status'||block.type==='links'){
   if(sources.has(block.source))fail('duplicate source '+block.source);
   sources.add(block.source);
  }
 });
 if(section.sections!==undefined&&!Array.isArray(section.sections))fail('sections must be an array');
 (section.sections||[]).forEach((child,i)=>validateSection(child,path+'.sections.'+i,depth+1,ids,sources));
 return section;
}
