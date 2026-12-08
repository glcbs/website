(function(){
var D=JSON.parse(document.getElementById('hd').textContent),MIN=1967,MAX=D.max;
function esc(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function span(y){var m=String(y).match(/\d{4}/g)||[];var a=+m[0],b=+(m[1]||m[0]);return[a,b]}
function eraOf(y){return y===1967?'found':y<=1988?'rock':y<=1992?'way':y<=2018?'lake':'man'}
var START={found:1967,rock:1968,way:1989,lake:1993,man:2019};
function rec(y){var ev=D.events.filter(function(e){var s=span(e.year);return y>=s[0]&&y<=s[1]}),t=D.teachers.filter(function(t){return +t.year===y})[0],
cl=D.clippings.filter(function(c){return +c.id.slice(0,4)===y}),ph=D.photos.filter(function(p){return +p.year===y})[0];
if(t&&((t.adult||[]).length))ev=ev.filter(function(e){return!/^(Theme verse|Adult classes)/.test(e.text)});
if(t&&!((t.adult||[]).length||(t.young_adult||[]).length||t.note))t=null;
return{ev:ev,t:t,cl:cl,ph:ph,page:D.pages.indexOf(y)>-1,rec:D.recs.indexOf(y)>-1,any:!!(ev.length||t||cl.length||ph)}}
/* year explorer */
var box=document.getElementById('yx');if(box){box.hidden=false;
var out=document.getElementById('yx-o'),lab=document.getElementById('yx-y'),rng=document.getElementById('yx-r'),ticks=document.getElementById('yx-t'),cur=1968,h='';
for(var y=MIN;y<=MAX;y++){var r=rec(y);h+='<button type="button" data-y="'+y+'" class="'+(r.any?'on':'')+(y%10===0?' dec':'')+'" aria-label="'+y+(r.any?'':', no record yet')+'"><i></i>'+(y%10===0||y===MIN?'<span>'+y+'</span>':'')+'</button>'}
ticks.innerHTML=h;
function people(l){return'<ul class="ck">'+l.map(function(a){return'<li><b>'+esc(a.name)+'</b>'+(a.title?': '+esc(a.title):'')+'</li>'}).join('')+'</ul>'}
function show(y,push){cur=Math.max(MIN,Math.min(MAX,y));var r=rec(cur),era=eraOf(cur),pl=D.places.filter(function(p){return p.era===era})[0],h='';
lab.textContent=cur;rng.value=cur;ticks.querySelectorAll('button').forEach(function(b){b.setAttribute('aria-pressed',+b.dataset.y===cur)});
box.querySelectorAll('[data-era]').forEach(function(b){b.setAttribute('aria-pressed',b.dataset.era===era)});
var where=cur===2020||cur===2021?'No school was held':pl?pl.title:'Campus not recorded',ago=MAX-cur;
h+='<div class="yx-h"><h3>'+cur+': '+esc(where)+'</h3><p>'+(cur===MAX?'The 60th anniversary school.':cur===1967?'The year of the founding meeting.':(cur-1967)+(cur-1967===1?' year':' years')+' after the founding meeting.')+'</p></div><div class="yx-g">';
h+='<div class="yx-m">';
if(r.ev.length)h+=r.ev.map(function(e){return'<div class="yx-e"><b>'+esc(e.where)+'</b><p>'+esc(e.text)+'</p>'+(e.source?'<small>Source: '+esc(e.source)+'</small>':'')+'</div>'}).join('');
if(r.t){h+='<div class="yx-e"><b>Teachers and classes'+(r.t.verse?' <span>Theme verse: '+esc(r.t.verse)+'</span>':'')+'</b>'+(r.t.note?'<p>'+esc(r.t.note)+'</p>':'')+((r.t.adult||[]).length?people(r.t.adult):'')+((r.t.young_adult||[]).length?'<p class="uf" style="margin-top:12px">Young Adult classes</p>'+people(r.t.young_adult):'')+'</div>'}
h+=(!r.ev.length&&!r.t)?'<div class="yx-e"><b>Nothing on record yet</b><p>We do not have notes for '+cur+'. If you were there, we would love to hear who taught and what you remember.</p><a class="b bd" href="#questions">Share what you remember</a></div>':'<div class="yx-e yx-a"><p>Were you at GLCBS in '+cur+'? <a href="#questions">Share a memory or a photo from that summer.</a></p></div>';
var lk=[];if(r.page)lk.push('<a class="b bo" href="/archive/glcbs-'+cur+'/">GLCBS '+cur+' page</a>');if(r.rec)lk.push('<a class="b bo" href="/archive/recordings/#y'+cur+'">Recordings</a>');
if(lk.length)h+='<div class="br">'+lk.join('')+'</div>';
h+='</div><div class="yx-s">';
if(r.ph)h+='<figure><a href="https://drive.google.com/thumbnail?id='+r.ph.drive_id+'&sz=w2000" data-lb="yx" data-cap="GLCBS '+cur+' group photo" data-full="https://drive.google.com/file/d/'+r.ph.drive_id+'/view"><img src="https://drive.google.com/thumbnail?id='+r.ph.drive_id+'&sz=w800" alt="GLCBS '+cur+' group photo"></a><figcaption>Group photo</figcaption></figure>';
r.cl.forEach(function(c){h+='<figure><a href="/assets/img/history/'+c.id+'.webp" data-lb="yx" data-cap="'+esc(c.title+'. '+c.date+'. '+c.source)+'"><img src="/assets/img/history/'+c.id+'.webp" alt="Clipping: '+esc(c.title)+'" class="clip"></a><figcaption>'+esc(c.title)+'</figcaption></figure>'});
if(!r.ph&&!r.cl.length)h+='<div class="yx-np"><b>No photo for '+cur+' yet</b><p>'+(cur===2020||cur===2021||cur===1967?'There was no school this year.':'Do you have the group photo? Send it to <a href="mailto:photos@glcbs.org">photos@glcbs.org</a>.')+'</p></div>';
h+='</div></div>';out.innerHTML=h;
if(push!==false){try{history.replaceState(null,'','?year='+cur+'#explore')}catch(e){}}}
rng.addEventListener('input',function(){show(+rng.value)});
document.getElementById('yx-p').onclick=function(){show(cur-1)};document.getElementById('yx-n').onclick=function(){show(cur+1)};
ticks.addEventListener('click',function(e){var b=e.target.closest('button');if(b)show(+b.dataset.y)});
box.querySelectorAll('[data-era]').forEach(function(b){b.onclick=function(){show(START[b.dataset.era])}});
document.getElementById('yx-s').onclick=function(){var ys=[];for(var y=MIN;y<=MAX;y++)if(rec(y).any&&y!==cur)ys.push(y);show(ys[Math.floor(Math.random()*ys.length)])};
box.addEventListener('keydown',function(e){if(e.target===rng)return;if(e.key==='ArrowLeft'){show(cur-1)}if(e.key==='ArrowRight'){show(cur+1)}});
document.addEventListener('click',function(e){var a=e.target.closest('a[data-year]');if(!a)return;e.preventDefault();show(+a.dataset.year);box.scrollIntoView({behavior:'smooth',block:'start'})});
var q=+new URLSearchParams(location.search).get('year');show(q>=MIN&&q<=MAX?q:1968,false)}
/* did you know */
var dy=document.getElementById('dyk');if(dy&&D.facts.length){var i=0;document.getElementById('dyk-l').hidden=true;dy.hidden=false;document.getElementById('dyk-b').hidden=false;dy.textContent=D.facts[0];document.getElementById('dyk-n').onclick=function(){i=(i+1)%D.facts.length;dy.textContent=D.facts[i]}}
/* teacher finder */
var tq=document.getElementById('tq');if(tq){var cards=[].slice.call(document.querySelectorAll('#tq-l>li')),n=document.getElementById('tq-n'),tm=document.getElementById('tq-m'),lim=6,open=false;
function tf(){var ws=tq.value.trim().toLowerCase().split(/\s+/).filter(Boolean),c=0;cards.forEach(function(d,i){var ok=ws.length?ws.every(function(w){return d.textContent.toLowerCase().indexOf(w)>-1}):(open||i<lim);d.hidden=!ok;if(ok)c++});n.textContent=ws.length?(c?c+(c===1?' year matches':' years match'):'No teacher or class matches that. Try a last name.'):'';if(tm){tm.hidden=ws.length>0||cards.length<=lim;tm.textContent=open?'See fewer years':'See more years';tm.setAttribute('aria-expanded',open)}}
tq.addEventListener('input',tf);if(tm)tm.addEventListener('click',function(){open=!open;tf();if(open){var f=cards[lim];if(f){var a=f.querySelector('a');if(a)a.focus({preventScroll:true})}}else document.getElementById('teachers').scrollIntoView({block:'start'})});tf()}
/* memories form */
var mf=document.getElementById('mf');if(mf&&window.fetch&&window.FormData){var pick=document.getElementById('mf-pick'),list=document.getElementById('mf-list'),msg=document.getElementById('mf-msg'),go=document.getElementById('mf-go'),done=document.getElementById('mf-done'),files=[],MAXN=5,MAXB=7.5*1024*1024;
document.getElementById('mf-raw').hidden=true;document.getElementById('mf-pl').hidden=false;pick.hidden=false;
function draw(){list.innerHTML=files.map(function(f,i){return'<li>'+esc(f.name)+'<button type="button" data-rm="'+i+'" aria-label="Remove '+esc(f.name)+'">Remove</button></li>'}).join('');list.hidden=!files.length}
pick.addEventListener('change',function(){[].forEach.call(pick.files,function(f){if(files.length<MAXN)files.push(f)});msg.textContent=pick.files.length&&files.length===MAXN?'Five photos is the most this form can take. Choose “Yes, please contact me” if you have more.':'';pick.value='';draw()});
list.addEventListener('click',function(e){var b=e.target.closest('[data-rm]');if(b){files.splice(+b.dataset.rm,1);msg.textContent='';draw()}});
function shrink(f,m){return new Promise(function(res){if(!m||!/^image\//.test(f.type)||!window.URL){res(f);return}var u=URL.createObjectURL(f),im=new Image();im.onload=function(){try{var k=Math.min(1,m/Math.max(im.naturalWidth,im.naturalHeight)),c=document.createElement('canvas');c.width=Math.round(im.naturalWidth*k);c.height=Math.round(im.naturalHeight*k);c.getContext('2d').drawImage(im,0,0,c.width,c.height);URL.revokeObjectURL(u);c.toBlob(function(b){res(b&&b.size<f.size?new File([b],f.name.replace(/\.[^.]+$/,'')+'.jpg',{type:'image/jpeg'}):f)},'image/jpeg',.88)}catch(e){res(f)}};im.onerror=function(){URL.revokeObjectURL(u);res(f)};im.src=u})}
function fit(fs,sizes){var m=sizes[0];return Promise.all(fs.map(function(f){return shrink(f,m)})).then(function(out){var t=out.reduce(function(n,f){return n+f.size},0);if(t<=MAXB||sizes.length===1)return out;return fit(fs,sizes.slice(1))})}
mf.addEventListener('submit',function(e){e.preventDefault();if(go.disabled)return;go.disabled=true;msg.textContent=files.length?'Preparing your photos…':'Sending…';
fit(files,[0,4000,3000,2400,1800,1400]).then(function(fs){var total=fs.reduce(function(n,f){return n+f.size},0);if(total>MAXB)throw{big:1};var fd=new FormData(mf);for(var i=1;i<=MAXN;i++)fd.delete('photo_'+i);fs.forEach(function(f,i){fd.append('photo_'+(i+1),f,f.name)});msg.textContent='Sending…';return fetch('/',{method:'POST',body:fd})}).then(function(r){if(!r.ok)throw{status:r.status};mf.reset();files=[];draw();msg.textContent='';mf.hidden=true;done.hidden=false;done.focus()}).catch(function(err){msg.textContent=err&&err.big?'Those photos are too large to send together. Remove one or two and try again, or choose “Yes, please contact me”.':'Sorry, that did not send. Please try again, or use the Contact page to reach the committee.'}).then(function(){go.disabled=false})});
document.getElementById('mf-again').addEventListener('click',function(){done.hidden=true;mf.hidden=false;mf.querySelector('[name=memory]').focus()})}
/* open a notice linked by #clip-id */
function hash(){if(location.hash.indexOf('#clip-')===0){var f=document.getElementById(location.hash.slice(1));if(f){f.classList.add('hl');setTimeout(function(){f.classList.remove('hl')},2500)}}}
window.addEventListener('hashchange',hash);hash();
})();
