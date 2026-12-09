/* Mix and match color picker for /colors/. Recolors the real site in the preview frame. */
(function(){
var S=[{"k":"tiki","n":"Tiki Lounge","c":["#4A3628","#6FA59E","#B65B53","#EDE4D3"]},{"k":"jadeite","n":"Jadeite Diner","c":["#6E1F2B","#9CC5AE","#4B7F6D","#F5EEDD"]},{"k":"supperclub","n":"Supper Club","c":["#2F4A3C","#B89A5A","#5C1A22","#F0E8D8"]},{"k":"postcard","n":"Faded Postcard","c":["#3F5F59","#D9A398","#6C7A5C","#F1EADC"]},{"k":"atomic","n":"Atomic Age","c":["#2F5F5C","#D9A648","#B85C3C","#F4EBD9"]},{"k":"palmsprings","n":"Palm Springs","c":["#3A6078","#E8A9B3","#BA5C33","#FBF6EC"]},{"k":"jungle","n":"Torchlit Jungle","c":["#1E4A47","#CFA24A","#9C4A32","#EFE4CC"]},{"k":"maitai","n":"Mai Tai Sunset","c":["#6A3A5E","#E8B25A","#B95A30","#F7E9D2"]},{"k":"lagoon","n":"Blue Lagoon","c":["#00777D","#F2B544","#C4472F","#F4EDDC"]},{"k":"sodafountain","n":"Soda Fountain","c":["#A62B31","#62C7BE","#1D6F73","#F4F5EC"]},{"k":"kelly","n":"Kelly and Mustard","c":["#1F6B45","#E0B23C","#B5501F","#F5F1E3"]},{"k":"inkyblue","n":"Inky Blue and Amber","c":["#1F3550","#E0A040","#62702F","#F1F1EC"]},{"k":"peacock","n":"Peacock","c":["#005F6B","#F08A6B","#7A3B5E","#F2EEE3"]},{"k":"aquamarine","n":"Aquamarine","c":["#0B4F5C","#3FD0C4","#C25236","#EFF4F1"]},{"k":"coppertone","n":"Coppertone","c":["#5A3220","#E08B4A","#2A7C80","#F6EDE0"]},{"k":"lakeshore","n":"Current colors","c":["#0F6158","#E9B44C","#1F5F85","#F7F2E7"]}];
var $=function(i){return document.getElementById(i)},pv=$('pv'),cur=S[0].c.slice(),favs=[],KEY='glcbsMixes';
function rgb(h){h=h.replace('#','');return[0,2,4].map(function(i){return parseInt(h.substr(i,2),16)/255})}
function hex(r){return'#'+r.map(function(c){c=Math.round(Math.max(0,Math.min(1,c))*255);return(c<16?'0':'')+c.toString(16)}).join('').toUpperCase()}
function hsl(h){var r=rgb(h),mx=Math.max.apply(0,r),mn=Math.min.apply(0,r),l=(mx+mn)/2,d=mx-mn,s=0,hh=0;if(d){s=d/(1-Math.abs(2*l-1));if(mx===r[0])hh=((r[1]-r[2])/d)%6;else if(mx===r[1])hh=(r[2]-r[0])/d+2;else hh=(r[0]-r[1])/d+4;hh=(hh*60+360)%360}return[hh,s,l]}
function mk(h,s,l){s=Math.max(0,Math.min(1,s));l=Math.max(0,Math.min(1,l));var c=(1-Math.abs(2*l-1))*s,x=c*(1-Math.abs((h/60)%2-1)),m=l-c/2,r=h<60?[c,x,0]:h<120?[x,c,0]:h<180?[0,c,x]:h<240?[0,x,c]:h<300?[x,0,c]:[c,0,x];return hex(r.map(function(v){return v+m}))}
function lum(h){var r=rgb(h).map(function(c){return c<=.03928?c/12.92:Math.pow((c+.055)/1.055,2.4)});return .2126*r[0]+.7152*r[1]+.0722*r[2]}
function cr(a,b){var x=lum(a),y=lum(b);return(Math.max(x,y)+.05)/(Math.min(x,y)+.05)}
function shift(c,t,ag,st){var p=hsl(c),l=p[2],n=0;while(cr(mk(p[0],p[1],l),ag)<t&&l>0&&l<1&&n++<120)l+=st;return mk(p[0],p[1],l)}
function vars(c){
var brand=shift(c[0],4.5,'#FFFFFF',-.01),b=hsl(brand),deep=hex(rgb(brand).map(function(v){return v*.68}));
var g=hsl(c[3]),bg=c[3],surf=mk(g[0],g[1],g[2]+.022),s2=mk(g[0],g[1]*.9,g[2]-.045),line=mk(g[0],g[1]*.7,g[2]-.1);
var ink='#1F1A10';if(cr(ink,c[1])<4.5)ink='#14110B';if(cr(ink,c[1])<4.5)ink='#FFFFFF';
return{brand:brand,deep:deep,heading:brand,ink:deep,accent:c[1],'accent-ink':ink,'accent-text':shift(c[1],4.6,s2,-.01),info:shift(c[2],4.5,'#FFFFFF',-.01),bg:bg,surface:surf,surface2:s2,card:surf,line:line,tint:mk(b[0],Math.min(b[1],.37),.9),'on-tint':deep,'band-line':'color-mix(in srgb,#fff 22%,'+deep+')','hero-tint':deep,'btn-bg':deep,'btn-fg':'#fff','sec-line':'transparent'}}
function paint(){var d;try{d=pv.contentDocument}catch(e){return}if(!d||!d.documentElement)return;var e=d.documentElement,v=vars(cur);e.removeAttribute('data-scheme');e.setAttribute('data-mode','light');for(var k in v)e.style.setProperty('--'+k,v[k]);if(d.head&&!d.getElementById('mixhide')){var s=d.createElement('style');s.id='mixhide';s.textContent='#cp{display:none!important}';d.head.appendChild(s)}}
function strip(el,c){el.textContent='';c.forEach(function(x){var b=document.createElement('b');b.style.background=x;el.appendChild(b)})}
function same(a,b){return a.join()===b.join()}
function mark(){
[].forEach.call($('pals').children,function(b,i){b.setAttribute('aria-pressed',same(S[i].c,cur))});
for(var r=0;r<4;r++){var hit=false;[].forEach.call($('sw'+r).querySelectorAll('button'),function(b){var on=b.dataset.c===cur[r];hit=hit||on;b.setAttribute('aria-pressed',on)});var l=$('sw'+r).querySelector('label');if(l){l.className=hit?'':'on';l.style.background=hit?'#fff':cur[r];l.firstChild.nodeValue=hit?'+':''}}
strip($('strip'),cur);paint()}
function set(c){cur=c.slice();mark()}
function store(){try{localStorage.setItem(KEY,JSON.stringify(favs))}catch(e){}}
function drawFavs(){var ol=$('favs');ol.textContent='';$('empty').hidden=favs.length>0;favs.forEach(function(f,i){var li=document.createElement('li'),s=document.createElement('span'),a=document.createElement('button'),x=document.createElement('button');s.className='strip';strip(s,f);a.type=x.type='button';a.textContent='Show';a.setAttribute('aria-label','Show saved mix '+(i+1));x.textContent='Remove';x.setAttribute('aria-label','Remove saved mix '+(i+1));a.onclick=function(){set(f)};x.onclick=function(){favs.splice(i,1);store();drawFavs()};li.appendChild(s);li.appendChild(a);li.appendChild(x);ol.appendChild(li)})}
function say(t){$('ok').textContent=t}
function code(c){return c.map(function(x){return x.replace('#','')}).join('-')}
function label(c){for(var i=0;i<S.length;i++)if(same(S[i].c,c))return S[i].n;return'Custom mix'}
function message(){var list=favs.length?favs:[cur],t='GLCBS website colors from '+$('who').value.trim()+'\n';list.forEach(function(c,i){t+='\n'+(i+1)+'. '+label(c)+'\n   Main '+c[0]+', button '+c[1]+', third '+c[2]+', background '+c[3]+'\n'});var n=$('note').value.trim();if(n)t+='\nNotes: '+n+'\n';return t+'\nOpen these mixes: '+location.origin+'/colors/#m='+list.map(code).join(',')}
function ready(){var w=$('who');if(!w.value.trim()){$('err-who').hidden=false;w.setAttribute('aria-invalid','true');w.focus();return false}return true}
function copy(t,done){if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(t).then(done,function(){fallback(t,done)});else fallback(t,done)}
function fallback(t,done){var a=document.createElement('textarea');a.value=t;document.body.appendChild(a);a.select();try{document.execCommand('copy');done()}catch(e){say('Could not copy. Select the text in the notes box and copy it by hand.')}a.remove()}
S.forEach(function(s){var b=document.createElement('button'),i=document.createElement('i');b.type='button';b.className='pal';i.style.background='linear-gradient(90deg,'+s.c[0]+' 50%,'+s.c[1]+' 50% 80%,'+s.c[2]+' 80%)';b.appendChild(i);b.appendChild(document.createTextNode(s.n));b.onclick=function(){set(s.c)};$('pals').appendChild(b)});
['main color','button color','third color','background'].forEach(function(nm,r){var box=$('sw'+r),seen={};S.forEach(function(s){var c=s.c[r];if(seen[c])return;seen[c]=1;var b=document.createElement('button');b.type='button';b.dataset.c=c;b.style.background=c;b.setAttribute('aria-label',nm+' '+c+', from '+s.n);b.title=s.n;b.onclick=function(){cur[r]=c;mark()};box.appendChild(b)});
if(r<3){var l=document.createElement('label'),inp=document.createElement('input');l.appendChild(document.createTextNode('+'));inp.type='color';inp.setAttribute('aria-label','Choose your own '+nm);inp.oninput=function(){cur[r]=inp.value.toUpperCase();mark()};l.appendChild(inp);l.title='Choose your own';box.appendChild(l)}});
$('save').onclick=function(){if(favs.some(function(f){return same(f,cur)})){say('That mix is already saved.');return}if(favs.length>=5){say('You have five saved. Remove one to save another.');return}favs.push(cur.slice());store();drawFavs();say('Saved.')};
$('who').oninput=function(){$('err-who').hidden=true;$('who').removeAttribute('aria-invalid')};
$('send').onclick=function(){if(!ready())return;var t=message();if(navigator.share)navigator.share({title:'GLCBS website colors',text:t}).then(function(){say('Sent.')},function(){});else copy(t,function(){say('Copied. Paste it into a text or email to Nicolas.')})};
$('copy').onclick=function(){if(!ready())return;copy(message(),function(){say('Copied. Paste it into a text or email to Nicolas.')})};
pv.addEventListener('load',paint);
try{favs=(JSON.parse(localStorage.getItem(KEY))||[]).filter(function(f){return f&&f.length===4}).slice(0,5)}catch(e){favs=[]}
var m=/[#&]m=([0-9A-Fa-f,\-]+)/.exec(location.hash);
if(m){var got=m[1].split(',').map(function(p){return p.split('-').map(function(x){return'#'+x.toUpperCase()})}).filter(function(c){return c.length===4&&c.every(function(x){return/^#[0-9A-F]{6}$/.test(x)})}).slice(0,5);if(got.length){favs=got;cur=got[0].slice()}}
drawFavs();mark();
})();
