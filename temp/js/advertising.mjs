import {currentLanguage,t} from './copy.mjs?v=utc-69';
const local=value=>typeof value==='string'?value:value?.[currentLanguage()]||value?.ja||value?.en||'';
const https=value=>{try{const url=new URL(value);return url.protocol==='https:'?url.href:null;}catch{return null;}};
// Accept static affiliate markup, never executable scripts or embedded documents.
export function adMarkup(html){
 const template=document.createElement('template');template.innerHTML=html;
 const allowed=new Set(['A','IMG','DIV','SPAN','P','BR','STRONG','B','EM','SMALL']);
 for(const node of [...template.content.querySelectorAll('*')]){
  if(!allowed.has(node.tagName)){node.remove();continue;}
  for(const attr of [...node.attributes]){
   const name=attr.name.toLowerCase();
   if(!['href','src','alt','title','width','height','target','rel'].includes(name))node.removeAttribute(attr.name);
  }
  for(const name of ['href','src'])if(node.hasAttribute(name)){const url=https(node.getAttribute(name));if(url)node.setAttribute(name,url);else node.removeAttribute(name);}
  if(node.tagName==='IMG'){if(!node.hasAttribute('src')){node.remove();continue;}node.alt=node.alt||'';node.loading='lazy';node.decoding='async';}
  if(node.tagName==='A'){if(!node.hasAttribute('href')){node.remove();continue;}node.target='_blank';node.rel='sponsored noopener noreferrer';}
 }
 return template.content;
}
export function appendHtmlAd(parent,item){
 const html=local(item.html);if(!html.trim())return false;
 const box=document.createElement('div');box.className='affiliate-html';box.append(adMarkup(html));
 if(!box.querySelector('a[href]'))return false;parent.append(box);return true;
}
export function createAdSlider(){
 const cats=['white','black','calico','orange-tabby','gray-tabby','blue-gray','mint','sakura'];
 let section,track,controls,timer,settle,initialIndex,count=0,index=0,hover=false;
 const artwork=new Map();
 function active(){controls.querySelectorAll('button').forEach((dot,i)=>dot.setAttribute('aria-current',i===index?'true':'false'));}
 function offset(physical){return track.children[physical].offsetLeft-track.firstElementChild.offsetLeft;}
 function physicalIndex(){const cards=[...track.children];return cards.reduce((best,card,i)=>Math.abs(offset(i)-track.scrollLeft)<Math.abs(offset(best)-track.scrollLeft)?i:best,0);}
 function normalize(){if(count<2)return;const physical=physicalIndex();if(Math.abs(track.scrollLeft-offset(physical))>2)return;
  if(physical===0)track.scrollTo({left:offset(count),behavior:'instant'});
  else if(physical===count+1)track.scrollTo({left:offset(1),behavior:'instant'});
 }
 function move(next){if(!count)return;normalize();const physical=count>1?next+1:0,card=track.children[physical];if(!card)return;
  index=(next+count)%count;track.scrollTo({left:offset(physical),behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});active();
 }
 function start(){clearInterval(timer);if(count>1)timer=setInterval(()=>{if(!hover&&!document.hidden&&!section.contains(document.activeElement)&&!matchMedia('(prefers-reduced-motion: reduce)').matches)move(index-1);},3000);}
 return config=>{
  const sequence=document.getElementById('nyacking');if(!sequence)return;
  if(!section){section=document.createElement('section');section.className='ad-slider page-width';section.id='ad-slider';
   const label=document.createElement('p');label.className='ad-slider-label';label.dataset.adLabel='';section.append(label);
   track=document.createElement('div');track.className='ad-slider-track';track.id='ad-slider-track';section.append(track);
   controls=document.createElement('div');controls.className='ad-slider-dots';section.append(controls);sequence.before(section);
   section.addEventListener('mouseenter',()=>hover=true);section.addEventListener('mouseleave',()=>hover=false);
   track.addEventListener('scroll',()=>{if(!count)return;const physical=physicalIndex();index=count>1?(physical-1+count)%count:0;active();clearTimeout(settle);settle=setTimeout(normalize,160);},{passive:true});
   track.addEventListener('scrollend',normalize);
  }
  section.setAttribute('aria-label',t('adSlider.label'));section.querySelector('[data-ad-label]').textContent=t('adSlider.label');controls.setAttribute('aria-label',t('adSlider.select'));
  clearTimeout(settle);count=0;track.replaceChildren();controls.replaceChildren();
  for(const [position,item] of (Array.isArray(config.shops)?config.shops:[]).entries()){
   const title=local(item.title);if(!title)continue;
   // A URL opts the advertisement into the slider; HTML replaces its button.
   const url=https(item.url);if(!url)continue;
   const card=document.createElement('article');card.className='ad-slide';card.dataset.adTitle=title;
   const key=position+':'+JSON.stringify(item.title);if(!artwork.has(key))artwork.set(key,cats[Math.floor(Math.random()*cats.length)]);
   const cat=document.createElement('img');cat.src='assets/images/parade/'+artwork.get(key)+'.png';cat.alt='';cat.width=1448;cat.height=1086;cat.className='ad-slider-cat';cat.decoding='async';
   const a=document.createElement('a');a.href=url;a.target='_blank';a.rel='sponsored noopener noreferrer';a.className='ad-banner-link';a.textContent=title;card.append(cat);if(!appendHtmlAd(card,item))card.append(a);track.append(card);
  }
  if(track.children.length){initialIndex??=Math.floor(Math.random()*track.children.length);const cards=[...track.children],offset=initialIndex%cards.length;track.replaceChildren(...cards.slice(offset),...cards.slice(0,offset));}
  [...track.children].forEach((card,i)=>{const dot=document.createElement('button');dot.type='button';dot.className='ad-slider-dot';dot.setAttribute('aria-label',t('adSlider.show',{title:card.dataset.adTitle}));dot.setAttribute('aria-controls',track.id);dot.addEventListener('click',()=>move(i));controls.append(dot);});
  count=track.children.length;
  if(count>1){const clone=card=>{const node=card.cloneNode(true);node.dataset.loopClone='true';node.setAttribute('aria-hidden','true');node.querySelectorAll('a').forEach(a=>a.tabIndex=-1);return node;};const first=clone(track.firstElementChild),last=clone(track.lastElementChild);track.prepend(last);track.append(first);}
  section.hidden=!count;controls.hidden=count<2;index=0;if(count)track.scrollTo({left:offset(count>1?1:0),behavior:'instant'});active();start();
 };
}
