'use strict';
(async function () {
  const form = document.querySelector('form');
  const button = form.querySelector('button');
  const status = document.querySelector('#status');
  const token = location.hash.slice(1);
  if (token) history.replaceState(null, '', location.pathname);
  const unavailable = 'Langganan belum dibuka. / Subscriptions are not open yet.';
  const retry = 'Sila cuba lagi sebentar lagi. / Please try again later.';
  try {
    const ready = await fetch('/api/jalinan/mail/status').then(r => r.json());
    if (!ready.enabled) { status.textContent = unavailable; return; }
    const {csrf} = await fetch('/api/auth/session').then(r => r.json());
    if (token) {
      document.querySelector('#fields').remove();
      document.querySelector('#title').textContent = 'Sahkan langganan / Confirm subscription';
    }
    button.textContent = token ? 'Sahkan / Confirm' : 'Langgan / Subscribe';
    form.hidden = false;
    status.textContent = '';
    form.addEventListener('submit', async event => {
      event.preventDefault();
      button.disabled = true;
      try {
        const payload = token ? {token} : {email:form.elements.email.value,consent:form.elements.consent.checked,lang:localStorage.getItem('jalinan-language') || 'ms'};
        const response = await fetch('/api/jalinan/mail/' + (token ? 'confirm' : 'signup'), {
          method:'POST',headers:{'Content-Type':'application/json','X-CSRF-Token':csrf},body:JSON.stringify(payload)
        });
        if (response.status === 410) {
          form.hidden = true;
          status.textContent = 'Pautan telah digunakan atau tamat tempoh. / This link was used or has expired.';
          return;
        }
        if (!response.ok) throw Error();
        form.hidden = true;
        status.textContent = token ? 'Permohonan disahkan. / Your request is confirmed.' : 'Semak e-mel untuk mengesahkan langganan. / Check your inbox to confirm your subscription.';
      } catch { status.textContent = retry; button.disabled = false; }
    });
  } catch { status.textContent = retry; }
})();
