// Continuous flame skin on the outside of the gauge. No repeated icon sprites.
const TAU=Math.PI*2;
const point=(radius,angle)=>`${(160+radius*Math.cos(angle)).toFixed(3)} ${(160+radius*Math.sin(angle)).toFixed(3)}`;

export function sectorPath(fraction) {
  if(!(fraction>0&&fraction<=1))return '';
  if(fraction===1)return 'M 160 0 A 160 160 0 1 1 160 320 A 160 160 0 1 1 160 0 Z';
  return `M 160 160 L 160 0 A 160 160 0 ${fraction>.5?1:0} 1 ${point(160,-Math.PI/2+fraction*TAU)} Z`;
}

export function flameSkin(fraction,time=0,layer=0) {
  if(!(fraction>0&&fraction<=1))return '';
  const steps=Math.max(8,Math.ceil(fraction*190)),start=-Math.PI/2;
  const contour=[];
  for(let i=0;i<=steps;i++) {
    const u=i/steps,a=start+u*fraction*TAU;
    const envelope=fraction===1?1:Math.sin(Math.PI*u)**.55;
    // Several travelling frequencies form a connected, non-repeating heat edge.
    const wave=Math.sin(a*9-time*2.1+layer*.8)*.44
      +Math.sin(a*17+time*1.45+Math.sin(a*3-time*.7))*.28
      +Math.sin(a*29-time*3.15+layer)*.16
      +Math.sin(a*5+time*.6)*.12;
    const rise=(4+Math.max(0,wave+.27)**1.6*(layer===0?19:12))*envelope;
    contour.push(point(130+rise,a+Math.sin(a*13-time*1.7)*.012*envelope));
  }
  const base=[];
  for(let i=steps;i>=0;i--)base.push(point(129,start+i/steps*fraction*TAU));
  return `M ${contour.join(' L ')} L ${base.join(' L ')} Z`;
}

export function createBurnFire(svg) {
  const mantle=svg.querySelector('#fire-mantle'),core=svg.querySelector('#fire-core');
  const sector=svg.querySelector('#burn-sector-shape'),group=svg.querySelector('#fire-decoration');
  const lightGroup=svg.querySelector('#life-lights');
  // Seeded positions stay fixed. Only the glow size and brightness breathe.
  const noise=n=>{const v=Math.sin(n*127.1+311.7)*43758.5453;return v-Math.floor(v);};
  const lights=Array.from({length:22},(_,i)=>{
    const node=document.createElementNS('http://www.w3.org/2000/svg','g');
    const halo=document.createElementNS('http://www.w3.org/2000/svg','circle');
    const core=document.createElementNS('http://www.w3.org/2000/svg','circle');
    halo.setAttribute('class','life-light-halo');core.setAttribute('class','life-light-core');
    const a=noise(i+1)*TAU,r=108+noise(i+41)*16;
    for(const el of [halo,core]){el.setAttribute('cx',160+Math.cos(a)*r);el.setAttribute('cy',160+Math.sin(a)*r);}
    node.append(halo,core);lightGroup.append(node);
    return {node,halo,core,period:2.5+noise(i+81)*4.5,phase:noise(i+121),size:1.4+noise(i+161)*3.1,index:i};
  });
  // Separate from the angular clip: embers leave the gauge and rise vertically.
  const embers=document.createElementNS('http://www.w3.org/2000/svg','g');
  embers.setAttribute('aria-hidden','true');
  embers.setAttribute('pointer-events','none');
  embers.id='burn-embers';
  svg.append(embers);
  const particles=Array.from({length:28},(_,i)=>{
    const el=document.createElementNS('http://www.w3.org/2000/svg','path');
    el.setAttribute('fill','none');el.setAttribute('stroke',i%3?'#ffb53d':'#fff1a0');
    el.setAttribute('stroke-linecap','round');
    el.setAttribute('stroke-width',i%5===0?'2.3':'1.5');
    embers.append(el);return el;
  });
  let fraction=0,paused=false,visible=true,raf=0,elapsed=0,last=0,disposed=false;
  function draw(time){
    mantle.setAttribute('d',flameSkin(fraction,time,0));core.setAttribute('d',flameSkin(fraction,time*.93+1.4,1));
    lights.forEach(light=>{
      const progress=time/light.period+light.phase,cycle=Math.floor(progress),age=progress-cycle;
      const pulse=age<.7?Math.sin(Math.PI*age/.7)**2:0;
      const strength=.35+noise(light.index+cycle*29+201)*.65;
      const size=light.size*(.4+.6*pulse)*(.7+noise(light.index+cycle*37+301)*.6);
      light.halo.setAttribute('r',size.toFixed(2));
      light.core.setAttribute('r',(size*.3).toFixed(2));
      light.node.setAttribute('opacity',(pulse*strength*.65).toFixed(3));
    });
    particles.forEach((el,i)=>{
      const life=.85+(i* .371%1)*.95;
      const age=(time/life+i*.61803398875)%1;
      const cycle=Math.floor(time/life+i*.61803398875);
      const u=.025+((i*.381966+cycle*.173)%1)*.95;
      const angle=-Math.PI/2+u*fraction*TAU;
      const outward=Math.cos(angle);
      const x=160+Math.cos(angle)*137+outward*age*18+Math.sin(age*5+i)*age*5;
      const y=160+Math.sin(angle)*137-age*(48+(i*13%45));
      // Keep the numeral and remaining-supply arc clear; fade softly above the SVG edge.
      const clear=Math.hypot(x-160,y-160)>134;
      const opacity=fraction>0&&clear?Math.sin(Math.PI*age)**.7*Math.min(1,Math.max(0,(y+24)/26))*.9:0;
      el.setAttribute('d',`M ${x.toFixed(2)} ${y.toFixed(2)} l ${(outward*age*2).toFixed(2)} ${(-1.7-age*(i%3+2)).toFixed(2)}`);
      el.setAttribute('opacity',opacity.toFixed(3));
    });
  }
  function tick(stamp){
    raf=0;
    if(disposed||paused||!visible||document.hidden||fraction<=0){last=0;return;}
    if(!last)last=stamp;
    const delta=stamp-last;
    if(delta>=1000/30){elapsed+=Math.min(delta,80)/1000;draw(elapsed);last=stamp;}
    raf=requestAnimationFrame(tick);
  }
  function schedule(){if(!disposed&&!paused&&visible&&!document.hidden&&fraction>0&&!raf)raf=requestAnimationFrame(tick);}
  function stop(){if(raf)cancelAnimationFrame(raf);raf=0;last=0;}
  const observer=new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;visible?schedule():stop();},{rootMargin:'80px'});
  observer.observe(svg);
  const visibility=()=>document.hidden?stop():schedule();
  document.addEventListener('visibilitychange',visibility);
  return {
    setFraction(value){fraction=value;sector.setAttribute('d',sectorPath(value));group.hidden=!(value>0);group.style.display=value>0?'':'none';draw(elapsed);value>0?schedule():stop();},
    setPaused(value){paused=value;group.classList.toggle('is-still',value);value?stop():schedule();},
    dispose(){disposed=true;stop();observer.disconnect();document.removeEventListener('visibilitychange',visibility);},
  };
}
