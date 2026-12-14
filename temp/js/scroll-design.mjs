import {t,loadCopy} from './copy.mjs?v=utc-69';
import {installLanguage} from './language.mjs?v=utc-69';
// Local design experiment. Runs after the existing page has mounted.
await loadCopy();
const ready=()=>document.querySelector('.hero-grid');
if(!ready())await new Promise(resolve=>{const observer=new MutationObserver(()=>{if(ready()){observer.disconnect();resolve();}});observer.observe(document.getElementById('app'),{childList:true,subtree:true});});
const cats=['white','black','calico','orange-tabby','gray-tabby','blue-gray','mint','sakura'];
const hero=document.querySelector('.hero-grid');
hero.classList.add('first-view');
hero.querySelector('.poster').innerHTML=`<div class="intro-copy"><h1>{{copy:hero.title}}</h1><span class="beta-badge">{{copy:hero.beta}}</span><div class="intro-guide"><img class="intro-cat" src="assets/images/moeneko-hero-v1.png" alt="{{copy:hero.characterAlt}}"><p class="intro-tagline"><span class="nyan-prefix">{{copy:hero.speech.prefix}}</span><span class="tagline-main">{{copy:hero.speech.main}}</span></p></div><a class="scroll-cue" href="#nyacking">{{copy:hero.scrollCue}} <span>↓</span></a></div>`;
const panel=document.querySelector('.burn-panel');
const flameGif=document.createElement('img');flameGif.src='assets/images/burn-flame.gif';flameGif.alt='';flameGif.className='panel-flame-gif';flameGif.width=42;flameGif.height=63;panel.querySelector('.flame-mark').append(flameGif);
const mintInfo=document.createElement('div');mintInfo.className='panel-mint';mintInfo.innerHTML='<span>{{copy:about.dynamic.token.title}}</span><code>{{copy:about.dynamic.token.mintAddress}}</code>';panel.querySelector('.donut-stage').after(mintInfo);
const sequence=document.createElement('section');sequence.id='nyacking';sequence.className='nyack-scroll';sequence.setAttribute('aria-label',t('nyacking.accessibilityLabel'));
sequence.innerHTML=`<div class="nyack-sticky"><div class="nyack-words" aria-hidden="true"><span>{{copy:nyacking.words.first}}</span><span>{{copy:nyacking.words.middle}}</span><span>{{copy:nyacking.words.last}}</span></div><div class="scroll-progress"><i></i></div></div>`;
const parade=document.createElement('section');parade.className='cat-parade';parade.innerHTML=`<h2>{{copy:parade.title}}<span>.</span></h2><div class="parade-window"><div class="parade-track">${[0,1].map(copy=>`<div class="parade-group" ${copy?'aria-hidden="true"':''}>${cats.map(name=>`<div class="parade-cat"><img src="assets/images/parade/${name}.png" width="1448" height="1086" alt="" loading="lazy" decoding="async"></div>`).join('')}</div>`).join('')}</div></div>`;
hero.after(sequence);
document.querySelector('.masthead .brand-icon').outerHTML='<img class="brand-icon" src="assets/images/favicon-cat.png" width="40" height="40" alt="">';
document.querySelector('.masthead nav').innerHTML='<a href="#supply">{{copy:burnStatus.title}}</a><a href="#burn">{{copy:burnHistory.title}}</a><a href="#moeneko-burns">{{copy:moenekoBurns.title}}</a><a href="#projects">{{copy:relatedLinks.title}}</a><a href="#method">{{copy:about.title}}</a>';
const header=document.querySelector('.masthead'),menu=header.querySelector('nav');
menu.id='main-menu';menu.hidden=true;
const menuButton=document.createElement('button');menuButton.type='button';menuButton.className='menu-toggle';menuButton.setAttribute('aria-label','{{copy:header.menu.label}}');menuButton.setAttribute('aria-controls','main-menu');menuButton.setAttribute('aria-expanded','false');menuButton.innerHTML='<span></span><span></span><span></span>';
header.append(menuButton);
addEventListener('pageshow',()=>closeMenu());
function closeMenu(){menu.hidden=true;menuButton.setAttribute('aria-expanded','false');}
menuButton.addEventListener('click',()=>{const open=menuButton.getAttribute('aria-expanded')!=='true';menu.hidden=!open;menuButton.setAttribute('aria-expanded',String(open));});
menu.addEventListener('click',event=>{if(event.target.closest('a'))closeMenu();});
addEventListener('keydown',event=>{if(event.key==='Escape'&&!menu.hidden){closeMenu();menuButton.focus();}});
addEventListener('click',event=>{if(!header.contains(event.target))closeMenu();});
const projects=document.createElement('section');projects.id='projects';projects.className='related-projects';
projects.innerHTML='<div class="wrap"><h2>{{copy:relatedLinks.title}}</h2><p class="project-intro">{{copy:relatedLinks.description}}</p><div id="project-links" class="project-links"><p>{{copy:common.comingSoon}}</p></div></div>';
const moenekoBurns=document.createElement('section');moenekoBurns.id='moeneko-burns';moenekoBurns.className='related-projects moeneko-burns';
moenekoBurns.innerHTML='<div class="wrap"><h2>{{copy:moenekoBurns.title}}</h2><div id="moeneko-burns-content"></div></div>';
document.querySelector('.shopping').before(parade,moenekoBurns,projects);
document.querySelector('.shopping').after(document.getElementById('method'));
document.querySelector('.prototype-footer').innerHTML='<nav aria-label="{{copy:footer.label}}"><a href="https://happynap.net/privacy/">{{copy:footer.privacy}}</a><a href="https://happynap.net/ads/">{{copy:footer.advertising}}</a><a href="https://happynap.net/contact/">{{copy:footer.contact}}</a></nav><p class="copyright">{{copy:footer.copyright}}</p>';
const motion=matchMedia('(prefers-reduced-motion: reduce)');
const topButton=document.createElement('button');topButton.type='button';topButton.className='back-to-top';topButton.hidden=true;
topButton.setAttribute('aria-label','{{copy:common.backToTop.accessibilityLabel}}');
topButton.innerHTML='<span aria-hidden="true">↑</span><span>{{copy:common.backToTop.label}}</span>';document.body.append(topButton);
topButton.addEventListener('click',()=>{header.querySelector('.brand').focus({preventScroll:true});window.scrollTo({top:0,behavior:motion.matches?'instant':'smooth'});});

let scheduled=false;
function update(){scheduled=false;const rect=sequence.getBoundingClientRect();topButton.hidden=rect.bottom>0;const travel=sequence.offsetHeight-innerHeight;const progress=motion.matches?1:Math.max(0,Math.min(1,-rect.top/travel));sequence.style.setProperty('--progress',progress);sequence.querySelectorAll('.nyack-words span').forEach((word,i)=>{const step=motion.matches?1:Math.max(0,Math.min(1,(progress-i*.26)/.18));word.style.setProperty('--reveal',step);});}
function schedule(){if(!scheduled){scheduled=true;requestAnimationFrame(update);}}
addEventListener('scroll',schedule,{passive:true});addEventListener('resize',schedule);motion.addEventListener('change',schedule);update();
const observer=new IntersectionObserver(entries=>entries.forEach(e=>e.target.classList.toggle('is-visible',e.isIntersecting)),{threshold:.08});
for(const element of [parade,...document.querySelectorAll('.burn-section,.about,.shopping,.related-projects')]){element.classList.add('scroll-reveal');observer.observe(element);}


document.querySelector('.about').classList.add('paper-note');
document.querySelector('.shopping>.wrap').classList.add('paper-note');
projects.querySelector('.wrap').classList.add('paper-note');
moenekoBurns.querySelector('.wrap').classList.add('paper-note');
for(const sheet of document.querySelectorAll('.paper-note')){
 const title=sheet.querySelector('h2,h3');if(!title)continue;
 const heading=document.createElement('div');heading.className='sticker-heading';
 title.before(heading);title.classList.add('sticker-title');heading.append(title);
 const paw=document.createElement('img');paw.className='paw-scorch';paw.src='assets/images/paw-scorch.png';paw.alt='';paw.width=64;paw.height=64;paw.setAttribute('aria-hidden','true');paw.decoding='async';heading.append(paw);
}
installLanguage();

dispatchEvent(new Event('moeneko-layout-ready'));
