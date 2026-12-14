import {timeZoneFor} from './date-time.mjs?v=utc-69';
import {t} from './copy.mjs?v=utc-69';
import {formatRaw} from './data.mjs?v=utc-69';
import {chartDomain} from './chart-model.mjs?v=utc-69';
const flameMarker=new Image();
const markerReady=new Promise(resolve=>{flameMarker.onload=()=>resolve(true);flameMarker.onerror=()=>resolve(false);flameMarker.src=new URL('../assets/images/burn-marker.png',import.meta.url).href;});
const renderRequests=new WeakMap();
export async function plot(canvas,points,{fullSupplyRange=false,log=true,markerStyle='flame',supplyPoints=[],reconstructedPoints=[],timelinePoints=[...supplyPoints,...reconstructedPoints],onSelect=()=>{}}={}){
 const request={};renderRequests.set(canvas,request);
 const loaded=markerStyle==='circle'||await markerReady;
 if(renderRequests.get(canvas)!==request)return;
 if(!loaded){onSelect(t('burnHistory.chart.states.markerUnavailable'));return;}
 const {width:w,height:h}=canvas.getBoundingClientRect(),dpr=window.devicePixelRatio||1;
 if(w<1||h<1)return;
 canvas.width=w*dpr;canvas.height=h*dpr;
 const ctx=canvas.getContext('2d');ctx.scale(dpr,dpr);ctx.clearRect(0,0,w,h);
 const en=document.documentElement.lang==='en',locale=en?'en-GB':'ja-JP';
 const domain=chartDomain(points,timelinePoints,fullSupplyRange),overlay=supplyPoints.length>0||reconstructedPoints.length>0;
 ctx.font='12px Consolas,monospace';
 canvas.setAttribute('aria-label',t('burnHistory.chart.accessibility.summary',{overlay:t(overlay?'burnHistory.chart.accessibility.overlay':'burnHistory.chart.accessibility.hidden')}));
 if(!domain){ctx.fillStyle='#756c62';ctx.fillText(t('common.states.emptyPeriod'),16,40);canvas.onpointermove=null;canvas.onclick=null;canvas.onkeydown=null;onSelect(t('common.states.emptyPeriod'));return;}
 const left=w<450?66:82,right=overlay?(w<450?84:112):18,top=34,bottom=38,pw=w-left-right,ph=h-top-bottom;
 const values=points.map(p=>Number(p.rawAmount)/1e6);
 let low=values.length?(log?Math.floor(Math.log10(Math.min(...values))):0):0;
 let high=values.length?(log?Math.ceil(Math.log10(Math.max(...values))):Math.max(...values)*1.08):1;
 if(low===high)high=low+1;
 const X=t=>left+(t-domain.min)/(domain.max-domain.min)*pw;
 const Y=v=>top+ph-((log?Math.log10(v):v)-low)/(high-low)*ph;
 const S=v=>top+ph-(v-domain.supplyMin)/(domain.supplyMax-domain.supplyMin)*ph;
 const short=v=>en?(v>=1e9?(v/1e9).toPrecision(3)+t('burnHistory.chart.units.billion'):v>=1e6?(v/1e6).toPrecision(3)+t('burnHistory.chart.units.million'):v>=1e3?(v/1e3).toPrecision(3)+t('burnHistory.chart.units.thousand'):v.toLocaleString('en-US',{maximumSignificantDigits:2})):
 v>=1e8?(v/1e8).toLocaleString('ja-JP',{maximumFractionDigits:1})+t('burnHistory.chart.units.oku'):v>=1e4?(v/1e4).toLocaleString('ja-JP',{maximumFractionDigits:1})+t('burnHistory.chart.units.man'):v>=1?v.toLocaleString('ja-JP',{maximumFractionDigits:0}):v.toFixed(6).replace(/0+$/,'');
 ctx.textBaseline='top';ctx.textAlign='left';ctx.fillStyle='#9f391f';ctx.fillText(t('burnHistory.chart.axes.burn'),left,4);
 if(overlay){ctx.textAlign='right';ctx.fillStyle='#067d83';ctx.fillText(t('burnHistory.chart.axes.supply'),w-6,4);}
 ctx.textBaseline='middle';ctx.textAlign='right';
 const step=log?Math.max(1,Math.ceil((high-low)/6)):1;
 const ticks=log?Array.from({length:Math.floor((high-low)/step)+1},(_,i)=>10**(low+i*step)):Array.from({length:5},(_,i)=>low+(high-low)*i/4);
 for(const value of ticks){const y=Y(value);ctx.beginPath();ctx.setLineDash([2,5]);ctx.strokeStyle='#d6cec2';ctx.moveTo(left,y);ctx.lineTo(w-right,y);ctx.stroke();ctx.setLineDash([]);ctx.fillStyle='#7a5144';ctx.fillText(short(value),left-8,y);}
 if(overlay){
  ctx.textAlign='left';ctx.fillStyle='#067d83';
  const unit=1e8,tickStep=Math.max(1,Math.ceil((domain.supplyMax-domain.supplyMin)/(6*unit)))*unit;
  const supplyTicks=[];for(let v=domain.supplyMin;v<=domain.supplyMax;v+=tickStep)supplyTicks.push(v);
  if(supplyTicks.at(-1)!==domain.supplyMax)supplyTicks.push(domain.supplyMax);
  for(const v of supplyTicks)ctx.fillText((v/(en?1e9:1e8)).toLocaleString(locale,{maximumFractionDigits:0})+t('burnHistory.chart.axes.supplyUnit'),w-right+7,S(v));
  ctx.strokeStyle='#067d8366';ctx.beginPath();ctx.moveTo(w-right,top);ctx.lineTo(w-right,h-bottom);ctx.stroke();
 }
 ctx.textBaseline='top';ctx.fillStyle='#746d64';
 const tickCount=w<450?2:6;
 for(let i=0;i<tickCount;i++){const t=domain.min+(domain.max-domain.min)*i/(tickCount-1);ctx.textAlign=i===0?'left':i===tickCount-1?'right':'center';ctx.fillText(new Date(t*1000).toLocaleDateString(locale,{timeZone:timeZoneFor(en?'en':'ja'),year:'numeric',month:'2-digit'}),X(t),h-bottom+12);}
 const screen=points.map((e,i)=>({x:X(e.blockTime),y:Y(values[i]),e,kind:'burn'}));
 const reconstructed=[...reconstructedPoints].sort((a,b)=>a.blockTime-b.blockTime).map(e=>({x:X(e.blockTime),y:S(Number(e.rawAmount)/1e6),e,kind:'reconstructed'}));
 const supplies=[...supplyPoints].sort((a,b)=>a.blockTime-b.blockTime).map(e=>({x:X(e.blockTime),y:S(Number(e.rawAmount)/1e6),e,kind:'supply'}));
 ctx.save();ctx.beginPath();ctx.rect(left-9,top-10,pw+18,ph+20);ctx.clip();
 if(reconstructed.length){
  ctx.save();ctx.strokeStyle='#008f95';ctx.lineWidth=2;ctx.setLineDash([]);ctx.beginPath();
  reconstructed.forEach((p,i)=>{if(i){ctx.lineTo(p.x,reconstructed[i-1].y);ctx.lineTo(p.x,p.y);}else ctx.moveTo(p.x,p.y);});
  const last=reconstructed.at(-1),observed=supplies.at(-1);
  if(observed&&observed.e.blockTime>=last.e.blockTime&&BigInt(observed.e.rawAmount)===BigInt(last.e.rawAmount))ctx.lineTo(observed.x,last.y);
  ctx.stroke();ctx.restore();
 }else if(supplies.length>1){ctx.beginPath();supplies.forEach((p,i)=>i?ctx.lineTo(p.x,p.y):ctx.moveTo(p.x,p.y));ctx.strokeStyle='#008f95';ctx.lineWidth=2;ctx.stroke();}
 // Observed snapshots remain selectable, without persistent circles or a second trace.
 // Every burn uses the same supplied flame bitmap, at the same size.
 ctx.imageSmoothingEnabled=false;
 for(const p of screen){if(markerStyle==='circle'){ctx.beginPath();ctx.arc(p.x,p.y,2.5,0,Math.PI*2);ctx.fillStyle='#bd4b28';ctx.fill();}else ctx.drawImage(flameMarker,p.x-7,p.y-7,14,14);}
 ctx.restore();
 const background=ctx.getImageData(0,0,canvas.width,canvas.height);
 let selected=null;
 const selectable=[...screen,...supplies,...reconstructed].sort((a,b)=>a.e.blockTime-b.e.blockTime);
 onSelect(t('burnHistory.chart.notes.interaction'));
 function emphasize(best){
  if(!best||best===selected)return;
  selected=best;ctx.putImageData(background,0,0);
  ctx.save();ctx.strokeStyle=best.kind!=='burn'?'#006f75':'#7b4b23';ctx.lineWidth=1;ctx.setLineDash([3,4]);ctx.beginPath();ctx.moveTo(best.x,top);ctx.lineTo(best.x,h-bottom);ctx.stroke();ctx.setLineDash([]);
  ctx.beginPath();ctx.arc(best.x,best.y,9,0,Math.PI*2);ctx.lineWidth=2.5;ctx.stroke();
  ctx.restore();
  onSelect(t('burnHistory.chart.selection.format',{kind:t(best.kind==='reconstructed'?'burnHistory.chart.selection.labels.reconstructed':best.kind==='supply'?'burnHistory.chart.selection.labels.observed':'burnHistory.chart.selection.labels.burn'),date:best.e.count>1?best.e.label:new Date(best.e.blockTime*1000).toLocaleString(locale,{timeZone:timeZoneFor(en?'en':'ja')}),amount:formatRaw(best.e.rawAmount),count:best.e.count>1?t('burnHistory.chart.selection.count',{count:best.e.count}):''}));
 }
 function select(event){const rect=canvas.getBoundingClientRect(),x=event.clientX-rect.left,y=event.clientY-rect.top;let best=null,dist=24;for(const p of selectable){const d=Math.hypot(p.x-x,p.y-y);if(d<dist){best=p;dist=d;}}emphasize(best);}
 canvas.onpointermove=select;canvas.onclick=select;
 canvas.tabIndex=0;canvas.setAttribute('aria-describedby','chart-detail');
 canvas.onkeydown=event=>{if(event.ctrlKey||event.metaKey||event.altKey||!['ArrowLeft','ArrowRight','Home','End'].includes(event.key)||!selectable.length)return;event.preventDefault();const old=selected?selectable.indexOf(selected):-1;const index=event.key==='Home'?0:event.key==='End'?selectable.length-1:Math.max(0,Math.min(selectable.length-1,old+(event.key==='ArrowRight'?1:-1)));emphasize(selectable[index]);};
}
