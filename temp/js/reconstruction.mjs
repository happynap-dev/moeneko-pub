import {issuance} from './issuance.mjs?v=utc-69';
// Also supports an older dashboard.json while the next scheduled publication catches up.
export function readSupplyReconstruction(bundle){
 const minted=BigInt(issuance.totalMintedRaw),groups=new Map(),seen=new Set(),unknown=[];
 for(const event of bundle.burns){
  if(seen.has(event.id))throw Error('Duplicate burn');seen.add(event.id);
  if(event.blockTime===null){unknown.push(event.id);continue;}
  if(!Number.isInteger(event.blockTime)||event.blockTime<issuance.initialMintBlockTime)throw Error('Invalid burn time');
  const amount=BigInt(event.rawAmount);if(amount<=0n)throw Error('Invalid burn amount');
  const group=groups.get(event.blockTime)||{amount:0n,count:0};group.amount+=amount;group.count++;groups.set(event.blockTime,group);
 }
 const points=[{blockTime:issuance.initialMintBlockTime,rawSupply:minted.toString(),cumulativeRecordedBurnedRaw:'0',sourceEventCount:0,basis:'initial-mint'}];
 let cumulative=0n;
 for(const [blockTime,group] of [...groups].sort((a,b)=>a[0]-b[0])){
  cumulative+=group.amount;if(cumulative>minted)throw Error('Burns exceed issuance');
  points.push({blockTime,rawSupply:(minted-cumulative).toString(),cumulativeRecordedBurnedRaw:cumulative.toString(),sourceEventCount:group.count,basis:'recorded-burns'});
 }
 const saved=bundle.supplyReconstruction;
 if(saved){
  if(saved.method!=='fixed-mint-minus-recorded-burns'||saved.historicalSnapshots!==false||saved.points.length!==points.length)throw Error('Invalid reconstructed series');
  for(let i=0;i<points.length;i++)for(const key of Object.keys(points[i]))if(saved.points[i][key]!==points[i][key])throw Error('Reconstructed series mismatch');
 }
 return {points,unknownTimeEventIds:unknown,quality:'recorded-history-only',historyCompletenessProven:false};
}
