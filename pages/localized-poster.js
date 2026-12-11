(() => {
  'use strict';
  const translated = [];
  for (const attr of ['src', 'href', 'alt']) {
    for (const node of document.querySelectorAll('[data-en-' + attr + ']')) {
      translated.push([node, attr, node.getAttribute(attr), node.getAttribute('data-en-' + attr)]);
    }
  }
  const languageOnly = document.querySelectorAll('[data-language-only]');
  const applyLanguage = language => {
    for (const [node, attr, lithuanian, english] of translated) {
      const value = language === 'en' ? english : lithuanian;
      if (value === null) node.removeAttribute(attr);
      else if (node.getAttribute(attr) !== value) node.setAttribute(attr, value);
    }
    for (const node of languageOnly) {
      node.hidden = node.getAttribute('data-language-only') !== language;
    }
  };
  document.addEventListener('sf-genys-language-change', event => applyLanguage(event.detail.language));
  applyLanguage(document.documentElement.lang);
})();
