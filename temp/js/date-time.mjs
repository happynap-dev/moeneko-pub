export const timeZoneFor=locale=>locale==='en'?'UTC':'Asia/Tokyo';
export const timeZoneLabel=locale=>locale==='en'?'UTC':'JST';
export function formatDateTime(value,locale='ja'){
 return new Date(value).toLocaleString(locale==='en'?'en-GB':'ja-JP',{timeZone:timeZoneFor(locale)});
}
export function startOfYearSeconds(year,locale='ja'){
 return Date.parse(year+'-01-01T00:00:00'+(locale==='en'?'Z':'+09:00'))/1000;
}
