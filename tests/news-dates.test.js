'use strict';

const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const path = require('node:path');
const { test } = require('node:test');
const vm = require('node:vm');

const context = { window: {}, document: { currentScript: { src: 'https://example.test/data/content-client.js' } }, URL };
vm.runInNewContext(readFileSync(path.join(__dirname, '../data/content-client.js'), 'utf8'), context);
const { formatNewsDate, newsDate, news } = context.window.SiteContent;

test('calendar dates use the same locale format without a one-day timezone shift', () => {
  assert.equal(formatNewsDate('2026-12-19', 'lt'), '2026 m. gruodžio 19 d.');
  assert.equal(formatNewsDate('2026-12-19', 'en'), 'December 19, 2026');
  assert.equal(formatNewsDate('2026-01-01', 'lt'), '2026 m. sausio 1 d.');
  assert.equal(formatNewsDate('2026-08-18', 'en'), 'August 18, 2026');
});

test('month precision, school-year labels, and no date do not invent a calendar day', () => {
  assert.equal(formatNewsDate('2026-12', 'lt'), '2026 m. gruodis');
  assert.equal(formatNewsDate('2026-12', 'en'), 'December 2026');
  assert.equal(formatNewsDate('2026-02-30', 'lt'), '2026-02-30');
  assert.equal(formatNewsDate(null, 'lt'), '');
  const post = { date: null, date_label_lt: '2026–2027 mokslo metai', date_label_en: '2026–2027 school year' };
  assert.equal(newsDate(post, 'lt'), '2026–2027 mokslo metai');
  assert.equal(newsDate(post, 'en'), '2026–2027 school year');
});

test('CMS cards use a structured date ahead of inconsistent editor labels', () => {
  const post = { slug: 'test', date: '2026-08-11', date_label_lt: '08.11', date_label_en: '11/08' };
  assert.equal(news(post).date, '2026 m. rugpjūčio 11 d.');
  assert.equal(news(post).en.date, 'August 11, 2026');
});

test('latest news follows publication across sources, not a future event date', () => {
  const { sortNews } = context.window.SiteContent;
  const items = [
    { title: 'December event announcement', date: '2026-12-19', publishedDate: '2026-12-03' },
    { title: 'New announcement', date: '2026-12-08' },
    { title: 'CMS title', date: '2026 m. gruodžio 7 d.', publishedDate: '2026-12-07' },
    { title: 'December recap', date: '2026-12' },
    { title: 'School year', date: '2026–2027 mokslo metai' }
  ];
  assert.deepEqual(Array.from(sortNews(items), item => item.title), [
    'New announcement', 'CMS title', 'December event announcement', 'December recap', 'School year'
  ]);
  assert.equal(items[0].title, 'December event announcement');
});

test('school announcements render with the CMS and with either static language fallback', () => {
  const { schoolNews } = context.window.SiteContent;
  const celebration = { slug:'ziemos-svente', title:'Žiemos šventė', publishedDate:'2026-12-09', date:'2026-12-19', includeWithCms:true };
  const fallback = [celebration, { title:'Vietinė naujiena', date:'2026-09-14' }];
  const cms = { posts:[
    { kind:'news', slug:'actual', title_lt:'Paskelbta CMS', date:'2026-12-08' },
    { kind:'news', slug:'ziemos-svente', title_lt:'Pakartotinis įrašas', date:'2026-12-09' },
    { kind:'event', slug:'event', title_lt:'Ne naujiena', date:'2026-12-19' }
  ] };
  assert.deepEqual(Array.from(schoolNews(cms, fallback), item=>item.title), ['Žiemos šventė','Paskelbta CMS']);
  assert.deepEqual(Array.from(schoolNews(null, fallback), item=>item.title), ['Žiemos šventė','Vietinė naujiena']);
  assert.deepEqual(Array.from(schoolNews(null, fallback, [{title:'Local news',date:'2026-09-14'}]), item=>item.title), ['Žiemos šventė','Local news']);
});

test('Aidas news uses the supplied cover image and preserves other genuine article photos', () => {
  const { news, postPhotos } = context.window.SiteContent;
  const post = { kind:'news', slug:'sekmes-aidui-2026', photos:[{url:'/assets/sf-genys-community.png'},{url:'/assets/another-real-photo.jpg'}] };
  assert.deepEqual(Array.from(postPhotos(post), item=>item.url), ['assets/sekmes-aidui-2026.jpg','/assets/another-real-photo.jpg']);
  assert.equal(news(post).image, 'https://example.test/assets/sekmes-aidui-2026.jpg');
  assert.ok(news(post).en.imageAlt.includes('Golden Gate Bridge'));
  assert.equal(postPhotos({kind:'news',slug:'other',photos:post.photos}),post.photos);
});
