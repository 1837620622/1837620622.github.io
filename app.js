(() => {
 const translated=[...document.querySelectorAll('[data-en]')];
 translated.forEach(el=>el.dataset.zh=el.textContent.trim());
 const zh=document.getElementById('zh'),en=document.getElementById('en'),dialog=document.getElementById('photo-dialog'),large=document.getElementById('large-photo'),caption=document.getElementById('photo-caption'),close=document.getElementById('close-photo');
 const photoButtons=[...document.querySelectorAll('.photo-button')],prev=document.getElementById('prev-photo'),next=document.getElementById('next-photo'); 
 let selected=null,trigger=null,language='zh';
 function setLanguage(lang){
   language=lang;
   const eng=lang==='en';
   translated.forEach(el=>el.textContent=eng?el.dataset.en:el.dataset.zh);
   document.querySelectorAll('[data-alt-en]').forEach(el=>el.alt=eng?el.dataset.altEn:el.dataset.altZh);
   photoButtons.forEach(button=>button.setAttribute('aria-label',(eng?'View photo: ':'查看照片：')+(eng?button.dataset.captionEn:button.dataset.captionZh)));
   close.setAttribute('aria-label',eng?'Close photo':'关闭照片');
   dialog.setAttribute('aria-label',eng?'Photo viewer':'照片预览');
   if(selected){caption.textContent=eng?selected.dataset.captionEn:selected.dataset.captionZh;large.alt=caption.textContent}
   document.documentElement.lang=eng?'en':'zh-CN';
   document.title=eng?'Chuankang Zhang | Academic Website':'章传康｜个人学术主页';
   zh.setAttribute('aria-pressed',String(!eng));en.setAttribute('aria-pressed',String(eng));
   try{localStorage.setItem('ck-language',lang)}catch(_){}
 }
 zh.addEventListener('click',()=>setLanguage('zh'));en.addEventListener('click',()=>setLanguage('en'));
 function showPhoto(button){selected=button;large.src=button.dataset.image;caption.textContent=language==='en'?button.dataset.captionEn:button.dataset.captionZh;large.alt=caption.textContent}
 function step(n){if(!selected)return;showPhoto(photoButtons[(photoButtons.indexOf(selected)+n+photoButtons.length)%photoButtons.length])}
 photoButtons.forEach(button=>button.addEventListener('click',()=>{trigger=button;showPhoto(button);dialog.showModal();close.focus()}));
 prev.addEventListener('click',()=>step(-1));next.addEventListener('click',()=>step(1));
 dialog.addEventListener('keydown',e=>{if(e.key==='ArrowLeft'){e.preventDefault();step(-1)}else if(e.key==='ArrowRight'){e.preventDefault();step(1)}});
 close.addEventListener('click',()=>dialog.close());dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close()});
 dialog.addEventListener('close',()=>{large.removeAttribute('src');if(trigger)trigger.focus();selected=null;trigger=null});
 let initial='zh';try{if(localStorage.getItem('ck-language')==='en')initial='en'}catch(_){}
 setLanguage(initial);
 const sections=[...document.querySelectorAll('.academic-content section')],links=[...document.querySelectorAll('nav a[href^="#"]')],progress=document.getElementById('reading-progress');
 let pending=false;
 function update(){pending=false;const h=document.documentElement.scrollHeight-innerHeight;progress.style.transform='scaleX('+Math.max(0,Math.min(1,h>0?scrollY/h:0))+')';let active=sections[0];for(const s of sections){if(s.getBoundingClientRect().top<=140)active=s}links.forEach(a=>{if(a.hash==='#'+active.id)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current')})}
 function queue(){if(!pending){pending=true;requestAnimationFrame(update)}}
 addEventListener('scroll',queue,{passive:true});addEventListener('resize',queue,{passive:true});addEventListener('load',queue,{once:true});queue();
 if('IntersectionObserver' in window&&!matchMedia('(prefers-reduced-motion: reduce)').matches){const observer=new IntersectionObserver(entries=>entries.forEach(entry=>{if(entry.isIntersecting){entry.target.classList.add('revealed');observer.unobserve(entry.target)}}),{threshold:.12});sections.forEach(s=>observer.observe(s))}
})();
