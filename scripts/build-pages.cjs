#!/usr/bin/env node
// Generates the static, crawlable pages for TaleAtlas from the story data:
//   stories/<id>/index.html, stories/index.html, regions/<slug>/index.html,
//   themes/<slug>/index.html, themes/index.html, saved/index.html,
//   sitemap.xml and 404.html.
// Run from the project root:  node scripts/build-pages.cjs
// The generated files are committed, so the site needs no build step on GitHub Pages.
'use strict';
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const ROOT = path.resolve(__dirname, '..');
const BASE = 'https://melvinvarghese.github.io/TaleAtlas/';
const SITE = 'TaleAtlas';
const AUTHOR = { '@type': 'Person', name: 'Melvin Varghese', url: 'https://melvinvarghese.in/' };
const BUILD_DATE = new Date().toISOString().slice(0, 10);
const SOCIAL_IMAGE = BASE + 'cover-social.png';

// ---------------------------------------------------------------- data
const sandbox = { window: {} };
vm.createContext(sandbox);
['stories.js', 'reading-time.js', 'source-notes.js', 'themes.js'].forEach((file) => {
  vm.runInContext(fs.readFileSync(path.join(ROOT, file), 'utf8'), sandbox, { filename: file });
});
const stories = sandbox.window.TALEATLAS_STORIES;

// Illustration alt text lives in script.js (the `artwork` object).
const scriptSource = fs.readFileSync(path.join(ROOT, 'script.js'), 'utf8');
const artStart = scriptSource.indexOf('const artwork = {');
const artEnd = scriptSource.indexOf('\n  };', artStart);
const artwork = vm.runInNewContext('(' + scriptSource.slice(artStart + 'const artwork = '.length, artEnd + 4) + ')');

const REGIONS = ['Africa', 'South Asia', 'East Asia', 'Europe', 'Ancient Greece'];
const slugify = (value) => String(value).toLowerCase().replace(/&/g, ' and ').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
const esc = (value) => String(value).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const jsonLd = (data) => JSON.stringify(data).replace(/</g, '\\u003c');
const clip = (text, max) => {
  const clean = String(text).replace(/\s+/g, ' ').trim();
  if (clean.length <= max) return clean;
  const cut = clean.slice(0, max - 1);
  return cut.slice(0, cut.lastIndexOf(' ')).replace(/[,;:.\-–—\s]+$/, '') + '…';
};

stories.forEach((story, index) => {
  story.index = index;
  story.slug = story.id;
  story.url = `stories/${story.slug}/`;
  story.hasArt = fs.existsSync(path.join(ROOT, 'assets', story.id + '.webp'));
  story.alt = (artwork[story.id] && artwork[story.id].alt) || `Illustration for ${story.title}`;
  const parts = String(story.country).split(';').map((part) => part.trim()).filter(Boolean);
  story.place = parts[0] || story.region;
  story.sourceNotes = parts.slice(1);
});

const byRegion = new Map(REGIONS.map((region) => [region, stories.filter((s) => s.region === region)]));
const themeNames = [...new Set(stories.map((s) => s.theme))].sort((a, b) => a.localeCompare(b));
const byTheme = new Map(themeNames.map((theme) => [theme, stories.filter((s) => s.theme === theme)]));
const themeSlug = (theme) => slugify(theme);
const regionSlug = (region) => slugify(region);

// ---------------------------------------------------------------- output helpers
const written = [];
const write = (relative, content) => {
  const target = path.join(ROOT, relative);
  fs.mkdirSync(path.dirname(target), { recursive: true });
  fs.writeFileSync(target, content);
  written.push(relative);
};
['stories', 'regions', 'themes', 'saved'].forEach((dir) => fs.rmSync(path.join(ROOT, dir), { recursive: true, force: true }));

const rootFor = (depth) => '../'.repeat(depth);

function head({ depth, title, description, canonical, image, imageAlt, type = 'website', graph, noindex = false, preloadImage }) {
  const root = rootFor(depth);
  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="theme-color" content="#f5f0e5">
  <title>${esc(title)}</title>
  <meta name="description" content="${esc(description)}">
  <link rel="canonical" href="${esc(canonical)}">${noindex ? '\n  <meta name="robots" content="noindex, follow">' : ''}
  <meta property="og:type" content="${type}">
  <meta property="og:site_name" content="${SITE}">
  <meta property="og:title" content="${esc(title)}">
  <meta property="og:description" content="${esc(description)}">
  <meta property="og:url" content="${esc(canonical)}">
  <meta property="og:image" content="${esc(image)}">
  <meta property="og:image:alt" content="${esc(imageAlt)}">
  <meta name="twitter:card" content="summary_large_image">
  <link rel="icon" href="${root}favicon.svg" type="image/svg+xml">
  <link rel="stylesheet" href="${root}fonts.css">
  <link rel="stylesheet" href="${root}pages.css">${preloadImage ? `\n  <link rel="preload" as="image" href="${root}${preloadImage}" fetchpriority="high">` : ''}
  <script>try{var d=document.documentElement,t=localStorage.getItem('taleatlas:theme'),s=localStorage.getItem('taleatlas:size');if(t)d.dataset.theme=t;if(s)d.dataset.size=s}catch(e){}</script>
  <script type="application/ld+json">${jsonLd(graph)}</script>
</head>`;
}

function header(depth) {
  const root = rootFor(depth);
  return `<body>
  <a class="skip-link" href="#main-content">Skip to content</a>
  <header class="topbar">
    <a class="brand" href="${root}" aria-label="TaleAtlas home"><span class="brand-mark" aria-hidden="true">✳</span> TaleAtlas</a>
    <nav aria-label="Main navigation">
      <a href="${root}stories/">All stories</a>
      <a href="${root}#regions">Regions</a>
      <a href="${root}themes/">Themes</a>
      <a href="${root}saved/">Saved</a>
      <a class="nav-search" href="${root}#collection-title">Search <span aria-hidden="true">⌕</span></a>
    </nav>
  </header>`;
}

function footer(depth) {
  const root = rootFor(depth);
  return `  <footer class="site-footer">
    <a class="footer-brand" href="${root}">TaleAtlas</a>
    <nav aria-label="Footer navigation">
      <a href="${root}stories/">All stories</a>
      ${REGIONS.map((r) => `<a href="${root}regions/${regionSlug(r)}/">${esc(r)}</a>`).join('\n      ')}
      <a href="${root}themes/">Themes</a>
    </nav>
    <p>Made for curious minds and kind hearts.</p>
  </footer>
  <script src="${root}page.js" defer></script>
</body>
</html>
`;
}

function breadcrumb(depth, trail) {
  const root = rootFor(depth);
  const items = [{ name: 'Home', href: root }, ...trail];
  const html = items.map((item, i) => (i === items.length - 1
    ? `<li aria-current="page">${esc(item.name)}</li>`
    : `<li><a href="${item.href}">${esc(item.name)}</a></li>`)).join('');
  const ld = {
    '@type': 'BreadcrumbList',
    itemListElement: [{ name: 'Home', abs: BASE }, ...trail.map((t) => ({ name: t.name, abs: t.abs }))].map((item, i) => ({
      '@type': 'ListItem', position: i + 1, name: item.name, item: item.abs
    }))
  };
  return { html: `<nav class="breadcrumb" aria-label="Breadcrumb"><ol>${html}</ol></nav>`, ld };
}

const readingTime = (story) => esc(story.readingTime || '3 min');

function storyListItem(story, root) {
  return `<li class="tale-item">
        <a class="tale-title" href="${root}${story.url}">${esc(story.title)}</a>
        <span class="tale-meta">${esc(story.region)} · ${esc(story.theme)} · ${readingTime(story)}</span>
        <p>${esc(clip(story.summary, 170))}</p>
      </li>`;
}

// ---------------------------------------------------------------- story pages
function relatedFor(story) {
  const others = stories.filter((s) => s.id !== story.id);
  const distance = (s) => Math.abs(s.index - story.index);
  const rank = (s) => (s.region === story.region ? 0 : 2) + (s.theme === story.theme ? 0 : 1);
  return others
    .map((s) => ({ s, r: rank(s), d: distance(s) }))
    .filter((x) => x.r < 3)
    .sort((a, b) => a.r - b.r || a.d - b.d)
    .slice(0, 6)
    .map((x) => x.s);
}

function storyPage(story) {
  const depth = 2;
  const root = rootFor(depth);
  const canonical = BASE + story.url;
  const title = clip(`${story.title} — ${story.region} Folktale | ${SITE}`, 66);
  const description = clip(`${story.summary} A short folktale from ${story.place}, free to read on ${SITE}.`, 158);
  const image = story.hasArt ? `${BASE}assets/${story.id}.webp` : SOCIAL_IMAGE;
  const imageAlt = story.hasArt ? story.alt : 'The illustrated TaleAtlas book cover.';
  const crumbs = breadcrumb(depth, [
    { name: story.region, href: `${root}regions/${regionSlug(story.region)}/`, abs: `${BASE}regions/${regionSlug(story.region)}/` },
    { name: story.title, abs: canonical }
  ]);
  const minutes = parseInt(story.readingTime, 10);
  const graph = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Article',
        '@id': canonical + '#story',
        headline: story.title,
        description: story.summary,
        image: [image],
        inLanguage: 'en',
        isAccessibleForFree: true,
        genre: 'Folktale',
        keywords: [story.theme, story.region, story.place].join(', '),
        articleBody: `${story.leftPage} ${story.rightPage}`,
        audience: { '@type': 'Audience', audienceType: 'Children' },
        author: AUTHOR,
        publisher: AUTHOR,
        mainEntityOfPage: canonical,
        isPartOf: { '@type': 'WebSite', name: SITE, url: BASE },
        ...(minutes ? { timeRequired: `PT${minutes}M` } : {})
      },
      crumbs.ld
    ]
  };
  const prev = stories[story.index - 1];
  const next = stories[story.index + 1];
  const related = relatedFor(story);
  const sourceLines = story.sourceNotes.length
    ? `<dt>Source notes</dt><dd>${story.sourceNotes.map(esc).join('<br>')}</dd>` : '';

  return `${head({ depth, title, description, canonical, image, imageAlt, type: 'article', graph, preloadImage: story.hasArt ? `assets/${story.id}.webp` : '' })}
${header(depth)}
  <main id="main-content" class="page story-page" tabindex="-1" data-story-id="${esc(story.id)}" data-story-title="${esc(story.title)}">
    ${crumbs.html}
    <article class="story">
      <header class="story-head">
        <p class="eyebrow"><a href="${root}regions/${regionSlug(story.region)}/">${esc(story.region)}</a> · ${esc(story.place)}</p>
        <h1>${esc(story.title)}</h1>
        <p class="story-meta"><a class="chip" href="${root}themes/${themeSlug(story.theme)}/">${esc(story.theme)}</a> <span>${readingTime(story)} read</span></p>
        <p class="lead">${esc(story.summary)}</p>
      </header>
      ${story.hasArt ? `<figure class="story-figure"><img src="${root}assets/${esc(story.id)}.webp" width="1600" height="1067" alt="${esc(story.alt)}" fetchpriority="high" decoding="async"></figure>` : ''}
      <div class="tools" role="group" aria-label="Reading tools">
        <button type="button" data-tool="listen" hidden>Listen</button>
        <button type="button" data-tool="smaller" aria-label="Smaller text">A−</button>
        <button type="button" data-tool="larger" aria-label="Larger text">A+</button>
        <button type="button" data-tool="night" aria-pressed="false">Night mode</button>
        <button type="button" data-tool="save" aria-pressed="false">Save for later</button>
        <button type="button" data-tool="share">Share</button>
        <span class="tool-status" role="status" aria-live="polite"></span>
      </div>
      <div class="story-text" id="story-text">
        <p>${esc(story.leftPage)}</p>
        <p>${esc(story.rightPage)}</p>
      </div>
      <aside class="moral" aria-label="The moral of the story">
        <p class="eyebrow">The moral</p>
        <p>${esc(story.moral)}</p>
      </aside>
      <section class="about-tale" aria-labelledby="about-tale-title">
        <h2 id="about-tale-title">About this tale</h2>
        <dl>
          <dt>Region</dt><dd><a href="${root}regions/${regionSlug(story.region)}/">${esc(story.region)}</a></dd>
          <dt>Place</dt><dd>${esc(story.place)}</dd>
          <dt>Theme</dt><dd><a href="${root}themes/${themeSlug(story.theme)}/">${esc(story.theme)}</a></dd>
          ${sourceLines}
        </dl>
        <p class="note">Folktales are shared across generations and borders, so their details can vary. This is one child-friendly retelling, not a claim that the tale has a single definitive version.</p>
      </section>
    </article>
    <nav class="pager" aria-label="More stories">
      ${prev ? `<a class="pager-prev" href="${root}${prev.url}"><span>Previous story</span>${esc(prev.title)}</a>` : '<span></span>'}
      ${next ? `<a class="pager-next" href="${root}${next.url}"><span>Next story</span>${esc(next.title)}</a>` : '<span></span>'}
    </nav>
    <section class="related" aria-labelledby="related-title">
      <h2 id="related-title">More tales to wander into</h2>
      <ul class="tale-list">
      ${related.map((s) => storyListItem(s, root)).join('\n      ')}
      </ul>
      <p class="more-links"><a href="${root}regions/${regionSlug(story.region)}/">All ${esc(story.region)} stories</a> · <a href="${root}themes/${themeSlug(story.theme)}/">More tales about ${esc(story.theme.toLowerCase())}</a> · <a href="${root}stories/">Browse every story</a></p>
    </section>
  </main>
${footer(depth)}`;
}

// ---------------------------------------------------------------- hub pages
function hubPage({ depth, relative, title, h1, intro, description, list, trail, extra = '' }) {
  const root = rootFor(depth);
  const canonical = BASE + relative;
  const crumbs = breadcrumb(depth, trail);
  const graph = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'CollectionPage', '@id': canonical + '#page', name: h1, description, url: canonical,
        inLanguage: 'en', isPartOf: { '@type': 'WebSite', name: SITE, url: BASE },
        mainEntity: { '@type': 'ItemList', numberOfItems: list.length, itemListElement: list.map((s, i) => ({ '@type': 'ListItem', position: i + 1, url: BASE + s.url, name: s.title })) }
      },
      crumbs.ld
    ]
  };
  return `${head({ depth, title, description, canonical, image: SOCIAL_IMAGE, imageAlt: 'The illustrated TaleAtlas book cover.', graph })}
${header(depth)}
  <main id="main-content" class="page hub-page" tabindex="-1">
    ${crumbs.html}
    <header class="hub-head">
      <p class="eyebrow">${SITE}</p>
      <h1>${esc(h1)}</h1>
      <p class="lead">${esc(intro)}</p>
    </header>
    ${extra}
    <ul class="tale-list">
      ${list.map((s) => storyListItem(s, root)).join('\n      ')}
    </ul>
  </main>
${footer(depth)}`;
}

// ---------------------------------------------------------------- build
stories.forEach((story) => write(`${story.url}index.html`, storyPage(story)));

write('stories/index.html', hubPage({
  depth: 1, relative: 'stories/',
  title: `All Folktales and Fables — ${stories.length} Illustrated Stories | ${SITE}`,
  h1: 'Every story in the collection',
  intro: `${stories.length} folktales, fables and traditional stories from ${REGIONS.length} regions, retold for children. Choose a region or theme, or scroll through the full list.`,
  description: `Browse all ${stories.length} free folktales and fables on ${SITE}, retold for children and sorted by region and theme.`,
  list: stories,
  trail: [{ name: 'All stories', abs: BASE + 'stories/' }],
  extra: `<nav class="chip-row" aria-label="Browse by region">${REGIONS.map((r) => `<a class="chip" href="../regions/${regionSlug(r)}/">${esc(r)} (${byRegion.get(r).length})</a>`).join('')}</nav>`
}));

REGIONS.forEach((region) => {
  const list = byRegion.get(region);
  const themes = [...new Set(list.map((s) => s.theme))].sort();
  write(`regions/${regionSlug(region)}/index.html`, hubPage({
    depth: 2, relative: `regions/${regionSlug(region)}/`,
    title: `${region} Folktales and Fables for Children | ${SITE}`,
    h1: `Folktales from ${region}`,
    intro: `${list.length} traditional stories from ${region}, retold in fresh, child-friendly words. Many versions of each tale exist, so source notes are given where known.`,
    description: `Read ${list.length} free folktales and fables from ${region}, retold for children, with themes such as ${themes.slice(0, 3).join(', ').toLowerCase()}.`,
    list,
    trail: [{ name: region, abs: `${BASE}regions/${regionSlug(region)}/` }],
    extra: `<nav class="chip-row" aria-label="Themes in ${esc(region)}">${themes.map((t) => `<a class="chip" href="../../themes/${themeSlug(t)}/">${esc(t)}</a>`).join('')}</nav>`
  }));
});

write('themes/index.html', (() => {
  const depth = 1;
  const canonical = BASE + 'themes/';
  const crumbs = breadcrumb(depth, [{ name: 'Themes', abs: canonical }]);
  const description = `Find folktales by theme on ${SITE}: kindness, courage, wisdom, honesty and more, from ${REGIONS.length} regions.`;
  const graph = { '@context': 'https://schema.org', '@graph': [{ '@type': 'CollectionPage', name: 'Folktales by theme', url: canonical, description, inLanguage: 'en', isPartOf: { '@type': 'WebSite', name: SITE, url: BASE } }, crumbs.ld] };
  return `${head({ depth, title: `Folktales by Theme — Kindness, Courage, Wisdom and More | ${SITE}`, description, canonical, image: SOCIAL_IMAGE, imageAlt: 'The illustrated TaleAtlas book cover.', graph })}
${header(depth)}
  <main id="main-content" class="page hub-page" tabindex="-1">
    ${crumbs.html}
    <header class="hub-head">
      <p class="eyebrow">${SITE}</p>
      <h1>Folktales by theme</h1>
      <p class="lead">Every tale carries a lesson. Pick a theme to find the stories that share it.</p>
    </header>
    <ul class="theme-grid">
      ${themeNames.map((t) => `<li><a href="${themeSlug(t)}/"><strong>${esc(t)}</strong><span>${byTheme.get(t).length} stories</span></a></li>`).join('\n      ')}
    </ul>
  </main>
${footer(depth)}`;
})());

themeNames.forEach((theme) => {
  const list = byTheme.get(theme);
  const regions = REGIONS.filter((r) => list.some((s) => s.region === r));
  write(`themes/${themeSlug(theme)}/index.html`, hubPage({
    depth: 2, relative: `themes/${themeSlug(theme)}/`,
    title: `${theme} Folktales and Fables for Children | ${SITE}`,
    h1: `Folktales about ${theme.toLowerCase()}`,
    intro: `${list.length} stories from ${regions.length === 1 ? regions[0] : `${regions.length} regions`} that explore ${theme.toLowerCase()}, retold for children.`,
    description: `${list.length} free folktales and fables about ${theme.toLowerCase()}, from ${regions.slice(0, 3).join(', ')}${regions.length > 3 ? ' and more' : ''}, retold for children.`,
    list,
    trail: [{ name: 'Themes', href: '../', abs: BASE + 'themes/' }, { name: theme, abs: `${BASE}themes/${themeSlug(theme)}/` }]
  }));
});

write('saved/index.html', (() => {
  const depth = 1;
  const root = rootFor(depth);
  const canonical = BASE + 'saved/';
  const index = Object.fromEntries(stories.map((s) => [s.id, [s.title, s.region]]));
  return `${head({ depth, title: `Saved stories | ${SITE}`, description: 'Stories you saved on this device.', canonical, image: SOCIAL_IMAGE, imageAlt: 'The illustrated TaleAtlas book cover.', noindex: true, graph: { '@context': 'https://schema.org', '@type': 'WebPage', name: 'Saved stories', url: canonical } })}
${header(depth)}
  <main id="main-content" class="page hub-page" tabindex="-1">
    <header class="hub-head">
      <p class="eyebrow">${SITE}</p>
      <h1>Saved stories</h1>
      <p class="lead">Stories you saved with “Save for later”. They are kept only in this browser, on this device.</p>
    </header>
    <ul class="tale-list" id="saved-list"></ul>
    <p id="saved-empty" class="note" hidden>You have not saved any stories yet. Open a story and choose “Save for later”.</p>
    <script type="application/json" id="story-index">${jsonLd(index)}</script>
  </main>
${footer(depth)}`;
})());

write('404.html', (() => {
  const canonical = BASE + '404.html';
  // 404.html is served from any path, so it uses absolute asset URLs.
  const html = `${head({ depth: 0, title: `Page not found | ${SITE}`, description: 'This page could not be found.', canonical, image: SOCIAL_IMAGE, imageAlt: 'The illustrated TaleAtlas book cover.', noindex: true, graph: { '@context': 'https://schema.org', '@type': 'WebPage', name: 'Page not found', url: canonical } })}
${header(0)}
  <main id="main-content" class="page hub-page" tabindex="-1">
    <header class="hub-head">
      <p class="eyebrow">404</p>
      <h1>This page wandered off</h1>
      <p class="lead">We could not find the page you were looking for. Try the story library instead.</p>
      <p><a class="button" href="${BASE}">Go to TaleAtlas</a> <a class="button ghost" href="${BASE}stories/">Browse all stories</a></p>
    </header>
  </main>
${footer(0)}`;
  return html
    .replace(/(href|src)="(?!https?:|#|mailto:)([^"]*)"/g, (m, attr, value) => `${attr}="${BASE}${value}"`);
})());

const urls = [
  { loc: BASE, priority: '1.0' },
  { loc: BASE + 'stories/', priority: '0.8' },
  { loc: BASE + 'themes/', priority: '0.6' },
  ...REGIONS.map((r) => ({ loc: `${BASE}regions/${regionSlug(r)}/`, priority: '0.8' })),
  ...themeNames.map((t) => ({ loc: `${BASE}themes/${themeSlug(t)}/`, priority: '0.5' })),
  ...stories.map((s) => ({ loc: BASE + s.url, priority: '0.7' }))
];
write('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map((u) => `  <url><loc>${esc(u.loc)}</loc><lastmod>${BUILD_DATE}</lastmod><priority>${u.priority}</priority></url>`).join('\n')}
</urlset>
`);
console.log(`Wrote ${written.length} files (${stories.length} story pages, ${REGIONS.length} regions, ${themeNames.length} themes, ${urls.length} sitemap URLs).`);
