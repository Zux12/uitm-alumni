const languagePicker = document.querySelector('.languages');
const labels = Array.from(document.querySelectorAll('[data-en]'), element => ({
  element,
  ms: element.textContent,
  en: element.dataset.en
}));

function showLanguage(language) {
  document.documentElement.lang = language;
  for (const label of labels) label.element.textContent = label[language];
  document.title = document.querySelector('h1').textContent;
  for (const link of document.querySelectorAll('[data-portal-link]')) {
    const target = new URL(link.href);
    if (language === 'en') target.searchParams.set('lang', 'en');
    else target.searchParams.delete('lang');
    link.href = target;
  }
  for (const button of languagePicker.querySelectorAll('button')) {
    button.setAttribute('aria-pressed', String(button.dataset.language === language));
  }
}

languagePicker.hidden = false;
if (new URLSearchParams(location.search).get('lang') === 'en') showLanguage('en');
languagePicker.addEventListener('click', event => {
  const language = event.target.closest('button')?.dataset.language;
  if (!language) return;
  showLanguage(language);
  const url = new URL(location.href);
  url.searchParams.set('lang', language);
  history.replaceState(null, '', url);
});
