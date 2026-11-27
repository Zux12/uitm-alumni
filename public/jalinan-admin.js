'use strict';
function editBrief(){
  $('jalinan-clearance').hidden=!(user?.role==='admin'&&current?.status==='accepted');
  if($('jalinan-clearance').hidden)return;
  const b=current.jalinan;
  $('brief-title').value=b?.title||title(current);
  $('brief-credit').value=b?.credit||current.campus||'';
  $('brief-copy').value=b?.summary||'';
  $('brief-photo').replaceChildren(new Option('Tanpa foto / No photo',''),...(current.files||[]).filter(f=>f.kind==='photo').map(f=>new Option(f.name,f.id)));
  $('brief-photo').value=b?.photo||'';$('withdraw-brief').hidden=!b;
}
async function releaseBrief(release){
  const data={release,version:current.version,title:$('brief-title').value,credit:$('brief-credit').value,summary:$('brief-copy').value,photo:$('brief-photo').value};
  const row=await api('/api/reports/'+current._id+'/jalinan',{method:'PUT',body:data});
  current={...row,files:current.files};populate();message(release?'JALINAN excerpt released.':'JALINAN excerpt withdrawn.');
}
$('release-brief').onclick=()=>action(()=>releaseBrief(true));
$('withdraw-brief').onclick=()=>action(()=>releaseBrief(false));
let adminDesk=null;
function adminStory(){return adminDesk?.issues.flatMap(i=>i.stories).find(s=>s.key===$('correct-story').value);}
function fillCorrection(){
  const s=adminStory();if(!s)return;
  for(const lang of ['ms','en']){
    $('title-'+lang).value=s[lang].title;$('body-'+lang).value=s[lang].body.join('\n\n');
  }
}
async function loadEditorialControls(){
  adminDesk=await api('/api/jalinan/desk');
  $('jalinan-pause').checked=adminDesk.paused;
  $('correct-story').replaceChildren(...[...adminDesk.issues].reverse().flatMap(i=>i.stories.map(s=>new Option(i.number+' · '+s.ms.title,s.key))));
  fillCorrection();
}
$('editorial-controls').addEventListener('toggle',()=>{if($('editorial-controls').open)action(loadEditorialControls);});
$('correct-story').onchange=fillCorrection;
$('save-pause').onclick=()=>action(async()=>{
  await api('/api/jalinan/settings',{method:'PUT',body:{paused:$('jalinan-pause').checked}});message('JALINAN publishing setting saved.');
});
$('save-correction').onclick=()=>action(async()=>{
  const s=adminStory();if(!s)return;const body={};
  for(const lang of ['ms','en'])body[lang]={title:$('title-'+lang).value.trim(),body:$('body-'+lang).value.split(/\n\s*\n/).map(p=>p.trim()).filter(Boolean)};
  await api('/api/jalinan/corrections/'+s.key,{method:'PUT',body});const key=s.key;await loadEditorialControls();$('correct-story').value=key;fillCorrection();message('JALINAN correction published.');
});

if(current&&user)editBrief();
