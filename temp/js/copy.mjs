import {validateSection} from './content-model.mjs?v=utc-69';
// All editable copy lives in texts.json. Values are inserted as text, never HTML.
let catalog;
let sourceCatalog;
let pending;
let previewPending;
export function initialLanguage(saved,preferred){
 if(saved==='ja'||saved==='en')return saved;
 return /^ja(?:-|$)/i.test(preferred||'')?'ja':'en';
}
function browserLanguage(){
 if(typeof document==='undefined')return 'ja';
 let saved;try{saved=localStorage.getItem('moeneko-language');}catch{}
 return initialLanguage(saved,navigator.languages?.[0]||navigator.language);
}
let language=browserLanguage();
const bindings=new Set();
const boundText=new WeakSet();
const boundAttributes=new WeakMap();
export function catalogEntries(value){
 const contentSources=new Set();
 for(const key of ['about','moenekoBurns'])if(value[key]?.blocks)validateSection(value[key],key,0,new Set(),contentSources);
 const entries=Object.create(null);
 const slots=text=>[...text.matchAll(/\{([a-zA-Z0-9_]+)\}/g)].map(match=>match[1]).sort().join(',');
 function visit(node,path){
  const structured=/^(about|moenekoBurns)(\.|$)/.test(path);
  if(Array.isArray(node)){if(!structured)throw Error('Invalid copy section: '+path);node.forEach((child,i)=>visit(child,path+'.'+i));return;}
  if(!node||typeof node!=='object'){if(structured)return;throw Error('Invalid copy section: '+path);}
  if(Object.hasOwn(node,'ja')||Object.hasOwn(node,'en')){
   if(Object.keys(node).length!==2||typeof node.ja!=='string'||typeof node.en!=='string')throw Error('Missing translation: '+path);
   if(slots(node.ja)!==slots(node.en))throw Error('Translation placeholders differ: '+path);
   entries[path]={ja:node.ja,en:node.en};return;
  }
  for(const [key,child] of Object.entries(node)){
   if(!/^[A-Za-z]\w*$/.test(key))throw Error('Invalid copy identifier: '+key);
   visit(child,path?path+'.'+key:key);
  }
 }
 visit(value,'');
 if(!Object.keys(entries).length)throw Error('Empty copy catalog');
 return entries;
}
export function useCatalog(value){const entries=catalogEntries(value);catalog=entries;sourceCatalog=value;}
export function contentSection(key){return sourceCatalog[key];}
export async function loadCopy({preview=false}={}){
 if(!catalog){
  pending??=fetch(new URL('../texts.json',import.meta.url),{cache:'no-cache'}).then(async response=>{if(!response.ok)throw Error('Copy HTTP '+response.status);useCatalog(await response.json());});
  await pending;
 }
 if(preview){
  previewPending??=fetch(new URL('../texts-preview.json',import.meta.url),{cache:'no-cache'}).then(async response=>{
   if(!response.ok)throw Error('Preview copy HTTP '+response.status);
   const extras=catalogEntries(await response.json());
   if(Object.keys(extras).some(key=>!key.startsWith('preview.')))throw Error('Invalid preview namespace');
   Object.assign(catalog,extras);
  });
  await previewPending;
 }
 if(typeof document!=='undefined')document.documentElement.lang=language;
}
export function currentLanguage(){return language;}
export function t(key,values={}){
 return formatCopy(language,key,values);
}
export function formatCopy(locale,key,values={}){
 const pattern=catalog?.[key]?.[locale];
 if(typeof pattern!=='string')throw Error('Unknown copy key: '+key);
 return pattern.replace(/\{([a-zA-Z0-9_]+)\}/g,(match,name)=>Object.hasOwn(values,name)?String(values[name]):match);
}
export function resolveTokens(value){return value.replace(/\{\{copy:([\w.]+)\}\}/g,(_,key)=>t(key));}
export function renderCopy(root=document){
 const walker=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);
 let node;
 while((node=walker.nextNode())){
  if(boundText.has(node)||!node.nodeValue.includes('{{copy:'))continue;
  const textNode=node,template=textNode.nodeValue;
  bindings.add({node:textNode,apply:()=>{textNode.nodeValue=resolveTokens(template);}});boundText.add(textNode);
 }
 for(const element of root.querySelectorAll('[aria-label],[alt],[title],meta[content]')){
  const known=boundAttributes.get(element)||new Set();
  for(const name of ['aria-label','alt','title','content']){
   const template=element.getAttribute('data-copy-'+name)?'{{copy:'+element.getAttribute('data-copy-'+name)+'}}':element.getAttribute(name);
   if(known.has(name)||!template?.includes('{{copy:'))continue;
   bindings.add({node:element,apply:()=>element.setAttribute(name,resolveTokens(template))});known.add(name);
  }
  boundAttributes.set(element,known);
 }
 for(const binding of bindings){if(binding.node.isConnected)binding.apply();else bindings.delete(binding);}
 document.title=t('meta.title');
}
export function setLanguage(value){
 if(!['ja','en'].includes(value))return;
 language=value;try{localStorage.setItem('moeneko-language',value);}catch{}document.documentElement.lang=value;renderCopy();
}
