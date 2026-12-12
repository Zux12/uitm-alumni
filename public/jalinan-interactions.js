'use strict';
const seenCoverFoil = new Set();
let activeTurn = null;

function readerMotionAllowed(){
  return !paused && !matchMedia('(prefers-reduced-motion: reduce)').matches;
}

function updateReaderDetails(){
  const ribbon=$('page-ribbon');
  ribbon.textContent=String(index+1);
  const label=tr('Pilih halaman','Choose a page')+' · '+$('page-count').textContent;
  ribbon.setAttribute('aria-label',label);
  ribbon.title=label;
  ribbon.style.setProperty('--progress',Math.min(100,(index+(mobile()?1:2))/sheets.length*100)+'%');
  $('corner-prev').disabled=$('prev').disabled;
  $('corner-next').disabled=$('next').disabled;
  for(const image of document.querySelectorAll('#book .portal-photo img,#book .page-gap-art img[data-original-photo]')){
    image.tabIndex=0;image.setAttribute('role','button');
    image.setAttribute('aria-label',tr('Besarkan foto','Enlarge photo')+' · '+image.alt);
  }
  showCoverFoil();
}

function showCoverFoil(){
  if(!readerMotionAllowed() || $('ai-welcome').open || index!==0 || seenCoverFoil.has(coverEdition.number))return;
  const heading=$('left').querySelector('.edition-cover-brand h2');
  if(!heading)return;
  // Defer until the initial welcome and edition selection have finished.
  requestAnimationFrame(()=>{
    if(!heading.isConnected || $('ai-welcome').open || !readerMotionAllowed() || seenCoverFoil.has(coverEdition.number))return;
    heading.classList.add('foil-pass');
    seenCoverFoil.add(coverEdition.number);
  });
}

function beginPageTurn(target){
  const forward=target>index, single=mobile();
  const side=single || !forward?$('left'):$('right');
  const turn=$('turner');
  const front=document.createElement('div');front.className='turn-face';
  front.innerHTML=side.innerHTML;turn.replaceChildren(front);
  if(!single){
    const back=document.createElement('div');back.className='turn-face turn-back';
    back.innerHTML=sheetMarkup(forward?target:target+1);turn.appendChild(back);
  }
  turn.className='turn-sheet '+(forward?'turn-next':'turn-prev');
  turn.inert=true;
  busy=true;
  activeTurn={target,side,progress:0,forward,single};
  side.innerHTML=sheetMarkup(target+(forward && !single?1:0));
  drawPageTurn(0);
}

function drawPageTurn(progress){
  const turn=$('turner'), state=activeTurn;
  state.progress=progress;
  const angle=(state.single?91:177)*progress*(state.forward?-1:1);
  turn.style.transform='rotateY('+angle+'deg)';
  turn.style.setProperty('--fold-light',String(Math.sin(Math.PI*progress)));
}

function finishPageTurn(commit){
  const state=activeTurn;
  if(!state || state.settling)return;
  state.settling=true;
  const start=performance.now(), from=state.progress, to=commit?1:0;
  const duration=readerMotionAllowed()?Math.max(120,480*Math.abs(to-from)):0;
  function frame(now){
    const t=duration && readerMotionAllowed()?Math.min(1,(now-start)/duration):1;
    drawPageTurn(from+(to-from)*(1-Math.pow(1-t,2)));
    if(t<1){requestAnimationFrame(frame);return;}
    if(commit){index=Math.min(state.target,sheets.length-1);if(!mobile())index-=index%2;}
    const turn=$('turner');
    turn.className='';turn.replaceChildren();turn.removeAttribute('style');
    activeTurn=null;busy=false;render();
  }
  requestAnimationFrame(frame);
}

function openPageStrip(){
  if(busy)return;
  const list=$('strip-pages'), names=titles();
  list.replaceChildren();
  sheets.forEach((sheet,n)=>{
    const tile=document.createElement('div');
    tile.className='strip-tile';
    const preview=document.createElement('div');
    preview.className='strip-preview';preview.inert=true;
    preview.setAttribute('aria-hidden','true');
    preview.innerHTML=sheetMarkup(n);
    const button=document.createElement('button');
    button.type='button';button.dataset.sheet=String(n);
    const name=document.createElement('span');
    name.innerHTML=names[sheet.story];
    const label=tr('Halaman ','Page ')+(n+1)+' · '+name.textContent;
    button.setAttribute('aria-label',label);button.title=label;
    button.textContent=String(n+1);
    if(n===index)button.setAttribute('aria-current','page');
    tile.append(preview,button);list.appendChild(tile);
  });
  $('page-strip').showModal();
  list.querySelector('[aria-current]').focus();
}

function setupReaderInteractions(){
  const book=$('book');
  $('page-ribbon').onclick=openPageStrip;
  $('strip-close').onclick=()=>$('page-strip').close();
  $('strip-pages').onclick=e=>{
    const button=e.target.closest('button[data-sheet]');
    if(!button)return;
    $('page-strip').close();go(Number(button.dataset.sheet));
  };
  $('page-strip').addEventListener('close',()=>$('strip-pages').replaceChildren());
  $('corner-next').onclick=()=>$('next').click();
  $('corner-prev').onclick=()=>$('prev').click();
  $('ai-welcome').addEventListener('close',showCoverFoil);

  let drag=null, suppressClickUntil=0;
  book.addEventListener('pointerdown',e=>{
    if(busy || !e.isPrimary || e.button!==0 || e.target.closest('a,button,select'))return;
    drag={id:e.pointerId,x:e.clientX,y:e.clientY,started:false};
  });
  book.addEventListener('pointermove',e=>{
    if(!drag || drag.id!==e.pointerId)return;
    const dx=e.clientX-drag.x, dy=e.clientY-drag.y;
    if(!drag.started){
      if(Math.abs(dy)>10 && Math.abs(dy)>=Math.abs(dx)){drag=null;return;}
      if(Math.abs(dx)<12 || Math.abs(dx)<Math.abs(dy)*1.3)return;
      const step=mobile()?1:2, direction=dx<0?1:-1;
      const target=index+step*direction;
      if(target<0 || target>=sheets.length){drag=null;return;}
      Object.assign(drag,{started:true,target,direction,animated:readerMotionAllowed()});
      book.setPointerCapture(e.pointerId);
      if(drag.animated)beginPageTurn(target);
    }
    if(drag.animated)drawPageTurn(Math.max(0,Math.min(.96,-drag.direction*dx/(book.clientWidth/(mobile()?1:2)))));
  });
  function end(e,cancelled){
    if(!drag || drag.id!==e.pointerId)return;
    const gesture=drag;drag=null;
    if(!gesture.started)return;
    suppressClickUntil=performance.now()+350;
    const commit=!cancelled && -(e.clientX-gesture.x)*gesture.direction>Math.min(70,book.clientWidth*.17);
    if(gesture.animated)finishPageTurn(commit);
    else if(commit)go(gesture.target);
  }
  book.addEventListener('pointerup',e=>end(e,false));
  book.addEventListener('pointercancel',e=>end(e,true));
  book.addEventListener('lostpointercapture',e=>end(e,true));
  book.addEventListener('pointerout',e=>{
    if(drag && !drag.started && !book.contains(e.relatedTarget))drag=null;
  });
  book.addEventListener('click',e=>{
    if(performance.now()<suppressClickUntil){e.preventDefault();e.stopImmediatePropagation();}
  },true);
  book.addEventListener('keydown',e=>{
    if(e.target.matches('img[role="button"]') && (e.key===' ' || e.key==='Enter')){e.preventDefault();e.target.click();}
  });
  book.addEventListener('dragstart',e=>{if(e.target.tagName==='IMG')e.preventDefault();});
}
