(() => {
  const key = 'sf-genys-language';
  const controls = document.querySelectorAll('[data-language]');
  const labels = [...document.querySelectorAll('[data-en]')].map(el => [el, el.textContent]);
  function setLanguage(language) {
    document.documentElement.lang = language;
    document.title = language === 'en' ? 'Attendance | SF Genys' : 'Lankomumo registracija | SF Genys';
    for (const [el, lt] of labels) el.textContent = language === 'en' ? el.dataset.en : lt;
    for (const button of controls) button.setAttribute('aria-pressed', String(button.dataset.language === language));
  }
  let initial = 'lt';
  try { if (localStorage.getItem(key) === 'en') initial = 'en'; } catch {}
  setLanguage(initial);
  for (const button of controls) button.addEventListener('click', () => {
    const language = button.dataset.language;
    try { localStorage.setItem(key, language); } catch {}
    setLanguage(language);
  });
})();
