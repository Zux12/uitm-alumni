'use strict';
const {test}=require('node:test'), assert=require('node:assert/strict');
const express=require('express');
const {advance,validateCatalog}=require('./jalinan-editions');
const {installJalinan,archiveReader}=require('./jalinan');
const catalog=require('../public/jalinan/editions.json');
const fixture={version:1,checked:'2026-11-27',issues:[structuredClone(catalog.issues[0])]};
function fullDraft(){
  const stories=['cover','profiles','giving','guide'].map(section=>{
    const story=structuredClone(fixture.issues[0].stories[0]);
    for(const lang of ['ms','en']) story[lang].title+=' '+section;
    return {...story,key:'new-'+section,section,sources:[{label:'UiTM',url:'https://news.uitm.edu.my/'+section,date:'2026-12-03'}]};
  });
  return {outcome:'published',letter:{ms:'Prakata untuk isu ini.',en:'A letter for this issue.'},stories};
}
test('quiet and held checks keep the previous edition and numbering, then allow a complete issue',()=>{
  const quiet=advance(fixture,'2026-12-04',{outcome:'quiet'});
  assert.deepEqual(quiet.issues,fixture.issues);assert.equal(quiet.checked,'2026-12-04');assert.equal(quiet.review,'quiet');
  const held=advance(quiet,'2026-12-11',{outcome:'held'});
  assert.equal(held.review,'held');assert.equal(held.issues.length,1);
  assert.deepEqual(advance(held,'2026-12-11',{outcome:'held'}),held);
  const next=advance(held,'2026-12-18',fullDraft());
  assert.equal(next.issues.at(-1).number,3);assert.equal(next.review,'published');assert.equal(fixture.issues.length,1);
  assert.strictEqual(advance(next,'2026-12-18',[]),next);
  assert.throws(()=>advance(next,'2026-12-19',fullDraft()),/duplicate edition/);
  assert.throws(()=>advance(next,'2026-12-03',[]),/newer check/);
  assert.throws(()=>advance(held,'2026-12-12',{outcome:'error'}));
  assert.throws(()=>advance(held,'2026-12-12',{outcome:'quiet',stories:[]}));
});
test('new editions require bilingual letter, distinct stories in order, dated evidence and photo credits',()=>{
  for(const change of [
    d=>{delete d.letter.ms}, d=>{d.stories.pop()},d=>{d.stories.reverse()},d=>{d.stories[3].section='campus'},
    d=>{d.stories[1].key=d.stories[0].key},d=>{d.stories[1].ms.title=d.stories[0].ms.title},
    d=>{d.stories[0].ms.body=[]},d=>{d.stories[0].sources=[]},d=>{d.stories[0].key=fixture.issues[0].stories[0].key},
    d=>{d.stories[0].sources[0].url=fixture.issues[0].stories[0].sources[0].url+'?utm_medium=other'},
    d=>{d.stories[0].sources[0].url='javascript:invalid'},d=>{d.stories[0].sources[0].date='2028-01-01'},
    d=>{d.stories[0].photo='00112233445566778899aabb'}
  ]){const draft=fullDraft();change(draft);assert.throws(()=>advance(fixture,'2026-12-04',draft));}
  assert.throws(()=>advance(fixture,'2026-12-04',fullDraft().stories));
  validateCatalog(catalog);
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
