import {installSharingHelp,showCopyNotice} from './sharing-ui.mjs?v=share-ui-92';
import {formatDateTime,timeZoneLabel} from './date-time.mjs?v=utc-69';
import {supportsFileShare,deliverImage} from './share-delivery.mjs?v=share-text-88';
import {t,currentLanguage} from './copy.mjs?v=utc-69';
import {ratioModel} from './donut-ratio.mjs?v=utc-69';
export const PUBLIC_URL='https://happynap.net/moeneko/';
export function postUrl(text){const url=new URL('https://twitter.com/intent/tweet');url.searchParams.set('text',text);url.searchParams.set('url',PUBLIC_URL);return url.href;}

// Snapshot the live SVG, including its current fire/light decorations. Inline only
// SVG paint properties; no foreignObject, external capture service or dependency.
async function gaugeImage(){
 const live=document.getElementById('supply-donut'),clone=live.cloneNode(true);
 const originals=[live,...live.querySelectorAll('*')],copies=[clone,...clone.querySelectorAll('*')];
 const paints=['fill','fill-opacity','stroke','stroke-width','stroke-opacity','stroke-linecap','stroke-linejoin','opacity','filter','clip-path','mask','display','visibility','color'];
 originals.forEach((node,i)=>{const style=getComputedStyle(node);for(const key of paints){const value=style.getPropertyValue(key).replace(/url\(["']?[^)"']*#([^)'" ]+)["']?\)/g,'url(#$1)');copies[i].style.setProperty(key,value);}copies[i].style.setProperty('animation','none');});
 clone.setAttribute('xmlns','http://www.w3.org/2000/svg');clone.setAttribute('width','320');clone.setAttribute('height','320');
 const url=URL.createObjectURL(new Blob([new XMLSerializer().serializeToString(clone)],{type:'image/svg+xml;charset=utf-8'}));
 try{const image=new Image();image.src=url;await image.decode();return image;}finally{URL.revokeObjectURL(url);}
}
export async function createShareImage(bundle,finishAnimation){
 const model=ratioModel(bundle);if(model.kind!=='verified')throw Error('unavailable');
 finishAnimation?.();await document.fonts.ready;
 const gauge=await gaugeImage(),canvas=document.createElement('canvas');canvas.width=1200;canvas.height=1480;
 const ctx=canvas.getContext('2d');ctx.fillStyle='#f7f4ec';ctx.fillRect(0,0,1200,1480);
 ctx.fillStyle='#222228';ctx.beginPath();ctx.roundRect(40,40,1120,1400,26);ctx.fill();
 const text=(value,x,y,size,color='#fffaf0',align='left',weight=600)=>{ctx.fillStyle=color;ctx.font=`${weight} ${size}px system-ui, sans-serif`;ctx.textAlign=align;ctx.fillText(value,x,y);};
 text(t('hero.title'),90,120,42,'#d8ec97');text(t('burnStatus.title'),90,195,55);
 ctx.drawImage(gauge,260,225,680,680);
 text('BURNED',600,510,24,'#d8ec97','center');text(model.percent+'%',600,600,88,'#ffcf45','center',800);
 const node=id=>document.getElementById(id)?.textContent.trim()||'';
 text(t('about.dynamic.token.title'),600,935,23,'#d5d3da','center');text(bundle.mint,600,972,21,'#aaa8b3','center',400);
 const rows=[['totalMinted','minted-amount'],['currentSupply','current-amount'],['totalBurned','burned-amount']];
 rows.forEach(([key,id],i)=>{const y=1045+i*92;ctx.strokeStyle='#49474e';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(90,y+28);ctx.lineTo(1110,y+28);ctx.stroke();text(t('burnStatus.summary.'+key),90,y,30,'#e7e2e7');text(node(id)+' '+t('burnStatus.summary.unit'),1110,y,38,'#fffaf0','right');});
 const stamp=formatDateTime(bundle.lastUpdated,currentLanguage());
 text('LAST UPDATED / '+stamp+' '+timeZoneLabel(currentLanguage()),90,1325,23,'#c3c0ca', 'left',400);text(PUBLIC_URL,90,1382,27,'#d8ec97');
 return new Promise((resolve,reject)=>canvas.toBlob(blob=>blob?resolve(blob):reject(Error('encode')),'image/png'));
}
export function installSharing({getBundle,finishAnimation}){
 const panel=document.getElementById('supply'),box=document.createElement('div');box.className='supply-sharing';
 box.innerHTML='<div class="share-actions"><a class="share-post" target="_blank" rel="noopener noreferrer"><img src="assets/images/share/x-post.svg?v=refined-59" width="32" height="32" alt="" aria-hidden="true"></a><button type="button" data-share="copy"><img src="assets/images/share/image-copy.svg?v=refined-60" width="32" height="32" alt="" aria-hidden="true"></button><button type="button" data-share="save"><img src="assets/images/share/image-share-save.svg?v=refined-60" width="32" height="32" alt="" aria-hidden="true"></button></div><p class="share-hint"></p><p class="share-feedback" role="status" aria-live="polite"></p>';
 const column=document.createElement('div');column.className='supply-column';panel.before(column);column.append(panel,box);const anchor=box.querySelector('a'),copy=box.querySelector('[data-share="copy"]'),save=box.querySelector('[data-share="save"]'),feedback=box.querySelector('.share-feedback');
 const label=(element,key)=>{const value=t('burnStatus.sharing.'+key);element.setAttribute('aria-label',value);element.title=value;};
 installSharingHelp(box.querySelector('.share-actions'),anchor,copy);
 let prepared=null;
 const render=()=>{prepared=null;label(anchor,'post');anchor.href=postUrl(t('burnStatus.sharing.postText'));label(copy,'copy');label(save,'save');box.querySelector('.share-hint').textContent='';feedback.textContent='';};render();addEventListener('moeneko-language',render);
 function download(file){const url=URL.createObjectURL(file),link=document.createElement('a');link.href=url;link.download=file.name;link.click();setTimeout(()=>URL.revokeObjectURL(url),60000);}
 async function act(kind){
  const bundle=getBundle();if(ratioModel(bundle).kind!=='verified'){feedback.textContent=t('burnStatus.sharing.unavailable');return;}
  if(kind==='copy'&&(!isSecureContext||!navigator.clipboard?.write||!window.ClipboardItem)){feedback.textContent=t('burnStatus.sharing.unsupported');return;}
  copy.disabled=save.disabled=true;feedback.textContent=t('burnStatus.sharing.busy');
  try{
   // Start clipboard.write during the click gesture (Safari requires this).
   let outcome;
   if(kind==='copy'){
    const pending=createShareImage(bundle,finishAnimation);
    await navigator.clipboard.write([new ClipboardItem({'image/png':pending})]);outcome='copied';
   }else{
    // Reuse a prepared file when a second tap is needed for user activation.
    let file=prepared?.bundle===bundle&&prepared.locale===currentLanguage()?prepared.file:null;
    if(!file){const blob=await createShareImage(bundle,finishAnimation);file=new File([blob],'moeneko-burn-'+new Date(bundle.lastUpdated).toISOString().slice(0,10)+'.png',{type:'image/png'});}
    prepared={file,bundle,locale:currentLanguage()};
    if(supportsFileShare(file)&&navigator.userActivation?.isActive===false){label(save,'open');feedback.textContent=t('burnStatus.sharing.ready');return;}
    outcome=await deliverImage(file,{download,text:t('burnStatus.sharing.postText')+'\n'+PUBLIC_URL});prepared=null;label(save,'save');
   }
   if(outcome==='copied'){feedback.textContent='';showCopyNotice();}else feedback.textContent=t('burnStatus.sharing.'+outcome);
  }catch(error){
   if(kind==='save'&&error.name==='NotAllowedError'&&prepared){label(save,'open');feedback.textContent=t('burnStatus.sharing.ready');}
   else feedback.textContent=t('burnStatus.sharing.'+(kind==='copy'&&['NotAllowedError','SecurityError'].includes(error.name)?'unsupported':'failed'));
  }
  finally{copy.disabled=save.disabled=false;}
 }
 copy.addEventListener('click',()=>act('copy'));save.addEventListener('click',()=>act('save'));
}
