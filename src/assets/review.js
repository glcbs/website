(function(){
  var KEY='glcbs-review-notes',NK='glcbs-review-name';
  var nm=document.getElementById('rv-name'),box=nm.closest('.rv-who'),prog=document.querySelector('.rv-prog');
  var forms=[].slice.call(document.querySelectorAll('form.rv-n'));
  var SHEET=(document.querySelector('[data-sheet]')||{dataset:{}}).dataset.sheet||'';
  function anyOk(ps){return new Promise(function(ok,no){var left=ps.length;ps.forEach(function(p){p.then(ok,function(){if(!--left)no()})})})}
  function load(){try{return JSON.parse(localStorage.getItem(KEY))||{}}catch(e){return {}}}
  function save(s){try{localStorage.setItem(KEY,JSON.stringify(s))}catch(e){}}
  function sec(f){return f.elements.namedItem('section').value}
  try{nm.value=localStorage.getItem(NK)||''}catch(e){}
  nm.addEventListener('input',function(){box.classList.remove('rv-need');try{localStorage.setItem(NK,nm.value)}catch(e){}});
  function show(f){
    var list=f.querySelector('.rv-sent'),items=load()[sec(f)]||[];
    list.innerHTML='';
    items.forEach(function(it){var li=document.createElement('li');var sm=document.createElement('small');sm.textContent='Sent '+it.at;li.appendChild(sm);li.appendChild(document.createTextNode(it.note));list.appendChild(li)});
    list.hidden=!items.length;
  }
  function progress(){
    var s=load(),counted=forms.filter(function(f){return sec(f)!=='Anything else'}),done=0;
    counted.forEach(function(f){if((s[sec(f)]||[]).length)done++});
    prog.textContent=done?('You have answered '+done+' of '+counted.length+' parts.'+(done===counted.length?' That is all of them. Thank you.':'')):'';
    document.querySelectorAll('.rv-toc a').forEach(function(a){
      var t=document.querySelector(a.getAttribute('href'));if(!t)return;
      var fs=[].slice.call(t.querySelectorAll('form.rv-n'));
      var all=fs.length&&fs.every(function(f){return (s[sec(f)]||[]).length});
      a.classList.toggle('rv-done',!!all);
    });
  }
  function send(f,text){
    var msg=f.querySelector('.rv-m'),btns=f.querySelectorAll('button'),ta=f.elements.namedItem('note');
    var who=nm.value.trim();
    if(!who){msg.textContent='Add your name at the top of the page first.';box.classList.add('rv-need');box.scrollIntoView({behavior:'smooth',block:'center'});nm.focus({preventScroll:true});return}
    f.elements.namedItem('name').value=who;
    ta.value=text;
    var body=new URLSearchParams(new FormData(f)).toString();
    btns.forEach(function(b){b.disabled=true});msg.textContent='Sending…';
    var toNetlify=fetch('/',{method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded'},body:body}).then(function(r){if(!r.ok)throw new Error(r.status)});
    var toSheet=SHEET?fetch(SHEET,{method:'POST',mode:'no-cors',headers:{'Content-Type':'application/x-www-form-urlencoded'},body:body}):Promise.reject(new Error('no sheet'));
    anyOk([toNetlify,toSheet]).then(function(){
      var s=load();
      (s[sec(f)]=s[sec(f)]||[]).push({note:text,at:new Date().toLocaleString([], {month:'short',day:'numeric',hour:'numeric',minute:'2-digit'})});
      save(s);ta.value='';show(f);progress();msg.textContent='Sent. Thank you.';
    }).catch(function(){ta.value=text;msg.textContent='That did not send. Please try again.'}).then(function(){btns.forEach(function(b){b.disabled=false})});
  }
  forms.forEach(function(f){
    show(f);
    var ta=f.elements.namedItem('note'),msg=f.querySelector('.rv-m');
    f.addEventListener('submit',function(e){
      e.preventDefault();
      var text=ta.value.trim();
      if(!text){msg.textContent='Type a note first.';ta.focus();return}
      send(f,text);
    });
    var ok=f.querySelector('.rv-ok-b');
    if(ok)ok.addEventListener('click',function(){
      var text=ta.value.trim();
      send(f,text?'Looks right, with a note: '+text:'Looks right');
    });
  });
  progress();
  if(location.search.indexOf('sent=1')>-1){var h=location.hash&&document.querySelector(location.hash+' .rv-m');if(h)h.textContent='Sent. Thank you.'}
})();
