export const MINT='FpECzw6x8RG4VBXfnVg3UJd8pq9CCxJUSWCKb4gebq8B';
const raw = value => typeof value==='string' && /^\d+$/.test(value);

export function ratioModel(bundle) {
  const b=bundle?.supplyBreakdown;
  if (!b || b.dataStatus!=='verified') return {kind:'partial'};
  if(bundle.mint!==MINT || bundle.decimals!==6 || b.method!=='fixed-mint-minus-current-supply' || b.totalMintedRaw!=='100000000000000000' || !raw(b.currentSupplyRaw) || !raw(b.burnedRaw)) return {kind:'invalid'};
  const minted=BigInt(b.totalMintedRaw), supply=BigInt(b.currentSupplyRaw), burned=BigInt(b.burnedRaw);
  if(supply+burned!==minted || !Number.isInteger(b.asOfSlot) || bundle.token?.supplySlot!==b.asOfSlot || bundle.token?.rawSupply!==b.currentSupplyRaw || bundle.token?.mintAuthority!==null) return {kind:'invalid'};
  // Integer rounding to 0.01 percentage point, never Number arithmetic on raw totals.
  const basisPoints=(burned*10000n+minted/2n)/minted;
  const percent=`${basisPoints/100n}.${(basisPoints%100n).toString().padStart(2,'0')}`;
  // Only geometry uses Number. 1e-9 circle precision is sufficient for SVG coordinates.
  const fraction=Number(burned*1000000000n/minted)/1e9;
  return {kind:'verified',percent,fraction,minted:b.totalMintedRaw,supply:b.currentSupplyRaw,burned:b.burnedRaw};
}

export function arcPath(fraction,radius=116,cx=160,cy=160) {
  if(!(fraction>0 && fraction<=1)) return '';
  const top=cy-radius;
  if(fraction===1) return `M ${cx} ${top} A ${radius} ${radius} 0 1 1 ${cx} ${cy+radius} A ${radius} ${radius} 0 1 1 ${cx} ${top}`;
  const angle=fraction*Math.PI*2-Math.PI/2;
  return `M ${cx} ${top} A ${radius} ${radius} 0 ${fraction>.5?1:0} 1 ${cx+radius*Math.cos(angle)} ${cy+radius*Math.sin(angle)}`;
}
