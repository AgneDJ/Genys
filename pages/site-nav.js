(() => {
  const root = new URL('../', document.currentScript.src).href;
  const link = path => new URL(path, root).href;

  const accessibilityStyles = document.createElement('link');
  accessibilityStyles.rel = 'stylesheet';
  accessibilityStyles.href = `${link('pages/accessibility.css')}?v=a11y-20261223-3`;
  document.head.append(accessibilityStyles);
  const accessibilityScript = document.createElement('script');
  accessibilityScript.src = `${link('pages/accessibility.js')}?v=a11y-20261223-3`;
  const readAloudScript = document.createElement('script');
  readAloudScript.src = `${link('pages/read-aloud.js')}?v=a11y-20261223-1`;
  readAloudScript.onload = () => document.head.append(accessibilityScript);
  readAloudScript.onerror = () => {
    console.error('SF Genys read-aloud module could not be loaded.');
    document.head.append(accessibilityScript);
  };
  document.head.append(readAloudScript);

  document.body.insertAdjacentHTML('afterbegin', `
    <header class="site-nav">
      <a href="${link('index.html')}" class="brand" aria-label="SF Genys pradžia"><img class="brand-logo" src="${link('assets/logo.png')}" alt="SF Genys"></a>
      <button type="button" class="menu-btn" aria-label="Atidaryti meniu" aria-expanded="false" aria-controls="main-nav">☰</button>
      <nav id="main-nav" class="main-nav" aria-label="Pagrindinė navigacija / Primary navigation">
        <a data-nav="home" href="${link('index.html')}">Pradžia</a>
        <details name="primary-navigation"><summary data-nav="about">Apie mus</summary><div class="nav-menu"><a data-nav="about-overview" href="${link('pages/apie-mus/index.html')}">Apie mus – apžvalga</a><a data-nav="director" href="${link('pages/apie-mus/vadoves-zodis.html')}">Vadovės žodis</a><a data-nav="mission" href="${link('pages/apie-mus/misija-ir-tikslai.html')}">Misija ir tikslai</a><a data-nav="teachers" href="${link('pages/apie-mus/mokytojai.html')}">Mokytojai</a><a data-nav="press" href="${link('pages/apie-mus/mokykla-spaudoje.html')}">Mokykla spaudoje</a></div></details>
        <a data-nav="news" href="${link('pages/naujienos.html')}">Naujienos</a>
        <a data-nav="activities" href="${link('pages/apie-mus/veikla.html')}">Veikla</a>
        <a data-nav="classes" href="${link('pages/apie-mus/klases.html')}">Klasės</a>
        <details name="primary-navigation"><summary data-nav="parents">Tėvams</summary><div class="nav-menu"><a data-nav="parents-overview" href="${link('pages/tevams/index.html')}">Informacija tėvams</a><a data-nav="calendar" href="${link('pages/kalendorius.html')}">Kalendorius</a><a data-nav="registration" href="${link('pages/registracija.html')}">Registracija</a><a data-nav="committee" href="${link('pages/tevams/tevu-komitetas.html')}">Tėvų komitetas</a><a data-nav="items" href="${link('pages/tevams/atributika.html')}">Mokyklos atributika</a><a data-nav="family-links" href="${link('pages/tevams/index.html#naudingos-nuorodos')}">Naudingos nuorodos</a><a data-nav="tuition" href="${link('pages/tevams/mokslo-kainos.html')}">Mokslo kainos</a><a data-nav="wishlist" href="${link('pages/tevams/amazon-wishlist.html')}">Amazon Wishlist</a><a data-nav="duties" href="${link('pages/tevams/budejimai.html')}">Budėjimai</a><a data-nav="calendar-archive" href="${link('pages/kalendorius.html#archyvas')}">Kalendoriaus archyvas</a></div></details>
        <details name="primary-navigation"><summary data-nav="educators">Pedagogams</summary><div class="nav-menu"><a data-nav="educators-overview" href="${link('pages/pedagogams.html')}">Informacija pedagogams</a><a data-nav="educator-links" href="${link('pages/pedagogams.html#pedagogu-nuorodos')}">Naudingos nuorodos</a></div></details>
        <details name="primary-navigation"><summary data-nav="partners">Partneriai</summary><div class="nav-menu"><a data-nav="partners-overview" href="${link('pages/partneriams.html')}">Partneriai ir rėmėjai</a><a data-nav="fundraising" href="${link('pages/partneriams.html#parama')}">Parama</a></div></details>
        <a data-nav="contacts" href="${link('pages/kontaktai.html')}">Kontaktai</a>
      </nav>
      <div class="language-switch" role="group" aria-label="Kalba / Language"><button type="button" class="active" data-lang="lt" aria-pressed="true">LT</button><button type="button" data-lang="en" aria-pressed="false">EN</button></div>
      <!-- REGISTRATION BUTTON TEMPORARILY DISABLED
      <a class="portal-btn" href="${link('pages/registracija.html')}">Registracija <span>→</span></a>
      -->
    </header>
  `);

  const button = document.querySelector('.site-nav .menu-btn');
  const menu = document.querySelector('.site-nav .main-nav');
  const labels = {"home":"Home","about-overview":"About – overview","director":"From the Director","mission":"Mission and Goals","teachers":"Teachers","press":"In the Media","news":"News","activities":"Activities","classes":"Classes","parents-overview":"Parent Information","calendar":"Calendar","registration":"Registration","committee":"Parent Committee","items":"School Merchandise","family-links":"Family Resources","tuition":"Tuition","wishlist":"Amazon Wish List","duties":"Volunteer Duties","calendar-archive":"Calendar Archive","educators-overview":"Teacher Information","educator-links":"Teacher Resources","partners-overview":"Partners and Supporters","fundraising":"Fundraising","contacts":"Contact","about":"About","parents":"For Parents","educators":"For Teachers","partners":"Partners"};
  const pagePath = path => path.endsWith('/') ? `${path}index.html` : path;
  const currentPath = pagePath(window.location.pathname);
  for (const item of menu.querySelectorAll('a')) {
    const target = new URL(item.href);
    if (!target.hash && pagePath(target.pathname) === currentPath) {
      item.classList.add('active');
      item.setAttribute('aria-current', 'page');
    }
  }
  const lithuanian = new Map([...menu.querySelectorAll('[data-nav]')].map(node => [node, node.textContent]));
  const bilingual = new Map([...document.querySelectorAll('[data-en]')].map(node => [node, node.textContent]));
  const lithuanianTitle = document.title;
  const englishTitle = document.body.dataset.titleEn;
  const bilingualArticles = new Set([...bilingual.keys()].map(node => node.closest('article')).filter(Boolean));
  let language = 'lt';
  const dropdowns = [...menu.querySelectorAll(':scope > details')];
  for (const dropdown of dropdowns) {
    dropdown.addEventListener('toggle', () => {
      if (dropdown.open) {
        dropdowns.forEach(other => { if (other !== dropdown) other.open = false; });
      }
    });
  }
  const closeMenu = () => {
    dropdowns.forEach(dropdown => { dropdown.open = false; });
    menu.classList.remove('open');
    button.setAttribute('aria-expanded', 'false');
    button.setAttribute('aria-label', language === 'en' ? 'Open menu' : 'Atidaryti meniu');
  };
  const setLanguage = lang => {
    language = lang;
    document.querySelector('.site-nav').lang = lang;
    for (const [node, lt] of bilingual) node.textContent = lang === 'en' ? node.dataset.en : lt;
    if (bilingual.size) document.documentElement.lang = lang;
    bilingualArticles.forEach(article => { article.lang = lang; });
    if (englishTitle) document.title = lang === 'en' ? englishTitle : lithuanianTitle;
    for (const [node, lt] of lithuanian) node.textContent = lang === 'en' ? labels[node.dataset.nav] : lt;
    const registrationButton = document.querySelector('.site-nav .portal-btn');
    if (registrationButton) registrationButton.innerHTML = (lang === 'en' ? 'Register' : 'Registracija') + ' <span>→</span>';
    document.querySelectorAll('.site-nav [data-lang]').forEach(item => {
      const selected = item.dataset.lang === lang;
      item.classList.toggle('active', selected);
      item.setAttribute('aria-pressed', String(selected));
    });
    try { localStorage.setItem('sf-genys-language', lang); } catch {}
    closeMenu();
    document.dispatchEvent(new CustomEvent('sf-genys-language-change', { detail: { language: lang } }));
  };
  document.querySelectorAll('.site-nav [data-lang]').forEach(item => item.addEventListener('click', () => setLanguage(item.dataset.lang)));
  window.addEventListener('pageshow', event => {
    if (event.persisted) closeMenu();
  });
  button.addEventListener('click', () => {
    if (menu.classList.contains('open')) return closeMenu();
    menu.classList.add('open');
    button.setAttribute('aria-expanded', 'true');
    button.setAttribute('aria-label', language === 'en' ? 'Close menu' : 'Uždaryti meniu');
  });
  menu.querySelectorAll('a').forEach(item => item.addEventListener('click', () => {
    menu.querySelectorAll('a').forEach(link => {
      link.classList.remove('active');
      link.removeAttribute('aria-current');
    });
    item.classList.add('active');
    item.setAttribute('aria-current', 'page');
    closeMenu();
  }));
  document.addEventListener('click', event => {
    if (!menu.contains(event.target) && !button.contains(event.target)) closeMenu();
  });
  document.addEventListener('keydown', event => {
    if (event.key !== 'Escape' || event.defaultPrevented) return;
    const dropdown = dropdowns.find(item => item.open);
    if (dropdown) {
      if (dropdown.contains(document.activeElement)) dropdown.querySelector('summary').focus();
      dropdown.open = false;
    } else if (menu.classList.contains('open')) {
      if (menu.contains(document.activeElement)) button.focus();
      closeMenu();
    }
  });
  let savedLanguage = 'lt';
  try { if (localStorage.getItem('sf-genys-language') === 'en') savedLanguage = 'en'; } catch {}
  setLanguage(savedLanguage);
})();
