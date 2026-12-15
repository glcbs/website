(function(){
var C=JSON.parse(document.getElementById('calc-data').textContent),R={B:C.rates.breakfast,L:C.rates.lunch,D:C.rates.dinner,N:C.rates.night},T={B:'Breakfast',L:'Lunch',D:'Dinner'},DAYS=C.days,M=[];
DAYS.forEach(function(d,i){d.meals.split('').forEach(function(t){M.push({i:M.length,day:i,t:t})})});
var mi=function(day,t){for(var k=0;k<M.length;k++)if(M[k].day===day&&M[k].t===t)return k;return 0};
var P=[['First weekend',0,Math.min(mi(2,'B'),M.length-1)],['Through Monday',0,mi(3,'B')],['Through Tuesday',0,mi(4,'B')]],people=[],host=document.getElementById('calc-people');
function money(n){return '$'+n.toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2})}
function comp(a,d){var c={B:0,L:0,D:0};for(var i=a;i<=d;i++)c[M[i].t]++;var n=M[d].day-M[a].day;return {c:c,n:n,cost:c.B*R.B+c.L*R.L+c.D*R.D+n*R.N}}
function opts(sel){return M.map(function(m){return '<option value="'+m.i+'"'+(m.i===sel?' selected':'')+'>'+DAYS[m.day].label+', '+T[m.t]+'</option>'}).join('')}
function pl(n,w){return n+' '+w+(n===1?'':(w==='lunch'?'es':'s'))}
function strip(a,d){var h='';DAYS.forEach(function(dy,di){h+='<div class="cd"><small>'+dy.label.replace(' ','<br>')+'</small>';dy.meals.split('').forEach(function(t){var g=mi(di,t);h+='<span class="ch'+(g>=a&&g<=d?' on':'')+'">'+t+'</span>'});h+='</div>';if(di<DAYS.length-1)h+='<span class="mn'+(di>=M[a].day&&di<M[d].day?' on':'')+'" title="Overnight">&#9790;</span>'});return h}
function render(){var ae=document.activeElement,fi=-1,fk=null;if(ae&&ae!==host&&host.contains(ae)){fi=[].indexOf.call(host.children,ae.closest('#'+host.id+'>*'));fk=ae.hasAttribute('data-a')?'[data-a]':ae.hasAttribute('data-d')?'[data-d]':ae.hasAttribute('data-p')?'[data-p="'+ae.dataset.p+'"]':ae.hasAttribute('data-x')?'[data-x]':'input'}host.innerHTML='';people.forEach(function(p,i){var r=comp(p.a,p.d),b=[];if(r.c.B)b.push(pl(r.c.B,'breakfast'));if(r.c.L)b.push(pl(r.c.L,'lunch'));if(r.c.D)b.push(pl(r.c.D,'dinner'));if(r.n)b.push(pl(r.n,'night'));
var el=document.createElement('div');el.className='c calc-card';
el.innerHTML='<div class="ct"><span class="num">'+(i+1)+'</span><input type="text" placeholder="Name (optional)" aria-label="Name of person '+(i+1)+'">'+(people.length>1?'<button type="button" data-x>Remove</button>':'')+'</div><div class="days">'+P.map(function(q,k){return '<button type="button" data-p="'+k+'" aria-pressed="'+(p.a===q[1]&&p.d===q[2])+'">'+q[0]+'</button>'}).join('')+'</div><div class="cf"><label>Arrives for<select data-a>'+opts(p.a)+'</select></label><label>Last meal<select data-d>'+opts(p.d)+'</select></label></div><div class="cs" aria-hidden="true">'+strip(p.a,p.d)+'</div><div class="cb"><span>'+(b.join(', ')||'No meals selected')+'</span><b>'+money(r.cost)+'</b></div>';
var inp=el.querySelector('input');inp.value=p.name;inp.addEventListener('input',function(e){p.name=e.target.value});
var x=el.querySelector('[data-x]');if(x)x.addEventListener('click',function(){people.splice(people.indexOf(p),1);render()});
el.querySelector('[data-a]').addEventListener('change',function(e){p.a=+e.target.value;if(p.d<p.a)p.d=p.a;render()});
el.querySelector('[data-d]').addEventListener('change',function(e){p.d=+e.target.value;if(p.d<p.a)p.a=p.d;render()});
el.querySelectorAll('[data-p]').forEach(function(bt){bt.addEventListener('click',function(){var q=P[+bt.dataset.p];p.a=q[1];p.d=q[2];render()})});host.appendChild(el)});if(fi>=0&&host.children.length){var cc=host.children[Math.min(fi,host.children.length-1)],ft=cc.querySelector(fk)||cc.querySelector('input');if(ft)ft.focus()}
document.getElementById('calc-grand').textContent=money(people.reduce(function(s,p){return s+comp(p.a,p.d).cost},0))}
function add(){people.push({name:'',a:P[0][1],d:P[0][2]});render()}
document.getElementById('calc-add').addEventListener('click',add);add()})();
