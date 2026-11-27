
(()=>{
 const dialog=document.getElementById('ai-welcome');
 let english=false;
 try{english=localStorage.getItem('jalinan-language')==='en'}catch{}
 const copy=english?{
 title:'Human stories. A new chapter with AI.',
 body:'Discover JALINAN, a UiTM alumni magazine with a bilingual AI editor. Each issue brings together verified stories from across the alumni community.',
 status:'Checking the latest edition and editorial status…',
 read:'Explore the magazine',close:'Close introduction',pause:'Pause countdown',resume:'Resume countdown',count:'Closing in'
 }:{
 title:'Kisah manusia. Bab baharu bersama AI.',
 body:'Kenali JALINAN, majalah alumni UiTM bersama editor AI dwibahasa. Setiap edisi menghimpunkan cerita komuniti alumni daripada sumber yang disahkan.',
 status:'Menyemak edisi dan status editorial terkini…',
 read:'Terokai majalah',close:'Tutup pengenalan',pause:'Jeda kira detik',resume:'Sambung kira detik',count:'Ditutup dalam'
 };
 document.getElementById('ai-welcome-title').textContent=copy.title;
 document.getElementById('ai-welcome-copy').textContent=copy.body;
 document.getElementById('ai-welcome-status').textContent=copy.status;
 document.getElementById('ai-welcome-read').textContent=copy.read;
 document.getElementById('ai-welcome-close').setAttribute('aria-label',copy.close);
 const toggle=document.getElementById('ai-welcome-timer'),fill=document.getElementById('ai-welcome-progress-fill');
 let remaining=30,paused=false,timer;
 function paint(){toggle.textContent=paused?copy.resume:copy.count+' '+remaining+'s · '+copy.pause;toggle.setAttribute('aria-pressed',String(paused));fill.style.width=(remaining/30*100)+'%'}
 function close(){dialog.close()}
 toggle.addEventListener('click',()=>{paused=!paused;paint()});
 document.getElementById('ai-welcome-close').addEventListener('click',close);
 document.getElementById('ai-welcome-read').addEventListener('click',close);
 dialog.addEventListener('close',()=>{clearInterval(timer);document.getElementById('book').focus({preventScroll:true})});
 paint();
 if(typeof dialog.showModal==='function'){
  dialog.showModal();
  timer=setInterval(()=>{if(paused||document.hidden)return;remaining--;paint();if(remaining<=0)close()},1000);
 }
})();
