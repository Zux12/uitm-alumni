'use strict';
// Run in a fresh checkout. Publish the resulting single-file change using a non-forced Git update.
const fs=require('node:fs'), path=require('node:path');
const {advance}=require('../server/jalinan-editions');
const catalogPath=path.join(__dirname,'../public/jalinan/editions.json');
if(process.argv.length!==4) throw Error('Usage: node scripts/jalinan-publish.js YYYY-MM-DD draft.json (published, quiet or held)');
const result=advance(JSON.parse(fs.readFileSync(catalogPath)),process.argv[2],JSON.parse(fs.readFileSync(process.argv[3])));
const tmp=catalogPath+'.'+process.pid+'.tmp';
try { fs.writeFileSync(tmp,JSON.stringify(result,null,2)+'\n',{flag:'wx'}); fs.renameSync(tmp,catalogPath); }
finally { fs.rmSync(tmp,{force:true}); }
console.log('Editorial check',result.review||'published',result.checked,'· Current issue',(result.issues.at(-1)?.number||1));
