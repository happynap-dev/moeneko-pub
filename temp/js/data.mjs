import {formatDateTime,startOfYearSeconds} from './date-time.mjs?v=utc-69';
export function formatRaw(raw, decimals=6) {
  const n=BigInt(raw), base=10n**BigInt(decimals), sign=n<0n?'-':'';
  const value=n<0n?-n:n;
  const fraction=(value%base).toString().padStart(decimals,'0').replace(/0+$/,'');
  return sign+(value/base).toLocaleString('en-US')+(fraction?'.'+fraction:'');
}
export function sumRaw(events) {return events.reduce((n,e)=>n+BigInt(e.rawAmount),0n).toString();}
export function jstKey(seconds,group='day',locale='ja') {
  return new Date((seconds+(locale==='en'?0:9*3600))*1000).toISOString().slice(0,group==='month'?7:10);
}
export function aggregate(events,group,locale='ja') {
  if(group==='event') return events.filter(e=>e.blockTime!==null).map(e=>({...e,count:1,label:formatDateTime(e.blockTime*1000,locale)}));
  const bins=new Map();
  for(const e of events) {
    if(e.blockTime===null) continue;
    const key=jstKey(e.blockTime,group,locale);
    const bin=bins.get(key)||{label:key,rawAmount:0n,count:0,blockTime:Date.parse(key+(group==='month'?'-01':'')+(locale==='en'?'T00:00:00Z':'T00:00:00+09:00'))/1000};
    bin.rawAmount+=BigInt(e.rawAmount);bin.count++;bins.set(key,bin);
  }
  return [...bins.values()].sort((a,b)=>a.blockTime-b.blockTime).map(e=>({...e,rawAmount:e.rawAmount.toString()}));
}
export function filterPeriod(events,period,locale='ja') {
  const times=events.filter(e=>e.blockTime!==null).map(e=>e.blockTime);
  const cutoff=period==='2026'?startOfYearSeconds(2026,locale):period==='90'&&times.length?Math.max(...times)-90*86400:-Infinity;
  return events.filter(e=>e.blockTime!==null&&e.blockTime>=cutoff);
}
export function validateBundle(d) {
  if(d.schemaVersion!==1||d.mint!=='FpECzw6x8RG4VBXfnVg3UJd8pq9CCxJUSWCKb4gebq8B'||d.decimals!==6||!Array.isArray(d.burns)||!Array.isArray(d.supplyHistory)||!d.completeness) throw Error('データ形式を確認できません');
  const ids=new Set();
  for(const e of d.burns) {
    if(!/^\d+$/.test(e.rawAmount)||BigInt(e.rawAmount)<=0n||e.decimals!==6||!['csv-only','rpc-instruction'].includes(e.verification)||!(e.blockTime===null||Number.isInteger(e.blockTime))||ids.has(e.id)) throw Error('BURNデータに不整合があります');
    ids.add(e.id);
  }
  if(sumRaw(d.burns)!==d.totalRawBurned) throw Error('BURN合計が一致しません');
  if(d.token&&(!/^\d+$/.test(d.token.rawSupply)||!Number.isInteger(d.token.supplySlot))) throw Error('供給量データに不整合があります');
  for(const s of d.supplyHistory) if(!/^\d+$/.test(s.rawSupply)||!Number.isInteger(s.blockTime)) throw Error('供給履歴データに不整合があります');
  return d;
}
