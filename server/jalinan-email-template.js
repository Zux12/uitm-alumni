'use strict';
const {origin} = require('./jalinan-mail');
function buildEmail(issue, {preview=false}={}) {
  const number = Number(issue.number);
  const issueUrl = origin + '/jalinan.html?issue=' + number;
  const subject = `JALINAN Bil. ${number} kini terbit | Issue ${number} is out`;
  const footer = preview ? 'Pratonton e-mel · Email preview' : '<a style="color:#564451" href="{{{RESEND_UNSUBSCRIBE_URL}}}">Berhenti melanggan / Unsubscribe</a>';
  const html = `<!doctype html>
<html lang="ms"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${subject}</title></head>
<body style="margin:0;background:#f3efe9;color:#291e2c;font:16px/1.55 Arial,sans-serif">
<div style="display:none;max-height:0;overflow:hidden;mso-hide:all">Baca edisi minggu ini dalam talian. Read this week’s issue online.</div>
<table role="presentation" width="100%" cellspacing="0" cellpadding="0"><tr><td align="center">
<table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:600px;text-align:left;background:#fffdf9">
<tr><td style="background:#492a49;color:#fff;padding:24px">
<p style="margin:0;font:bold 42px Georgia,serif">JALINAN</p>Mingguan Alumni UiTM · UiTM Alumni Weekly</td></tr>
<tr><td style="padding:24px">
<p style="margin-top:0"><strong>Salam alumni UiTM,</strong></p>
<p>JALINAN Bil. ${number} kini terbit. Mari ikuti kisah dan berita daripada komuniti alumni UiTM dalam edisi minggu ini.</p>
<div lang="en"><p><strong>Dear UiTM alumni,</strong></p>
<p>JALINAN Issue ${number} is out. Catch up on stories and news from the UiTM alumni community in this week’s edition.</p></div>
<p><a style="display:inline-block;padding:10px 16px;background:#492a49;color:white;text-decoration:none" href="${issueUrl}">Baca Bil. ${number} / Read Issue ${number} →</a></p>
<p style="margin-bottom:0">Salam mesra / Warm regards,<br><strong>JALINAN UiTM Alumni</strong></p></td></tr>
<tr><td style="padding:18px 24px;background:#ede6df;font-size:13px">${footer}</td></tr>
</table></td></tr></table></body></html>`;
  return {subject,html};
}

function publishedIssue(issues, number) {
  const today = new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Kuala_Lumpur',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());
  return issues.find(i=>i.number===number && i.number>=4 && i.published<=today);
}
module.exports = {buildEmail,publishedIssue};
