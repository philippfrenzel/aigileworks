const buttons = document.querySelectorAll('.languages button');
const translated = document.querySelectorAll('[data-en]');
translated.forEach(el => { el.dataset.de = el.textContent; });

function selectLanguage(lang) {
  document.documentElement.lang = lang;
  buttons.forEach(button => button.setAttribute('aria-pressed', String(button.lang === lang)));
  translated.forEach(el => { el.textContent = el.dataset[lang]; });
  document.querySelectorAll('a[href^="./index.html"]').forEach(link => {
    link.search = lang === 'en' ? '?lang=en' : '';
  });
}
buttons.forEach(button => button.addEventListener('click', () => selectLanguage(button.lang)));
if (new URLSearchParams(location.search).get('lang') === 'en') selectLanguage('en');
