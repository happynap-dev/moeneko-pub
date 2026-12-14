import {t,renderCopy,currentLanguage,setLanguage} from './copy.mjs?v=utc-69';
export function installLanguage(){
 const control=document.createElement('div');control.className='language-switch';control.setAttribute('aria-label','{{copy:header.language.label}}');
 control.innerHTML='<button type="button" data-language="ja">{{copy:header.language.japanese}}</button><button type="button" data-language="en">{{copy:header.language.english}}</button>';
 document.querySelector('.masthead').append(control);
 const render=()=>{renderCopy();for(const button of control.querySelectorAll('button'))button.setAttribute('aria-pressed',String(button.dataset.language===currentLanguage()));};
 control.addEventListener('click',event=>{const value=event.target.dataset.language;if(!value)return;setLanguage(value);render();dispatchEvent(new Event('moeneko-language'));});
 render();
}
