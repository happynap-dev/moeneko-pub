import {t} from './copy.mjs?v=utc-69';
let dialog,toast,toastTimer,returnFocus,restoreMenu;
if(typeof document!=='undefined')addEventListener('moeneko-language',()=>document.querySelectorAll('.sharing-help').forEach(button=>{button.title=t('sharingHelp.title');button.setAttribute('aria-label',t('sharingHelp.title'));}));
const phone=()=>matchMedia('(max-width:760px)').matches;
export function showCopyNotice(){
 if(!toast){toast=document.createElement('div');toast.className='copy-notice';toast.setAttribute('role','status');toast.setAttribute('aria-live','polite');toast.hidden=true;document.body.append(toast);}
 clearTimeout(toastTimer);toast.textContent=t('burnStatus.sharing.copied');toast.hidden=false;toastTimer=setTimeout(()=>toast.hidden=true,2000);
}
const helpIcon=kind=>{const img=document.createElement('img');img.className='sharing-help-icon';img.src='assets/images/share/'+({post:'x-post.svg?v=refined-59',copy:'image-copy.svg?v=refined-60',save:'image-share-save.svg?v=refined-60'}[kind]);img.alt='';img.width=28;img.height=28;return img;};
function instruction(body,text,fallback){
 const tokens=/「画像のコピー」|「X投稿」|「画像の共有／保存」|Copy image|Post on X|Share \/ save image/g;
 let start=0,found=false;
 for(const match of text.matchAll(tokens)){found=true;body.append(document.createTextNode(text.slice(start,match.index)));const kind=/コピー|Copy/.test(match[0])?'copy':/共有|Share/.test(match[0])?'save':'post';body.append(helpIcon(kind),document.createTextNode(match[0]));start=match.index+match[0].length;}
 if(!found&&fallback)body.append(helpIcon(fallback));body.append(document.createTextNode(text.slice(start)));
}
function helpSection(mode,key,titleKey='sharingHelp.'+key+'Title'){
 const title=document.createElement('h3'),body=document.createElement('p');title.textContent=t(titleKey);instruction(body,t('sharingHelp.'+mode+'.'+key),mode==='mobile'?'save':null);dialog.append(title,body);
}
function extraHelp(){const title=document.createElement('h3');title.textContent=t('sharingHelp.other');const body=document.createElement('p');instruction(body,t('sharingHelp.desktop.post'));const footer=dialog.querySelector('.sharing-help-footer');dialog.insertBefore(title,footer);dialog.insertBefore(body,footer);}
export function installSharingHelp(container,post,copy){
 post.classList.add('share-extra');copy.classList.add('share-extra');
 function capable(){try{return navigator.canShare?.({files:[new File([''],'probe.png',{type:'image/png'})]})&&typeof navigator.share==='function';}catch{return false;}}
 container.classList.toggle('share-native-only',Boolean(capable()));
 const help=document.createElement('button');help.type='button';help.className='sharing-help';help.textContent='?';help.setAttribute('aria-haspopup','dialog');
 const label=()=>{help.title=t('sharingHelp.title');help.setAttribute('aria-label',t('sharingHelp.title'));};label();container.append(help);
 help.addEventListener('click',()=>{
  const row=container.closest('tr'),toggle=row?.querySelector('.history-menu-toggle');
  const wasOpen=row?.classList.contains('actions-open');
  restoreMenu=()=>{if(wasOpen&&row?.isConnected&&toggle){row.classList.add('actions-open');toggle.setAttribute('aria-expanded','true');}};
  if(toggle){row.classList.remove('actions-open');toggle.setAttribute('aria-expanded','false');}
  returnFocus=help;
  if(!dialog){dialog=document.createElement('dialog');dialog.className='sharing-help-dialog';dialog.setAttribute('aria-labelledby','sharing-help-title');document.body.append(dialog);
   dialog.addEventListener('click',event=>{event.stopPropagation();if(event.target===dialog){const r=dialog.getBoundingClientRect();if(event.clientX<r.left||event.clientX>r.right||event.clientY<r.top||event.clientY>r.bottom)dialog.close();}});
   dialog.addEventListener('close',()=>{restoreMenu?.();if(returnFocus?.isConnected)returnFocus.focus();});
  }
  dialog.replaceChildren();const heading=document.createElement('h2');heading.id='sharing-help-title';heading.tabIndex=-1;heading.setAttribute('autofocus','');heading.textContent=t('sharingHelp.title');dialog.append(heading);
  const mode=phone()&&container.classList.contains('share-native-only')?'mobile':'desktop';
  for(const key of ['post','save'])helpSection(mode,key);
  if(mode==='mobile'&&container.classList.contains('show-share-extras'))extraHelp();
  const footer=document.createElement('div');footer.className='sharing-help-footer';dialog.append(footer);
  if(mode==='mobile'&&!container.classList.contains('show-share-extras')){const more=document.createElement('button');more.type='button';more.textContent=t('sharingHelp.showOther');more.addEventListener('click',event=>{event.stopPropagation();container.classList.add('show-share-extras');more.remove();extraHelp();});footer.append(more);}
  const close=document.createElement('button');close.type='button';close.className='sharing-help-close';close.textContent=t('sharingHelp.close');close.addEventListener('click',()=>dialog.close());footer.append(close);dialog.showModal();heading.focus({preventScroll:true});
 });
 return help;
}
