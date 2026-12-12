import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { loadPosts } from './content.mjs';
import { articlePath, clampReaderWidth, parseRoute, restoreJournalRoute } from '../src/routes.js';

test('each translation has its own crawlable page and self canonical', async () => {
  const posts = await loadPosts();
  for (const post of posts) {
    const path = articlePath(post.lang, post.id);
    const html = await readFile(`dist${path}index.html`, 'utf8');
    assert.ok(html.includes(post.html), `Missing complete article: ${path}`);
    assert.ok(html.includes(`rel="canonical" href="https://domyshev.com${path}"`));
    assert.ok(html.includes(`lang="${post.lang}"`));
    assert.ok(html.includes('"@type":"BlogPosting"'));
    for (const lang of ['en', 'ru']) assert.ok(html.includes(`hreflang="${lang}" href="https://domyshev.com${articlePath(lang, post.id)}"`));
    assert.deepEqual(parseRoute(path), { lang: post.lang, id: post.id, explicit: true });
  }
});
test('both archives are pre-rendered newest first and point to every article', async () => {
  const posts = await loadPosts();
  const sitemap = await readFile('dist/sitemap.xml', 'utf8');
  for (const lang of ['en','ru']) {
    const html = await readFile(`dist/journal/${lang}/index.html`, 'utf8');
    const entries = posts.filter(post => post.lang === lang);
    let last = -1;
    for (const post of entries) {
      const position = html.indexOf(`href="${articlePath(lang, post.id)}"`);
      assert.ok(position > last);
      last = position;
      assert.ok(sitemap.includes(articlePath(lang, post.id)));
    }
    assert.ok(html.includes('aria-label="Article language"'));
    assert.ok(html.includes('>GitHub</a>'));
    assert.ok(html.includes('>LinkedIn</a>'));
  }
});
test('drawer sizes leave desktop space for the journal and fit a phone', () => {
  assert.equal(clampReaderWidth(580, 1280), 580);
  assert.equal(clampReaderWidth(5000, 1280), 960);
  assert.equal(clampReaderWidth(120, 1280), 360);
  assert.equal(clampReaderWidth(900, 390), 390);
});

test('homepage restores language and open article, respecting explicit URLs and a closed reader', () => {
  const home = parseRoute('/');
  const saved = { lang: 'ru', readerOpen: 'true', articleId: 'ai-beyond-speed' };
  const ids = ['ai-beyond-speed', 'building-mode-runner'];
  assert.deepEqual(restoreJournalRoute(home, saved, ids), { lang: 'ru', id: 'ai-beyond-speed', explicit: true });
  assert.deepEqual(restoreJournalRoute(home, { ...saved, readerOpen: 'false' }, ids), { lang: 'ru', id: null, explicit: false });
  for (const path of ['/journal/en/', '/journal/en/building-mode-runner/']) {
    assert.deepEqual(restoreJournalRoute(parseRoute(path), saved, ids), parseRoute(path));
  }
  assert.equal(restoreJournalRoute(home, { ...saved, articleId: 'deleted-post' }, ids).id, null);
  assert.equal(restoreJournalRoute(home, { ...saved, lang: 'invalid' }, ids).lang, 'en');
});
