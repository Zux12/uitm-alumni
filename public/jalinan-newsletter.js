'use strict';

// Keep the newsletter's typography independent of the fixed A4 reader.
const newsletterRoot=$('newsletter').attachShadow({mode:'open'});
const newsletterStyle=document.createElement('link');
newsletterStyle.rel='stylesheet';
newsletterStyle.href='jalinan-newsletter.css?v=1';
const newsletterMain=document.createElement('main');
newsletterRoot.append(newsletterStyle,newsletterMain);

let signupOpen=false;
fetch('/api/jalinan/mail/status').then(r=>r.json()).then(status=>{
  signupOpen=status.enabled===true;
  if(signupOpen && newsletterMain.firstChild) renderNewsletter();
}).catch(()=>{});

function renderNewsletter(){
  const issue=weeklyIssue, stories=issue.stories;
  const lead=stories.find(s=>s.key===issue.newsletterLead)||stories[0];
  const remaining=stories.filter(s=>s!==lead);
  const opportunity=remaining.length>3 && remaining.find(s=>['opportunities','guide','followup'].includes(s.section));
  const features=remaining.filter(s=>s!==opportunity);
  const esc=coverEscape;
  const label=s=>s.newsletter?.label || (sectionNames[s.section] ? tr(...sectionNames[s.section]) : tr('Panduan alumni','Alumni guide'));
  const topic=s=>[label(s),weeklyFormatLabel(s,lang)].filter(Boolean).map(esc).join(' · ');
  const title=s=>esc(s[lang].title);
  const teaser=s=>esc((!s.corrected && s.newsletter?.[lang])||s[lang].body[0]);
  const storyURL=s=>'?issue='+issue.number+'&amp;article='+(stories.indexOf(s)+1);
  function read(s,text=tr('Baca kisah','Read story'),cls='read'){
    return '<a class="'+cls+'" href="'+storyURL(s)+'">'+text+' <b aria-hidden="true">↗</b></a>';
  }
  function visual(s,hero=false){
    const gallery=s.sourceGallery;
    const photo=gallery?.photos.find(p=>p.file && !failedSourcePhotos.has(p.file));
    const portal=s.photo && /^[0-9a-f]{24}$/.test(s.photo) && '/api/jalinan/photos/'+s.photo;
    const file=photo?.file || (portal && !failedSourcePhotos.has(portal) && portal);
    const caption=photo?.caption[lang]||s[lang].title;
    const baseClass=hero?'':'pic';
    if(file){
      return '<figure class="'+baseClass+' original"><img data-news-original src="'+esc(file)+'" alt="'+esc(caption)+'"><figcaption>'+
        esc(photo?gallery.credit:s.photoCredit)+'</figcaption></figure>';
    }
    const meta=s.newsletter;
    if(meta?.poster && !hero){
      return '<div class="pic poster"><strong>'+esc(meta.poster)+'</strong><small>'+esc(meta.posterLine||'')+'</small></div>';
    }
    const kind=Object.hasOwn(storyImages,meta?.illustration)?meta.illustration:editionIllustrations.get(s.key);
    const credit=tr('Ilustrasi AI','AI illustration');
    return '<figure class="'+baseClass+'"><img src="'+esc(storyImages[kind])+'" alt="'+esc(illustrationDetails[kind]?.[lang]||credit)+'"><figcaption class="'+(hero?'':'ai')+'">'+credit+'</figcaption></figure>';
  }
  function feature(s,wide=false){
    return '<article class="'+(wide?'wide':'')+'">'+visual(s)+'<div><div class="ey">'+topic(s)+'</div><h3>'+title(s)+'</h3><p>'+
      teaser(s)+'</p>'+read(s)+'</div></article>';
  }
  const archive=[...desk.issues].reverse().concat(inauguralCover);
  const options=archive.map(i=>'<option value="'+i.number+'"'+(i.number===issue.number?' selected':'')+'>'+
    tr('Bil. ','Issue ')+String(i.number).padStart(2,'0')+'</option>').join('');
  const briefHTML=(issue.briefs||[]).map(b=>'<article><div class="ey">'+tr('Berita ringkas','Alumni in brief')+
    '</div><h3>'+esc(b[lang].title)+'</h3><p>'+esc(b[lang].summary)+'</p><a class="read" href="'+esc(b.source.url)+'">'+esc(b.source.label)+' ↗</a></article>').join('');
  document.documentElement.lang=lang;
  newsletterMain.innerHTML='<header><div class="line"><label>'+tr('Arkib ','Archive ')+'<select aria-label="'+tr('Arkib edisi','Issue archive')+'">'+options+'</select></label>'+
    '<time datetime="'+esc(issue.published)+'">'+esc(period(issue.published,lang))+'</time><div class="controls" aria-label="Bahasa / Language">'+
    ['ms','en'].map(l=>'<button type="button" data-news-lang="'+l+'" aria-pressed="'+(l===lang)+'">'+(l==='ms'?'BM':'EN')+'</button>').join('')+
    '</div></div><div class="mast"><div><div class="brand">JALINAN</div><div class="tag">'+tr('Mingguan Alumni UiTM','UiTM Alumni Weekly')+
    '</div></div><a href="/"><img src="uitm.png" alt="Universiti Teknologi MARA"></a></div></header>'+
    '<section class="hero"><div class="hero-copy"><div class="ey">'+topic(lead)+'</div><h1>'+title(lead)+'</h1><p>'+teaser(lead)+'</p>'+
    read(lead,tr('Baca kisah utama','Read the lead story'),'btn')+'</div>'+visual(lead,true)+'</section>'+
    '<div class="content"><h2>'+tr('Dalam edisi ini','Inside this issue')+'</h2><section class="pair">'+features.slice(0,2).map(s=>feature(s)).join('')+'</section>'+
    features.slice(2).map(s=>feature(s,true)).join('')+'<section class="info">'+
    (opportunity?'<article><div class="ey">'+topic(opportunity)+'</div><h3>'+title(opportunity)+'</h3><p>'+teaser(opportunity)+'</p>'+read(opportunity)+'</article>':'')+
    briefHTML+'</section></div><footer><p>'+tr('Suntingan Sistem Editorial AI JALINAN · Pembangun: Dr Aliana','Edited by the JALINAN AI Editorial System · Developer: Dr Aliana')+
    '</p>'+(signupOpen?'<a href="/jalinan-subscribe.html">'+tr('Langgan melalui e-mel','Subscribe by email')+'</a>':'')+'<a href="?issue='+issue.number+'&amp;view=magazine">'+tr('Baca edisi penuh','Read the full issue')+' ↗</a></footer>';
}
newsletterRoot.addEventListener('click',e=>{
  const button=e.target.closest('[data-news-lang]');
  if(!button)return;
  lang=button.dataset.newsLang;
  try{localStorage.setItem('jalinan-language',lang);}catch{}
  renderNewsletter();deskLabels();
  newsletterMain.querySelector('[data-news-lang="'+lang+'"]').focus({preventScroll:true});
});
newsletterRoot.addEventListener('change',e=>{
  if(e.target.matches('select'))location.assign('?issue='+Number(e.target.value));
});
newsletterRoot.addEventListener('error',e=>{
  if(!e.target.matches?.('img[data-news-original]'))return;
  failedSourcePhotos.add(e.target.getAttribute('src'));
  renderNewsletter();
},true);
