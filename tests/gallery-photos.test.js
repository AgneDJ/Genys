'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { readFileSync } = require('node:fs');
const { test } = require('node:test');
const vm = require('node:vm');
const { buildGalleryManifest, isExcludedPhoto, normalizeSource } = require('../tools/build-gallery-photos');

const root = path.resolve(__dirname, '..');
const manifest = JSON.parse(readFileSync(path.join(root, 'data/gallery-photos.json'), 'utf8'));

test('generated gallery is deduplicated, bilingual, and contains only existing local image files', () => {
  const sources = manifest.photos.map(photo => photo.src);
  assert.equal(new Set(sources).size, sources.length);
  assert.ok(manifest.photos.every(photo => photo.title_lt.trim() && photo.title_en.trim()));
  assert.deepEqual(buildGalleryManifest(), manifest);
  for (const photo of manifest.photos) {
    assert.equal(isExcludedPhoto(photo.src, `${photo.title_lt} ${photo.title_en}`), false, photo.src);
    if (!/^https?:/i.test(photo.src)) {
      assert.ok(fs.existsSync(path.resolve(root, photo.src.split(/[?#]/, 1)[0])), photo.src);
    }
  }
});

test('gallery paths use the correct base for HTML, site data, and explicit public image exclusions', () => {
  assert.equal(normalizeSource('assets/photo.jpg', 'data/site-data.json', true), 'assets/photo.jpg');
  assert.equal(normalizeSource('../../assets/photo.jpg', 'articles/news/post.html'), 'assets/photo.jpg');
  assert.equal(isExcludedPhoto('assets/logo.png'), true);
  assert.equal(isExcludedPhoto('assets/ziemos-svente-04.jpg'), true);
  assert.equal(isExcludedPhoto('assets/ziemos-svente-03.jpg'), false);
  assert.ok(manifest.photos.some(photo => photo.src === 'assets/google-site/b4fdb7ffaf7d46ab.png'));
  assert.ok(manifest.photos.some(photo => photo.src === 'assets/google-site/c2dc17af8920e2cd.jpg'));
  assert.ok(manifest.photos.some(photo => photo.src === 'assets/ziemos-svente-03.jpg'));
  assert.ok(manifest.photos.every(photo => !/^data\//.test(photo.src)));
  const teacherPages = fs.readdirSync(path.join(root, 'articles/mokytojai')).filter(file => file.endsWith('.html'));
  for (const file of teacherPages) {
    const html = fs.readFileSync(path.join(root, 'articles/mokytojai', file), 'utf8');
    const source = html.match(/<img\b[^>]*\bsrc=["']([^"']+)["']/i)?.[1];
    if (source) {
      const expected = normalizeSource(source, `articles/mokytojai/${file}`);
      assert.ok(sourcesInManifest().has(expected), `portrait missing from gallery: ${file}`);
    }
  }
});

function sourcesInManifest() {
  return new Set(manifest.photos.map(photo => photo.src));
}

test('runtime gallery includes published CMS photos, article media, and active image overrides only', () => {
  const context = {
    window: {},
    document: { currentScript: { src: 'https://example.test/data/content-client.js' } },
    URL,
  };
  vm.runInNewContext(readFileSync(path.join(root, 'data/content-client.js'), 'utf8'), context);
  const { collectGalleryPhotos } = context.window.SiteContent;
  const photos = collectGalleryPhotos([
    {
      src: 'assets/default.jpg',
      title_lt: 'Numatytoji nuotrauka',
      title_en: 'School photo',
      references: [{ page: 'page-a.html', id: 'hero-photo' }],
    },
    {
      src: 'assets/hidden.jpg',
      title_lt: 'Paslėpta nuotrauka',
      title_en: 'School photo',
      references: [{ page: 'page-b.html', id: 'hidden-photo' }],
    },
  ], {
    gallery: [{ image: 'assets/home.jpg', title: 'Mokyklos akimirka', title_en: 'School moment' }],
    news: [],
    facebookNews: [],
  }, {
    photos: [
      { status: 'published', url: 'assets/cms.jpg', alt_lt: 'Paskelbta', alt_en: 'Published photo' },
      { status: 'draft', url: 'assets/draft.jpg', alt_lt: 'Juodraštis', alt_en: 'Draft photo' },
    ],
    posts: [
      { status: 'published', kind: 'news', slug: 'article', photos: [{ url: 'assets/article.jpg', alt_lt: 'Straipsnio nuotrauka', alt_en: 'Article photo' }] },
      { status: 'draft', kind: 'news', slug: 'draft-article', photos: [{ url: 'assets/draft-article.jpg' }] },
    ],
    sections: [
      { page: 'page-a.html', published: { 'hero-photo': { url: 'https://photos.example.test/override.jpg', alt_lt: 'Pakeista', alt_en: 'Updated photo' } } },
      { page: 'page-b.html', published: { 'hidden-photo': { url: '' } } },
    ],
  });
  const urls = Array.from(photos, photo => photo.image);
  assert.equal(new Set(urls).size, urls.length);
  assert.ok(urls.includes('https://example.test/assets/home.jpg'));
  assert.ok(urls.includes('https://example.test/assets/cms.jpg'));
  assert.ok(urls.includes('https://example.test/assets/article.jpg'));
  assert.ok(urls.includes('https://photos.example.test/override.jpg'));
  assert.ok(!urls.includes('https://example.test/assets/default.jpg'));
  assert.ok(!urls.includes('https://example.test/assets/hidden.jpg'));
  assert.ok(!urls.includes('https://example.test/assets/draft.jpg'));
  assert.ok(!urls.includes('https://example.test/assets/draft-article.jpg'));
  assert.ok(photos.find(photo => photo.image.endsWith('/override.jpg')).title_en === 'Updated photo');
});

