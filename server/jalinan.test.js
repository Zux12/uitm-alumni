'use strict';
const {test}=require('node:test'), assert=require('node:assert/strict');
const express=require('express');
const {advance,fillWeeklySlots,validateCatalog}=require('./jalinan-editions');
const {installJalinan,archiveReader}=require('./jalinan');
const catalog=require('../public/jalinan/editions.json');
// Start weekly publishing scenarios from the four-story November edition.
const novemberIssue={...structuredClone(catalog.issues[0]),revised:'2026-11-28',stories:catalog.issues[0].stories.slice(0,4)};
const fixture={version:1,checked:novemberIssue.revised,issues:[novemberIssue]};
function fullDraft(){
  const stories=['cover','profiles','giving','guide'].map(section=>{
    const story=structuredClone(fixture.issues[0].stories[0]);
    for(const lang of ['ms','en']) story[lang].title+=' '+section;
    return {...story,key:'new-'+section,section,format:section==='guide'?'guide':'report',sources:[{label:'UiTM',url:'https://news.uitm.edu.my/'+section,date:'2026-12-03'}]};
  });
  return {outcome:'published',letter:{ms:'Prakata untuk isu ini.',en:'A letter for this issue.'},stories};
}
const reserves=require('../scripts/jalinan-reserve.json');
test('consecutive quiet weeks can publish complete books with replenishment',()=>{
  const quietDraft={...fullDraft(),stories:[null,null,null,null]};
  const first=advance(fixture,'2026-12-04',quietDraft,reserves);
  const issue=first.issues.at(-1);
  assert.equal(issue.number,3);
  assert.deepEqual(issue.stories,fillWeeklySlots(fixture,quietDraft.stories,reserves));
  assert.ok(issue.stories.every(s=>s.format && s.format!=='report'));
  assert.throws(()=>advance(first,'2026-12-11',quietDraft,issue.stories),/new sourced alternative/);
  const replacements=issue.stories.map(s=>({...s,key:s.key+'-test',sources:[{...s.sources[0],url:'https://example.org/replacement/'+s.key}]}));
  const next=advance(first,'2026-12-11',quietDraft,[...issue.stories,...replacements]);
  assert.deepEqual(next.issues.at(-1).stories,replacements);
  assert.equal(next.issues.at(-1).number,4);
  assert.equal(fixture.issues.length,1);
  assert.throws(()=>advance(first,'2026-12-05',fullDraft()),/duplicate edition/);
  assert.throws(()=>advance(first,'2026-12-03',quietDraft,reserves),/newer check/);
});
test('mixed editions preserve fresh reporting and skip reserve sources already in use',()=>{
  const draft=fullDraft();
  const report=draft.stories[0], other=draft.stories[2];
  draft.stories=[report,null,other,null];
  const candidate={...reserves.find(s=>s.section==='profiles'),sources:report.sources};
  const prepared=fillWeeklySlots(fixture,draft.stories,[candidate,...reserves]);
  assert.strictEqual(prepared[0],report);assert.strictEqual(prepared[2],other);
  assert.notStrictEqual(prepared[1],candidate);
  assert.deepEqual(advance(fixture,'2026-12-04',draft,reserves).issues.at(-1).stories,prepared);
  assert.throws(()=>advance(fixture,'2026-12-04',{...draft,stories:[null,{},null,null]},reserves));
});
test('historical quiet/held checks can be read; scarcity cannot close a new review',()=>{
  for(const outcome of ['quiet','held']){
    validateCatalog({...fixture,review:outcome,checked:'2026-12-04'});
    assert.throws(()=>advance(fixture,'2026-12-04',{outcome}),/section alternatives/);
  }
});
test('new editions require bilingual letter, distinct stories in order, dated evidence and photo credits',()=>{
  for(const change of [
    d=>{delete d.letter.ms}, d=>{d.stories.pop()},d=>{d.stories.reverse()},d=>{d.stories[3].section='campus'},
    d=>{d.stories[1].key=d.stories[0].key},d=>{d.stories[1].ms.title=d.stories[0].ms.title},
    d=>{d.stories[0].ms.body=[]},d=>{d.stories[0].sources=[]},d=>{d.stories[0].key=fixture.issues[0].stories[0].key},
    d=>{d.stories[0].sources[0].url=fixture.issues[0].stories[0].sources[0].url+'?utm_medium=other'},
    d=>{d.stories[0].sources[0].url='javascript:invalid'},d=>{d.stories[0].sources[0].date='2028-01-01'},
    d=>{d.stories[0].photo='00112233445566778899aabb'},
    d=>{d.stories[1].format='archive'},d=>{Object.assign(d.stories[0],{format:'archive',year:2030})},
    d=>{d.stories[1].format='practice'}
  ]){const draft=fullDraft();change(draft);assert.throws(()=>advance(fixture,'2026-12-04',draft));}
  assert.throws(()=>advance(fixture,'2026-12-04',fullDraft().stories));
  validateCatalog(catalog);
});
test('the revised second issue uses the full book and keeps its original publication date',()=>{
  const issue=catalog.issues[0];
  assert.equal(issue.published,'2026-11-27');
  assert.deepEqual(issue.stories.slice(0,4).map(s=>s.section),['cover','profiles','giving','guide']);
  assert.ok(issue.stories.some(s=>s.key==='cita-fashion-alumni-nema-nov-2026'));
  const incomplete=structuredClone(fixture);
  incomplete.issues[0].stories.pop();
  assert.throws(()=>validateCatalog(incomplete),/Required order/);
  const legacyStory=structuredClone(issue.stories[0]);
  validateCatalog({version:1,checked:issue.published,issues:[{number:2,published:issue.published,stories:[legacyStory]}]});
});
test('one Revisit may link to a real feature with its date, original evidence and bilingual note',()=>{
  function draftWithRevisit(){
    const draft=fullDraft(), original=fixture.issues[0];
    Object.assign(draft.stories[0],{format:'revisit',sources:original.stories[0].sources,
      revisit:{issue:2,article:1,date:original.published,note:{ms:'Mengapa dibaca semula.',en:'Why return to this piece.'}}});
    return draft;
  }
  assert.equal(advance(fixture,'2026-12-04',draftWithRevisit()).issues.length,2);
  const inaugural=draftWithRevisit(), first=inaugural.stories[0];
  Object.assign(first.revisit,{issue:1,article:2,date:'2026-11-12'});
  first.sources=[{label:'UiTM Library',url:'https://library.uitm.edu.my/news/reliving-memories',date:'2026-11-11'}];
  assert.doesNotThrow(()=>advance(fixture,'2026-12-04',inaugural));
  for(const change of [
    d=>{d.stories[1]={...d.stories[0],key:'second-revisit',section:'profiles'}},
    d=>{d.stories[0].revisit.issue=3},d=>{d.stories[0].revisit.article=0},
    d=>{d.stories[0].revisit.date='2026-11-12'},d=>{delete d.stories[0].revisit.note.en},
    d=>{d.stories[0].revisit.article=2},d=>{d.stories[0].format='report'}
  ]){const draft=draftWithRevisit();change(draft);assert.throws(()=>advance(fixture,'2026-12-04',draft));}
});
test('briefs follow the original reporting date and survive later weekly publishing',()=>{
  const brief=(key,date)=>({key,source:{date,label:'Newsroom',url:'https://example.org/'+key},
    ms:{title:'Berita',summary:'Ringkasan.'},en:{title:'News',summary:'Summary.'}});
  const late=brief('late-report','2026-11-27'), fresh=brief('fresh-report','2026-11-28');
  const draft={...fullDraft(),briefs:[fresh,late]};
  const result=advance(fixture,'2026-12-04',draft);
  assert.deepEqual(result.issues[0].briefs,[late]);
  assert.equal(result.issues[0].published,fixture.issues[0].published);
  assert.equal(result.issues[0].revised,'2026-12-04');
  assert.deepEqual(result.issues[1].briefs,[fresh]);
  assert.equal(fixture.issues[0].briefs,undefined);
  const next=advance(result,'2026-12-11',{...draft,stories:[null,null,null,null],briefs:[]},reserves);
  assert.deepEqual(next.issues[1].briefs,[fresh]);
  for(const invalid of [brief('future-report','2026-12-05'),{...fresh,en:{}},
      {...fresh,key:draft.stories[0].key},{...fresh,source:draft.stories[0].sources[0]}]){
    assert.throws(()=>advance(fixture,'2026-12-04',{...draft,briefs:[invalid]}));
  }
  assert.throws(()=>advance(fixture,'2026-12-04',{...draft,briefs:[late,late]}));
});
test('falls back to a valid bundled archive during a publishing service outage',async()=>{
  const read=archiveReader(async()=>{throw Error('offline')});
  assert.deepEqual(await read(),catalog);
});
test('public source feed exposes only cleared excerpts; controls require an administrator',async t=>{
  const id='abcdefabcdefabcdefabcdef';
  const record={_id:id,status:'accepted',data:{email:'private@example.test'},jalinan:{title:'Public',summary:'Released text',credit:'Campus',clearedAt:new Date()}};
  const db={collection(name){return {
    find(filter,options){
      if(name==='reports'){assert.deepEqual(filter,{status:'accepted','jalinan.clearedAt':{$exists:true}});assert.deepEqual(options.projection,{jalinan:1});}
      return {sort(){return this},limit(){return this},async toArray(){return name==='reports'?[record]:[]}};
    }, async findOne(){return null}, async updateOne(){throw Error('Unauthorized write');}
  }}};
  const app=express();app.use(express.json());
  installJalinan(app,{db,auth:(req,res,next)=>req.headers.authorization?next():res.sendStatus(401),admin:(req,res)=>res.sendStatus(403),load:()=>{},readArchive:async()=>fixture});
  const server=app.listen(0);t.after(()=>server.close());const root='http://localhost:'+server.address().port;
  const feed=await (await fetch(root+'/api/jalinan/sources')).json();assert.equal(feed.paused,false);assert.equal(feed.briefs[0].summary,'Released text');assert.ok(!JSON.stringify(feed).includes('private'));
  const desk=await (await fetch(root+'/api/jalinan/desk')).json();assert.equal(desk.issues[0].number,2);
  assert.equal((await fetch(root+'/api/jalinan/settings',{method:'PUT'})).status,401);
  assert.equal((await fetch(root+'/api/jalinan/settings',{method:'PUT',headers:{authorization:'campus'}})).status,403);
});
