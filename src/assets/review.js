(function(){
  var KEY='glcbs-review-notes',NK='glcbs-review-name';
  var nm=document.getElementById('rv-name');
  function load(){try{return JSON.parse(localStorage.getItem(KEY))||{}}catch(e){return {}}}
  function save(s){try{localStorage.setItem(KEY,JSON.stringify(s))}catch(e){}}
  try{nm.value=localStorage.getItem(NK)||''}catch(e){}
  nm.addEventListener('input',function(){try{localStorage.setItem(NK,nm.value)}catch(e){}});
  function show(f){
    var sec=f.elements.namedItem('section').value,list=f.querySelector('.rv-sent'),items=load()[sec]||[];
    list.innerHTML='';
    items.forEach(function(it){var li=document.createElement('li');var sm=document.createElement('small');sm.textContent='Sent '+it.at;li.appendChild(sm);li.appendChild(document.createTextNode(it.note));list.appendChild(li)});
    list.hidden=!items.length;
  }
  document.querySelectorAll('form.rv-n').forEach(function(f){
    show(f);
    f.addEventListener('submit',function(e){
      e.preventDefault();
      var ta=f.elements.namedItem('note'),msg=f.querySelector('.rv-m'),btn=f.querySelector('button');
      var text=ta.value.trim();
      if(!text){msg.textContent='Type a note first.';ta.focus();return}
      var who=nm.value.trim(),box=nm.closest('.rv-who');
      if(!who){msg.textContent='Add your name at the top of the page first.';box.classList.add('rv-need');nm.focus();box.scrollIntoView({behavior:'smooth',block:'center'});return}
      box.classList.remove('rv-need');
      f.elements.namedItem('name').value=who;
      var body=new URLSearchParams(new FormData(f)).toString();
      btn.disabled=true;msg.textContent='Sending…';
      fetch('/',{method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded'},body:body}).then(function(r){
        if(!r.ok)throw new Error(r.status);
        var s=load(),sec=f.elements.namedItem('section').value;
        (s[sec]=s[sec]||[]).push({note:text,at:new Date().toLocaleString([], {month:'short',day:'numeric',hour:'numeric',minute:'2-digit'})});
        save(s);ta.value='';show(f);msg.textContent='Sent. Thank you.';
      }).catch(function(){msg.textContent='That did not send. Please try again.'}).then(function(){btn.disabled=false});
    });
  });
  if(location.search.indexOf('sent=1')>-1){var h=location.hash&&document.querySelector(location.hash+' .rv-m');if(h)h.textContent='Sent. Thank you.'}
})();
