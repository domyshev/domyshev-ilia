# domyshev.com

Personal React + Vite site for Ilia Domyshev, with a bilingual static journal.
The English site shell stays the same when switching article languages.

## Development

```sh
npm ci
npm run dev -- --host 127.0.0.1 --port 5100 --strictPort
npm run build
npm test
```

The local preview uses loopback port 5100. Production serves only `dist/` with a
static file server; no Node process, database, or runtime SSR is required.

## Publishing an article

Create a directory under `content/journal/<stable-slug>/` with both `en.md` and
`ru.md`. Use the same `id` and `date` in their YAML front matter, and translate the
`title`, `description`, `tags`, and Markdown body. Optional `discussionUrl` links
the article footer to its specific LinkedIn post; omit it until the post exists. The build rejects missing
translations or inconsistent dates. Markdown is trusted author content: review
HTML and external links before publishing; do not ingest untrusted submissions.

```yaml
---
id: article-slug
lang: en
title: An article title
description: A short introduction for the journal list and search previews.
date: '2026-12-12'
tags: [Frontend, Engineering]
---
```

The build prepares Markdown content, bundles the React client, and renders React
into complete HTML pages at build time. Article routes use
`/journal/en/<slug>/` and `/journal/ru/<slug>/`; both archives and the homepage are
also pre-rendered. Each article includes a self canonical, reciprocal language
alternates, description, Open Graph metadata, and BlogPosting structured data.
`sitemap.xml` and `robots.txt` are generated automatically. Serve directory indexes
normally, with real 404s for missing paths, rather than a catch-all SPA rewrite.

## Interactions

The fixed heading and links sit above an independently scrollable, fading list.
Continuous upward movement starts by default; Play/Pause controls it. Wheel, touch, pointer, keyboard, opening
an article, or hiding the tab pauses it. Switching article language preserves the
current playback mode and relative list position. Latest returns to the newest entry.
Reduced-motion preferences disable autoplay. English remains the UI language;
EN/RU changes the list and the currently open translation together.

The nonmodal article reader shares the desktop width with one page surface
containing the character-art heading, social links, and journal. Opening or
resizing the reader shifts and resizes this complete surface together. There is
no backdrop, blur, focus trap, or page-wide pointer blocker; the list and article
scroll independently. Its left-edge handle
supports dragging and arrow keys. Reader width, article language, and the last open article/reader state are stored
in localStorage when available. Returning to the homepage restores the reader
only if it was left open; explicitly closing it is remembered. Explicit URL language takes precedence over stored
preferences. The mobile reader fills the screen. Links remain normal anchors,
with client navigation, Back/Forward, direct entry, and reload supported.

Before deploying, run the production build and verification suite, inspect desktop
and mobile layouts, then publish the contents of `dist/`. Keep previous hashed
assets for existing clients. Deployment details and remote audit records belong
in the private infrastructure repository, never in the public site bundle.
