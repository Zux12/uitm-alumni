'use strict';
const {origin} = require('./jalinan-mail');
function buildEmail(issue, {preview=false}={}) {
  const number = Number(issue.number);
  const issueUrl = origin + '/jalinan.html?issue=' + number;
  const subject = `JALINAN Bil. ${number} kini terbit | Issue ${number} is out`;
  const footer = preview ? 'Pratonton e-mel · Email preview' : '<a style="color:#564451" href="{{{RESEND_UNSUBSCRIBE_URL}}}">Berhenti melanggan / Unsubscribe</a>';
  const html = `<!doctype html>
<html lang="ms"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${subject}</title>
<style>
  body,table,td,a {-webkit-text-size-adjust:100%;-ms-text-size-adjust:100%}
  table {border-spacing:0;mso-table-lspace:0;mso-table-rspace:0}
  .read-link:hover,.read-link:focus {background-color:#59365d !important}
  @media only screen and (max-width:520px) {
    .outer {padding:12px 6px !important}
    .inset {padding-left:20px !important;padding-right:20px !important}
    .masthead {font-size:40px !important;line-height:46px !important}
    .edition {font-size:28px !important;line-height:34px !important}
    .read-link {display:block !important;text-align:center}
    .action {width:100% !important}
  }
</style></head>
<body style="margin:0;padding:0;background-color:#f3efe9;color:#312733;font-family:Arial,Helvetica,sans-serif">
<div style="display:none;max-height:0;overflow:hidden;mso-hide:all">Baca edisi minggu ini dalam talian. Read this week’s issue online.</div>
<table role="presentation" width="100%" cellspacing="0" cellpadding="0" bgcolor="#f3efe9"><tr><td class="outer" align="center" style="padding:32px 12px">
<!--[if mso]><table role="presentation" width="600" cellspacing="0" cellpadding="0"><tr><td><![endif]-->
<table role="presentation" width="100%" cellspacing="0" cellpadding="0" bgcolor="#fffdf9" style="max-width:600px;text-align:left;border:1px solid #dfd7cd;border-radius:12px;overflow:hidden;background-color:#fffdf9">
<tr><td class="inset" bgcolor="#432843" style="padding:27px 34px 24px;background-color:#432843;border-top:5px solid #bd985a;border-radius:11px 11px 0 0">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr>
<td valign="middle"><h1 class="masthead" style="margin:0;font:bold 55px/60px Georgia,'Times New Roman',serif;color:#fffaf0">JALINAN</h1></td>
<td align="right" valign="middle" style="color:#e8cf97"><p style="margin:0;font:700 10px/16px Arial,sans-serif;letter-spacing:1px">BIL. / ISSUE</p><p class="edition" style="margin:0;font:36px/39px Georgia,serif">${number}</p></td>
</tr></table>
<p style="margin:9px 0 0;font:13px/20px Arial,sans-serif;color:#f1e6ec">Mingguan Alumni UiTM · UiTM Alumni Weekly</p>
</td></tr>
<tr><td class="inset" style="padding:29px 34px 0">
<h2 style="margin:0 0 9px;font:bold 24px/30px Georgia,serif;color:#432843">Salam alumni UiTM,</h2>
<p style="margin:0;font:16px/25px Arial,sans-serif">JALINAN Bil. ${number} kini terbit. Mari ikuti kisah dan berita daripada komuniti alumni UiTM dalam edisi minggu ini.</p>
</td></tr>
<tr><td class="inset" style="padding:20px 34px 0">
<div lang="en" style="border-top:1px solid #dfd7cd;padding-top:18px">
<h2 style="margin:0 0 9px;font:italic 23px/29px Georgia,serif;color:#432843">Dear UiTM alumni,</h2>
<p style="margin:0;font:16px/25px Arial,sans-serif">JALINAN Issue ${number} is out. Catch up on stories and news from the UiTM alumni community in this week’s edition.</p></div>
</td></tr>
<tr><td class="inset" style="padding:24px 34px 0">
<table role="presentation" class="action" cellspacing="0" cellpadding="0"><tr><td bgcolor="#432843" style="background-color:#432843;border-radius:6px;border-left:4px solid #bd985a;mso-padding-alt:14px 20px">
<a class="read-link" style="display:inline-block;padding:14px 20px;color:#ffffff;text-decoration:none;font:bold 16px/20px Arial,sans-serif;border-radius:0 6px 6px 0" href="${issueUrl}">Baca Bil. ${number} / Read Issue ${number} →</a>
</td></tr></table>
<p style="margin:24px 0 27px;color:#665963;font:14px/22px Arial,sans-serif">Salam mesra / Warm regards,<br><strong style="color:#432843">JALINAN UiTM Alumni</strong></p>
</td></tr>
<tr><td class="inset" bgcolor="#f1ece4" style="padding:14px 34px;border-top:1px solid #dfd7cd;background-color:#f1ece4;border-radius:0 0 11px 11px">
<table role="presentation" width="100%" cellspacing="0" cellpadding="0"><tr><td valign="middle"><img src="${origin}/uitm.png" alt="UiTM" width="90" style="display:block;width:90px;height:auto;border:0"></td>
<td align="right" valign="middle" style="padding-left:12px;color:#564451;font:12px/18px Arial,sans-serif">${footer}</td></tr></table>
</td></tr></table>
<!--[if mso]></td></tr></table><![endif]-->
</td></tr></table></body></html>`;
  return {subject,html};
}

function publishedIssue(issues, number) {
  const today = new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Kuala_Lumpur',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());
  return issues.find(i=>i.number===number && i.number>=4 && i.published<=today);
}
module.exports = {buildEmail,publishedIssue};
