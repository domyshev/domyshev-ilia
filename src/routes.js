export function articlePath(lang, id) {
  return `/journal/${lang}/${id}/`;
}

export function parseRoute(pathname) {
  const match = pathname.match(/^\/journal\/(en|ru)(?:\/([a-z0-9-]+))?\/?$/);
  return match ? { lang: match[1], id: match[2] ?? null, explicit: true } : { lang: 'en', id: null, explicit: false };
}

export function clampReaderWidth(width, viewport) {
  return Math.round(Math.max(Math.min(360, viewport), Math.min(Number(width) || 580, viewport < 800 ? viewport : viewport - 320)));
}

export function restoreJournalRoute(initialRoute, preferences, articleIds) {
  if (initialRoute.explicit) return initialRoute;
  const lang = ['en', 'ru'].includes(preferences.lang) ? preferences.lang : initialRoute.lang;
  const id = preferences.readerOpen === 'true' && articleIds.includes(preferences.articleId)
    ? preferences.articleId : null;
  return { lang, id, explicit: Boolean(id) };
}
