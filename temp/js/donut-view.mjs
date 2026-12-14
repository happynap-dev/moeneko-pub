import {formatDateTime} from './date-time.mjs?v=utc-69';
import {t,loadCopy,renderCopy,currentLanguage} from './copy.mjs?v=utc-69';
import {historyStatus} from './history-status.mjs?v=utc-69';
import {formatRaw} from './data.mjs?v=utc-69';
import {ratioModel,arcPath} from './donut-ratio.mjs?v=utc-69';
import {sectorPath,createBurnFire} from './burn-fire.mjs?v=utc-69';

await loadCopy({preview:!document.getElementById('page-content')});
const flame='M29 62C7 63-2 45 7 32c3-5 9-8 13-10-3 8 2 10 7 5C39 17 31 9 42 2c-3 12 11 14 11 25 0 5-3 8-3 11 7 0 10-6 10-10 11 23-9 35-31 34z';
function catIcon(){return '<svg viewBox="0 0 64 64" aria-hidden="true" class="brand-icon"><path fill="currentColor" d="M37 36c-8-7-6-16 4-22-2 6 3 7 6 1 3-5 2-9 5-12 0 8 9 9 7 17-1 4-5 6-5 10 5 1 8-3 8-6 5 12-1 23-13 25zM7 39 9 24q1-4 5-1l9 7q5-2 10 0l8-7q4-3 5 2l3 14c10 14 3 23-20 23S-1 53 7 39z"/></svg>';}
function flameIcon(){return `<svg viewBox="0 0 64 64" aria-hidden="true"><path fill="currentColor" d="${flame}"/></svg>`;}
function exact(raw){return raw==null?t('common.states.unconfirmed'):t('common.nyanAmount',{amount:formatRaw(raw)});}
function oku(raw){if(raw==null)return t('common.states.unconfirmed');const unit=currentLanguage()==='en'?1000000000000000n:100000000000000n,rounded=(BigInt(raw)*1000n+unit/2n)/unit;return `${rounded/1000n}.${(rounded%1000n).toString().padStart(3,'0')}`;}

export function mount({sample=false,integrated=false}={}) {
  const root=document.getElementById('app');
  root.innerHTML=`
    <a class="skip" href="#supply">{{copy:header.skip}}</a>
    <div class="prototype-bar"><div class="page-width"><span>${integrated?'':sample?t('preview.bannerSample'):t('preview.bannerLive')}</span><a href="${sample?'index.html':'sample.html'}">${integrated?'':sample?t('preview.showLive'):t('preview.showSample')}</a></div></div>
    <header class="page-width masthead"><a class="brand" href="index.html">${catIcon()}<span>{{copy:hero.title}}</span></a><nav aria-label="{{copy:header.menu.navigationLabel}}"><a href="#supply">{{copy:burnStatus.title}}</a><a href="../#burn">{{copy:burnHistory.title}}</a><a href="#method">{{copy:preview.about.title}}</a></nav></header>
    <main>
      <div class="hero-grid page-width">
        <section class="poster" aria-labelledby="hero-title"><h1 id="hero-title">{{copy:preview.hero.lets}}<br><span>{{copy:nyacking.words.middle}}</span><br>{{copy:nyacking.words.last}}</h1><div class="mascot-row"><div class="poster-note"><p class="english-sub">{{copy:preview.hero.always}}<br>{{copy:preview.hero.feeling}}<span>.</span></p></div><figure class="mascot"><img src="${new URL('../assets/images/moeneko-hero-v1.png',import.meta.url).href}" width="1536" height="1024" alt="{{copy:preview.hero.alt}}" fetchpriority="high" decoding="async"></figure></div></section>
        <section class="burn-panel" id="supply" aria-labelledby="supply-title"><div class="panel-heading"><div><h2 id="supply-title">{{copy:burnStatus.title}}</h2></div><span class="flame-mark">${flameIcon()}</span></div><p id="data-state" class="data-state" role="status">{{copy:burnStatus.states.loading}}</p>
          <div class="donut-stage"><svg id="supply-donut" class="donut" viewBox="0 0 320 320" role="img" aria-labelledby="donut-title donut-description"><title id="donut-title">{{copy:burnStatus.donut.title}}</title><desc id="donut-description">{{copy:burnStatus.donut.description}}</desc><defs><linearGradient id="life-gradient" gradientUnits="userSpaceOnUse" x1="125" y1="20" x2="45" y2="290"><stop stop-color="#247df4"/><stop offset=".48" stop-color="#17c9ce"/><stop offset="1" stop-color="#3bc6ce"/></linearGradient><clipPath id="life-sector"><path id="life-sector-shape"/></clipPath><linearGradient id="burn-gradient" x1="0" y1="1" x2=".8" y2="0"><stop offset="0" stop-color="#ffce45"/><stop offset=".48" stop-color="#ff7824"/><stop offset="1" stop-color="#ff4735"/></linearGradient><radialGradient id="fire-skin-gradient" gradientUnits="userSpaceOnUse" cx="160" cy="160" r="157"><stop offset=".80" stop-color="#fff1a0"/><stop offset=".85" stop-color="#ffce35"/><stop offset=".92" stop-color="#ff6a19"/><stop offset="1" stop-color="#ff341c" stop-opacity=".12"/></radialGradient><filter id="heat-glow" x="-25%" y="-25%" width="150%" height="150%" color-interpolation-filters="sRGB"><feGaussianBlur stdDeviation="7"/></filter><filter id="heat-soften" x="-12%" y="-12%" width="124%" height="124%"><feGaussianBlur stdDeviation=".65"/></filter><clipPath id="burn-sector"><path id="burn-sector-shape"/></clipPath><mask id="outside-gauge" maskUnits="userSpaceOnUse" x="0" y="0" width="320" height="320"><rect width="320" height="320" fill="white"/><circle cx="160" cy="160" r="130" fill="black"/></mask></defs><circle class="outer-guide" cx="160" cy="160" r="151"/><circle id="supply-track" class="supply-track" cx="160" cy="160" r="116"/><g class="life-decoration" aria-hidden="true" pointer-events="none"><path id="life-heat-halo" class="life-halo" fill="none"/><g clip-path="url(#life-sector)"><circle class="life-body" cx="160" cy="160" r="116"/><circle class="life-edge" cx="160" cy="160" r="130"/><g id="life-lights"></g></g></g><g id="fire-decoration" class="fire-decoration" aria-hidden="true" pointer-events="none"><path id="burn-heat-halo" fill="none" stroke="url(#burn-gradient)" stroke-width="45" filter="url(#heat-glow)"/><g clip-path="url(#burn-sector)"><g mask="url(#outside-gauge)"><path id="fire-mantle" fill="url(#fire-skin-gradient)" filter="url(#heat-soften)"/><path id="fire-core" fill="url(#fire-skin-gradient)" opacity=".85"/></g></g></g><path id="burn-arc" class="burn-arc" fill="none" stroke="url(#burn-gradient)" stroke-width="31" stroke-linecap="butt"/><path id="burn-hot-edge" class="burn-hot-edge" fill="none" stroke="#ffde73" stroke-width="2.3" stroke-linecap="butt" aria-hidden="true" pointer-events="none"/></svg><div class="donut-center"><span id="ratio-kicker" class="ratio-kicker">{{copy:burnStatus.donut.checkingKicker}}</span><p id="ratio-number" class="ratio-number is-pending">{{copy:burnStatus.states.checking}}</p></div></div>
          <div class="legend"><span><i class="legend-supply" aria-hidden="true"></i>{{copy:burnStatus.summary.currentSupply}}</span><span><i class="legend-burn" aria-hidden="true"></i>{{copy:burnStatus.summary.totalBurned}}</span></div>
          <dl class="supply-stats"><div><dt>{{copy:burnStatus.summary.totalMinted}}</dt><dd><span id="minted-amount">1000</span><small>{{copy:burnStatus.summary.unit}}</small></dd></div><div><dt>{{copy:burnStatus.summary.currentSupply}}</dt><dd><span id="current-amount">—</span><small>{{copy:burnStatus.summary.unit}}</small></dd></div><div><dt id="burned-label">{{copy:burnStatus.summary.totalBurned}}</dt><dd><span id="burned-amount">—</span><small>{{copy:burnStatus.summary.unit}}</small></dd></div></dl>
          <details class="exact-values"><summary>{{copy:burnStatus.exact.title}}</summary><p id="exact-minted">{{copy:preview.supply.initialMinted}}</p><p id="exact-supply">{{copy:preview.supply.initialSupply}}</p><p id="exact-burned">{{copy:preview.supply.initialBurned}}</p></details><p id="last-updated" class="last-updated">{{copy:burnStatus.states.noObservation}}</p><p id="ratio-subtitle" class="ratio-explanation">{{copy:burnStatus.states.checkingHistory}}</p><p id="panel-footnote" class="panel-footnote">{{copy:preview.supply.explanation}}</p><p id="history-check" class="history-check" role="status"></p>
        </section>
      </div>
      <section id="method" class="method page-width"><div class="method-heading"><span class="small-fire">${flameIcon()}</span><h2>{{copy:preview.about.title}}</h2></div><div class="method-copy"><p>{{copy:preview.about.definition}}<br>{{copy:preview.about.exclusions}}</p><p id="coverage-note">{{copy:preview.about.loading}}</p></div><a class="history-link" href="../#burn">{{copy:preview.about.history}}</a></section>
    </main><footer class="page-width prototype-footer"><span>{{copy:preview.brand}}</span><p>{{copy:preview.footer}}</p></footer>`;
  if(integrated){
    root.innerHTML=root.innerHTML.replace(/\{\{copy:preview\.[\w.]+\}\}/g,'');
    root.querySelector('.prototype-bar').remove();
    root.querySelector('.brand').href='./';
    root.querySelector('a[href="../#burn"]').href='#burn';
    const content=document.getElementById('page-content').content.cloneNode(true);
    root.querySelector('#method').replaceWith(content);
    root.querySelector('.prototype-footer p').textContent=t('shopping.advertisingNotice');
  }
  const get=id=>document.getElementById(id),set=(id,value)=>get(id).textContent=value;
  const fire=createBurnFire(get('supply-donut'));
  // Match the burn halo: a butt-ended arc softened by the shared blur.
  function fadeSupplyGlow(fraction){
    const angle=-Math.PI/2+fraction*Math.PI*2;
    const path=fraction===0?arcPath(1):fraction===1?'':`M ${160+116*Math.cos(angle)} ${160+116*Math.sin(angle)} A 116 116 0 ${1-fraction>.5?1:0} 1 160 44`;
    get('life-heat-halo').setAttribute('d',path);
  }
  const motion=window.matchMedia('(prefers-reduced-motion: reduce)');
  let countFrame=0,countStarted=false,finishCount=null;
  function stopCount(){if(countFrame)cancelAnimationFrame(countFrame);countFrame=0;finishCount=null;}
  function paintCount(model,burned){
    const minted=BigInt(model.minted),amount=BigInt(burned),fraction=Number(amount*1000000000n/minted)/1e9;
    const points=(amount*10000n+minted/2n)/minted;
    get('ratio-number').innerHTML=`${points/100n}.${(points%100n).toString().padStart(2,'0')}<small>%</small>`;
    set('current-amount',oku(minted-amount));set('burned-amount',oku(amount));
    fire.setFraction(fraction);fadeSupplyGlow(fraction);
    get('life-sector-shape').setAttribute('d',sectorPath(1-fraction));
    get('life-sector-shape').setAttribute('transform',`rotate(${fraction*360} 160 160)`);
    get('burn-arc').setAttribute('d',arcPath(fraction));
    get('burn-heat-halo').setAttribute('d',arcPath(fraction));
    get('burn-hot-edge').setAttribute('d',arcPath(fraction,130));
  }
  function countTo(model){
    stopCount();
    if(countStarted||motion.matches){countStarted=true;paintCount(model,model.burned);return;}
    countStarted=true;paintCount(model,0n);
    const start=performance.now(),duration=2200;
    finishCount=()=>{stopCount();paintCount(model,model.burned);};
    function tick(now){
      const progress=Math.min(1,(now-start)/duration),eased=1-(1-progress)**3;
      if(progress===1){finishCount();return;}
      paintCount(model,BigInt(model.burned)*BigInt(Math.round(eased*1000000))/1000000n);
      countFrame=requestAnimationFrame(tick);
    }
    countFrame=requestAnimationFrame(tick);
  }
  function applyMotion(){fire.setPaused(motion.matches);if(motion.matches)finishCount?.();}
  motion.addEventListener('change',applyMotion);applyMotion();
  function clearArcs(){for(const id of ['burn-arc','burn-heat-halo','burn-hot-edge','life-sector-shape','life-heat-halo'])get(id).setAttribute('d','');}
  function show(bundle){
    stopCount();clearArcs();
    const model=ratioModel(bundle),complete=model.kind==='verified';
    fire.setFraction(complete?model.fraction:0);
    get('ratio-number').classList.toggle('is-pending',!complete);
    root.dataset.mode=sample?'sample':'live';root.dataset.ratioState=model.kind;
    get('data-state').hidden=integrated&&complete&&bundle.updateResults?.supply?.status!=='failed';
    get('panel-footnote').hidden=integrated;get('history-check').hidden=integrated;
    const supplied=bundle.token?.rawSupply??null,burned=complete?model.burned:null;
    set('current-amount',oku(supplied));set('burned-amount',oku(burned));
    set('exact-supply',t('burnStatus.exact.currentSupply',{amount:exact(supplied)}));set('exact-burned',t('burnStatus.exact.totalBurned',{amount:exact(burned)}));
    if(complete){
      set('minted-amount',oku(model.minted).replace(/\.000$/,''));set('exact-minted',t('burnStatus.exact.totalMinted',{amount:exact(model.minted)}));
      set('ratio-kicker',t('burnStatus.donut.kicker'));get('ratio-number').classList.remove('is-pending');get('ratio-number').innerHTML=`${model.percent}<small>%</small>`;
      set('ratio-subtitle',sample?t('preview.supply.sampleSubtitle'):t('burnStatus.donut.subtitle'));
      get('burned-label').innerHTML=t('burnStatus.summary.totalBurned');
      get('life-sector-shape').setAttribute('d',sectorPath(1-model.fraction));
      get('life-sector-shape').setAttribute('transform',`rotate(${model.fraction*360} 160 160)`);
      get('burn-arc').setAttribute('d',arcPath(model.fraction));
      get('burn-heat-halo').setAttribute('d',arcPath(model.fraction));
      get('burn-hot-edge').setAttribute('d',arcPath(model.fraction,130));
      countTo(model);
      set('donut-description',t('burnStatus.donut.observedDescription',{sample:sample?t('preview.supply.samplePrefix'):'',percent:model.percent}));
      set('data-state',integrated?'':sample?t('preview.supply.sampleState'):t('preview.supply.calculated'));
      set('panel-footnote',integrated?'':sample?t('preview.supply.sampleFootnote'):t('preview.supply.fixedIssuance'));
    }else if(model.kind==='invalid'){
      set('ratio-number',t('common.states.unverified'));set('ratio-subtitle',t('burnStatus.states.inconsistent'));set('data-state',t('common.states.review'));
    }else{
      set('ratio-number',t('common.states.pending'));set('data-state',t('burnStatus.states.noSupply'));set('ratio-subtitle',t('burnStatus.states.awaitingSupply'));set('donut-description',t('burnStatus.states.hiddenRatio'));
    }
    if(bundle.updateResults?.supply?.status==='failed')set('data-state',t('burnStatus.states.retained'));
    const history=historyStatus(bundle);set('history-check',history.text);get('history-check').dataset.state=history.state;
    if(!integrated)set('coverage-note',sample?t('preview.supply.sampleScope'):t('preview.supply.scope',{count:bundle.completeness?.csvRows??0}));
    if(sample){set('last-updated',t('preview.supply.sampleUpdated'));}
    else if(bundle.lastUpdated){
      const stamp=new Date(bundle.lastUpdated),old=Date.now()-stamp.getTime()>48*3600*1000;
      set('last-updated',t('common.lastUpdated',{date:formatDateTime(stamp,currentLanguage())})+(old?t('burnStatus.states.stale'):''));
    }
  }
  function unavailable(){stopCount();get('data-state').hidden=false;clearArcs();fire.setFraction(0);set('history-check',t('about.dynamic.operations.reconciliation.unavailable'));root.dataset.ratioState='unavailable';set('data-state',t('common.states.dataUnavailable'));set('ratio-number',t('common.states.unavailable'));set('ratio-subtitle',t('common.states.retry'));set('current-amount',t('common.states.notObserved'));set('burned-amount',t('common.states.notObserved'));if(!integrated)set('coverage-note',t('preview.supply.unavailableScope'));}
  renderCopy();
  get('ratio-number').classList.remove('is-pending');
  get('ratio-number').innerHTML='0<small>%</small>';
  set('current-amount',oku('100000000000000000').replace(/\.000$/,''));set('burned-amount','0');
  return {show,unavailable,finishAnimation:()=>finishCount?.()};
}
