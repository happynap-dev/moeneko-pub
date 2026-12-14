import {latestRecentBurn} from './latest-burn-model.mjs?v=latest-79';
import {recordImageFile} from './history-sharing.mjs?v=history-clean-112';
import {currentLanguage,t} from './copy.mjs?v=utc-69';
export function installLatestBurn(getData,getConfig){
 let section,image,heading,url,key='',version=0,expiry;
 function clear(){clearTimeout(expiry);version++;key='';if(section)section.hidden=true;if(url){URL.revokeObjectURL(url);url=null;}if(image)image.removeAttribute('src');}
 async function update(){
  const sequence=document.getElementById('nyacking');if(!sequence)return;
  if(!section){section=document.createElement('section');section.id='latest-burn';section.className='latest-burn page-width';section.hidden=true;heading=document.createElement('h2');heading.id='latest-burn-title';section.setAttribute('aria-labelledby',heading.id);image=document.createElement('img');image.width=1200;image.height=630;image.decoding='async';section.append(heading,image);(document.getElementById('ad-slider')||sequence).before(section);}
  const event=latestRecentBurn(getData()?.burns||[]);
  if(!event){clear();return;}
  const next=currentLanguage()+JSON.stringify(getConfig()?.burnRecordImage)+JSON.stringify(event);
  if(key===next)return;clear();key=next;const request=version;
  expiry=setTimeout(update,Math.max(1,event.blockTime*1000+48*3600*1000-Date.now()+1));
  try{const file=await recordImageFile(event,getConfig());if(request!==version)return;
   if(!latestRecentBurn([event])){clear();return;}
   url=URL.createObjectURL(file);image.src=url;heading.textContent=t('latestBurn.title');image.alt=t('latestBurn.imageAlt');await image.decode();if(request===version)section.hidden=false;
  }catch(error){if(request===version)clear();console.error('Latest burn image unavailable',error);}
 }
 setInterval(update,30000);
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)update();});
 addEventListener('pagehide',clear);
 addEventListener('pageshow',update);
 return update;
}
