export function latestRecentBurn(events,now=Date.now()){
 const cutoff=now-48*3600*1000;
 return events.reduce((latest,event)=>{
  const time=event.blockTime*1000;
  if(!Number.isInteger(event.blockTime)||time<cutoff||time>now)return latest;
  return !latest||event.blockTime>latest.blockTime?event:latest;
 },null);
}
