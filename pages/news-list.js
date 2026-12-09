(() => {
  const list = document.querySelector('[data-news-list]');
  if (!list) return;
  const root = new URL('../', document.currentScript.src).href;
  const facebookList = document.querySelector('[data-facebook-news-list]');
  const archive = document.querySelector('[data-news-archive]');
  let language = 'lt';
  let news = [];
  let facebookNews = null;
  let loaded = false;
  try { if (localStorage.getItem('sf-genys-language') === 'en') language = 'en'; } catch {}
  const element = (tag, text, className) => {
    const node = document.createElement(tag);
    if (text !== undefined) node.textContent = text;
    if (className) node.className = className;
    return node;
  };
  const safeURL = value => {
    if (typeof value !== 'string' || !value.trim()) return null;
    try {
      const url = new URL(value, root);
      return ['http:', 'https:', 'file:'].includes(url.protocol) ? url.href : null;
    } catch { return null; }
  };
  const card = (source, index, facebook = false) => {
    const translated = language === 'en' && source.en && typeof source.en === 'object' && !Array.isArray(source.en);
    const item = translated ? { ...source, ...source.en } : source;
    const article = element('article', undefined, 'local-news-card');
    article.lang = translated ? 'en' : 'lt';
    if (item.slug) article.id = item.slug;
    const imageURL = safeURL(item.image);
    const content = imageURL ? element('div') : article;
    if (imageURL) {
      article.classList.add('featured-local-news');
      const image = element('img');
      image.src = imageURL;
      image.alt = item.imageAlt || item.title;
      image.loading = index === 0 && !archive ? 'eager' : 'lazy';
      if (item.layout === 'poster') {
        article.classList.add('news-poster-card');
        const posterCover = element('a', undefined, 'news-poster-cover');
        posterCover.href = imageURL;
        posterCover.setAttribute('aria-label', language === 'en' ? 'Open full-size poster' : 'Atverti viso dydžio plakatą');
        posterCover.append(image);
        article.append(posterCover);
      } else {
        article.append(image);
      }
    }
    const meta = element('p', undefined, 'news-meta');
    const date = window.SiteContent?.formatNewsDate(item.date, language) ?? (item.date || '');
    const dateNode = element(/^\d{4}-\d{2}(?:-\d{2})?$/.test(item.date) ? 'time' : 'span', date);
    if (dateNode.tagName === 'TIME') dateNode.dateTime = item.date;
    meta.append(dateNode, element('b', item.category || ''));
    content.append(meta, element('h3', item.title), element('p', item.text || ''));
    if (imageURL && item.layout === 'poster') {
      const posterLink = element('a', language === 'en' ? 'Open full-size poster ↗' : 'Atverti viso dydžio plakatą ↗', 'news-poster-link');
      posterLink.href = imageURL;
      content.append(posterLink);
    }
    const eventURL = safeURL(item.eventUrl);
    const detailURL = safeURL(item.link);
    const linkURL = detailURL || eventURL;
    if (linkURL) {
      const label = !detailURL && eventURL
        ? (language === 'en' ? 'Event details on Facebook ↗' : 'Renginys „Facebook“ ↗')
        : facebook
          ? item.facebookMedia === 'video'
            ? (language === 'en' ? 'Watch the video on Facebook ↗' : 'Žiūrėti vaizdo įrašą „Facebook“ ↗')
            : (language === 'en' ? 'View on Facebook ↗' : 'Skaityti „Facebook“ ↗')
          : (language === 'en' ? 'Read more →' : 'Skaityti daugiau →');
      const link = element('a', label);
      if (facebook) link.setAttribute('aria-label', label + ' ' + item.title);
      link.lang = language;
      link.href = linkURL;
      content.append(link);
    }
    if (detailURL && eventURL && detailURL !== eventURL) {
      const eventLink = element('a', language === 'en' ? 'Event details on Facebook ↗' : 'Renginys „Facebook“ ↗');
      eventLink.href = eventURL;
      eventLink.lang = language;
      content.append(eventLink);
    }
    if (content !== article) article.append(content);
    if (facebook && item.facebookMedia === 'photos' && linkURL) {
      const permalink = new URL(linkURL);
      if (permalink.origin === 'https://www.facebook.com' && permalink.pathname.startsWith('/sfgenys/posts/')) {
        article.classList.add('facebook-gallery-card');
        const frame = element('iframe', undefined, 'facebook-photo-frame');
        frame.title = language === 'en' ? 'Fall celebration photo gallery on Facebook' : 'Rudens šventės nuotraukos iš „Facebook“';
        frame.loading = 'lazy';
        frame.referrerPolicy = 'no-referrer';
        frame.src = 'https://www.facebook.com/plugins/post.php?' + new URLSearchParams({href: permalink.href, show_text: 'false', width: '350'});
        article.append(frame);
      }
    }
    return article;
  };
  const render = () => {
    if (!loaded) return;
    const visible = archive ? news.slice(4) : news.slice(0, 4);
    list.replaceChildren(...visible.map((item, index) => card(item, index)));
    if (facebookList && facebookNews) {
      facebookList.replaceChildren(...facebookNews.map((item, index) => card(item, index, true)));
    }
    if (archive) archive.hidden = visible.length === 0;
  };
  document.addEventListener('sf-genys-language-change', event => {
    language = event.detail.language === 'en' ? 'en' : 'lt';
    render();
  });
  // Curated Facebook posts come from the same site data as the home page.
  (async () => {
    if (!window.SiteContent) return;
    const [content, data] = await Promise.all([SiteContent.load(), SiteContent.loadSiteData()]);
    if (!content && !Array.isArray(data?.news)) return;
    news = SiteContent.schoolNews(content, data?.news);
    facebookNews = Array.isArray(data?.facebookNews) ? SiteContent.sortNews(data.facebookNews) : null;
    loaded = true;
    render();
  })();
})();
