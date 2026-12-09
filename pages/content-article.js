(() => {
  const target = document.querySelector('[data-content-article]');
  const eventList = document.querySelector('[data-content-events]');
  if (!target && !eventList) return;
  const eventPoster = document.querySelector('.event-poster img[data-alt-en]');
  const localPosterAlt = eventPoster?.alt;
  const upcomingEvent = document.querySelector('[data-event-ends]');
  const pastHeading = document.getElementById('past-events-heading');
  const eventEnded = upcomingEvent && Date.now() >= Date.parse(upcomingEvent.dataset.eventEnds);
  if (eventEnded && pastHeading) pastHeading.after(upcomingEvent);
  let content, lang = 'lt';
  try { if (localStorage.getItem('sf-genys-language') === 'en') lang = 'en'; } catch {}
  const node = (tag, text, className) => {
    const item = document.createElement(tag);
    if (text !== undefined) item.textContent = text;
    if (className) item.className = className;
    return item;
  };
  const article = (post, preview = false) => {
    const result = node('article', undefined, 'article');
    result.lang = lang;
    const date = post.kind === 'news'
      ? SiteContent.newsDate(post, lang)
      : SiteContent.text(post, 'date_label', lang) || post.date || '';
    result.append(node('p', (post.kind === 'event' ? (lang === 'en' ? 'EVENTS' : 'RENGINIAI') : (lang === 'en' ? 'NEWS' : 'NAUJIENOS')) + (date ? ' · ' + date : ''), 'eyebrow'));
    result.append(node(target ? 'h1' : 'h3', SiteContent.text(post, 'title', lang)));
    const body = preview ? SiteContent.excerpt(post, lang) : SiteContent.text(post, 'body', lang) || SiteContent.text(post, 'summary', lang);
    body.split(/\n\s*\n|\n/).filter(part => part.trim()).forEach(part => result.append(node('p', part)));
    const allPhotos = SiteContent.postPhotos(post);
    const photos = preview ? allPhotos.slice(0, 1) : allPhotos;
    if (photos.length) {
      const grid = node('div', undefined, 'news-photo-gallery');
      photos.forEach(photo => {
        const url = SiteContent.imageURL(photo.url);
        if (!url) return;
        const figure = node('figure');
        const image = node('img'); image.src = url; image.alt = SiteContent.text(photo, 'alt', lang); image.loading = 'lazy';
        figure.append(image); grid.append(figure);
      });
      result.append(grid);
    }
    if (preview) {
      const link = node('a', lang === 'en' ? 'Read more →' : 'Skaityti daugiau →', 'back');
      link.href = SiteContent.postLink(post);
      const paragraph = node('p'); paragraph.append(link); result.append(paragraph);
      return result;
    }
    const source = SiteContent.imageURL(post.source_url);
    if (source) {
      const link = node('a', lang === 'en' ? 'More information →' : 'Daugiau informacijos →', 'back');
      link.href = source; const paragraph = node('p'); paragraph.append(link); result.append(paragraph);
    }
    return result;
  };
  const render = () => {
    if (eventPoster) eventPoster.alt = lang === 'en' ? eventPoster.dataset.altEn : localPosterAlt;
    if (target && content) {
      const slug = new URLSearchParams(location.search).get('slug');
      const post = content.posts.find(item => item.slug === slug);
      target.replaceChildren(post ? article(post) : node('p', lang === 'en' ? 'This article is not available.' : 'Šis straipsnis nepasiekiamas.'));
      if (post) document.title = SiteContent.text(post, 'title', lang) + ' | SF Genys';
      document.documentElement.lang = lang;
    }
    if (eventList) {
      // The seed had an undated January placeholder for the October presentation.
      // Preserve other events, including a separately dated future appearance.
      const posts = (content?.posts ?? []).filter(post => post.kind === 'event' && !(
        post.slug === 'susitikimas-su-adrijumi-kveda' && !post.date && /^Sausio 17\b/i.test(post.date_label_lt || '')
      ));
      eventList.replaceChildren(...posts.map(post => article(post, true)));
      if (!posts.length && (!upcomingEvent || eventEnded)) eventList.append(node('p', lang === 'en' ? 'No new events have been announced.' : 'Naujų renginių kol kas nepaskelbta.'));
    }
  };
  document.addEventListener('sf-genys-language-change', event => { lang = event.detail.language === 'en' ? 'en' : 'lt'; render(); });
  SiteContent.load().then(data => { content = data; render(); if (!content && target) target.textContent = lang === 'en' ? 'The article could not be loaded. Please try again later.' : 'Straipsnio nepavyko įkelti. Pabandykite vėliau.'; });
})();
