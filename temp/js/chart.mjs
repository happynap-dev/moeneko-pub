import {currentLanguage} from './copy.mjs?v=utc-69';
import {timeZoneFor,formatDateTime} from './date-time.mjs?v=utc-69';
import {formatRaw} from './data.mjs?v=utc-69';
export function plot(canvas,points,{log=true,supply=false,onSelect=()=>{}}={}) {
  const bounds=canvas.getBoundingClientRect(),w=bounds.width,h=bounds.height,dpr=window.devicePixelRatio||1;
  if(w<1||h<1) return;
  canvas.width=w*dpr;canvas.height=h*dpr;
  const ctx=canvas.getContext('2d');ctx.scale(dpr,dpr);ctx.clearRect(0,0,w,h);
  ctx.font='11px system-ui';ctx.fillStyle='#657164';
  if(!points.length){ctx.fillText('この期間の収録データはありません。',16,40);canvas.onpointermove=null;canvas.onclick=null;return;}
  const left=w<450?68:82,right=16,top=20,bottom=36,pw=w-left-right,ph=h-top-bottom;
  const vals=points.map(e=>Number(e.rawAmount)/1e6),times=points.map(e=>e.blockTime);
  let xmin=Math.min(...times),xmax=Math.max(...times),lo,hi;
  if(xmin===xmax){xmin-=86400;xmax+=86400;}
  if(log){lo=Math.floor(Math.log10(Math.min(...vals)));hi=Math.ceil(Math.log10(Math.max(...vals)));if(hi===lo)hi++;}
  else {lo=supply?Math.min(...vals)*.999:0;hi=Math.max(...vals)*(supply?1.001:1.08);if(hi===lo)hi=lo+1;}
  const X=t=>left+(t-xmin)/(xmax-xmin)*pw,Y=v=>top+ph-(log?(Math.log10(v)-lo)/(hi-lo):(v-lo)/(hi-lo))*ph;
  const short=v=>v>=1e8?(v/1e8).toLocaleString('ja-JP',{maximumFractionDigits:2})+'億':v>=1e4?(v/1e4).toLocaleString('ja-JP',{maximumFractionDigits:1})+'万':v>=1?v.toLocaleString('ja-JP',{maximumFractionDigits:0}):v.toFixed(6).replace(/0+$/,'');
  ctx.textAlign='left';ctx.textBaseline='top';ctx.fillText('NYAN',left,0);
  ctx.textAlign='right';ctx.textBaseline='middle';
  const step=log?Math.max(1,Math.ceil((hi-lo)/7)):1;
  const ticks=log?Array.from({length:Math.floor((hi-lo)/step)+1},(_,i)=>10**(lo+i*step)):Array.from({length:5},(_,i)=>lo+(hi-lo)*i/4);
  for(const v of ticks){const y=Y(v);ctx.strokeStyle='#e1e3d7';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(left,y);ctx.lineTo(w-right,y);ctx.stroke();ctx.fillStyle='#657164';ctx.fillText(short(v),left-10,y);}
  ctx.textBaseline='top';
  const count=w<450?3:6;
  for(let i=0;i<count;i++){const t=xmin+(xmax-xmin)*i/(count-1);ctx.textAlign=i===0?'left':i===count-1?'right':'center';ctx.fillText(new Date(t*1000).toLocaleDateString(currentLanguage()==='en'?'en-GB':'ja-JP',{timeZone:timeZoneFor(currentLanguage()),year:'numeric',month:'2-digit'}),X(t),h-bottom+14);}
  const screen=points.map((e,i)=>({x:X(e.blockTime),y:Y(vals[i]),e}));
  if(supply&&screen.length>1){ctx.beginPath();screen.forEach((p,i)=>i?ctx.lineTo(p.x,p.y):ctx.moveTo(p.x,p.y));ctx.strokeStyle='#53704b';ctx.lineWidth=2;ctx.stroke();}
  for(const p of screen){ctx.beginPath();ctx.arc(p.x,p.y,supply?4:3.5,0,Math.PI*2);ctx.fillStyle=supply?'#53704b':'#e65d27b8';ctx.fill();}
  function select(event){const rect=canvas.getBoundingClientRect(),px=event.clientX-rect.left,py=event.clientY-rect.top;let best=null,dist=24;for(const p of screen){const d=Math.hypot(p.x-px,p.y-py);if(d<dist){best=p;dist=d;}}if(best)onSelect(`${best.e.label||formatDateTime(best.e.blockTime*1000,currentLanguage())} · ${formatRaw(best.e.rawAmount)} NYAN${best.e.count>1?'（'+best.e.count+'件）':''}`);}
  canvas.onpointermove=select;canvas.onclick=select;
}
