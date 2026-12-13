'use strict';
const {origin,sender,resend} = require('../server/jalinan-mail');
const {buildEmail,publishedIssue} = require('../server/jalinan-email-template');

async function main() {
  const number = Number(process.argv[2]);
  const segment = process.env.JALINAN_RESEND_SEGMENT_ID;
  if (!Number.isInteger(number) || number < 4 || !process.env.JALINAN_RESEND_API_KEY || !segment) {
    throw Error('Supply an issue number and configure the JALINAN Resend key and segment ID.');
  }
  const response = await fetch(origin+'/api/jalinan/desk',{signal:AbortSignal.timeout(12000)});
  if (!response.ok) throw Error('Published edition unavailable.');
  const desk = await response.json();
  const issue = publishedIssue(desk.issues,number);
  if (!issue || desk.paused) throw Error('Issue unavailable or publishing paused.');
  const result = await resend('/broadcasts','POST',{
    segment_id:segment,from:sender,name:'JALINAN · Issue '+number,...buildEmail(issue),send:false
  });
  console.log('Resend draft created: '+result.id);
}
main().catch(error=>{console.error(error.message,error.status||'');process.exitCode=1;});
