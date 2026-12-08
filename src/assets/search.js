(function(){
var inp=document.getElementById('sq'),list=document.getElementById('sq-r'),cnt=document.getElementById('sq-n'),none=document.getElementById('sq-none'),idle=document.getElementById('sq-idle'),filt=document.getElementById('sq-f'),data=null,kind='';
function esc(s){return s.replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function mark(s,ws){var h=esc(s);ws.forEach(function(w){h=h.replace(new RegExp('('+w.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+')','ig'),'<mark>$1</mark>')});return h}
function snip(x,ws){var l=x.toLowerCase(),i=-1;ws.some(function(w){i=l.indexOf(w);return i>-1});if(i<0)return x.slice(0,170)+(x.length>170?'…':'');var a=Math.max(0,i-70),b=Math.min(x.length,i+130);a=a?x.indexOf(' ',a)+1:0;return(a?'…':'')+x.slice(a,b)+(b<x.length?'…':'')}
function run(push){var q=inp.value.trim(),ws=q.toLowerCase().split(/\s+/).filter(function(w){return w.length>1||/\d/.test(w)});
if(push!==false){var u=q?'?q='+encodeURIComponent(q):location.pathname;history.replaceState(null,'',u)}
if(!ws.length||!data){list.innerHTML='';cnt.textContent='';none.hidden=true;idle.hidden=false;filt.innerHTML='';return}
idle.hidden=true;var res=[];
data.forEach(function(d){var t=d.t.toLowerCase(),x=d.x.toLowerCase(),s=0,ok=ws.every(function(w){var a=t.indexOf(w)>-1,b=x.indexOf(w)>-1;if(a)s+=10;if(b)s+=2+Math.min(3,x.split(w).length-1);return a||b});
if(ok){if(t.indexOf(q.toLowerCase())>-1)s+=12;if(x.indexOf(q.toLowerCase())>-1)s+=4;if(d.k==='Question')s+=3;if(d.k==='Page')s+=2;res.push({d:d,s:s})}});
res.sort(function(a,b){return b.s-a.s});
var kinds={};res.forEach(function(r){kinds[r.d.k]=(kinds[r.d.k]||0)+1});if(kind&&!kinds[kind])kind='';
filt.innerHTML=res.length?'<button type="button" data-k="" aria-pressed="'+(!kind)+'">All '+res.length+'</button>'+Object.keys(kinds).map(function(k){return'<button type="button" data-k="'+k+'" aria-pressed="'+(kind===k)+'">'+k+' '+kinds[k]+'</button>'}).join(''):'';
var shown=res.filter(function(r){return!kind||r.d.k===kind}).slice(0,60);
list.innerHTML=shown.map(function(r){return'<li><a href="'+r.d.u+'"><span class="tg">'+r.d.k+'</span><b>'+mark(r.d.t,ws)+'</b><p>'+mark(snip(r.d.x,ws),ws)+'</p></a></li>'}).join('');
none.hidden=res.length>0;cnt.textContent=res.length?(res.length+(res.length===1?' result':' results')+' for “'+q+'”'):''}
filt.addEventListener('click',function(e){var b=e.target.closest('button');if(!b)return;kind=b.dataset.k;run(false)});
var tm;inp.addEventListener('input',function(){clearTimeout(tm);tm=setTimeout(run,120)});
var q=new URLSearchParams(location.search).get('q');if(q)inp.value=q;
fetch('/search.json').then(function(r){return r.json()}).then(function(j){data=j;run(false)}).catch(function(){cnt.textContent='Search could not load. Please refresh the page.'});
})();
