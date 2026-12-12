'use strict';
// Run in a fresh checkout. Publish the resulting single-file change using a non-forced Git update.
const fs=require('node:fs'), path=require('node:path');
const {advance,fillWeeklySlots}=require('../server/jalinan-editions');
const catalogPath=path.join(__dirname,'../public/jalinan/editions.json');
const reserve=require('./jalinan-reserve.json');
const [checked, input, option] = process.argv.slice(2);
if (!checked || !input || process.argv.length > 5 || (option && option !== '--preview')) {
  throw Error('Usage: node scripts/jalinan-publish.js YYYY-MM-DD draft.json [--preview]');
}
const catalog=JSON.parse(fs.readFileSync(catalogPath));
const draft=JSON.parse(fs.readFileSync(input));
if (option === '--preview') {
  if(draft.briefs?.length){
    const preview=advance(catalog,checked,{...draft,letter:draft.letter || {ms:'Pratonton',en:'Preview'}},reserve);
    const latest=preview.issues.at(-1);
    console.log(JSON.stringify({stories:latest.stories,briefs:draft.briefs.map(brief=>({
      issue:preview.issues.find(issue=>issue.briefs?.some(item=>item.key===brief.key)).number,brief
    }))},null,2));
  }else{
    console.log(JSON.stringify(fillWeeklySlots(catalog,draft.stories,reserve),null,2));
  }
  process.exit(0);
}
if(catalog.issues.at(-1)?.number>=4 && !draft.newsletterLead){
  throw Error('Choose the most interesting verified story and supply its key as newsletterLead.');
}
const result=advance(catalog,checked,draft,reserve);
const tmp=catalogPath+'.'+process.pid+'.tmp';
try { fs.writeFileSync(tmp,JSON.stringify(result,null,2)+'\n',{flag:'wx'}); fs.renameSync(tmp,catalogPath); }
finally { fs.rmSync(tmp,{force:true}); }
console.log('Editorial check',result.review||'published',result.checked,'· Current issue',(result.issues.at(-1)?.number||1));
