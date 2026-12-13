'use strict';
const {ObjectId}=require('mongodb');
const bundled=require('../public/jalinan/editions.json');
const {validateCatalog, validateStory}=require('./jalinan-editions');
const archiveURL='https://raw.githubusercontent.com/Zux12/uitm-alumni/main/public/jalinan/editions.json';
function archiveReader(request=fetch) {
  let archive=validateCatalog(bundled), retryAfter=0, pending;
  return async function read() {
    if(Date.now()<retryAfter) return archive;
    if(!pending) pending=(async()=>{
      try {
        const r=await request(archiveURL,{signal:AbortSignal.timeout(3500)});
        if(!r.ok) throw Error('Archive unavailable');
        const next=validateCatalog(await r.json());
        if(next.checked>=archive.checked && next.issues.length>=archive.issues.length) archive=next;
        retryAfter=Date.now()+180000;
      } catch { retryAfter=Date.now()+30000; }
      finally { pending=null; }
      return archive;
    })();
    return pending;
  };
}
function publicBrief(r) {
  const b=r.jalinan;
  return {id:String(r._id),title:b.title,summary:b.summary,credit:b.credit,photo:b.photo||null,clearedAt:b.clearedAt};
}
function installJalinan(app,{db,bucket,auth,admin,load,readArchive=archiveReader()}) {
  const reports=db.collection('reports'),settings=db.collection('jalinan_settings'),edits=db.collection('jalinan_corrections');
  const flags=async()=>await settings.findOne({_id:'publisher'})||{paused:false};
  app.get('/api/jalinan/sources',async(req,res)=>{
    const rows=await reports.find({status:'accepted','jalinan.clearedAt':{$exists:true}},
      {projection:{jalinan:1}}).sort({'jalinan.clearedAt':-1}).limit(100).toArray();
    res.json({paused:(await flags()).paused,briefs:rows.map(publicBrief)});
  });
  app.get('/api/jalinan/sources/:id',async(req,res)=>{
    if(!ObjectId.isValid(req.params.id))return res.sendStatus(404);
    const row=await reports.findOne({_id:new ObjectId(req.params.id),status:'accepted','jalinan.clearedAt':{$exists:true}},{projection:{jalinan:1}});
    if(!row)return res.sendStatus(404);
    res.json(publicBrief(row));
  });
  app.get('/api/jalinan/photos/:id',async(req,res)=>{
    if(!ObjectId.isValid(req.params.id))return res.sendStatus(404);
    const row=await reports.findOne({status:'accepted','jalinan.photo':req.params.id},{projection:{_id:1}});
    if(!row)return res.sendStatus(404);
    const id=new ObjectId(req.params.id), f=await db.collection('uploads.files').findOne({_id:id,'metadata.reportId':String(row._id),'metadata.kind':'photo'});
    if(!f)return res.sendStatus(404);
    res.type(f.metadata.contentType);const stream=bucket.openDownloadStream(id);
    stream.on('error',()=>res.headersSent?res.destroy():res.sendStatus(404));stream.pipe(res);
  });
  async function readDesk(){
    const [archive,config,corrections]=await Promise.all([readArchive(),flags(),edits.find({}).toArray()]);
    const byKey=new Map(corrections.map(c=>[c._id,c]));
    const issues=archive.issues.map(issue=>({...issue,stories:issue.stories.map(story=>{
      const edit=byKey.get(story.key);
      return edit?{...story,ms:edit.ms,en:edit.en,corrected:edit.at}:story;
    })}));
    return {...archive,issues,paused:config.paused};
  }
  app.get('/api/jalinan/desk',async(req,res)=>res.json(await readDesk()));
  app.get('/jalinan/email/:issue',async(req,res)=>{
    const {buildEmail,publishedIssue}=require('./jalinan-email-template');
    const issue=publishedIssue((await readDesk()).issues,Number(req.params.issue));
    if(!issue) return res.sendStatus(404);
    res.set('Cache-Control','no-store').type('html').send(buildEmail(issue,{preview:true}).html);
  });
  app.put('/api/jalinan/settings',auth,admin,async(req,res)=>{
    if(typeof req.body.paused!=='boolean')return res.sendStatus(400);
    await settings.updateOne({_id:'publisher'},{$set:{paused:req.body.paused}},{upsert:true});
    res.json({paused:req.body.paused});
  });
  app.put('/api/jalinan/corrections/:key',auth,admin,async(req,res)=>{
    const archive=await readArchive();
    const story=archive.issues.flatMap(i=>i.stories).find(s=>s.key===req.params.key);
    if(!story)return res.sendStatus(404);
    const at=new Date(), {ms,en}=req.body;
    try {validateStory({...story,ms,en});} catch(e){return res.status(400).json({error:e.message});}
    await edits.updateOne({_id:story.key},{$set:{ms:{title:ms.title,body:ms.body},en:{title:en.title,body:en.body},at}},{upsert:true});
    res.json({ok:true,at});
  });
  app.put('/api/reports/:id/jalinan',auth,admin,load,async(req,res)=>{
    const {title,summary,credit,photo,version,release}=req.body;
    if(typeof release!=='boolean'||!Number.isInteger(version))return res.sendStatus(400);
    if(release){
      if(req.report.status!=='accepted')return res.status(409).json({error:'Accept this report before releasing an excerpt.'});
      if(![title,summary,credit].every(v=>typeof v==='string'&&v.trim()) || title.length>140 || summary.length>5000 || credit.length>150)
        return res.status(400).json({error:'Provide a public title, excerpt and source credit within the field limits.'});
      if(photo && (!ObjectId.isValid(photo)||!await db.collection('uploads.files').findOne({_id:new ObjectId(photo),'metadata.kind':'photo','metadata.reportId':req.params.id})))return res.sendStatus(400);
    }
    const update=release?{$set:{jalinan:{title:title.trim(),summary:summary.trim(),credit:credit.trim(),photo:photo||null,clearedAt:new Date()}}}:{$unset:{jalinan:''}};
    const row=await reports.findOneAndUpdate({_id:req.report._id,version}, {...update,$inc:{version:1}},{returnDocument:'after'});
    if(!row)return res.status(409).json({error:'This report changed. Reopen before editing.'});res.json(row);
  });
}
module.exports={installJalinan,archiveReader,publicBrief};
