'use strict';
const {test}=require('node:test'), assert=require('node:assert/strict');
const express=require('express');
const {advance,validateCatalog}=require('./jalinan-editions');
const {installJalinan,archiveReader}=require('./jalinan');
const catalog=require('../public/jalinan/editions.json');
const fixture={version:1,checked:'2026-11-27',issues:[structuredClone(catalog.issues[0])]};
const nextStory=()=>({...structuredClone(fixture.issues[0].stories[0]),key:'new-campus-update',sources:[{label:'UiTM',url:'https://news.uitm.edu.my/new-campus/',date:'2026-12-03'}]});
test('new issue, quiet week and rerun preserve every prior edition',()=>{
  const quiet=advance(fixture,'2026-12-04',[]);
  assert.deepEqual(quiet.issues,fixture.issues);
  const next=advance(quiet,'2026-12-04',[nextStory()]);
  assert.equal(next.issues.at(-1).number,3);assert.equal(fixture.issues.length,1);
  assert.throws(()=>advance(next,'2026-12-05',[nextStory()]),/duplicate edition/);
  assert.throws(()=>advance(next,'2026-12-03',[]),/newer check/);
});
test('rejects missing translation, duplicate reporting and invalid evidence',()=>{
  for(const change of [
    s=>{s.ms.body=[]},s=>{s.sources=[]},s=>{s.key=fixture.issues[0].stories[0].key},
    s=>{s.sources[0].url=fixture.issues[0].stories[0].sources[0].url+'?utm_medium=other'},
    s=>{s.sources[0].url='javascript:invalid'},s=>{s.sources[0].date='2028-01-01'}
  ]){const s=nextStory();change(s);assert.throws(()=>advance(fixture,'2026-12-04',[s]));}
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
