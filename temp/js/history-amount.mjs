import {formatRaw} from './data.mjs?v=utc-69';
// Integer formatting retains every significant fractional digit. Number is used
// only for the decorative bar: log1p(NYAN) / log1p(limit in NYAN).
export function amountPresentation(raw,maximum,minimum=null){
 const value=BigInt(raw),max=BigInt(maximum),formatted=formatRaw(value),[integer,fraction='']=formatted.split('.');
 let ratio=0;
 if(value>0n&&max>0n){
  const log=v=>Math.log1p(Number(v)/1e6);
  if(minimum!==null){
   const floor=BigInt(minimum);
   ratio=value<=floor ? 0.01 : value>=max ? 1 : 0.01+0.99*(log(value)-log(floor))/(log(max)-log(floor));
  }else ratio=Math.min(1,log(value)/log(max));
 }
 return {formatted,integer,fraction:fraction?'.'+fraction:'',width:ratio*100,overLimit:max>0n&&value>max};
}

// Configuration is in whole NYAN; arithmetic and displayed quantities stay exact.
export function amountBarLimitRaw(config={}){
 const value=config?.historyAmountBar?.limitNyan;
 if((typeof value==='number'&&Number.isSafeInteger(value)&&value>0)||(typeof value==='string'&&/^[1-9]\d{0,15}$/.test(value)))return BigInt(value)*1000000n;
 return 10000000n*1000000n;
}

export function amountBarFloorRaw(config={}){
 const value=config?.historyAmountBar?.floorNyan,max=amountBarLimitRaw(config);
 const valid=(typeof value==='number'&&Number.isSafeInteger(value)&&value>=0)||(typeof value==='string'&&/^(0|[1-9]\d{0,15})$/.test(value));
 const floor=valid?BigInt(value)*1000000n:10000n*1000000n;
 return floor<max?floor:(10000n*1000000n<max?10000n*1000000n:0n);
}
