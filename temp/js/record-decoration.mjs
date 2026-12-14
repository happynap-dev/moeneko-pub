const defaults=['moeneko-1.png','moeneko-2.png','moeneko-3.png'];
export function normalizeRecordImageConfig(value){
 const names=value?.characters===undefined?defaults:value.characters;
 const characters=[...new Set((Array.isArray(names)?names:[]).filter(name=>typeof name==='string'&&/^[^/\\?#:\x00-\x1f]+\.(png|jpe?g|webp|gif|svg)$/i.test(name)).map(name=>name.trim()))];
 const phrases=[...new Set((Array.isArray(value?.phrases)?value.phrases:[]).filter(text=>typeof text==='string'&&text.trim()).map(text=>text.trim()))];
 return {characters,phrases};
}
export function chooseRecordDecoration(config,random=Math.random){
 if(!config.characters.length)throw Error('No burn record character images configured');
 const pick=items=>items[Math.min(items.length-1,Math.floor(random()*items.length))];
 return {character:pick(config.characters),phrase:config.phrases.length?pick(config.phrases):'',characters:config.characters};
}
export function speechLines(text,measure,width){
 const lines=[];let line='';
 for(const word of text.split(/\s+/)){
  if(!word)continue;
  const candidate=line?line+' '+word:word;
  if(measure(candidate)<=width){line=candidate;continue;}
  if(line){lines.push(line);line='';}
  for(const char of Array.from(word)){if(line&&measure(line+char)>width){lines.push(line);line='';}line+=char;}
 }
 if(line)lines.push(line);return lines;
}
