'use strict';

const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
const excludedNames = /(?:logo|icon|favicon|brand|qr|poster|plakat|registracija|fundraising|wishlist|atributika|statera-pristatymas)/i;
const nonPhotoContext = /(?:\blogo\b|\bicon\b|\bposter for\b|\bplakatas\b|\bregistracij\w*|\bfundraising\b|\bwishlist\b|\battributik\w*|\bamazon\b|\bseminaro skaidr\w*|\bslides?\b)/i;
const removedWinterPhotos = /^ziemos-svente-(?:04|08|10|11|12|22|23|24|25|27|31|32|33)\.(?:jpe?g|png|webp)$/i;
const imageExtension = /\.(?:jpe?g|png|webp|gif|avif|bmp)$/i;

function filesIn(directory) {
  const absolute = path.join(root, directory);
  if (!fs.existsSync(absolute)) return [];
  return fs.readdirSync(absolute, { withFileTypes: true }).flatMap((entry) => {
    const file = path.join(absolute, entry.name);
    if (entry.isDirectory()) return filesIn(path.relative(root, file));
    return file.endsWith('.html') ? [file] : [];
  });
}

function decode(value) {
  return String(value || '').replace(/&(?:amp|quot|apos|lt|gt|nbsp);|&#(?:39|x27);/gi, (entity) => ({
    '&amp;': '&', '&quot;': '"', '&apos;': "'", '&lt;': '<', '&gt;': '>', '&nbsp;': ' ',
    '&#39;': "'", '&#x27;': "'",
  })[entity.toLowerCase()] || entity);
}

function cleanText(value) {
  return decode(String(value || '').replace(/<[^>]*>/g, ' ')).replace(/\s+/g, ' ').trim();
}

function attributes(tag) {
  const result = {};
  for (const match of tag.matchAll(/([:\w-]+)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/g)) {
    result[match[1].toLowerCase()] = decode(match[2] ?? match[3] ?? match[4]);
  }
  return result;
}

function normalizeSource(source, page, rootRelative = false) {
  if (typeof source !== 'string' || !source.trim()) return null;
  const value = decode(source.trim());
  try {
    if (/^(?:https?:)?\/\//i.test(value)) {
      const url = new URL(value.startsWith('//') ? `https:${value}` : value);
      return `${url.origin}${url.pathname}${url.search}`;
    }
    if (/^[a-z][a-z\d+.-]*:/i.test(value)) return null;
    const rawValue = value.split(/[?#]/, 1)[0];
    const rawPath = rawValue.replace(/^\/+/, '');
    const pathname = path.posix.normalize(rootRelative || rawValue.startsWith('/') ? rawPath : path.posix.join(path.posix.dirname(page), rawPath));
    if (pathname.startsWith('../') || pathname === '..') return null;
    const query = value.match(/\?[^#]*/)?.[0] || '';
    return `${pathname.replace(/^\.\//, '')}${query}`;
  } catch {
    return null;
  }
}

function isExcludedPhoto(source, context = '') {
  const filename = path.posix.basename(String(source || '').split(/[?#]/, 1)[0]);
  return !imageExtension.test(filename)
    || excludedNames.test(filename)
    || nonPhotoContext.test(context)
    || removedWinterPhotos.test(filename);
}

function buildGalleryManifest() {
  const photosBySource = new Map();
  const pageTitles = new Map();

  const addPhoto = (source, page, options = {}) => {
    const normalized = normalizeSource(source, page, options.rootRelative === true);
    if (!normalized || isExcludedPhoto(normalized, `${options.titleLt || ''} ${options.titleEn || ''}`)) return;
    let photo = photosBySource.get(normalized);
    if (!photo) {
      photo = { src: normalized, title_lt: '', title_en: '', references: [], pages: [] };
      photosBySource.set(normalized, photo);
    }
    const titleLt = cleanText(options.titleLt);
    const titleEn = cleanText(options.titleEn);
    if (titleLt.length > photo.title_lt.length) photo.title_lt = titleLt;
    if (titleEn && titleEn !== titleLt && titleEn.length > photo.title_en.length) photo.title_en = titleEn;
    if (page && !photo.pages.includes(page)) photo.pages.push(page);
    if (options.fieldId && page && !photo.references.some((reference) => reference.page === page && reference.id === options.fieldId)) {
      photo.references.push({ page, id: options.fieldId });
    }
  };

  for (const file of fs.readdirSync(path.join(root, 'data/section-defaults')).filter((name) => name.endsWith('.json'))) {
    const defaults = JSON.parse(fs.readFileSync(path.join(root, 'data/section-defaults', file), 'utf8'));
    if (!defaults.page) continue;
    pageTitles.set(defaults.page, {
      lt: cleanText(defaults.title_lt),
      en: defaults.title_en !== defaults.title_lt ? cleanText(defaults.title_en) : '',
    });
    for (const field of defaults.fields || []) {
      if (field.kind === 'image' && field.url) {
        addPhoto(field.url, defaults.page, {
          titleLt: field.alt_lt || field.alt,
          fieldId: field.id,
          rootRelative: true,
        });
      }
    }
  }

  const htmlFiles = ['index.html', ...filesIn('articles').map((file) => path.relative(root, file)), ...filesIn('pages').map((file) => path.relative(root, file))];
  for (const page of htmlFiles) {
    const html = fs.readFileSync(path.join(root, page), 'utf8').replace(/<!--[\s\S]*?-->/g, '');
    const title = cleanText(html.match(/<h1\b[^>]*>([\s\S]*?)<\/h1>/i)?.[1]);
    const pageTitle = pageTitles.get(page) || {};
    for (const match of html.matchAll(/<img\b[^>]*>/gi)) {
      const attrs = attributes(match[0]);
      const src = attrs.src;
      if (!src) continue;
      addPhoto(src, page, {
        titleLt: attrs.alt,
        titleEn: attrs['data-alt-en'] || attrs['data-en-alt'] || attrs['data-alt-en-us'],
      });
      if (attrs['data-en-src']) {
        addPhoto(attrs['data-en-src'], page, {
          titleLt: attrs.alt,
          titleEn: attrs['data-alt-en'] || attrs['data-en-alt'] || pageTitle.en,
        });
      }
    }
  }

  const styles = fs.readFileSync(path.join(root, 'styles.css'), 'utf8');
  for (const match of styles.matchAll(/url\(\s*['"]?([^'")]+)['"]?\s*\)/gi)) {
    addPhoto(match[1], 'styles.css', { titleLt: 'Mokyklos nuotrauka', titleEn: 'School photo' });
  }

  const siteData = JSON.parse(fs.readFileSync(path.join(root, 'data/site-data.json'), 'utf8'));
  for (const item of [...(siteData.news || []), ...(siteData.facebookNews || [])]) {
    const en = item.en || {};
    addPhoto(item.image, 'data/site-data.json', {
      titleLt: item.imageAlt || item.title,
      titleEn: en.imageAlt || (en.title ? `Photo: ${en.title}` : ''),
      rootRelative: true,
    });
  }
  for (const item of siteData.gallery || []) {
    addPhoto(item.image, 'data/site-data.json', { titleLt: item.title, titleEn: item.title_en, rootRelative: true });
  }

  const photos = [...photosBySource.values()].map((photo) => {
    return {
      src: photo.src,
      title_lt: photo.title_lt || 'Mokyklos nuotrauka',
      title_en: photo.title_en || 'School photo',
      references: photo.references.sort((a, b) => a.page.localeCompare(b.page) || a.id.localeCompare(b.id)),
    };
  });
  return { photos };
}

if (require.main === module) {
  const output = path.join(root, 'data/gallery-photos.json');
  fs.writeFileSync(output, `${JSON.stringify(buildGalleryManifest(), null, 2)}\n`);
}

module.exports = { buildGalleryManifest, isExcludedPhoto, normalizeSource };
