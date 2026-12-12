'use strict';
const sectionNames={
  cover:['Cerita Utama','Cover Story'], profiles:['Jejak Alumni','Alumni Profiles'],
  giving:['Kembali Berbakti','Alumni Giving Back'], campus:['Dari Kampus','Campus Dispatches'],
  opportunities:['Peluang & Agenda','Opportunities and Events'], followup:['Susulan JALINAN','What Happened Next?']
};
let desk=null, deskVerified=false;
const period=(day,language)=>new Date(day+'T12:00:00+08:00').toLocaleDateString(language==='ms'?'ms-MY':'en-GB',{day:'numeric',month:'long',year:'numeric',timeZone:'Asia/Kuala_Lumpur'});
function editorialSections(){
  return [
    tr('Muka Hadapan','Front Cover'), tr('Prakata Editor AI','Editor’s Letter'),
    tr('Kandungan','Contents'), tr('Cerita Utama','Cover Story'),
    tr('Jejak Alumni','Alumni Spotlight'), tr('Alumni di Kampus & Komuniti','Alumni in Action'),
    tr('Susulan & Peluang','Follow-ups and Opportunities'), tr('Tentang JALINAN','Credits'),
    tr('Muka Belakang','Back Cover')
  ];
}
function weeklyFormatLabel(story, language) {
  const names = {
    archive: ['Dari Arkib', 'From the Archive'], explainer: ['Rencana Penerangan', 'Explainer'],
    career: ['Laluan Kerjaya', 'Career Path'], practice: ['Panduan Berbakti', 'Ways to Contribute'],
    guide: ['Panduan Praktikal', 'Practical Guide'], revisit: ['JALINAN Revisit', 'JALINAN Revisit']
  };
  const name = names[story.format || (story.section === 'guide' ? 'guide' : 'report')];
  if (!name) return '';
  const label = name[language === 'ms' ? 0 : 1];
  return story.format === 'archive' ? label + ' · ' + story.year : label;
}
function weeklyTitles(){
  if(weeklyIssue.number===2 && !weeklyIssue.letter) return [tr('Muka depan','Cover'),tr('Kandungan','Contents'),...weeklyIssue.stories.map(s=>coverEscape(s[lang].title))];
  const titles=editorialSections();
  weeklyIssue.stories.slice(0,4).forEach((s,i)=>{titles[i+3]+=' · '+coverEscape(s[lang].title);});
  if(weeklyIssue.number===3) titles.push('Industri Alumni');
  for(const s of weeklyIssue.stories.slice(4)) titles.push(tr(...sectionNames[s.section])+' · '+coverEscape(s[lang].title));
  if(weeklyIssue.briefs?.length)titles.push(tr('Berita Ringkas Alumni','Alumni News in Brief'));
  return titles;
}
function contentsPage(titles,indices){
  return '<div class="kicker">JALINAN</div><h2>'+tr('Dalam edisi ini','Inside this issue')+'</h2>'+
    indices.map(i=>'<div class="contents-list"><button data-page="'+i+'"><b></b><span>'+titles[i]+'</span></button></div>').join('');
}
// Reserve a different theme for each feature while pictures are loading or unavailable.
function featureIllustrations(issue,cover){
  const used=new Set([cover]);
  const preferred=['achievement','memory','campus','future'];
  const picks=new Map();
  function take(story,kind){
    const file=storyImages[kind];
    if(!file || used.has(file))return;
    used.add(file);
    picks.set(story.key,kind);
  }
  for(const story of issue.stories)if(Object.hasOwn(storyImages,story.illustration))take(story,story.illustration);
  issue.stories.forEach((story,index)=>{
    if(picks.has(story.key))return;
    const order=[preferred[index],story.section==='profiles'?'heritage':'connections',...Object.keys(storyImages)];
    for(const kind of order){
      take(story,kind);
      if(picks.has(story.key))break;
    }
    if(!picks.has(story.key))picks.set(story.key,preferred[index%preferred.length]);
  });
  return picks;
}
let editionIllustrations=new Map();
function storyPage(s,section){
  const copy=s[lang];
  const portalPhoto=s.photo && /^[0-9a-f]{24}$/.test(s.photo)?'/api/jalinan/photos/'+s.photo:'';
  const existingFigure=portalPhoto && !failedSourcePhotos.has(portalPhoto)?
    '<figure class="art photo-art story-art portal-photo"><img data-original-photo src="'+portalPhoto+'" alt="'+coverEscape(copy.title)+'"><figcaption class="art-label">'+coverEscape(s.photoCredit||s.sources[0].label)+'</figcaption></figure>':
    art(editionIllustrations.get(s.key));
  const photos=s.sourceGallery ? sourceGalleryFigure(s,existingFigure) : {opening:existingFigure,later:''};
  const label = weeklyFormatLabel(s,lang);
  let revisit = '';
  if (s.format === 'revisit') {
    const original = s.revisit;
    const href = '?issue='+Number(original.issue)+'&amp;article='+Number(original.article);
    revisit = '<p class="story-copy"><strong>'+tr('Catatan editor','Editor’s note')+'</strong> · '+coverEscape(original.note[lang])+'</p>'+
      '<p class="source"><a href="'+href+'">'+tr('Baca rencana asal','Read the original feature')+' · '+tr('Bil. ','Issue ')+String(original.issue).padStart(2,'0')+' · '+period(original.date,lang)+' ↗</a></p>';
  }
  const heading = '<div class="kicker">'+section+(label?' · '+coverEscape(label):'')+'</div><h2>'+coverEscape(copy.title)+'</h2>';
  const portrait = photos.portrait && s.format === 'report';
  const opening = portrait
    ? '<header class="portrait-profile">'+heading+'<div class="portrait-intro">'+photos.opening+
      '<p class="portrait-lead">'+coverEscape(copy.body[0])+'</p></div></header>'
    : heading+revisit+photos.opening;
  return opening+copy.body.slice(portrait ? 1 : 0).map((p,i)=>'<p class="story-copy">'+coverEscape(p)+'</p>'+(i===0?photos.later:'')).join('')+
    '<p class="source">'+tr('Sumber','Sources')+' · '+s.sources.map(r=>'<a target="_blank" rel="noopener noreferrer" href="'+coverEscape(r.url)+'">'+coverEscape(r.label)+' ↗</a>').join(' · ')+'</p>'+
    (s.corrected?'<p class="smallcredit">'+tr('Dikemas kini','Corrected')+' · '+coverEscape(period(s.corrected.slice(0,10),lang))+'</p>':'');
}
function correctionURL(){
  const url=new URL('https://github.com/Zux12/uitm-alumni/issues/new');
  url.searchParams.set('title','JALINAN · '+tr('Bil. ','Issue ')+coverEdition.number);
  url.searchParams.set('body','Issue '+coverEdition.number+' ('+coverEdition.published+')\nArticle and correction:\nSupporting source:');
  return url.href;
}
function weeklyPage(n){
  if(n===0)return editionCover();
  const stories=weeklyIssue.stories;
  if(weeklyIssue.number===2 && !weeklyIssue.letter){
    if(n===1)return contentsPage(weeklyTitles(),stories.map((_,i)=>i+2));
    return storyPage(stories[n-2],tr(...sectionNames[stories[n-2].section]));
  }
  if(weeklyIssue.briefs?.length && n===weeklyTitles().length-1){
    const title=tr('Berita Ringkas Alumni','Alumni News in Brief');
    const briefs=[...weeklyIssue.briefs].sort((a,b)=>b.source.date.localeCompare(a.source.date));
    return '<h2>'+title+'</h2>'+briefs.map(brief=>{
      const copy=brief[lang], source=brief.source;
      return '<section class="news-brief"><h3>'+coverEscape(copy.title)+'</h3><p>'+coverEscape(copy.summary)+'</p>'+
        '<p class="source">'+period(source.date,lang)+' · <a target="_blank" rel="noopener noreferrer" href="'+coverEscape(source.url)+'">'+
        coverEscape(source.label)+' ↗</a></p></section>';
    }).join('');
  }
  const sections=editorialSections();
  if(n===1)return logo()+'<h2>'+sections[n]+'</h2>'+
    weeklyIssue.letter[lang].split(/\n\s*\n/).map(p=>'<p>'+coverEscape(p)+'</p>').join('');
  if(n===2){
    const contents=contentsPage(weeklyTitles(),readerOrder().filter(id=>id!==0 && id!==2));
    if(weeklyIssue.number!==2)return contents;
    return contents+`<aside class="remembrance"><h3>${tr('Dalam kenangan · Captain AA','In remembrance · Captain AA')}</h3>
      <p>${tr('Salam takziah buat keluarga Allahyarham Muhammad Akhmal Asyraf Mohd, alumni Seni Halus UiTM dan pengacara RARETV yang dikenali sebagai Captain AA. Beliau meninggal dunia di Muscat, Oman, pada 26 November 2026.', 'Our condolences to the family of Muhammad Akhmal Asyraf Mohd, a UiTM fine arts graduate and RARETV presenter known as Captain AA. He passed away in Muscat, Oman, on 26 November 2026.')}</p>
      <a href="?issue=3&amp;article=5">${tr('Baca penghormatan penuh dalam Edisi 3','Read the full tribute in Edition 3')} →</a>
      <small><a target="_blank" rel="noopener noreferrer" href="https://www.astroawani.com/berita-malaysia/akhmal-asyraf-atau-kapten-aa-raretv-meninggal-dunia-di-oman">Astro AWANI ↗</a></small></aside>`;
  }
  if(weeklyIssue.number===3 && n===9){
    return `<section class="industry-teaser">
      <header class="industry-window"><span class="industry-column">Industri Alumni</span>
        <h2>${tr('Halaman ini untuk bisnes anda.', 'This page is for your business.')}</h2>
      </header>
      <div class="industry-welcome">
        <p>${tr('Anda alumni UiTM yang mengusahakan perniagaan sendiri? Kami ingin mengenali anda. Ruangan ini bakal memperkenalkan syarikat, produk dan perkhidmatan alumni kepada warga UiTM.', 'Do you run a business as a UiTM graduate? We’d love to get to know you. This space will introduce alumni-owned companies, products and services to the UiTM community.')}</p>
        <dl><dt>${tr('Ceritakan kisah anda', 'Share your story')}</dt>
          <dd>${tr('Kongsi bagaimana anda bermula dan apa yang menjadikan perniagaan anda istimewa.', 'Tell readers how you got started and what makes your business special.')}</dd>
          <dt>${tr('Temui pelanggan dan rakan niaga', 'Meet customers and collaborators')}</dt>
          <dd>${tr('Bantu pembaca mengenali tawaran anda dan mencari cara untuk membeli, menempah atau bekerjasama.', 'Help readers discover what you offer and how to buy, book a service or work with you.')}</dd>
        </dl>
      </div>
      <footer class="industry-status">${tr('Akan Datang','Coming Soon')}</footer>
    </section>`;
  }
  const extraIndex=n-(weeklyIssue.number===3?10:9);
  if(extraIndex>=0){
    const story=stories[4+extraIndex];
    return storyPage(story,tr(...sectionNames[story.section]));
  }
  if(n>=3 && n<=6)return storyPage(stories[n-3],sections[n]);
  if(n===7){
    const credits=stories.filter(s=>s.photo).map(s=>'<p class="smallcredit">'+coverEscape(s[lang].title)+' · '+coverEscape(s.photoCredit)+'</p>').join('');
    return '<h2>'+sections[n]+'</h2><p>'+tr('Editor: Sistem Editorial AI JALINAN','Editor: JALINAN AI Editorial System')+'</p><p>'+
      tr('Pembangun: Dr Aliana','Developer: Dr Aliana')+'</p><p>'+tr('Setiap artikel memautkan sumber asalnya. Ilustrasi editorial dilabel sebagai karya AI.','Each article links to its sources. Editorial illustrations are labelled as AI artwork.')+'</p>'+(weeklyIssue.revised?'<p class="smallcredit">'+tr('Edisi disemak pada ','Edition revised on ')+period(weeklyIssue.revised,lang)+'</p>':'')+credits+
      '<p class="source"><a href="'+coverEscape(correctionURL())+'" target="_blank" rel="noopener noreferrer">'+tr('Laporkan pembetulan','Submit a correction')+' ↗</a></p>';
  }
  return '<div class="kicker">'+sections[n]+'</div><h2>JALINAN</h2><figure class="art photo-art story-art"><img src="jalinan-weaving.webp" alt="'+tr('Ilustrasi tenunan','Textile illustration')+'"><figcaption class="art-label">'+tr('ILUSTRASI AI','AI ILLUSTRATION')+'</figcaption></figure>'+
    '<p class="lead">'+tr('Terus berhubung. Terus memberi inspirasi.','Stay connected. Keep inspiring.')+'</p><div class="contents-list"><button data-page="0">'+tr('Muka hadapan','Front cover')+'</button></div><p class="source"><a href="#edition-select">'+tr('Arkib edisi','Issue archive')+'</a></p>';
}
function chooseEdition(number,updateLocation=false,article=0){
  if(busy){setTimeout(()=>chooseEdition(number,updateLocation,article),120);return;}
  weeklyIssue=desk?.issues.find(i=>i.number===number)||null;
  coverEdition=inauguralCover;
  if(weeklyIssue){
    const {number,published,stories}=weeklyIssue;
    const images=[number===2?'jalinan-future.webp':'jalinan-editor.webp','jalinan-career.webp','jalinan-heritage.webp','jalinan-learning.webp'];
    coverEdition={number,published,leadStory:stories[0],image:images[(number-1)%4],headline:{},teasers:{}};
    editionIllustrations=featureIllustrations(weeklyIssue,coverEdition.image);
    for(const l of ['ms','en']){
      coverEdition.headline[l]=stories[0][l].title;
      coverEdition.teasers[l]=stories.slice(1,3).map(s=>[weeklyFormatLabel(s,l),s[l].title].filter(Boolean).join(' · '));
    }
  }
  if(updateLocation){const u=new URL(location.href);u.searchParams.set('issue',String(coverEdition.number));u.searchParams.delete('article');history.replaceState(null,'',u);}
  builtLanguage='';sheets=[];index=0;render();
  const count = weeklyIssue ? weeklyIssue.stories.length : 5;
  if (Number.isInteger(article) && article >= 1 && article <= count) {
    const firstArticle = weeklyIssue && !weeklyIssue.letter ? 2 : 3;
    const section=weeklyIssue?.letter && article>4 ? (weeklyIssue.number===3?10:9)+article-5 : firstArticle+article-1;
    go(starts[section]);
  }
}
function deskLabels(){
  if(!desk)return;
  const num=coverEdition.number, stamp=period(coverEdition.published,lang);
  const label=tr('Bil. ','Issue ')+String(num).padStart(2,'0');
  $('reader-issue').textContent=label;
  $('edition-tag').textContent=label+' · '+stamp;
  const overdue=Date.now()-Date.parse(desk.checked+'T23:59:59+08:00')>9*86400000;
  const state=!deskVerified?tr('Status langsung tidak tersedia','Live status unavailable'):desk.paused?tr('Dijeda oleh editor','Paused by editor'):overdue?tr('Semakan mingguan tertangguh','Weekly check overdue'):tr('Aktif · Semakan mingguan','Active · Weekly review');
  $('ai-welcome-status').textContent=state+' · '+tr('Semakan terakhir ','Last checked ')+period(desk.checked,lang);
  const select=$('edition-select');
  select.replaceChildren(...[...desk.issues].reverse().map(i=>new Option(tr('Bil. ','Issue ')+i.number+' · '+period(i.published,lang),String(i.number))),new Option(tr('Edisi sulung','Inaugural issue')+' · '+period(inauguralCover.published,lang),'1'));
  select.value=String(num);
}
async function loadEditions(){
  try {
    const r=await fetch('/api/jalinan/desk',{cache:'no-store',signal:AbortSignal.timeout(8500)});
    if(!r.ok)throw Error();desk=await r.json();deskVerified=true;
  }catch{
    try{const r=await fetch('/jalinan/editions.json',{cache:'no-store'});if(!r.ok)throw Error();desk=await r.json();}
    catch{return;}
  }
  const query=new URLSearchParams(location.search), requested=Number(query.get('issue'));
  chooseEdition(requested===1||desk.issues.some(i=>i.number===requested)?requested:desk.issues.at(-1)?.number||1,false,Number(query.get('article')));
}
$('edition-select').addEventListener('change',e=>chooseEdition(Number(e.target.value),true));
loadEditions();
