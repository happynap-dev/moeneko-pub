// Match the authority recorded on the successful SPL burn instruction.
export function addressIconMap(entries){
 const result=new Map();
 for(const item of Array.isArray(entries)?entries:[]){
  if(!item||typeof item.address!=='string'||!/^[1-9A-HJ-NP-Za-km-z]{32,44}$/.test(item.address))continue;
  if(typeof item.image!=='string'||!/^[A-Za-z0-9][A-Za-z0-9._-]*\.(png|jpe?g|webp|gif|svg)$/i.test(item.image))continue;
  if(!result.has(item.address))result.set(item.address,'assets/images/burn-address-icons/'+item.image);
 }
 return result;
}
export function burnAddressIcon(event,icons){return typeof event?.authority==='string'?icons.get(event.authority):undefined;}

// Resolve one community card by its stable ID; preserve the configured link order.
export function burnCommunityProject(entry,projects){
 if(typeof entry?.communityLinkId!=='string'||!entry.communityLinkId)return null;
 const project=(Array.isArray(projects)?projects:[]).find(item=>item?.id===entry.communityLinkId);
 if(!project)return null;
 const links=(Array.isArray(project.links)?project.links:[{url:project.url,description:project.description}]).flatMap(item=>{
  try{const url=new URL(item?.url);return url.protocol==='https:'?[{url:url.href,description:item.description}]:[];}catch{return [];}
 });
 return links.length?{name:project.name,links}:null;
}
