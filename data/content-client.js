(() => {
  const root = new URL('../', document.currentScript.src).href;
  let request, siteDataRequest;
  const loadSiteData = () => siteDataRequest ||= (async () => {
    try {
      const response = await fetch(new URL('data/site-data.json', root));
      if (response.ok) return await response.json();
    } catch { /* Static markup remains available when the JSON cannot be loaded. */ }
    return null;
  })();
  const imageURL = value => {
    try {
      if (typeof value !== 'string' || !value.trim()) return null;
      const url = new URL(value, root);
      return ['https:', 'http:', 'file:'].includes(url.protocol) ? url.href : null;
    } catch { return null; }
  };
  async function readRows(config, table, order) {
    const rows = [];
    for (let offset = 0; offset < 5000; offset += 100) {
      const url = config.url + '/rest/v1/' + table + '?select=*&status=eq.published&order=' + order + '&limit=100&offset=' + offset;
      const response = await fetch(url, { headers: { apikey: config.publishableKey }, signal: AbortSignal.timeout(10000) });
      if (!response.ok) throw new Error('Content unavailable');
      const page = await response.json();
      if (!Array.isArray(page)) throw new Error('Invalid content');
      rows.push(...page);
      if (page.length < 100) break;
    }
    return rows;
  }
  const load = () => request ||= (async () => {
    try {
      const response = await fetch('/api/content-config', { signal: AbortSignal.timeout(5000), cache: 'no-store' });
      if (!response.ok) return null;
      const config = await response.json();
      if (!config.configured || !config.url || !config.publishableKey) return null;
      const [posts, photos] = await Promise.all([
        readRows(config, 'content_posts', 'date.desc.nullslast,created_at.desc,id.desc'),
        readRows(config, 'content_photos', 'sort_order.asc,id.asc')
      ]);
      return { posts, photos };
    } catch { return null; }
  })();
  const text = (item, key, lang) => String(item[key + '_' + lang] || item[key + '_lt'] || '');
  const formatNewsDate = (value, lang) => {
    const label = typeof value === 'string' ? value.trim() : '';
    if (!/^\d{4}-\d{2}(?:-\d{2})?$/.test(label)) return label;
    const hasDay = label.length === 10;
    const date = new Date((hasDay ? label : label + '-01') + 'T00:00:00Z');
    if (Number.isNaN(date.getTime()) || date.toISOString().slice(0, label.length) !== label) return label;
    return date.toLocaleDateString(lang === 'en' ? 'en-US' : 'lt-LT', {
      timeZone: 'UTC',
      year: 'numeric',
      month: 'long',
      ...(hasDay ? { day: 'numeric' } : {})
    });
  };
  // News dates use the calendar date when available. Keep school-year labels for undated items.
  const newsDate = (post, lang) => formatNewsDate(post.date || text(post, 'date_label', lang), lang);
  const excerpt = (post, lang, limit = 220) => {
    const value = (text(post, 'summary', lang).trim() || text(post, 'body', lang)).replace(/\s+/g, ' ').trim();
    if (value.length <= limit) return value;
    const shortened = value.slice(0, limit - 1);
    const boundary = shortened.lastIndexOf(' ');
    return (boundary > limit * 0.6 ? shortened.slice(0, boundary) : shortened).trimEnd() + '…';
  };
  const publicationDate = item => {
    const value = item.publishedDate || item.date;
    return typeof value === 'string' && /^\d{4}-\d{2}(?:-\d{2})?$/.test(value) ? value : '';
  };
  const sortNews = items => items.filter(item => item && typeof item.title === 'string' && item.title.trim())
    .sort((a, b) => publicationDate(b).localeCompare(publicationDate(a)));
  const postLink = post => new URL('pages/straipsnis.html?slug=' + encodeURIComponent(post.slug), root).href;
  const aidaiPhoto = {
    url: 'assets/sekmes-aidui-2026.jpg',
    alt_lt: 'Lietuvių bendruomenė su trispalvėmis ir palaikymo plakatais prie Auksinių Vartų tilto',
    alt_en: 'Lithuanian community with flags and signs of support by the Golden Gate Bridge'
  };
  const postPhotos = post => {
    const photos = Array.isArray(post.photos) ? post.photos : [];
    if (post.kind !== 'news' || post.slug !== 'sekmes-aidui-2026') return photos;
    const replaced = new Set([imageURL(aidaiPhoto.url), imageURL('assets/sf-genys-community.png')]);
    return [aidaiPhoto, ...photos.filter(item => !replaced.has(imageURL(item?.url)))];
  };
  const news = post => ({
    date: newsDate(post, 'lt'), publishedDate: post.date, category: 'BENDRUOMENĖ',
    title: text(post, 'title', 'lt'), text: excerpt(post, 'lt'), link: postLink(post),
    image: imageURL(postPhotos(post)[0]?.url),
    imageAlt: text(postPhotos(post)[0] || {}, 'alt', 'lt'),
    en: { date: newsDate(post, 'en'), category: 'COMMUNITY', title: text(post, 'title', 'en'), text: excerpt(post, 'en'), imageAlt: text(postPhotos(post)[0] || {}, 'alt', 'en') }
  });
  const schoolNews = (content, localNews, translatedFallback) => {
    const local = Array.isArray(localNews) ? localNews : [];
    if (!content && !translatedFallback) return sortNews(local);
    const announcements = local.filter(item => item?.includeWithCms);
    const rest = content
      ? content.posts.filter(post => post.kind === 'news' && !announcements.some(item => item.slug && item.slug === post.slug)).map(news)
      : translatedFallback;
    return sortNews([...announcements, ...rest]);
  };
  window.SiteContent = { load, loadSiteData, sortNews, schoolNews, imageURL, text, excerpt, postLink, postPhotos, news, formatNewsDate, newsDate, root };
})();
