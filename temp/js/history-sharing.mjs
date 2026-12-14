import {addressIconMap,burnAddressIcon} from './burn-address-icons.mjs?v=address-icons-93';
import {installSharingHelp,showCopyNotice} from './sharing-ui.mjs?v=share-ui-92';
import {normalizeRecordImageConfig,chooseRecordDecoration,speechLines} from './record-decoration.mjs?v=utc-69';
import {t,formatCopy,currentLanguage} from './copy.mjs?v=utc-69';
import {recordModel,recordPostUrl} from './record-model.mjs?v=utc-69';
import {deliverImage,supportsFileShare} from './share-delivery.mjs?v=share-text-88';
const cache=new Map(),variants=new Map(),artwork=new Map();
function variantFor(key,config){if(!variants.has(key))variants.set(key,chooseRecordDecoration(config));return variants.get(key);}
function loadArtwork(name){
 if(!artwork.has(name)){const image=new Image();image.src=new URL('../assets/images/burn-records/'+encodeURIComponent(name),import.meta.url).href;artwork.set(name,image.decode().then(()=>image).catch(error=>{artwork.delete(name);throw error;}));}
 return artwork.get(name);
}
export async function selectedArtwork(decoration,load=loadArtwork){
 for(const name of [decoration.character,...decoration.characters.filter(name=>name!==decoration.character)]){
  try{const image=await load(name);decoration.character=name;return image;}catch{}
 }
 throw Error('No burn record character image could be loaded');
}
function bubble(ctx,phrase){
 if(!phrase)return;
 ctx.beginPath();ctx.moveTo(778,109);ctx.bezierCurveTo(890,102,1030,104,1100,110);ctx.quadraticCurveTo(1125,113,1126,137);ctx.lineTo(1124,179);ctx.quadraticCurveTo(1123,201,1099,203);ctx.lineTo(912,205);ctx.lineTo(887,224);ctx.lineTo(890,205);ctx.lineTo(779,204);ctx.quadraticCurveTo(753,203,752,180);ctx.lineTo(751,136);ctx.quadraticCurveTo(750,111,778,109);ctx.closePath();ctx.fillStyle='#fffdf8';ctx.fill();ctx.strokeStyle='#382b22';ctx.lineWidth=3;ctx.stroke();
 let size=26,lines;
 do{ctx.font=`700 ${size}px system-ui,sans-serif`;lines=speechLines(phrase,text=>ctx.measureText(text).width,330);if(lines.length*size*1.22<=76||size<=6)break;size--;}while(true);
 ctx.fillStyle='#382b22';ctx.textAlign='center';const top=156-(lines.length-1)*size*1.22/2;lines.forEach((line,i)=>ctx.fillText(line,939,top+i*size*1.22+size*.32));ctx.textAlign='left';
}
export async function renderRecordImage(record,decoration,locale,iconSrc){
 const image=await selectedArtwork(decoration);await document.fonts.ready;
 const copy=key=>formatCopy(locale,key),canvas=document.createElement('canvas');canvas.width=1200;canvas.height=630;const ctx=canvas.getContext('2d');
 const fill=(color,x,y,w,h)=>{ctx.fillStyle=color;ctx.fillRect(x,y,w,h);};
 const text=(value,x,y,size,color='#262322',weight=500)=>{ctx.font=`${weight} ${size}px system-ui,sans-serif`;ctx.fillStyle=color;ctx.fillText(value,x,y);};
 fill('#eee9dd',0,0,1200,630);fill('#d6cdbb',29,30,1145,575);fill('#fffaf0',20,20,1145,575);
 for(let y=25;y<593;y+=5)fill('#f8f2e7',22,y,1141,1);
 ctx.fillStyle='#dccfaebe';for(const points of [[[3,57],[63,4],[83,29],[23,82]],[[1110,4],[1190,57],[1170,82],[1090,29]]]){ctx.beginPath();points.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath();ctx.fill();}
 text(copy('burnHistory.transactions.sharing.cardTitle'),65,80,32,'#262322',800);
 fill('#262322',72,115,304,70);fill('#ddf77a',65,108,304,70);ctx.save();ctx.textAlign='center';ctx.textBaseline='middle';text('BURNED!',217,143,46,'#262322',800);ctx.restore();
 if(iconSrc){
  try{
   const icon=new Image();icon.src=new URL('../'+iconSrc,import.meta.url).href;await icon.decode();
   const scale=Math.min(64/icon.width,64/icon.height),w=icon.width*scale,h=icon.height*scale;
   ctx.drawImage(icon,395+(64-w)/2,111+(64-h)/2,w,h);
  }catch{} // An unavailable optional icon must not prevent sharing.
 }
 const [integer,fraction='']=record.amount.split('.');let size=100;
 const amountWidth=()=>{ctx.font=`800 ${size}px system-ui,sans-serif`;const a=ctx.measureText(integer).width;ctx.font=`500 ${size*.8}px system-ui,sans-serif`;return a+(fraction?ctx.measureText('.'+fraction).width:0);};
 while(amountWidth()>655&&size>28)size-=2;
 text(integer,70,310,size,'#262322',800);const integerWidth=ctx.measureText(integer).width;if(fraction)text('.'+fraction,70+integerWidth,310,size*.8);
 fill('#ff6a2b',70,332,590,7);text('NYAN',70,391,40,'#d54a1b',800);
 const frameTop=decoration.phrase?235:180,frameHeight=decoration.phrase?240:276;
 fill('#d9cebb',760,frameTop+9,375,frameHeight);fill('#fffdf8',751,frameTop,375,frameHeight);
 const scale=Math.min(335/image.width,(frameHeight-30)/image.height),iw=image.width*scale,ih=image.height*scale;ctx.drawImage(image,751+(375-iw)/2,frameTop+(frameHeight-ih)/2,iw,ih);bubble(ctx,decoration.phrase);
 text(copy('burnHistory.transactions.sharing.dateLabel')+' / '+record.date+' '+record.zone,72,485,20,'#625b50');fill('#beb49f',70,517,1045,1);
 text('TX / '+record.signature.slice(0,8)+'…'+record.signature.slice(-6),70,561,21,'#625b50');
 ctx.textAlign='right';text(copy('hero.title'),1115,549,23,'#262322',800);text('happynap.net/moeneko/',1115,579,22,'#262322',600);ctx.textAlign='left';
 return new Promise((resolve,reject)=>canvas.toBlob(blob=>blob?resolve(blob):reject(Error('PNG encoding failed')),'image/png'));
}
function imageEntry(record,config,iconSrc){
 const stamp=JSON.stringify(config),locale=currentLanguage(),key=locale+':'+stamp+':'+record.key+':'+(iconSrc||'');
 if(cache.has(key)){const entry=cache.get(key);cache.delete(key);cache.set(key,entry);return entry;}
 const entry={file:null,promise:null};entry.promise=renderRecordImage(record,variantFor(stamp+':'+record.key,config),locale,iconSrc).then(blob=>{entry.file=new File([blob],`moeneko-burn-${record.signature.slice(0,12)}.png`,{type:'image/png'});return entry.file;}).catch(error=>{cache.delete(key);throw error;});
 cache.set(key,entry);while(cache.size>8)cache.delete(cache.keys().next().value);return entry;
}
export function recordImageFile(event,config={}){return imageEntry(recordModel(event,currentLanguage()),normalizeRecordImageConfig(config.burnRecordImage),burnAddressIcon(event,addressIconMap(config.burnAddressIcons))).promise;}
function download(file){const url=URL.createObjectURL(file),link=document.createElement('a');link.href=url;link.download=file.name;link.click();setTimeout(()=>URL.revokeObjectURL(url),60000);}
export function createHistorySharing(getFeedback,getConfig=()=>({})){
 let busy=false;
 return function actions(event){
  const record=recordModel(event,currentLanguage()),container=document.createElement('div');container.className='record-actions';
  const context=()=>t('burnHistory.transactions.sharing.context',record);
  const label=(element,key)=>{const name=t('burnStatus.sharing.'+key)+' / '+context();element.setAttribute('aria-label',name);element.title=name;};
  const make=(tag,key,file)=>{const element=document.createElement(tag);if(tag==='button')element.type='button';const image=document.createElement('img');image.src='assets/images/share/'+file;image.alt='';image.width=32;image.height=32;element.append(image);label(element,key);container.append(element);return element;};
  const post=make('a','post','x-post.svg?v=refined-59'),copy=make('button','copy','image-copy.svg?v=refined-60'),save=make('button','save','image-share-save.svg?v=refined-60');
  installSharingHelp(container,post,copy);
  post.href=recordPostUrl(record,t('burnHistory.transactions.sharing.postText',record));post.target='_blank';post.rel='noopener noreferrer';post.classList.add('record-post');
  const report=key=>{const feedback=getFeedback();if(key==='copied'){if(feedback)feedback.textContent='';showCopyNotice();return;}if(feedback)feedback.textContent=context()+' — '+t('burnStatus.sharing.'+key);};
  async function act(kind){
   if(busy)return;
   if(kind==='copy'&&(!isSecureContext||!navigator.clipboard?.write||!window.ClipboardItem)){report('unsupported');return;}
   busy=true;copy.disabled=save.disabled=true;report('busy');
   try{
    const config=getConfig()||{},entry=imageEntry(record,normalizeRecordImageConfig(config.burnRecordImage),burnAddressIcon(event,addressIconMap(config.burnAddressIcons)));let outcome;
    if(kind==='copy'){await navigator.clipboard.write([new ClipboardItem({'image/png':entry.promise})]);outcome='copied';}
    else{
     const file=entry.file||await entry.promise;
     if(supportsFileShare(file)&&navigator.userActivation?.isActive===false){label(save,'open');report('ready');return;}
     outcome=await deliverImage(file,{download,text:t('burnHistory.transactions.sharing.postText',record)+'\n'+record.url});label(save,'save');
    }
    report(outcome);
   }catch(error){
    if(kind==='save'&&error.name==='NotAllowedError'){label(save,'open');report('ready');}
    else report(kind==='copy'&&['NotAllowedError','SecurityError'].includes(error.name)?'unsupported':'failed');
   }finally{busy=false;copy.disabled=save.disabled=false;}
  }
  copy.addEventListener('click',()=>act('copy'));save.addEventListener('click',()=>act('save'));return container;
 };
}
