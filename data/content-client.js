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
  const isGalleryPhoto = (value, context = '') => {
    const url = imageURL(value);
    if (!url) return false;
    const filename = decodeURIComponent(new URL(url).pathname.split('/').pop() || '');
    return /\.(?:jpe?g|png|webp|gif|avif|bmp)$/i.test(filename)
      && !/(?:logo|icon|favicon|brand|qr|poster|plakat|registracija|fundraising|wishlist|atributika)/i.test(filename)
      && !/(?:\blogo\b|\bicon\b|\bposter for\b|\bplakatas\b|\bregistracij\w*|\bfundraising\b|\bwishlist\b|\battributik\w*|\bamazon\b|\bseminaro skaidr\w*|\bslides?\b)/i.test(context)
      && !/^ziemos-svente-(?:04|08|10|11|12|22|23|24|25|27|31|32|33)\.(?:jpe?g|png|webp)$/i.test(filename);
  };
  const loadGalleryManifest = async () => {
    try {
      const response = await fetch(new URL('data/gallery-photos.json', root));
      if (!response.ok) return [];
      const data = await response.json();
      return Array.isArray(data?.photos) ? data.photos : [];
    } catch { return []; }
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
  async function readPublishedSections(config) {
    const rows = [];
    for (let offset = 0; offset < 5000; offset += 100) {
      const url = config.url + '/rest/v1/content_sections?select=page,published&published=not.is.null&order=page.asc&limit=100&offset=' + offset;
      const response = await fetch(url, { headers: { apikey: config.publishableKey }, signal: AbortSignal.timeout(10000) });
      if (!response.ok) throw new Error('Published page content unavailable');
      const page = await response.json();
      if (!Array.isArray(page)) throw new Error('Invalid published page content');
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
      const [posts, photos, sections] = await Promise.all([
        readRows(config, 'content_posts', 'date.desc.nullslast,created_at.desc,id.desc'),
        readRows(config, 'content_photos', 'sort_order.asc,id.asc'),
        readPublishedSections(config).catch(() => [])
      ]);
      return { posts, photos, sections };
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
  const collectGalleryPhotos = (manifest, siteData, content) => {
    const photos = [];
    const byURL = new Map();
    const add = (source, titleLt, titleEn, references) => {
      if (!isGalleryPhoto(source, `${titleLt || ''} ${titleEn || ''}`)) return;
      const image = imageURL(source);
      const current = byURL.get(image);
      const candidate = {
        image,
        title_lt: String(titleLt || '').trim(),
        title_en: String(titleEn || '').trim(),
        references: references || []
      };
      if (!current) {
        byURL.set(image, candidate);
        photos.push(candidate);
        return;
      }
      if (candidate.title_lt.length > current.title_lt.length) current.title_lt = candidate.title_lt;
      if (candidate.title_en && candidate.title_en.length > current.title_en.length) current.title_en = candidate.title_en;
      current.references.push(...candidate.references);
    };
    const addPostPhotos = post => {
      for (const photo of postPhotos(post)) {
        add(photo?.url, text(photo || {}, 'alt', 'lt'), photo?.alt_en, []);
      }
    };

    for (const photo of content?.photos || []) {
      if (photo.status !== 'published') continue;
      add(photo.url, photo.alt_lt, photo.alt_en, []);
    }
    for (const item of siteData?.gallery || []) {
      add(item.image, item.title, item.title_en, []);
    }
    for (const item of [...(siteData?.news || []), ...(siteData?.facebookNews || [])]) {
      const en = item.en || {};
      add(item.image, item.imageAlt || item.title, en.imageAlt || (en.title ? `Photo: ${en.title}` : ''), []);
    }
    for (const post of content?.posts || []) {
      if (post.status === 'published') addPostPhotos(post);
    }

    const sections = new Map((content?.sections || [])
      .filter(section => section.published && typeof section.published === 'object')
      .map(section => [section.page, section.published]));
    for (const item of manifest || []) {
      const references = Array.isArray(item.references) ? item.references : [];
      let activeDefault = references.length === 0;
      for (const reference of references) {
        const published = sections.get(reference.page);
        if (!published || !published[reference.id] || typeof published[reference.id] !== 'object') {
          activeDefault = true;
          continue;
        }
        const override = published[reference.id];
        if (typeof override.url !== 'string') {
          activeDefault = true;
          continue;
        }
        if (!override.url.trim()) continue;
        add(override.url, override.alt_lt || item.title_lt, override.alt_en || item.title_en, []);
        if (imageURL(override.url) === imageURL(item.src)) activeDefault = true;
      }
      if (activeDefault) add(item.src, item.title_lt, item.title_en, references);
    }
    return photos;
  };
  window.SiteContent = { load, loadSiteData, loadGalleryManifest, collectGalleryPhotos, isGalleryPhoto, sortNews, schoolNews, imageURL, text, excerpt, postLink, postPhotos, news, formatNewsDate, newsDate, root };
})();
