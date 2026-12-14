import {addressIconMap,burnAddressIcon,burnCommunityProject} from './burn-address-icons.mjs?v=community-badge-98';
import {appendHtmlAd,createAdSlider} from './advertising.mjs?v=ads-87';
import {installLatestBurn} from './latest-burn.mjs?v=history-clean-112';
import {formatDateTime,timeZoneLabel,startOfYearSeconds} from './date-time.mjs?v=utc-69';
import {createHistorySharing} from './history-sharing.mjs?v=history-clean-112';
import {recordDateParts} from './record-model.mjs?v=utc-69';
import {amountPresentation,amountBarLimitRaw,amountBarFloorRaw} from './history-amount.mjs?v=floor-log-108';
import {renderContent} from './content.mjs?v=utc-69';
import {installSharing} from './share.mjs?v=share-ui-92';
import {t,renderCopy,currentLanguage} from './copy.mjs?v=utc-69';
import {readSupplyReconstruction} from './reconstruction.mjs?v=utc-69';
import {historyStatus} from './history-status.mjs?v=utc-69';
import {mount} from './donut-view.mjs?v=utc-69';
import {formatRaw,aggregate,filterPeriod,validateBundle} from './data.mjs?v=utc-69';
import {plot} from './chart-combined.mjs?v=utc-69';
const upper=mount({integrated:true});
renderContent();
const $=id=>document.getElementById(id),date=value=>formatDateTime(value*1000,currentLanguage());
let data=null,page=0,history=[],siteConfig={};
const updateLatestBurn=installLatestBurn(()=>data,()=>siteConfig);
const updateAdSlider=createAdSlider();
installSharing({getBundle:()=>data,finishAnimation:upper.finishAnimation});
let pageSize=10;
const recordActions=createHistorySharing(()=>$('record-share-feedback'),()=>siteConfig);
function set(id,value){const node=$(id);if(node)node.textContent=value;}
function safeUrl(value){try{const url=new URL(value);return url.protocol==='https:'?url.href:null;}catch{return null;}}
async function getJson(url){const response=await fetch(url,{cache:'no-cache',signal:AbortSignal.timeout(15000)});if(!response.ok)throw Error(`HTTP ${response.status}`);return response.json();}
function closeRecordMenus(){for(const row of $('history').querySelectorAll('.actions-open')){row.classList.remove('actions-open');row.querySelector('.history-menu-toggle').setAttribute('aria-expanded','false');}}
document.addEventListener('click',event=>{const open=$('history').querySelector('.actions-open');if(open&&!open.contains(event.target))closeRecordMenus();});
document.addEventListener('keydown',event=>{if(event.key!=='Escape')return;const open=$('history').querySelector('.actions-open');if(open){const toggle=open.querySelector('.history-menu-toggle');closeRecordMenus();toggle.focus();}});
let closeAddressPopup=()=>{},positionAddressPopup=()=>{};
function installAddressPopup(badge,mark,panel){
 panel.setAttribute('popover','manual');
 const hide=()=>{if(panel.matches(':popover-open'))panel.hidePopover();mark.setAttribute('aria-expanded','false');positionAddressPopup=()=>{};};
 const position=()=>{
  const anchor=mark.getBoundingClientRect(),box=panel.getBoundingClientRect(),gap=8;
  const width=document.documentElement.clientWidth,height=window.innerHeight;
  const left=Math.max(gap,Math.min(anchor.left,width-box.width-gap));
  const above=anchor.top-box.height-gap;
  const top=above>=gap?above:Math.max(gap,Math.min(anchor.bottom+gap,height-box.height-gap));
  panel.style.left=left+'px';panel.style.top=top+'px';
 };
 const show=()=>{
  closeAddressPopup();closeAddressPopup=hide;positionAddressPopup=position;
  if(!panel.matches(':popover-open'))panel.showPopover();
  mark.setAttribute('aria-expanded','true');position();
 };
 badge.addEventListener('click',event=>event.stopPropagation());
 mark.addEventListener('click',show);
 badge.addEventListener('pointerenter',event=>{if(event.pointerType==='mouse')show();});
 badge.addEventListener('focusin',()=>{if(!panel.matches(':popover-open'))show();});
 badge.addEventListener('keydown',event=>{if(event.key==='Escape'){event.stopPropagation();mark.focus();hide();}});
}
document.addEventListener('click',()=>closeAddressPopup());
window.addEventListener('resize',()=>positionAddressPopup());
document.addEventListener('scroll',event=>{if(!event.target?.closest?.('.burn-address-tooltip'))positionAddressPopup();},true);
function table(){
  closeAddressPopup();
  const body=$('history');body.replaceChildren();
  const addressIcons=addressIconMap(siteConfig.burnAddressIcons);
  const pages=Math.max(1,Math.ceil(history.length/pageSize));page=Math.max(0,Math.min(pages-1,page));
  if(!history.length){const row=body.insertRow();const cell=row.insertCell();cell.colSpan=4;cell.textContent=t('common.states.emptyPeriod');}
  for(const e of history.slice(page*pageSize,(page+1)*pageSize)){
    const row=body.insertRow(),when=row.insertCell(),partsDate=recordDateParts(e.blockTime,currentLanguage());when.className='history-time';
    const day=document.createElement('span'),clock=document.createElement('span');day.textContent=partsDate.day;clock.textContent=partsDate.time;when.append(day,document.createTextNode(' '),clock);
    const amount=row.insertCell(),parts=amountPresentation(e.rawAmount,amountBarLimitRaw(siteConfig),amountBarFloorRaw(siteConfig));amount.className='history-amount';amount.classList.toggle('is-over-limit',parts.overLimit);amount.style.setProperty('--amount-width',parts.width+'%');amount.style.setProperty('--amount-length',parts.integer.length+parts.fraction.length*.8+.5);amount.title=parts.formatted+' NYAN';
    const iconSrc=burnAddressIcon(e,addressIcons);
    if(iconSrc){
      const badge=document.createElement('span');badge.className='burn-address-badge';
      const mark=document.createElement('button');mark.type='button';mark.className='burn-address-mark';
      const entry=siteConfig.burnAddressIcons.find(item=>item.address===e.authority),label=(localized(entry?.name)||e.authority)+' BURNED!';
      mark.setAttribute('aria-label',label);mark.setAttribute('aria-expanded','false');
      const tooltip=document.createElement('span');tooltip.className='burn-address-tooltip';
      tooltip.id='burn-address-detail-'+body.rows.length;mark.setAttribute('aria-controls',tooltip.id);
      const caption=document.createElement('strong');caption.className='burn-address-caption';caption.textContent=label;tooltip.append(caption);
      const preview=document.createElement('img');preview.className='burn-address-preview';preview.src=iconSrc;preview.alt='';preview.width=48;preview.height=48;preview.decoding='async';preview.addEventListener('error',()=>preview.remove(),{once:true});tooltip.append(preview);
      const project=burnCommunityProject(entry,siteConfig.communityLinks);
      if(project){
        const heading=document.createElement('span');heading.className='burn-address-project';heading.textContent=localized(project.name);tooltip.append(heading);
        for(const item of project.links){const link=document.createElement('a');link.href=item.url;link.target='_blank';link.rel='noopener noreferrer';link.textContent=localized(item.description)||new URL(item.url).hostname;const action=document.createElement('span');action.className='burn-address-link-action';action.append(linkFlame(),link,linkFlame());tooltip.append(action);}
      }
      const icon=document.createElement('img');icon.src=iconSrc;icon.className='burn-address-icon';icon.width=36;icon.height=36;icon.alt='';icon.decoding='async';
      amount.classList.add('has-address-icon');icon.addEventListener('error',()=>{badge.remove();amount.classList.remove('has-address-icon');},{once:true});
      mark.append(icon);badge.append(mark,tooltip);amount.append(badge);
      installAddressPopup(badge,mark,tooltip);
    }
    const number=document.createElement('span');number.className='history-amount-number';number.append(document.createTextNode(parts.integer));
    if(parts.fraction){const fraction=document.createElement('span');fraction.className='history-amount-fraction';fraction.textContent=parts.fraction;number.append(fraction);}amount.append(number);
    const share=row.insertCell();share.className='history-share';if(/^[1-9A-HJ-NP-Za-km-z]{64,90}$/.test(e.signature))share.append(recordActions(e));else share.textContent='—';
    const cell=row.insertCell(),link=document.createElement('a');cell.className='history-transaction';
    if(/^[1-9A-HJ-NP-Za-km-z]{64,90}$/.test(e.signature)){link.href='https://solscan.io/tx/'+e.signature;link.target='_blank';link.rel='noopener noreferrer';link.className='transaction-icon';link.innerHTML='<span aria-hidden="true">TX</span><svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M14 3h7v7M21 3 10 14M10 3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-5"/></svg>';link.title=t('burnHistory.transactions.accessibility.transaction',{date:date(e.blockTime)});link.setAttribute('aria-label',t('burnHistory.transactions.accessibility.transaction',{date:date(e.blockTime)}));cell.append(link);}else cell.textContent=t('burnHistory.transactions.states.noLink');
    const index=body.rows.length,actionsId='record-actions-'+index,txId='record-tx-'+index;share.id=actionsId;cell.id=txId;
    const menuCell=row.insertCell();menuCell.className='history-menu';const toggle=document.createElement('button');toggle.type='button';toggle.className='history-menu-toggle';toggle.setAttribute('aria-label',t('burnHistory.transactions.controls.recordMenu')+' / '+partsDate.day+' '+partsDate.time);toggle.setAttribute('aria-expanded','false');toggle.setAttribute('aria-controls',actionsId+' '+txId);toggle.innerHTML='<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="m5 9 7 7 7-7" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';menuCell.append(toggle);
    toggle.addEventListener('click',()=>{const open=!row.classList.contains('actions-open');closeRecordMenus();row.classList.toggle('actions-open',open);toggle.setAttribute('aria-expanded',String(open));});
  }
  $('first-page').disabled=page===0;$('last-page').disabled=page+1>=pages;$('page-jump').max=String(pages);$('page-jump').value=String(page+1);
  set('page-status',t('burnHistory.transactions.pagination.summary',{count:history.length,page:page+1,pages}));$('previous').disabled=page===0;$('next').disabled=page+1>=pages;
}
function draw(){
  if(!data)return;
  const end=Math.max(...[...data.burns,...data.supplyHistory].filter(s=>s.blockTime!==null).map(s=>s.blockTime));
  const filtered=$('period').value==='90'?data.burns.filter(s=>s.blockTime!==null&&s.blockTime>=end-90*86400):filterPeriod(data.burns,$('period').value,currentLanguage()),points=aggregate(filtered,$('group').value,currentLanguage()),log=$('scale').value==='log';
  const reconstructed=readSupplyReconstruction(data).points.map(s=>({...s,rawAmount:s.rawSupply}));
  const snapshots=data.supplyHistory.map(s=>({...s,rawAmount:s.rawSupply}));
  const referenceTimes=[...data.burns,...snapshots,...reconstructed].filter(s=>s.blockTime!==null).map(s=>s.blockTime);
  const latest=Math.max(...referenceTimes);
  const cutoff=$('period').value==='2026'?startOfYearSeconds(2026,currentLanguage()):$('period').value==='90'?latest-90*86400:-Infinity;
  const visibleSupply=snapshots.filter(s=>s.blockTime>=cutoff);
  const visibleReconstructed=reconstructed.filter(s=>s.blockTime>=cutoff);
  plot($('burn-chart'),points,{fullSupplyRange:$('period').value==='all',log,markerStyle:$('marker-style').value,timelinePoints:[...visibleSupply,...visibleReconstructed],supplyPoints:$('show-supply').checked?visibleSupply:[],reconstructedPoints:$('show-supply').checked?visibleReconstructed:[],onSelect:s=>set('chart-detail',s)});
  set('supply-caption',t($('show-supply').checked?'burnHistory.chart.notes.supply':'burnHistory.chart.notes.supplyHidden'));
  set('chart-caption',t('burnHistory.chart.notes.'+($('group').value==='event'?'event':$('group').value==='day'?'day':'month'))+' '+t(log?'burnHistory.chart.notes.log':'burnHistory.chart.notes.linear'));
  history=[...filtered].sort((a,b)=>b.blockTime-a.blockTime);page=0;table();
}
function localized(value){const language=currentLanguage();return typeof value==='string'?value:value?.[language]||value?.ja||value?.en||'';}
function linkFlame(){const image=document.createElement('img');image.src='assets/images/burn-flame.gif';image.alt='';image.width=32;image.height=48;image.className='shop-flame';image.setAttribute('aria-hidden','true');return image;}
function burningButton(link){
  link.classList.add('burning-link');
  const sparks=document.createElement('span');sparks.className='link-sparks';sparks.setAttribute('aria-hidden','true');
  for(let i=0;i<6;i++){const spark=document.createElement('i');spark.style.setProperty('--spark-index',i);sparks.append(spark);}link.append(sparks);
}
function configureCommunityLinks(config){
  const container=$('project-links');if(!container)return;
  container.replaceChildren();
  for(const project of Array.isArray(config.communityLinks)?config.communityLinks:[]){
    const name=localized(project.name);if(!name)continue;
    const card=document.createElement('div');card.className='project-card';
    const title=document.createElement('h3');title.textContent=name;card.append(title);
    const summary=localized(project.description);if(summary){const paragraph=document.createElement('p');paragraph.textContent=summary;card.append(paragraph);}
    const list=document.createElement('ul');list.className='project-url-list';
    const entries=Array.isArray(project.links)?project.links:[{url:project.url,description:project.description}];
    for(const item of entries){
      if(!item||typeof item.url!=='string')continue;const url=safeUrl(item.url);if(!url)continue;
      const row=document.createElement('li'),link=document.createElement('a');link.className='project-url';link.href=url;link.target='_blank';link.rel='noopener noreferrer';
      const description=localized(item.description);link.textContent=description||url;
      const host=document.createElement('span');host.className='project-host';host.textContent=new URL(url).hostname;link.append(host);burningButton(link);row.className='community-link-action';row.append(linkFlame(),link,linkFlame());list.append(row);
    }
    if(!list.children.length)continue;card.append(list);container.append(card);
  }
  if(!container.children.length){const empty=document.createElement('p');empty.textContent=t('common.comingSoon');container.append(empty);}
}
function configureShops(config){
  const container=$('shop-links');if(!container)return;
  container.replaceChildren();let linked=0;updateAdSlider(config);
  for(const item of Array.isArray(config.shops)?config.shops:[]){
    const title=localized(item.title);if(!title)continue;
    const card=document.createElement('div');card.className='shop-card';
    const heading=document.createElement('h3');heading.textContent=title;card.append(heading);
    for(const [field,className] of [['description','shop-description']]){
      const text=localized(item[field]);if(!text)continue;
      const paragraph=document.createElement('p');paragraph.className=className;paragraph.textContent=text;card.append(paragraph);
    }
    const url=safeUrl(item.url),link=document.createElement(url?'a':'span');
    if(url){link.href=url;link.target='_blank';link.rel='sponsored noopener noreferrer';linked++;}
    link.className='shop-visit';link.textContent=url?t('shopping.visit',{title}):t('common.comingSoon');
    if(url){
      burningButton(link);
      const row=document.createElement('div');row.className='shop-action';
      const flame=()=>{const image=document.createElement('img');image.src='assets/images/burn-flame.gif';image.alt='';image.width=32;image.height=48;image.className='shop-flame';return image;};
      row.append(flame(),link,flame());card.append(row);
    }
    const hasHtml=appendHtmlAd(card,item);if(hasHtml&&!url)linked++;
    if(!url&&!hasHtml)card.append(link);
    container.append(card);
  }
  document.querySelector('.shop-note').textContent=t(linked?'shopping.advertising':'shopping.empty');
}
function configure(config){
  if(/^GTM-[A-Z0-9]+$/.test(config.gtmContainerId||'')){window.dataLayer=window.dataLayer||[];window.dataLayer.push({'gtm.start':Date.now(),event:'gtm.js'});const script=document.createElement('script');script.async=true;script.src='https://www.googletagmanager.com/gtm.js?id='+encodeURIComponent(config.gtmContainerId);document.head.append(script);}

}
function renderData(){
    updateLatestBurn();
    upper.show(data);
    const historyCheck=historyStatus(data);set('history-reconciliation',historyCheck.text);if($('history-reconciliation'))$('history-reconciliation').dataset.state=historyCheck.state;
    set('burn-total',formatRaw(data.totalRawBurned).split('.')[0]);$('burn-total').title=formatRaw(data.totalRawBurned)+' NYAN';
    set('burn-count',t('burnHistory.overview.count',{count:data.burns.length.toLocaleString(currentLanguage()==='en'?'en-GB':'ja-JP')}));
    if(data.token){set('supply-total',formatRaw(data.token.rawSupply).split('.')[0]);$('supply-total').title=formatRaw(data.token.rawSupply)+' NYAN';}
    const stamp=value=>value?formatDateTime(value,currentLanguage())+' '+timeZoneLabel(currentLanguage()):t('common.states.notObserved');
    set('load-status',data.lastUpdated?t('common.lastUpdated',{date:formatDateTime(data.lastUpdated,currentLanguage())}):t('burnHistory.overview.states.loadedCsv'));
    if(data.updateResults?.supply?.status==='failed')$('load-status').append(t('about.dynamic.operations.states.supplyFailure'));
    if(data.lastUpdated&&Date.now()-Date.parse(data.lastUpdated)>48*3600*1000)$('load-status').append(t('about.dynamic.operations.states.stale'));
    set('coverage',data.historyFrom==null||data.historyThrough==null?t('about.dynamic.dataSources.states.empty'):t('about.dynamic.dataSources.pastBurns',{from:date(data.historyFrom),through:date(data.historyThrough)}));
    const c=data.completeness.monitoring;
    set('monitoring',c?t('about.dynamic.dataSources.monitoringStart',{date:date(c.afterBlockTime)}):t('about.dynamic.dataSources.states.notStarted'));
    set('supply-update',t('about.dynamic.operations.supplyLastSuccess',{date:stamp(data.lastUpdated)}));
    set('monitoring-update',t('about.dynamic.operations.historyLastUpdate',{date:stamp(data.checkpointUpdatedAt)}));
    const overlap=c&&data.historyThrough>=c.afterBlockTime;
    if($('coverage-note'))$('coverage-note').hidden=!overlap;
    set('coverage-note',overlap?t('about.dynamic.dataSources.overlap'):'');
    draw();
}
async function start(){
  const config=await getJson('./config.json').catch(()=>({}));siteConfig=config;configure(config);configureCommunityLinks(config);renderContent(config);configureShops(config);renderCopy();
  try{
    const base=new URL(config.dataBaseUrl||'./data/',location.href);
    if(!['http:','https:'].includes(base.protocol))throw Error('データURLの設定が不正です');
    data=validateBundle(await getJson(new URL('dashboard.json',base)));
    renderData();
  }catch(error){upper.unavailable();set('supply-update',t('about.dynamic.operations.supplyLastSuccess',{date:t('common.states.notObserved')}));set('load-status',t('burnHistory.states.loadFailed'));set('burn-total',t('common.states.unavailable'));set('burn-count',t('common.states.unavailable'));set('supply-total',t('common.states.unavailable'));set('coverage',t('about.dynamic.dataSources.states.failed'));set('history-reconciliation',t('about.dynamic.operations.reconciliation.unavailable'));$('history').replaceChildren();const cell=$('history').insertRow().insertCell();cell.colSpan=4;cell.textContent=t('burnHistory.transactions.states.failed');console.error('Data loading failed',error);}
}
for(const id of ['group','period','scale','marker-style'])$(id).addEventListener('change',draw);
$('previous').addEventListener('click',()=>{page--;table();});$('next').addEventListener('click',()=>{page++;table();});
$('show-supply').addEventListener('change',()=>{const keep=page;draw();page=keep;table();});
let timer;new ResizeObserver(()=>{clearTimeout(timer);timer=setTimeout(()=>{if(data){const keep=page;draw();page=keep;table();}},100);}).observe($('burn-chart'));
$('marker-style').value=localStorage.getItem('moeneko-marker-style')==='circle'?'circle':'flame';
$('marker-style').addEventListener('change',()=>localStorage.setItem('moeneko-marker-style',$('marker-style').value));
start();

addEventListener('moeneko-language',()=>{configureCommunityLinks(siteConfig);renderContent(siteConfig);configureShops(siteConfig);if(data){const keep=page;renderData();page=keep;table();}});

addEventListener('moeneko-layout-ready',()=>{configureCommunityLinks(siteConfig);renderContent(siteConfig);configureShops(siteConfig);if(data)renderData();});

$('page-size').addEventListener('change',()=>{const first=page*pageSize;pageSize=Number($('page-size').value);page=Math.floor(first/pageSize);table();});
$('first-page').addEventListener('click',()=>{page=0;table();});
$('last-page').addEventListener('click',()=>{page=Math.max(0,Math.ceil(history.length/pageSize)-1);table();});
$('page-jump-form').addEventListener('submit',event=>{event.preventDefault();const value=Number($('page-jump').value);if(Number.isFinite(value)){page=Math.trunc(value)-1;table();}});
