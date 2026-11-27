'use strict';
const sectionNames={
  cover:['Cerita Utama','Cover Story'], profiles:['Jejak Alumni','Alumni Profiles'],
  giving:['Kembali Berbakti','Alumni Giving Back'], campus:['Dari Kampus','Campus Dispatches'],
  opportunities:['Peluang & Agenda','Opportunities and Events'], followup:['Susulan JALINAN','What Happened Next?']
};
let desk=null, deskVerified=false;
const period=(day,language)=>new Date(day+'T12:00:00+08:00').toLocaleDateString(language==='ms'?'ms-MY':'en-GB',{day:'numeric',month:'long',year:'numeric',timeZone:'Asia/Kuala_Lumpur'});
function weeklyTitles(){
  return [tr('Muka depan','Cover'),tr('Kandungan','Contents'),...weeklyIssue.stories.map(s=>coverEscape(s[lang].title))];
}
function weeklyPage(n){
  if(n===0)return editionCover();
  if(n===1)return '<div class="kicker">JALINAN</div><h2>'+tr('Dalam edisi ini','Inside this issue')+'</h2>'+
    weeklyIssue.stories.map((s,i)=>'<div class="contents-list"><button data-page="'+(i+2)+'"><b></b><span>'+coverEscape(s[lang].title)+'</span></button></div>').join('');
  const s=weeklyIssue.stories[n-2], copy=s[lang], section=sectionNames[s.section];
  const figure=s.photo && /^[0-9a-f]{24}$/.test(s.photo)?
    '<figure class="art photo-art story-art"><img src="/api/jalinan/photos/'+s.photo+'" alt="'+coverEscape(copy.title)+'"><figcaption class="art-label">'+coverEscape(s.sources[0].label)+'</figcaption></figure>':'';
  return '<div class="kicker">'+tr(...section)+'</div><h2>'+coverEscape(copy.title)+'</h2>'+figure+
    copy.body.map(p=>'<p class="story-copy">'+coverEscape(p)+'</p>').join('')+
    '<p class="source">'+tr('Sumber','Sources')+' · '+s.sources.map(r=>'<a target="_blank" rel="noopener noreferrer" href="'+coverEscape(r.url)+'">'+coverEscape(r.label)+' ↗</a>').join(' · ')+'</p>'+
    (s.corrected?'<p class="smallcredit">'+tr('Dikemas kini','Corrected')+' · '+coverEscape(period(s.corrected.slice(0,10),lang))+'</p>':'');
}
function chooseEdition(number,updateLocation=false){
  if(busy){setTimeout(()=>chooseEdition(number,updateLocation),120);return;}
  weeklyIssue=desk?.issues.find(i=>i.number===number)||null;
  coverEdition=inauguralCover;
  if(weeklyIssue){
    const {number,published,stories}=weeklyIssue;
    const images=['jalinan-future.webp','jalinan-career.webp','jalinan-heritage.webp','jalinan-learning.webp'];
    coverEdition={number,published,image:images[(number-1)%4],headline:{},teasers:{}};
    for(const l of ['ms','en']){
      coverEdition.headline[l]=stories[0][l].title;
      coverEdition.teasers[l]=stories.slice(1,3).map(s=>s[l].title);
    }
  }
  if(updateLocation){const u=new URL(location.href);u.searchParams.set('issue',String(coverEdition.number));history.replaceState(null,'',u);}
  builtLanguage='';sheets=[];index=0;render();
}
function deskLabels(){
  if(!desk)return;
  const num=coverEdition.number, stamp=period(coverEdition.published,lang);
  const label=tr('Bil. ','Issue ')+String(num).padStart(2,'0');
  $('reader-issue').textContent=label;
  $('edition-tag').textContent=label+' · '+stamp;
  $('current-edition').textContent=tr('Bil. ','Issue ')+String(desk.issues.at(-1)?.number||1).padStart(2,'0');
  $('edition-checked').textContent=period(desk.checked,lang);
  const overdue=Date.now()-Date.parse(desk.checked+'T23:59:59+08:00')>9*86400000;
  const state=!deskVerified?tr('Status langsung tidak tersedia','Live status unavailable'):desk.paused?tr('Dijeda oleh editor','Paused by editor'):overdue?tr('Semakan mingguan tertangguh','Weekly check overdue'):tr('Aktif · Semakan mingguan','Active · Weekly review');
  $('publisher-status').textContent=state;
  $('weekly-schedule').textContent=desk.paused?'—':tr('Jumaat · waktu Malaysia','Friday · Malaysia time');
  $('ai-welcome-status').textContent=state+' · '+tr('Semakan terakhir ','Last checked ')+period(desk.checked,lang);
  const select=$('edition-select');
  select.replaceChildren(...[...desk.issues].reverse().map(i=>new Option(tr('Bil. ','Issue ')+i.number+' · '+period(i.published,lang),String(i.number))),new Option(tr('Edisi sulung','Inaugural issue')+' · '+period(inauguralCover.published,lang),'1'));
  select.value=String(num);
  const link=document.querySelector('.ai-report');
  const url=new URL('https://github.com/Zux12/uitm-alumni/issues/new');
  url.searchParams.set('title','JALINAN · '+label);url.searchParams.set('body','Issue '+num+' ('+coverEdition.published+')\nArticle and correction:\nSupporting source:');link.href=url;
}
async function loadEditions(){
  try {
    const r=await fetch('/api/jalinan/desk',{cache:'no-store',signal:AbortSignal.timeout(8500)});
    if(!r.ok)throw Error();desk=await r.json();deskVerified=true;
  }catch{
    try{const r=await fetch('/jalinan/editions.json',{cache:'no-store'});if(!r.ok)throw Error();desk=await r.json();}
    catch{return;}
  }
  const requested=Number(new URLSearchParams(location.search).get('issue'));
  chooseEdition(requested===1||desk.issues.some(i=>i.number===requested)?requested:desk.issues.at(-1)?.number||1);
}
$('edition-select').addEventListener('change',e=>chooseEdition(Number(e.target.value),true));
loadEditions();
