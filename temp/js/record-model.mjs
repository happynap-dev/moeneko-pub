import {timeZoneFor,timeZoneLabel} from './date-time.mjs?v=utc-69';
import {formatRaw} from './data.mjs?v=utc-69';
export function recordDateParts(seconds,locale='ja'){
 const fields=Object.fromEntries(new Intl.DateTimeFormat('en-CA',{timeZone:timeZoneFor(locale),year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',second:'2-digit',hourCycle:'h23'}).formatToParts(new Date(seconds*1000)).map(p=>[p.type,p.value]));
 return {day:`${fields.year}/${fields.month}/${fields.day}`,time:`${fields.hour}:${fields.minute}:${fields.second}`};
}
export function recordModel(event,locale='ja'){
 if(!event||!/^\d+$/.test(event.rawAmount)||BigInt(event.rawAmount)<=0n||event.decimals!==6||!Number.isInteger(event.blockTime)||!/^[1-9A-HJ-NP-Za-km-z]{64,90}$/.test(event.signature))throw Error('Invalid burn record');
 const {day,time}=recordDateParts(event.blockTime,locale);
 return {zone:timeZoneLabel(locale),amount:formatRaw(event.rawAmount),date:day+' '+time,url:'https://solscan.io/tx/'+event.signature,key:event.id||event.signature+':'+event.rawAmount,signature:event.signature};
}
export function recordPostUrl(record,text){const url=new URL('https://twitter.com/intent/tweet');url.searchParams.set('text',text);url.searchParams.set('url',record.url);return url.href;}
