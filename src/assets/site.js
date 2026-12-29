(function(){
/* edit mode for editors: ?edit turns it on (remembered on this device), ?edit=off turns it off. Visitors never load edit.js. */
try{var eq=location.search,eon=localStorage.getItem('glcbs-edit')==='1';if(/[?&]edit=off(&|$)/.test(eq)){localStorage.removeItem('glcbs-edit');eon=false}else if(/[?&]edit(=[^&]*)?(&|$)/.test(eq)){localStorage.setItem('glcbs-edit','1');eon=true}
if(eon){var es=document.createElement('script'),ev=document.currentScript&&document.currentScript.src.split('?')[1];es.src='/assets/edit.js'+(ev?'?'+ev:'');document.body.appendChild(es)}}catch(e){}
var b=document.getElementById('mt'),n=document.getElementById('nav');
if(b)b.addEventListener('click',function(){var o=n.classList.toggle('open');b.setAttribute('aria-expanded',o)});
/* phone menu: a tap outside it, or on one of its links, closes it */
if(b)document.addEventListener('click',function(e){if(n.classList.contains('open')&&!n.contains(e.target)&&!b.contains(e.target)){n.classList.remove('open');b.setAttribute('aria-expanded','false')}});
if(n)n.addEventListener('click',function(e){if(e.target.closest('a')&&n.classList.contains('open')){n.classList.remove('open');b.setAttribute('aria-expanded','false')}});
/* phone menu: Escape closes it and puts focus back on the Menu button */
if(b)document.addEventListener('keydown',function(e){if(e.key==='Escape'&&n.classList.contains('open')){n.classList.remove('open');b.setAttribute('aria-expanded','false');b.focus()}});
document.querySelectorAll('iframe.emb').forEach(function(f){function fit(){try{var d=f.contentDocument;f.style.height=Math.max(d.body.scrollHeight,d.body.offsetHeight)+2+'px'}catch(e){}}f.addEventListener('load',function(){fit();setTimeout(fit,500);setTimeout(fit,2000)});window.addEventListener('resize',fit)});
/* close menus when clicking elsewhere */
document.addEventListener('click',function(e){document.querySelectorAll('details.pop[open],.nav details[open]').forEach(function(d){if(!d.contains(e.target))d.removeAttribute('open')})});
/* lightbox: any <a data-lb="group" href="big image" data-cap="caption" data-full="link"> */
var box,img,cap,full,cnt,items=[],at=0,last;
function build(){box=document.createElement('div');box.className='lb';box.setAttribute('role','dialog');box.setAttribute('aria-modal','true');box.setAttribute('aria-label','Photo viewer');
box.innerHTML='<div class="lb-top"><span class="lb-cnt"></span><a class="lb-full" target="_blank" rel="noopener">Open full size</a><button class="lb-x" aria-label="Close photo viewer">Close</button></div><button class="lb-p" aria-label="Previous photo">&#8249;</button><figure><img alt=""><figcaption></figcaption></figure><button class="lb-n" aria-label="Next photo">&#8250;</button>';
document.body.appendChild(box);img=box.querySelector('img');cap=box.querySelector('figcaption');full=box.querySelector('.lb-full');cnt=box.querySelector('.lb-cnt');
box.querySelector('.lb-x').onclick=close;/* a tap on the photo does the same as Open full size */img.onclick=function(){full.click()};box.querySelector('.lb-p').onclick=function(){go(-1)};box.querySelector('.lb-n').onclick=function(){go(1)};
box.addEventListener('click',function(e){if(e.target===box||e.target.tagName==='FIGURE')close()});
var sx=null;box.addEventListener('touchstart',function(e){sx=e.touches[0].clientX},{passive:true});box.addEventListener('touchend',function(e){if(sx===null)return;var dx=e.changedTouches[0].clientX-sx;if(Math.abs(dx)>50)go(dx<0?1:-1);sx=null});
document.addEventListener('keydown',function(e){if(!box.classList.contains('on'))return;if(e.key==='Tab'){var f=[].filter.call(box.querySelectorAll('a[href],button'),function(x){return !x.hidden&&x.offsetParent!==null});if(f.length){var i=f.indexOf(document.activeElement);if(e.shiftKey&&i<=0){e.preventDefault();f[f.length-1].focus()}else if(!e.shiftKey&&i===f.length-1){e.preventDefault();f[0].focus()}}}if(e.key==='Escape')close();if(e.key==='ArrowLeft')go(-1);if(e.key==='ArrowRight')go(1)})}
function show(){var a=items[at];img.src=a.getAttribute('href');img.alt=a.dataset.cap||'';cap.textContent=a.dataset.cap||'';full.href=a.dataset.full||a.getAttribute('href');cnt.textContent=(at+1)+' of '+items.length;var one=items.length<2;box.querySelector('.lb-p').hidden=one;box.querySelector('.lb-n').hidden=one}
function go(d){at=(at+d+items.length)%items.length;show()}
function close(){box.classList.remove('on');document.documentElement.style.overflow='';if(last)last.focus()}
document.addEventListener('click',function(e){var a=e.target.closest&&e.target.closest('a[data-lb]');if(!a||e.metaKey||e.ctrlKey)return;e.preventDefault();if(!box)build();
items=[].filter.call(document.querySelectorAll('a[data-lb="'+a.dataset.lb+'"]'),function(x){return x.offsetParent!==null});at=Math.max(0,items.indexOf(a));last=a;show();box.classList.add('on');document.documentElement.style.overflow='hidden';box.querySelector('.lb-x').focus()});
window.glcbsOpenPhoto=function(a){a.click()};
})();
