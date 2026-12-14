export function supplyAxisBounds(supply){
 const unit=100000000000000n; // 1億 NYAN in raw units (6 decimals).
 const values=supply.map(p=>BigInt(p.rawAmount));
 const low=values.reduce((a,b)=>a<b?a:b,values[0]??0n);
 const high=values.reduce((a,b)=>a>b?a:b,values[0]??0n);
 let min=low/unit*unit,max=(high+unit-1n)/unit*unit;
 // A constant value on a boundary still needs a non-zero drawing range.
 if(min===max){if(min>0n)min-=unit;else max+=unit;}
 return {supplyMin:Number(min)/1e6,supplyMax:Number(max)/1e6};
}

export function chartDomain(burns,supply,fullSupplyRange=false){
 const times=[...burns,...supply].map(p=>p.blockTime).filter(Number.isFinite);
 if(!times.length)return null;
 let min=Math.min(...times),max=Math.max(...times);
 if(min===max){min-=86400;max+=86400;}
 return {min,max,...(fullSupplyRange?{supplyMin:0,supplyMax:100000000000}:supplyAxisBounds(supply))};
}
