export function supportsFileShare(file,nav=navigator){
 try{return typeof nav.share==='function'&&typeof nav.canShare==='function'&&nav.canShare({files:[file]});}catch{return false;}
}
export async function deliverImage(file,{nav=navigator,download,text}={}){
 if(!supportsFileShare(file,nav)){await download(file);return 'saved';}
 try{await nav.share({files:[file],...(text?{text}: {})});return 'shared';}
 catch(error){if(error.name==='AbortError')return 'cancelled';throw error;}
}
