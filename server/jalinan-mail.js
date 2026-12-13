'use strict';
const crypto = require('node:crypto');

const origin = 'https://uitm-alumni.com';
const sender = 'JALINAN UiTM Alumni <jalinan@news.uitm-alumni.com>';
const digest = value => crypto.createHash('sha256').update(value).digest('hex');

async function resend(path, method = 'GET', body, request = fetch) {
  const response = await request('https://api.resend.com' + path, {
    method, signal: AbortSignal.timeout(10000),
    headers: {Authorization: 'Bearer ' + process.env.JALINAN_RESEND_API_KEY, 'Content-Type': 'application/json'},
    body: body && JSON.stringify(body)
  });
  if (!response.ok) {
    const error = new Error('Resend request failed');
    error.status = response.status;
    throw error;
  }
  return response.json();
}

async function addSubscriber(email, segment, api = resend) {
  const path = '/contacts/' + encodeURIComponent(email);
  let contact;
  try { contact = await api(path); } catch (err) {
    if (err.status !== 404) throw err;
    try {
      await api('/contacts', 'POST', {email, segments: [{id: segment}]});
      return;
    } catch (createError) {
      // Another signup may have created the shared contact in the meantime.
      contact = await api(path).catch(() => { throw createError; });
    }
  }
  if (!contact.unsubscribed) {
    await api('/contacts/' + encodeURIComponent(contact.id) + '/segments/' + encodeURIComponent(segment), 'POST');
  }
}

function enabled() {
  return Boolean(process.env.JALINAN_SIGNUP_ENABLED === 'true' && process.env.JALINAN_RESEND_API_KEY && process.env.JALINAN_RESEND_SEGMENT_ID);
}

function installSignup(app, db) {
  const pending = db.collection('jalinan_mail_pending');
  app.get('/api/jalinan/mail/status', (req,res) => res.json({enabled: enabled()}));
  app.post('/api/jalinan/mail/signup', async (req,res) => {
    if (!enabled()) return res.sendStatus(503);
    const {email: input, consent, lang} = req.body || {};
    const email = typeof input === 'string' && input.trim().toLowerCase();
    if (!email || email.length > 254 || !/^[^\s@<>,";]+@[^\s@<>,";]+\.[^\s@<>,";]+$/.test(email) || consent !== true) return res.sendStatus(400);
    const now = Date.now();
    const hour = Math.floor(now / 3600000);
    const rate = await pending.findOneAndUpdate({_id:'ip:' + digest(req.ip + ':' + hour)}, {
      $inc:{count:1}, $setOnInsert:{expiresAt:new Date((hour+1)*3600000)}
    }, {upsert:true,returnDocument:'after'});
    if (rate.count > 8) return res.sendStatus(429);
    const token = crypto.randomBytes(32).toString('hex');
    const _id = 'email:' + digest(email);
    try {
      await pending.updateOne({_id, issuedAt:{$not:{$gt:new Date(now - 15*60000)}}}, {$set:{
        email, tokenHash:digest(token), issuedAt:new Date(now), expiresAt:new Date(now + 24*3600000)
      }}, {upsert:true});
    } catch (err) {
      if (err.code === 11000) return res.sendStatus(202);
      throw err;
    }
    const link = origin + '/jalinan-subscribe.html#' + token;
    const en = lang === 'en';
    try {
      await resend('/emails','POST',{from:sender,to:[email],
        subject:en?'Confirm your JALINAN subscription':'Sahkan langganan JALINAN anda',
        text:(en?'To receive the weekly UiTM alumni magazine, confirm your subscription within 24 hours.':'Untuk menerima majalah mingguan alumni UiTM, sahkan langganan anda dalam tempoh 24 jam.') +
          '\n\n' + link + '\n\n' + (en?'If you did not request this, you can ignore this email.':'Abaikan e-mel ini jika anda tidak memohon langganan.')
      });
    } catch (err) {
      await pending.deleteOne({_id,tokenHash:digest(token)});
      throw err;
    }
    res.sendStatus(202);
  });
  app.post('/api/jalinan/mail/confirm', async (req,res) => {
    if (!enabled()) return res.sendStatus(503);
    const token = req.body?.token;
    if (typeof token !== 'string' || !/^[a-f0-9]{64}$/.test(token)) return res.sendStatus(400);
    const record = await pending.findOne({tokenHash:digest(token),expiresAt:{$gt:new Date()}});
    if (!record) return res.sendStatus(410);
    await addSubscriber(record.email,process.env.JALINAN_RESEND_SEGMENT_ID);
    await pending.deleteOne({_id:record._id,tokenHash:record.tokenHash});
    res.sendStatus(204);
  });
}

module.exports = {origin, sender, resend, addSubscriber, installSignup};
