import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import posts from './generated/posts.json';
import { articlePath, clampReaderWidth, parseRoute, restoreJournalRoute } from './routes.js';

const name = `$$$$   $$$  $   $ $   $  $$$$ $   $ $$$$$ $   $    @@@@@ #     @@@@@  @@@ 
$   $ $   $ $$ $$  $ $  $     $   $ $     $   $      @   #       @   @   @
$   $ $   $ $ $ $   $    $$$  $$$$$ $$$$  $   $      @   #       @   @@@@@
$   $ $   $ $   $   $       $ $   $ $      $ $       @   #       @   @   @
$$$$   $$$  $   $   $   $$$$  $   $ $$$$$   $      @@@@@ ##### @@@@@ @   @`;

function readPreference(key) {
  try { return localStorage.getItem(key); } catch { return null; }
}
function savePreference(key, value) {
  try { localStorage.setItem(key, String(value)); } catch { /* Storage is optional. */ }
}
function dateLabel(date, lang) {
  return new Intl.DateTimeFormat(lang === 'ru' ? 'ru-RU' : 'en-GB', {
    day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC',
  }).format(new Date(`${date}T12:00:00Z`));
}

export default function App({ initialRoute = { lang: 'en', id: null, explicit: false } }) {
  const [route, setRoute] = useState(initialRoute);
  const [playing, setPlaying] = useState(true);
  const [preferencesReady, setPreferencesReady] = useState(false);
  const [looping, setLooping] = useState(false);
  const [speed, setSpeed] = useState(18);
  const [readerWidth, setReaderWidth] = useState(580);
  const [viewportWidth, setViewportWidth] = useState(1520);
  const [resizing, setResizing] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [copied, setCopied] = useState(false);
  const feed = useRef(null);
  const firstGroup = useRef(null);
  const reader = useRef(null);
  const content = useRef(null);
  const resizeState = useRef(null);
  const languageProgress = useRef(null);
  const lang = route.lang;
  const entries = posts.filter(post => post.lang === lang);
  const article = entries.find(post => post.id === route.id);
  const opened = Boolean(article);

  function navigate(path, { replace = false, pause = true } = {}) {
    const next = parseRoute(path);
    window.history[replace ? 'replaceState' : 'pushState']({}, '', path);
    setRoute(next);
    if (pause) setPlaying(false);
    savePreference('journal.language', next.lang);
  }
  function followArticle(event, post) {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    navigate(articlePath(lang, post.id));
  }
  function changeLanguage(event, nextLang) {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    languageProgress.current = firstGroup.current?.offsetHeight
      ? feed.current.scrollTop / firstGroup.current.offsetHeight : 0;
    navigate(route.id ? articlePath(nextLang, route.id) : `/journal/${nextLang}/`, { pause: false });
  }
  function latest() {
    setPlaying(false);
    setLooping(false);
    if (feed.current) feed.current.scrollTop = 0;
  }
  function togglePlay() {
    if (playing) { setPlaying(false); return; }
    const cycle = firstGroup.current?.offsetHeight;
    if (cycle && feed.current) feed.current.scrollTop %= cycle;
    setLooping(true);
    setPlaying(true);
  }
  function updateWidth(width) {
    const value = clampReaderWidth(width, window.innerWidth);
    setReaderWidth(value);
    savePreference('journal.readerWidth', value);
  }
  function beginResize(event) {
    if (event.button !== 0 || window.innerWidth < 800) return;
    event.preventDefault();
    event.currentTarget.setPointerCapture(event.pointerId);
    resizeState.current = { x: event.clientX, width: readerWidth };
    setResizing(true);
  }
  function moveResize(event) {
    if (resizeState.current) updateWidth(resizeState.current.width + resizeState.current.x - event.clientX);
  }
  function endResize() { resizeState.current = null; setResizing(false); }
  async function copyLink() {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
    } catch { setCopied(false); }
  }

  useEffect(() => {
    const restored = restoreJournalRoute(initialRoute, {
      lang: readPreference('journal.language'),
      readerOpen: readPreference('journal.readerOpen'),
      articleId: readPreference('journal.articleId'),
    }, posts.map(post => post.id));
    setRoute(restored);
    if (!initialRoute.explicit && restored.id) {
      window.history.replaceState({}, '', articlePath(restored.lang, restored.id));
    }
    setPreferencesReady(true);
    setLooping(true);
    setReaderWidth(clampReaderWidth(readPreference('journal.readerWidth'), window.innerWidth));
    setViewportWidth(window.innerWidth);
    const preference = window.matchMedia('(prefers-reduced-motion: reduce)');
    const updateMotion = () => { setReducedMotion(preference.matches); if (preference.matches) setPlaying(false); };
    updateMotion();
    preference.addEventListener('change', updateMotion);
    const onHistory = () => { setRoute(parseRoute(window.location.pathname)); setPlaying(false); };
    const onResize = () => { setViewportWidth(window.innerWidth); setReaderWidth(value => clampReaderWidth(value, window.innerWidth)); };
    const onHide = () => { if (document.hidden) setPlaying(false); };
    window.addEventListener('popstate', onHistory);
    window.addEventListener('resize', onResize);
    document.addEventListener('visibilitychange', onHide);
    return () => {
      preference.removeEventListener('change', updateMotion);
      window.removeEventListener('popstate', onHistory);
      window.removeEventListener('resize', onResize);
      document.removeEventListener('visibilitychange', onHide);
    };
  }, []);

  useLayoutEffect(() => {
    if (feed.current && languageProgress.current !== null) {
      feed.current.scrollTop = languageProgress.current * (firstGroup.current?.offsetHeight ?? 0);
      languageProgress.current = null;
    }
  }, [lang]);

  useEffect(() => {
    if (!preferencesReady) return;
    savePreference('journal.language', lang);
    savePreference('journal.readerOpen', opened);
    if (article) savePreference('journal.articleId', article.id);
  }, [preferencesReady, route]);

  useEffect(() => {
    setCopied(false);
    if (content.current) content.current.scrollTop = 0;
    if (article) reader.current?.focus({ preventScroll: true });
    const title = article ? `${article.title} — Ilia Domyshev` : 'Domyshev Ilia — Journal';
    const description = article?.description ?? 'Notes on frontend development, AI, and building independent projects by Ilia Domyshev.';
    document.title = title;
    document.documentElement.lang = article ? lang : 'en';
    const url = `https://domyshev.com${route.id ? articlePath(lang, route.id) : route.explicit ? `/journal/${lang}/` : '/'}`;
    for (const [selector, value] of [
      ['meta[name="description"]', description], ['meta[property="og:title"]', title],
      ['meta[property="og:description"]', description], ['meta[property="og:url"]', url],
    ]) document.querySelector(selector)?.setAttribute('content', value);
    document.querySelector('link[rel="canonical"]')?.setAttribute('href', url);
    for (const language of ['en', 'ru']) {
      document.querySelector(`link[hreflang="${language}"]`)?.setAttribute('href', `https://domyshev.com${route.id ? articlePath(language, route.id) : `/journal/${language}/`}`);
    }
    document.querySelector('link[hreflang="x-default"]')?.setAttribute('href', `https://domyshev.com${route.id ? articlePath('en', route.id) : '/journal/en/'}`);
    const schema = document.querySelector('script[type="application/ld+json"]');
    if (schema) schema.textContent = JSON.stringify(article ? {
      '@context': 'https://schema.org', '@type': 'BlogPosting', headline: article.title,
      description: article.description, datePublished: article.date, inLanguage: lang,
      author: { '@type': 'Person', name: 'Ilia Domyshev', url: 'https://domyshev.com/' },
      mainEntityOfPage: url,
    } : { '@context': 'https://schema.org', '@type': 'Blog', name: 'Ilia Domyshev — Journal', url });
  }, [route]);

  useEffect(() => {
    if (!playing) return;
    let frame;
    let previous;
    let offset = feed.current?.scrollTop ?? 0;
    function tick(now) {
      const container = feed.current;
      const cycle = firstGroup.current?.offsetHeight;
      if (container && cycle && previous !== undefined) {
        const distance = Math.min(now - previous, 64) / 1000 * speed;
        offset = (offset + distance) % cycle;
        container.scrollTop = offset;
      }
      previous = now;
      frame = requestAnimationFrame(tick);
    }
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [playing, speed, lang]);

  useEffect(() => {
    function onKey(event) {
      if (event.key === 'Escape' && opened && !event.defaultPrevented) navigate(`/journal/${lang}/`);
    }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [opened, lang]);

  const renderEntry = (post, duplicate) => (
    <article className={`entry ${article?.id === post.id ? 'is-selected' : ''}`} key={post.id} lang={lang}>
      <div className="entry-meta"><time dateTime={post.date}>{dateLabel(post.date, lang)}</time><span>{post.minutes} min read</span></div>
      <h3><a href={articlePath(lang, post.id)} tabIndex={duplicate ? -1 : undefined} onClick={event => followArticle(event, post)}>{post.title}</a></h3>
      <p>{post.description}</p>
      <div className="tags">{post.tags.map(tag => <span key={tag}>{tag}</span>)}</div>
    </article>
  );

  return (
    <div className={`site ${opened ? 'has-reader' : ''} ${resizing ? 'is-resizing' : ''}`} style={{ '--reader-width': `${readerWidth}px` }}>
      <div className="page-surface">
      <header className="masthead">
        <h1 aria-label="Domyshev Ilia"><pre aria-hidden="true">{name}</pre></h1>
        <nav aria-label="Social links"><a href="https://github.com/domyshev">GitHub</a><a href="https://www.linkedin.com/in/domyshev-ilia/">LinkedIn</a></nav>
      </header>
      <main className="journal-region" aria-label="Journal">
        <div className="journal-heading"><div><span className="eyebrow">A WORK IN PROGRESS</span><h2>Journal<span className="accent">.</span></h2></div><span className="article-count">{entries.length.toString().padStart(2, '0')} entries</span></div>
        <div className="toolbar">
          <nav className="language-switch" aria-label="Article language">{['en', 'ru'].map(language => <a key={language} href={route.id ? articlePath(language, route.id) : `/journal/${language}/`} hrefLang={language} lang={language} aria-current={lang === language ? 'true' : undefined} onClick={event => changeLanguage(event, language)}>{language.toUpperCase()}</a>)}</nav>
          <div className="playback">
            <button type="button" className={`play-button ${playing ? 'is-playing' : ''}`} aria-pressed={playing} onClick={togglePlay} disabled={reducedMotion} title={reducedMotion ? 'Automatic motion is disabled by your reduced-motion preference' : 'Toggle the moving journal'}><span aria-hidden="true">{playing ? 'Ⅱ' : '▷'}</span>{playing ? 'Pause' : 'Play'}</button>
            <label className="speed-control"><span className="sr-only">Scrolling speed</span><select value={speed} onChange={event => setSpeed(Number(event.target.value))} aria-label="Scrolling speed"><option value={12}>Slow</option><option value={18}>Steady</option><option value={30}>Quick</option></select></label>
            <button type="button" className="latest-button" onClick={latest}>Latest</button>
          </div>
        </div>
        <div className="feed-window">
          <div className="feed" ref={feed} tabIndex={0} role="region" aria-label="Journal entries" onWheel={() => setPlaying(false)} onPointerDown={() => setPlaying(false)} onTouchStart={() => setPlaying(false)} onKeyDown={() => setPlaying(false)}>
            <div className="entry-group" ref={firstGroup}>{entries.map(post => renderEntry(post, false))}</div>
            {looping && [1, 2, 3].map(copy => <div className="entry-group" key={copy} aria-hidden="true">{entries.map(post => renderEntry(post, true))}</div>)}
          </div>
        </div>
        <footer className="journal-footer"><span>{playing ? 'The journal is moving. Interact to pause.' : 'Scroll to explore. Select an entry to read.'}</span><a href={`/journal/${lang}/`} onClick={event => { if (!event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey) { event.preventDefault(); navigate(`/journal/${lang}/`); latest(); } }}>All entries</a></footer>
      </main>
      </div>
      {article && <aside className="reader" aria-label="Article reader" tabIndex={-1} ref={reader}>
        <div className="resize-handle" role="separator" aria-label="Resize article reader" aria-orientation="vertical" aria-valuemin={360} aria-valuemax={Math.max(360, viewportWidth - 320)} aria-valuenow={readerWidth} tabIndex={0} onPointerDown={beginResize} onPointerMove={moveResize} onPointerUp={endResize} onPointerCancel={endResize} onLostPointerCapture={endResize} onKeyDown={event => { if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') { event.preventDefault(); updateWidth(readerWidth + (event.key === 'ArrowLeft' ? 24 : -24)); } }}><span /></div>
        <div className="reader-toolbar"><div className="reader-languages"><span className="reader-label">JOURNAL</span><nav className="language-switch" aria-label="Reader article language">{['en', 'ru'].map(language => <a key={language} href={articlePath(language, article.id)} hrefLang={language} lang={language} aria-current={lang === language ? 'true' : undefined} onClick={event => changeLanguage(event, language)}>{language.toUpperCase()}</a>)}</nav></div><div><button type="button" onClick={copyLink}>{copied ? 'Copied' : 'Copy link'}</button><button type="button" className="close-reader" aria-label="Close article" onClick={() => navigate(`/journal/${lang}/`)}>×</button></div></div>
        <div className="reader-scroll" ref={content}>
          <article className="full-article" lang={lang}>
            <div className="entry-meta"><time dateTime={article.date}>{dateLabel(article.date, lang)}</time><span>{article.minutes} min read</span></div>
            <h2>{article.title}</h2><p className="article-deck">{article.description}</p>
            <div className="article-body" dangerouslySetInnerHTML={{ __html: article.html }} />
            <footer className="article-footer"><span>Ilia Domyshev</span><a href={article.discussionUrl ?? "https://www.linkedin.com/in/domyshev-ilia/"}>Continue the conversation on LinkedIn</a></footer>
          </article>
        </div>
      </aside>}
    </div>
  );
}
