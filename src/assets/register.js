(function(){
var D=JSON.parse(document.getElementById('rg-data').textContent),F=D.form,C=D.calc;
var R={B:C.rates.breakfast,L:C.rates.lunch,D:C.rates.dinner,N:C.rates.night},T={B:'Breakfast',L:'Lunch',D:'Dinner'},DAYS=C.days,M=[];
DAYS.forEach(function(d,i){d.meals.split('').forEach(function(t){M.push({i:M.length,day:i,t:t})})});
function mi(day,t){for(var k=0;k<M.length;k++)if(M[k].day===day&&M[k].t===t)return k;return -1}
var WK=F.weekend,WA=mi(WK.from_day,DAYS[WK.from_day].meals.charAt(0)),WD=mi(WK.to_day,WK.to_meal);
// Tuition bands from site.yml: "Ages 5 to 12" / "Ages 26 and up", "$50" / "Free"
var BANDS=D.tuition.map(function(t){var n=(t.ages.match(/\d+/g)||[]).map(Number),p=/free/i.test(t.price)?0:+String(t.price).replace(/[^0-9.]/g,'');return {lo:n[0],hi:n.length>1?n[1]:999,price:p,label:t.ages}});
function band(age){for(var i=0;i<BANDS.length;i++)if(age>=BANDS[i].lo&&age<=BANDS[i].hi)return BANDS[i];return BANDS[BANDS.length-1]}
function ticket(b){return 'Ages '+b.lo+(b.hi>=999?'+':'-'+b.hi)}
function amt(n){return n===null?'Price sent later':money(n)}
function money(n){return '$'+n.toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2})}
function esc(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function pl(n,w){return n+' '+w+(n===1?'':(w==='lunch'?'es':'s'))}
function mealLabel(i){return DAYS[M[i].day].label+', '+T[M[i].t]}
var STAYS=[['full','The full week'],['part','Part of the week'],['weekend',WK.label],['meals','Meals only, not staying overnight']];
var form=document.getElementById('rg'),E=function(n){return form.elements.namedItem(n)},host=document.getElementById('rg-people'),people=[],uid=0;

function newPerson(){return {id:++uid,first:'',last:'',age:'',gender:'',shirt:'',stay:'full',a:0,d:M.length-1,meals:{},guardian:'Yes',sponsor:'',sponsorEmail:'',baptized:'',linens:'No',fridge:'No',roomWith:{},roomOther:'',access:'No',accessNote:'',diet:{},dietOther:'',vol:{},volOther:'',acts:{},note:''}}
function ageMin(p){return p.age===''?null:F.ages[+p.age].min}
function overnight(p){return p.stay!=='meals'}
function range(p){if(p.stay==='weekend')return [WA,WD];if(p.stay==='part')return [p.a,p.d];return [0,M.length-1]}
function name(p,i){return (p.first+' '+p.last).trim()||'Person '+(i+1)}

// Price one person. Returns lines for the review and the Zeffy items that add up to it.
function price(p){
  var age=ageMin(p),out={lines:[],items:[],total:0,stayText:'',capped:false};if(age===null)return out;
  var b=band(age),full=b.price,c={B:0,L:0,D:0},n=0,base;
  if(p.stay==='full'){base=full;out.stayText='Full week';out.items.push([ticket(b),1,full]);for(var j=0;j<M.length;j++)c[M[j].t]++;n=M[M.length-1].day-M[0].day}
  else{
    if(p.stay==='meals'){Object.keys(p.meals).forEach(function(k){if(p.meals[k])c[M[k].t]++})}
    else{var r=range(p);for(var i=r[0];i<=r[1];i++)c[M[i].t]++;n=M[r[1]].day-M[r[0]].day}
    base=c.B*R.B+c.L*R.L+c.D*R.D+n*R.N;
    var bits=[];if(c.B)bits.push(pl(c.B,'breakfast'));if(c.L)bits.push(pl(c.L,'lunch'));if(c.D)bits.push(pl(c.D,'dinner'));if(n)bits.push(pl(n,'night'));
    out.stayText=(p.stay==='meals'?'Meals only':p.stay==='weekend'?'First weekend':'Part week')+(bits.length?': '+bits.join(', '):'');
    if(full===0){base=0;out.items.push([ticket(b),1,0])}
    else if(F.later_for_short_stays){out.later=true}
    else if(F.addons.cap_at_full_week&&base>=full){out.capped=base>full;base=full;out.items.push([ticket(b),1,full])}
    else{if(c.B)out.items.push(['Breakfast',c.B,R.B]);if(c.L)out.items.push(['Lunch',c.L,R.L]);if(c.D)out.items.push(['Dinner',c.D,R.D]);if(n)out.items.push(['Overnight',n,R.N])}
  }
  out.counts=c;out.nights=n;
  if(out.later){out.lines.push([out.stayText,null]);if(overnight(p)&&p.linens==='Yes')out.lines.push(['Linens',null]);if(overnight(p)&&p.fridge==='Yes')out.lines.push(['Medical fridge',null]);out.total=0;return out}
  out.lines.push([out.stayText+(out.capped?' (capped at the full week price)':''),base]);
  if(overnight(p)&&p.linens==='Yes'){out.lines.push(['Linens',F.addons.linens]);out.items.push(['Linen Pack',1,F.addons.linens])}
  if(overnight(p)&&p.fridge==='Yes'){out.lines.push(['Medical fridge',F.addons.fridge]);out.items.push(['Medical fridge',1,F.addons.fridge])}
  out.total=out.lines.reduce(function(s,l){return s+l[1]},0);return out}

function radios(key,val,opts,label){return '<div class="rg-q"><span>'+label+'</span>'+opts.map(function(o){return '<label><input type="radio" data-k="'+key+'" value="'+esc(o)+'"'+(val===o?' checked':'')+'> '+esc(o)+'</label>'}).join('')+'</div>'}
function checks(key,list,sel){return '<div class="rg-ck">'+list.map(function(o){return '<label><input type="checkbox" data-k="'+key+'" value="'+esc(o)+'"'+(sel[o]?' checked':'')+'> '+esc(o)+'</label>'}).join('')+'</div>'}
function opts(list,sel,blank){return (blank?'<option value="">'+blank+'</option>':'')+list.map(function(o,i){var v=typeof o==='object'?o.v:o,l=typeof o==='object'?o.l:o;return '<option value="'+esc(v)+'"'+(String(sel)===String(v)?' selected':'')+'>'+esc(l)+'</option>'}).join('')}
function mealOpts(sel){return M.map(function(m){return {v:m.i,l:mealLabel(m.i)}})}
function mealGrid(p){var h='<div class="rg-meals">';DAYS.forEach(function(dy,di){h+='<div><small>'+esc(dy.label)+'</small>';dy.meals.split('').forEach(function(t){var g=mi(di,t);h+='<label><input type="checkbox" data-meal="'+g+'"'+(p.meals[g]?' checked':'')+'> '+T[t]+'</label>'});h+='</div>'});return h+'</div>'}

function card(p){
  var el=document.createElement('div');el.className='c rg-card';el.dataset.id=p.id;
  el.innerHTML='<div class="rg-ct"><span class="num"></span><h3 class="rg-nm"></h3><button type="button" class="rg-x" data-x>Remove</button></div>'+
  '<div class="rg-grid"><label>First name<input data-k="first" required></label><label>Last name<input data-k="last" required></label>'+
  '<label>Age on the first day<select data-k="age" required>'+opts(F.ages.map(function(a,i){return {v:i,l:a.label}}),'', 'Choose age')+'</select></label>'+
  '<label>Gender<select data-k="gender" required>'+opts(['Male','Female'],'','Choose')+'</select></label>'+
  '<label>T-shirt size<select data-k="shirt">'+opts(F.shirts,'','Choose size')+'</select></label></div>'+
  '<div data-when="minor" hidden class="rg-sub">'+radios('guardian','Yes',['Yes','No'],'Is a parent or guardian attending with them?')+
    '<div data-when="sponsor" hidden><p class="rg-hint">Attendees under 18 without a parent need a sponsor aged 21 or older. Please also send the <a target="_blank" rel="noopener" href="'+esc(F.sponsor_form_url)+'">sponsorship form</a> to '+esc(F.registrar_email)+'.</p><div class="rg-grid"><label>Sponsor\'s name<input data-k="sponsor" required></label><label>Sponsor\'s email<input data-k="sponsorEmail" type="email"></label></div></div></div>'+
  '<div data-when="teen" hidden>'+radios('baptized','',['Yes','No'],'Baptized?')+'</div>'+
  '<div class="rg-sub"><div class="rg-q rg-stay"><span>How long are they staying?</span>'+STAYS.map(function(s){return '<label><input type="radio" data-k="stay" value="'+s[0]+'"'+(p.stay===s[0]?' checked':'')+'> '+esc(s[1])+'</label>'}).join('')+'</div>'+
    '<div data-when="part" hidden class="calc"><div class="cf"><label>Arrives in time for<select data-k="a">'+opts(mealOpts(),p.a)+'</select></label><label>Last meal before leaving<select data-k="d">'+opts(mealOpts(),p.d)+'</select></label></div><div class="cs" aria-hidden="true"></div></div>'+
    '<div data-when="meals" hidden><p class="rg-hint">Tick each meal they will eat with us.</p>'+mealGrid(p)+'</div></div>'+
  '<div data-when="overnight" class="rg-sub"><h4>Room</h4><div class="rg-room"></div><label class="rg-full">Anyone else they would like to room with (names)<input data-k="roomOther"></label>'+
    radios('linens','No',['Yes','No'],'Linens ($'+F.addons.linens+': pillow, sheets, towels and a blanket)?')+
    radios('access','No',['Yes','No'],'Do they need an accessible room (for example a walk in shower)?')+'<label data-when="access" hidden class="rg-full">Tell us what they need<input data-k="accessNote"></label>'+
    radios('fridge','No',['Yes','No'],'Fridge in the room for medical reasons ($'+F.addons.fridge+' for the week)?')+'</div>'+
  '<div class="rg-sub"><h4>Meals</h4><p class="rg-hint">Dietary needs, if any.</p>'+checks('diet',F.diet,p.diet)+'<label class="rg-full">Other dietary needs or allergies<input data-k="dietOther"></label></div>'+
  '<details data-when="teen" hidden class="rg-more"><summary>Volunteering and activities (optional)</summary>'+F.volunteer.map(function(g){return '<h4>'+esc(g.group)+'</h4>'+checks('vol',g.items,p.vol)}).join('')+'<label class="rg-full">Other ways they could help<input data-k="volOther"></label><h4>Activities they would like to join</h4>'+checks('acts',F.activities,p.acts)+'</details>'+
  '<div class="rg-cost"><span></span><b></b></div>';
  el.addEventListener('input',function(e){upd(p,el,e.target)});el.addEventListener('change',function(e){upd(p,el,e.target)});
  el.querySelector('[data-x]').addEventListener('click',function(){people.splice(people.indexOf(p),1);el.remove();refresh()});
  return el}

function upd(p,el,t){
  var k=t.dataset.k;
  if(t.dataset.meal!==undefined){p.meals[t.dataset.meal]=t.checked}
  else if(t.dataset.room!==undefined){p.roomWith[t.dataset.room]=t.checked}
  else if(k){if(t.type==='checkbox')p[k][t.value]=t.checked;else if(t.type==='radio'){if(t.checked)p[k]=t.value}else p[k]=(k==='a'||k==='d')?+t.value:t.value;
    if(k==='a'&&p.d<p.a){p.d=p.a;el.querySelector('[data-k=d]').value=p.d}if(k==='d'&&p.d<p.a){p.a=p.d;el.querySelector('[data-k=a]').value=p.a}}
  t.classList.remove('rg-bad');refresh()}

function show(el,sel,on){el.querySelectorAll('[data-when="'+sel+'"]').forEach(function(x){x.hidden=!on})}
function strip(a,d){var h='';DAYS.forEach(function(dy,di){h+='<div class="cd"><small>'+esc(dy.label).replace(' ','<br>')+'</small>';dy.meals.split('').forEach(function(t){var g=mi(di,t);h+='<span class="ch'+(g>=a&&g<=d?' on':'')+'">'+t+'</span>'});h+='</div>';if(di<DAYS.length-1)h+='<span class="mn'+(di>=M[a].day&&di<M[d].day?' on':'')+'">&#9790;</span>'});return h}

function refresh(){
  var total=0,over=0;
  people.forEach(function(p,i){var el=host.querySelector('[data-id="'+p.id+'"]'),age=ageMin(p);
    el.querySelector('.num').textContent=i+1;el.querySelector('.rg-nm').textContent=name(p,i);el.querySelector('[data-x]').hidden=people.length<2;
    show(el,'minor',age!==null&&age<18);show(el,'sponsor',age!==null&&age<18&&p.guardian==='No');show(el,'teen',age!==null&&age>=13);
    show(el,'part',p.stay==='part');show(el,'meals',p.stay==='meals');show(el,'overnight',overnight(p));show(el,'access',p.access==='Yes');
    if(p.stay==='part')el.querySelector('.cs').innerHTML=strip(p.a,p.d);
    // Room with: other people in this household
    var others=people.filter(function(o){return o!==p}),rm=el.querySelector('.rg-room');
    rm.innerHTML=others.length?'<p class="rg-hint">Room with someone in your household?</p><div class="rg-ck">'+others.map(function(o){return '<label><input type="checkbox" data-room="'+o.id+'"'+(p.roomWith[o.id]?' checked':'')+'> '+esc(name(o,people.indexOf(o)))+'</label>'}).join('')+'</div>':'';
    var pr=price(p);total+=pr.total;if(overnight(p))over++;
    el.querySelector('.rg-cost span').textContent=age===null?'Choose their age to see the cost':pr.lines.map(function(l){return l[0]}).join(' + ');
    el.querySelector('.rg-cost b').textContent=pr.later?'Price sent later':money(pr.total)});
  document.getElementById('rg-adjoin').hidden=over<2;
  document.getElementById('rg-run').textContent=money(total);return total}

function add(){var p=newPerson();if(!people.length){p.first=E('contact_first').value;p.last=E('contact_last').value}else p.last=people[0].last;people.push(p);var el=card(p);host.appendChild(el);el.querySelector('[data-k=first]').value=p.first;el.querySelector('[data-k=last]').value=p.last;refresh();return el}
document.getElementById('rg-add').addEventListener('click',function(){var el=add();el.querySelector('[data-k=first]').focus()});

// Household: show "Which country?" only for Other
function hh(){form.querySelectorAll('[data-show]').forEach(function(x){var s=x.dataset.show.split('=');x.hidden=E(s[0]).value!==s[1]})}
form.addEventListener('change',hh);hh();

function check(step){var bad=[];
  var box=form.querySelector('[data-step="'+step+'"]');
  box.querySelectorAll('[required]').forEach(function(x){if(x.closest('[hidden]'))return;var ok=x.value.trim()!==''&&(x.type!=='email'||/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(x.value.trim()));x.classList.toggle('rg-bad',!ok);if(!ok)bad.push(x)});
  if(step===2){people.forEach(function(p){if(p.stay==='meals'&&!Object.keys(p.meals).some(function(k){return p.meals[k]})){var g=host.querySelector('[data-id="'+p.id+'"] .rg-meals');g.classList.add('rg-bad');bad.push(g)}})}
  if(bad.length){bad[0].scrollIntoView({block:'center'});if(bad[0].focus)bad[0].focus();msg(box,'Please fill in the highlighted '+(bad.length===1?'answer':'answers')+'.')}else msg(box,'');return !bad.length}
function msg(box,t){var m=box.querySelector('.rg-err');if(!m){m=document.createElement('p');m.className='rg-err';m.setAttribute('role','alert');box.querySelector('.br').before(m)}m.textContent=t;m.hidden=!t}
function go(n){var cur=+form.querySelector('.rg-step:not([hidden])').dataset.step;if(n>cur&&!check(cur))return;
  if(n===2&&!people.length)add();if(n===3)review();
  form.querySelectorAll('.rg-step').forEach(function(s){s.hidden=+s.dataset.step!==n});
  document.querySelectorAll('.rg-steps li').forEach(function(l){if(+l.dataset.s===n)l.setAttribute('aria-current','step');else l.removeAttribute('aria-current')});
  form.querySelector('[data-step="'+n+'"] h2').scrollIntoView({block:'start'})}
form.querySelectorAll('[data-go]').forEach(function(b){b.addEventListener('click',function(){go(+b.dataset.go)})});

function collect(){var items={},rows=[],total=0,hhv={};['contact_first','contact_last','email','phone','street','city','state','zip','country','country_other','ecclesia','emergency_name','emergency_phone'].forEach(function(k){hhv[k]=E(k).value.trim()});
  ['first_time','adjoining','financial_assistance'].forEach(function(k){var x=form.querySelector('[name='+k+']:checked');hhv[k]=x?x.value:''});hhv.other_needs=E('other_needs').value.trim();
  var later=[];people.forEach(function(p,i){var pr=price(p),r=range(p);total+=pr.total;if(pr.later)later.push(name(p,i));pr.items.forEach(function(it){var key=it[0]+'|'+it[2];items[key]=items[key]||[it[0],0,it[2]];items[key][1]+=it[1]});
    var on=function(o){return Object.keys(o).filter(function(k){return o[k]})};
    rows.push({'Household email':hhv.email,'Contact':hhv.contact_first+' '+hhv.contact_last,'Phone':hhv.phone,'First name':p.first,'Last name':p.last,'Age':F.ages[+p.age].label,'Gender':p.gender,'Ecclesia':hhv.ecclesia,'Baptized':p.baptized,'T-shirt':p.shirt,
      'Stay':pr.stayText,'Arrives':p.stay==='meals'?'':mealLabel(r[0]),'Leaves after':p.stay==='meals'?'':mealLabel(r[1]),'Nights':p.stay==='meals'?0:pr.nights,'Breakfasts':pr.counts.B,'Lunches':pr.counts.L,'Dinners':pr.counts.D,
      'Linens':overnight(p)?p.linens:'No','Fridge':overnight(p)?p.fridge:'No','Room with':overnight(p)?on(p.roomWith).map(function(id){var o=people.filter(function(x){return x.id==id})[0];return o?name(o,people.indexOf(o)):''}).concat(p.roomOther?[p.roomOther]:[]).join('; '):'',
      'Accessible room':overnight(p)&&p.access==='Yes'?(p.accessNote||'Yes'):'','Adjoining rooms':hhv.adjoining,'Parent attending':ageMin(p)<18?p.guardian:'','Sponsor':ageMin(p)<18&&p.guardian==='No'?p.sponsor:'','Sponsor email':ageMin(p)<18&&p.guardian==='No'?p.sponsorEmail:'',
      'Dietary':on(p.diet).concat(p.dietOther?[p.dietOther]:[]).join('; '),'Volunteer':on(p.vol).concat(p.volOther?[p.volOther]:[]).join('; '),'Activities':on(p.acts).join('; '),
      'Cost':pr.later?null:pr.total,'Household total':0,'Financial assistance':hhv.financial_assistance,'First time':hhv.first_time,'Emergency contact':hhv.emergency_name+' '+hhv.emergency_phone,'Country':hhv.country==='Other'?hhv.country_other:hhv.country})});
  rows.forEach(function(r){r['Household total']=total});
  return {hh:hhv,rows:rows,total:total,later:later,items:Object.keys(items).map(function(k){return items[k]})}}
function csv(rows){if(!rows.length)return '';var cols=Object.keys(rows[0]),q=function(v){v=String(v==null?'':v);return /[",\n]/.test(v)?'"'+v.replace(/"/g,'""')+'"':v};return [cols.map(q).join(',')].concat(rows.map(function(r){return cols.map(function(c){return q(r[c])}).join(',')})).join('\n')}
function itemsHtml(items){return '<table><tr><th>On the payment page, add</th><th>Quantity</th><th>Amount</th></tr>'+items.map(function(it){return '<tr><td>'+esc(it[0])+'</td><td>'+it[1]+'</td><td>'+money(it[1]*it[2])+'</td></tr>'}).join('')+'</table>'}

function review(){var c=collect(),h='';
  people.forEach(function(p,i){var pr=price(p);h+='<div class="rg-rv"><b>'+esc(name(p,i))+'</b><ul>'+pr.lines.map(function(l){return '<li><span>'+esc(l[0])+'</span><span>'+amt(l[1])+'</span></li>'}).join('')+'</ul></div>'});
  h+='<div class="rg-run"><span>'+(c.later.length?'Total due now':'Total due for your household')+'</span><b>'+money(c.total)+'</b></div>'+(c.later.length?'<p class="rg-hint">The price for '+esc(c.later.join(', '))+' will be sent to you later.</p>':'');
  document.getElementById('rg-review').innerHTML=h}

form.addEventListener('submit',function(e){e.preventDefault();if(!check(3))return;var c=collect(),btn=document.getElementById('rg-send');
  E('people_count').value=people.length;E('total').value=c.total.toFixed(2);E('payment_items').value=c.items.map(function(it){return it[1]+' x '+it[0]+' ('+money(it[2])+')'}).join('; ');
  E('summary').value=c.rows.map(function(r){return r['First name']+' '+r['Last name']+' ('+r['Age']+'): '+r['Stay']+', '+amt(r['Cost'])}).join('\n')+'\nTotal: '+money(c.total);
  E('attendees_csv').value=csv(c.rows);E('attendees_json').value=JSON.stringify(c.rows);
  var live=/(^|\.)glcbs\.org$|netlify\.app$/.test(location.hostname);btn.disabled=true;
  (live?fetch('/',{method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded'},body:new URLSearchParams(new FormData(form)).toString()}).then(function(r){if(!r.ok)throw 0}):Promise.resolve()).then(function(){done(c,live)},function(){btn.disabled=false;msg(form.querySelector('[data-step="3"]'),'Sorry, the registration did not send. Please try again, or email '+F.registrar_email+'.')})});

function done(c,live){form.hidden=true;document.querySelector('.rg-steps').hidden=true;var d=document.getElementById('rg-done');
  var pay=F.payment_url?'<div class="br"><a class="b bd" target="_blank" rel="noopener" href="'+esc(F.payment_url)+'">'+esc(F.payment_label)+'</a></div>':'<p class="note">The 2027 payment page is not set up yet. In the live form this button opens it.</p>';
  d.innerHTML='<div class="hd"><h2>Thank you, your registration is in</h2><p>We sent the details to the registrar'+(F.test&&!live?' (not in this test copy)':'')+'. '+(c.later.length?'Your total due now is <b>'+money(c.total)+'</b>. We will send the price for '+esc(c.later.join(', '))+' later.':'Your total is <b>'+money(c.total)+'</b>.')+'</p></div>'+
  (c.total>0?'<h3>Pay online</h3><p>Open the payment page and add these items. They add up to your total.</p>'+itemsHtml(c.items)+pay+'<p class="rg-hint">Prefer to send a check? Mail it to '+esc(D.check.join(', '))+'.'+(c.hh.financial_assistance==='Yes'?' You asked about financial assistance, so the treasurer will contact you before you pay.':'')+'</p>':(c.later.length?'<p>There is nothing to pay yet. We will send your price later.</p>':'<p>There is nothing to pay for your household.</p>'))+
  (F.test?'<details class="rg-more" open><summary>Test only: what the registrar receives (one row per person)</summary><div class="tw">'+table(c.rows)+'</div></details>':'');
  d.hidden=false;d.scrollIntoView({block:'start'})}
function table(rows){var cols=Object.keys(rows[0]);return '<table class="rg-x-t"><tr>'+cols.map(function(c){return '<th>'+esc(c)+'</th>'}).join('')+'</tr>'+rows.map(function(r){return '<tr>'+cols.map(function(c){return '<td>'+esc(c==='Cost'||c==='Household total'?amt(r[c]):r[c])+'</td>'}).join('')+'</tr>'}).join('')+'</table>'}
})();
