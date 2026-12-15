/* Edit mode for GLCBS editors. Turned on with ?edit at the end of any page
   address (remembered on this device), off with ?edit=off or the Turn off button.
   site.js loads this file only when edit mode is on, so visitors never get it.
   Each element with data-cms="entry:field,field" gets an Edit button that opens
   that entry in Pages CMS and names the boxes to change. Entry and box names
   come from .pages.yml through /assets/cms.json. */
(function(){
if(document.getElementById('cms-bar'))return;
var css='.cms-t{position:relative;outline:2px dashed #C9831F;outline-offset:-2px}'+
'.cms-w{position:absolute;top:8px;right:8px;z-index:30;display:flex;flex-direction:column;align-items:flex-end;gap:6px;max-width:min(320px,calc(100% - 16px))}'+
'.cms-w a.cms-e{display:block;background:#FFFDF7;color:#1F2A2A;border:2px solid #C9831F;border-radius:10px;padding:6px 12px;font:600 15px/1.3 "Public Sans",system-ui,sans-serif;text-decoration:none;box-shadow:0 2px 10px rgba(0,0,0,.25);text-align:left}'+
'.cms-w a.cms-e:hover{background:#FCEFD6}.cms-w a.cms-e:focus-visible{outline:3px solid #1F2A2A;outline-offset:2px}'+
'.cms-w a.cms-e small{display:block;font-weight:400;font-size:13px;color:#4B5A57;margin-top:2px}'+
'#cms-bar{position:fixed;left:0;right:0;bottom:0;z-index:200;background:#1F2A2A;color:#fff;font:15px/1.45 "Public Sans",system-ui,sans-serif;padding:10px 16px;display:flex;flex-wrap:wrap;gap:8px 16px;align-items:center;justify-content:center;box-shadow:0 -2px 12px rgba(0,0,0,.3)}'+
'#cms-bar p{margin:0;max-width:760px}#cms-bar b{color:#F4C77B}'+
'#cms-bar button{font:600 15px "Public Sans",system-ui,sans-serif;background:#F4C77B;color:#1F2A2A;border:0;border-radius:8px;padding:7px 14px;cursor:pointer}'+
'#cms-bar button:focus-visible{outline:3px solid #fff;outline-offset:2px}'+
'body.cms-on{padding-bottom:96px}';
var st=document.createElement('style');st.textContent=css;document.head.appendChild(st);
document.body.classList.add('cms-on');
var bar=document.createElement('div');bar.id='cms-bar';bar.setAttribute('role','region');bar.setAttribute('aria-label','Edit mode');
bar.innerHTML='<p><b>Edit mode is on.</b> Each Edit button opens that wording in Pages CMS in a new tab. Sign in with your @glcbs.org Google account, change the box it names and press Save. This page shows the change about a minute later. Text with no Edit button is part of the page design: ask Nicolas.</p><button type="button" id="cms-off">Turn off edit mode</button>';
document.body.appendChild(bar);
document.getElementById('cms-off').addEventListener('click',function(){try{localStorage.removeItem('glcbs-edit')}catch(e){}
var u=new URL(location.href);u.searchParams.delete('edit');location.replace(u.pathname+u.search+u.hash)});
fetch('/assets/cms.json',{cache:'no-cache'}).then(function(r){return r.json()}).then(function(m){
document.querySelectorAll('[data-cms]').forEach(function(el){
var w=document.createElement('div');w.className='cms-w';
el.getAttribute('data-cms').trim().split(/\s+/).forEach(function(part){
var bits=part.split(':'),name=bits[0],en=m.entries[name];if(!en)return;
var boxes=(bits[1]?bits[1].split(','):[]).map(function(f){return en.fields[f]||f});
var item=el.getAttribute('data-cms-item');
var a=document.createElement('a');a.className='cms-e';a.href=m.base+encodeURIComponent(name);a.target='_blank';a.rel='noopener';
a.textContent='Edit: '+en.label;
var s=document.createElement('small');
if(item||boxes.length)s.textContent=(item?'In the '+item+' entry':'Change')+(boxes.length?': '+boxes.join(', '):'');
if(s.textContent)a.appendChild(s);
a.setAttribute('aria-label','Edit in Pages CMS, opens in a new tab: '+en.label+(s.textContent?'. '+s.textContent:''));
w.appendChild(a)});
if(w.children.length){el.classList.add('cms-t');el.insertBefore(w,el.firstChild)}
})}).catch(function(){bar.querySelector('p').insertAdjacentHTML('beforeend',' <b>The Edit buttons could not load. Reload the page to try again.</b>')});
})();
