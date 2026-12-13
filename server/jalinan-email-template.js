'use strict';
const {origin} = require('./jalinan-mail');
const escape = value => String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function buildEmail(issue, {preview=false}={}) {
  const lead = issue.stories.find(story=>story.key===issue.newsletterLead) || issue.stories[0];
  const issueUrl = origin + '/jalinan.html?issue=' + Number(issue.number);
  const article = story => issueUrl + '&amp;article=' + (issue.stories.indexOf(story)+1);
  const teaser = lang => escape((!lead.corrected && lead.newsletter?.[lang]) || lead[lang].body[0]);
  const photo = lead.sourceGallery?.photos.find(p=>/^\/jalinan\/photos\/[\w.-]+$/.test(p.file));
  const image = photo ? '<img width="300" style="display:block;max-width:100%;height:auto;margin:auto" src="'+origin+escape(photo.file)+'" alt="'+escape(photo.caption.ms)+'"><p style="font-size:12px;text-align:center">'+escape(lead.sourceGallery.credit)+'</p>' : '';
  const stories = issue.stories.filter(s=>s!==lead).slice(0,3).map(s=>
    '<p style="margin:0;padding:14px 0;border-bottom:1px solid #ddd3ca"><a style="color:#512c51" href="'+article(s)+'"><b>'+escape(s.ms.title)+'</b><br><span lang="en">'+escape(s.en.title)+'</span></a></p>').join('');
  const footer = preview ? 'Pratonton e-mel · Email preview' : '<a style="color:#564451" href="{{{RESEND_UNSUBSCRIBE_URL}}}">Berhenti melanggan / Unsubscribe</a>';
  const subject = 'JALINAN ' + String(issue.number).padStart(2,'0') + ' · ' + lead.ms.title;
  const html = '<!doctype html><html lang="ms"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>'+escape(subject)+'</title></head>'+
    '<body style="margin:0;background:#f3efe9;color:#291e2c;font:16px/1.55 Arial,sans-serif"><table role="presentation" width="100%" cellspacing="0" cellpadding="0"><tr><td align="center">'+
    '<table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:600px;text-align:left;background:#fffdf9"><tr><td style="background:#492a49;color:#fff;padding:24px">'+
    '<p style="margin:0;font: bold 42px Georgia">JALINAN</p>Mingguan Alumni UiTM · Bil. '+Number(issue.number)+' · '+escape(issue.published)+'</td></tr>'+
    '<tr><td style="padding:24px"><h1 style="font: bold 31px/1.14 Georgia;margin:0 0 8px">'+escape(lead.ms.title)+'</h1><p lang="en" style="font:italic 20px Georgia">'+escape(lead.en.title)+'</p>'+
    image+'<p>'+teaser('ms')+'</p><p lang="en">'+teaser('en')+'</p><a style="display:inline-block;padding:10px 16px;background:#492a49;color:white;text-decoration:none" href="'+article(lead)+'">Baca kisah utama / Read the lead story</a>'+
    '<h2 style="font:24px Georgia;margin-top:32px">Dalam edisi ini / Inside this issue</h2>'+stories+
    '<p><a style="color:#512c51" href="'+issueUrl+'">Baca edisi penuh / Read the full issue →</a></p></td></tr><tr><td style="padding:18px 24px;background:#ede6df;font-size:13px">'+footer+'</td></tr></table></td></tr></table></body></html>';
  return {subject,html};
}

function publishedIssue(issues, number) {
  const today = new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Kuala_Lumpur',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());
  return issues.find(i=>i.number===number && i.number>=4 && i.published<=today);
}
module.exports = {buildEmail,publishedIssue};
