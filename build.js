/**
 * SSG Build Script — gunnersden.net
 * Fetches Gist CMS data and bakes it into index.html + sitemap.xml
 * Run: node build.js
 */
const https = require('https');
const fs    = require('fs');

const GIST_URL  = 'https://gist.githubusercontent.com/michael1979ng/74957b0dc96c9ea517d45fc9a4c94e30/raw/gunnersden.json';
const SITE_URL  = 'https://gunnersden.net';
const TEMPLATE  = 'index.html';
const OUT_HTML  = 'index.html';
const OUT_MAP   = 'sitemap.xml';

// ── HTTP GET with redirect follow ────────────────────────────
function get(url, attempt) {
  attempt = attempt || 0;
  return new Promise(function(resolve, reject) {
    https.get(url, { headers: { 'User-Agent': 'GunnersdenSSG/1.0', 'Cache-Control': 'no-cache' } }, function(res) {
      if (res.statusCode >= 300 && res.statusCode < 400 && res.headers.location) {
        if (attempt > 5) return reject(new Error('Too many redirects'));
        return get(res.headers.location, attempt + 1).then(resolve).catch(reject);
      }
      var chunks = [];
      res.on('data', function(d) { chunks.push(d); });
      res.on('end', function() {
        var body = Buffer.concat(chunks).toString('utf8');
        try { resolve(JSON.parse(body)); }
        catch(e) { reject(new Error('JSON parse error: ' + e.message + '\nBody: ' + body.slice(0, 200))); }
      });
    }).on('error', reject);
  });
}

// ── Helpers ──────────────────────────────────────────────────
function esc(s) {
  return String(s == null ? '' : s)
    .replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
}

// Same rule as the Worker, site and Admin: accents transliterated
// (Gyökeres -> gyokeres), long titles cut at a word boundary.
function slugify(title) {
  var s = String(title || '')
    .replace(/ß/g,'ss').replace(/[øØ]/g,'o').replace(/[æÆ]/g,'ae')
    .replace(/[œŒ]/g,'oe').replace(/[đĐ]/g,'d').replace(/[łŁ]/g,'l');
  s = s.normalize('NFD').replace(/[̀-ͯ]/g,'')
    .toLowerCase().replace(/[^a-z0-9\s-]/g,'').trim()
    .replace(/\s+/g,'-').replace(/-+/g,'-');
  if (s.length > 80) {
    var cut = s.slice(0, 80), i = cut.lastIndexOf('-');
    if (s.charAt(80) !== '-' && i >= 40) cut = cut.slice(0, i);
    s = cut.replace(/-+$/, '');
  }
  return s;
}

// Clean article address. Pages exist under /news/<slug>/ once the static build has run;
// until then (or if it failed) links fall back to the old /?article=<slug> form.
var STATIC_SLUGS = null;
function articleUrl(slug) {
  return STATIC_SLUGS && STATIC_SLUGS[slug] ? '/news/' + slug + '/' : '/?article=' + slug;
}

// Replace the inner content of a <div id="..."> by counting nested div depth,
// rather than a fixed-shape regex — article card HTML nests divs unpredictably,
// so a naive regex either fails to match or matches far more than intended.
function replaceDivInnerById(html, id, newInner) {
  var idAttr = 'id="' + id + '"';
  var idPos = html.indexOf(idAttr);
  if (idPos === -1) return html; // div not present in this template — skip silently
  var openTagEnd = html.indexOf('>', idPos) + 1;
  var depth = 1;
  var divRe = /<div\b|<\/div>/g;
  divRe.lastIndex = openTagEnd;
  var m;
  while ((m = divRe.exec(html))) {
    if (m[0] === '</div>') depth--; else depth++;
    if (depth === 0) {
      return html.slice(0, openTagEnd) + newInner + html.slice(m.index);
    }
  }
  return html; // no matching close found — leave untouched rather than corrupt the page
}

// Same rule as the site's gdIsArchive(): older than a year, undated, or
// imported from the old blog -> not shown in the live grids.
function parseArticleDate(d) {
  d = String(d || '').trim();
  var m = d.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (m) return new Date(+m[1], +m[2] - 1, +m[3]);
  m = d.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
  if (m) return new Date(+m[3], +m[2] - 1, +m[1]);
  var t = d ? new Date(d) : null;
  return t && !isNaN(t) ? t : null;
}
function isArchive(a) {
  if (a.origUrl) return true;
  var p = parseArticleDate(a.date);
  if (!p) return true;
  return (Date.now() - p.getTime()) > 365 * 86400000;
}

// Word count of an article body (markers and tags stripped). Mirrors crawlWordCount() in the Worker:
// under THIN_WORDS words the crawler page is noindex, so those articles stay out of the sitemap too.
var THIN_WORDS = 150;
function articleWords(a) {
  var t = String(a.body || '').replace(/\[[a-z]+\d*(?::[^\]]*)?\]/gi, ' ').replace(/<[^>]+>/g, ' ').replace(/&nbsp;|&amp;/g, ' ');
  return t.split(/\s+/).filter(Boolean).length;
}
function monthLabel(d) {
  return d ? d.toLocaleString('en-GB', { month: 'long', year: 'numeric', timeZone: 'UTC' }) : 'Older articles';
}

// Category → page bucket (mirrors CAT_ROUTE in site JS)
var CAT_ROUTE = {
  'Breaking News':'news','Transfer':'news','Transfers':'news',
  'Injury News':'news','Press Conference':'news','Contract':'news',
  'Match Preview':'matchday','Match Report':'matchday','Player Ratings':'matchday',
  'Tactical Analysis':'matchday','Post-Match Reaction':'matchday','UCL':'matchday','Season Review':'matchday',
  'Legends':'history','Historic Match':'history','Title Winners':'history','Highbury':'history','Forgotten Hero':'history',
  'Player Profile':'features','Tactical Deep-Dive':'features','Arsenal Story':'features',
  'Debate':'features','Interview':'features','Opinion':'features',
  'Fan Perspective':'fanzone','Fan Zone':'fanzone',
  'Arsenal Women':'women',"Women's Team":'women','Women':'women'
};

// Render a single article card as HTML (mirrors renderCard in site JS)
function renderCard(art) {
  var slug = slugify(art.title);
  return '<div class="card" onclick="openArticle(\'' + esc(slug) + '\')" style="cursor:pointer">'
    + '<a href="' + esc(articleUrl(slug)) + '" onclick="event.preventDefault()" '
    + 'aria-label="' + esc(art.title) + '" style="display:none"></a>'
    + '<div class="card-img">'
    + (art.image ? '<img src="' + esc(art.image) + '" alt="' + esc(art.title) + '" loading="lazy">' : '')
    + '<div class="card-img-overlay"></div>'
    + '<div class="card-cat">' + esc(art.cat || '') + '</div>'
    + '</div>'
    + '<div class="card-body">'
    + '<div class="card-title">' + esc(art.title || '') + '</div>'
    + '<div class="card-meta"><span>' + esc(art.date || '') + '</span><span>' + esc('Michael Eseigbe') + '</span></div>'
    + '<div class="card-ex">' + esc(art.excerpt || '') + '</div>'
    + '</div></div>';
}

// ── Main ─────────────────────────────────────────────────────
async function main() {
  console.log('[SSG] Fetching Gist data...');
  var data = await get(GIST_URL + '?t=' + Date.now());
  var articles = data.articles || [];
  console.log('[SSG] Got ' + articles.length + ' articles');

  if (!fs.existsSync(TEMPLATE)) {
    throw new Error('Template not found: ' + TEMPLATE);
  }
  var html = fs.readFileSync(TEMPLATE, 'utf8');

  // ── 4b. Static article pages: one real page per article at /news/<slug>/ ──
  // Built in memory first; the old folder is only replaced when the whole set came out
  // sane, so a bug here can never leave the site without its article pages.
  var staticPages = null;
  try {
    var GDStatic = require('./static-render.js');
    var built = GDStatic.buildAll(data);
    if (!built.pages.length || built.pages.length < articles.length * 0.8) throw new Error('only ' + built.pages.length + ' of ' + articles.length + ' pages rendered');
    fs.rmSync('news', { recursive: true, force: true });
    fs.mkdirSync('news', { recursive: true });
    STATIC_SLUGS = {};
    built.pages.forEach(function(p) {
      fs.mkdirSync('news/' + p.slug, { recursive: true });
      fs.writeFileSync('news/' + p.slug + '/index.html', p.html, 'utf8');
      STATIC_SLUGS[p.slug] = p;
    });
    staticPages = built.pages;
    console.log('[SSG] Written ' + built.pages.length + ' static article pages (' + built.pages.filter(function(p) { return p.thin; }).length + ' thin / noindex)');
  } catch (e) {
    console.log('[SSG] Static pages skipped: ' + e.message);
    if (!fs.existsSync('news')) fs.mkdirSync('news', { recursive: true });
  }


  // ── 1. Inject pre-baked state ─────────────────────────────
  // Strip any previously-injected state tag(s) first — without this, every
  // rebuild appends another full copy of the site's data and the page grows
  // without bound (this is what inflated index.html to 70MB+ over time).
  html = html.replace(/\n?<script>window\.__PRELOADED_STATE__=[\s\S]*?<\/script>\n?/g, '');
  // Article text is ~80% of the baked data. Keep it for the newest KEEP_BODIES
  // articles and let the page fetch the rest from the Gist when one is opened
  // (gdEnsureBodies in the site). Only done when the template has that loader,
  // so an older index.html never ends up with blank articles.
  var KEEP_BODIES = 15;
  var stateData = data;
  if (html.indexOf('gdEnsureBodies') !== -1) {
    stateData = Object.assign({}, data, {
      articles: articles.map(function(a, i) {
        if (i < KEEP_BODIES || !a.body) return a;
        var slim = Object.assign({}, a);
        delete slim.body; delete slim.body2; delete slim.body3;
        slim._lazy = 1;
        return slim;
      })
    });
  }
  var stateTag = '\n<script>window.__PRELOADED_STATE__=' + JSON.stringify(stateData) + ';</script>\n';
  html = html.replace('</head>', stateTag + '</head>');

  // ── 1b. Pre-render the home page sections ─────────────────
  // home-render.js is the same code the browser runs, so the HTML Google sees
  // is identical to what visitors get. A failure here just leaves the div
  // empty and the page fills it in itself, so it can never break the build.
  try {
    var GDHome = require('./home-render.js');
    GDHome.cleanUrls = !!STATIC_SLUGS;
    html = replaceDivInnerById(html, 'hv3Root', GDHome.build(data));
    html = replaceDivInnerById(html, 'hv3Strip', GDHome.strip(data));
    console.log('[SSG] Home sections pre-rendered');
  } catch (e) {
    console.log('[SSG] Home pre-render skipped: ' + e.message);
  }
  // ── 2. Pre-render featured grid (top 9 articles) ──────────
  var featuredHTML = articles.filter(function(a) { return !isArchive(a); }).slice(0, 9).map(renderCard).join('')
    || '<div style="color:var(--gr);font-size:13px;padding:20px 0">No articles yet.</div>';
  html = replaceDivInnerById(html, 'featuredGrid', featuredHTML);

  // ── 3. Pre-render news grid ───────────────────────────────
  var newsArts = articles.filter(function(a) { return (CAT_ROUTE[a.cat] || 'news') === 'news' && !isArchive(a); });
  var newsHTML = newsArts.map(renderCard).join('')
    || '<div style="color:var(--gr);font-size:13px;padding:20px 0">No news articles yet.</div>';
  html = replaceDivInnerById(html, 'newsGrid', newsHTML);

  // ── 3a. Pre-render the Arsenal Women grid (so the page never ships an empty placeholder) ──
  var womenArts = articles.filter(function(a) { return /women/i.test(a.cat || ''); });
  if (womenArts.length) html = replaceDivInnerById(html, 'womenGrid', womenArts.map(renderCard).join(''));

  // ── 3b. Minify the page's own inline scripts (skipped if terser is absent;
  // any script that fails to minify or re-parse is left exactly as it was) ──
  var terser = null;
  try { terser = require('terser'); } catch (e) { console.log('[SSG] terser not installed - skipping JS minify'); }
  if (terser) {
    var before = html.length;
    var scriptRe = /<script>([\s\S]*?)<\/script>/g;
    var pieces = [], last = 0, sm;
    while ((sm = scriptRe.exec(html))) {
      var code = sm[1], out = code;
      if (code.indexOf('window.__PRELOADED_STATE__=') !== 0 && code.length > 2000) {
        try {
          var r = await terser.minify(code, { compress: { passes: 1 }, mangle: true, format: { comments: false } });
          if (r && r.code) { new Function(r.code); out = r.code; }
        } catch (e) { out = code; }
      }
      pieces.push(html.slice(last, sm.index) + '<script>' + out + '</script>');
      last = sm.index + sm[0].length;
    }
    pieces.push(html.slice(last));
    html = pieces.join('');
    console.log('[SSG] JS minify: ' + before + ' -> ' + html.length + ' bytes');
  }

  // ── 3b. Stamp the shared scripts with a content hash ──────
  // GitHub Pages lets browsers keep /home-render.js for 4 hours. Without a changing
  // address, a visitor keeps running the old renderer after a fix goes live (the page
  // is rebuilt correctly, then re-drawn by the stale script). A hash in the address
  // changes only when the file changes, so every fix reaches everyone on the next build.
  try {
    var crypto = require('crypto');
    ['home-render.js', 'gd-ui.js'].forEach(function (name) {
      if (!fs.existsSync(name)) return;
      var h = crypto.createHash('md5').update(fs.readFileSync(name)).digest('hex').slice(0, 8);
      var re = new RegExp('(src="/' + name.replace('.', '\\.') + ')(\\?v=[^"]*)?(")', 'g');
      html = html.replace(re, '$1?v=' + h + '$3');
    });
  } catch (e) { console.warn('[SSG] Script stamping skipped: ' + e.message); }

  // ── 4. Write index.html ───────────────────────────────────
  fs.writeFileSync(OUT_HTML, html, 'utf8');
  console.log('[SSG] Written ' + OUT_HTML);

  // ── 5. Generate sitemap.xml ───────────────────────────────
  var today = new Date().toISOString().slice(0, 10);
  var urls = ['  <url><loc>' + SITE_URL + '/</loc><changefreq>daily</changefreq><priority>1.0</priority><lastmod>' + today + '</lastmod></url>'];
  var seenSlugs = {};
  articles.forEach(function(a) {
    var slug = slugify(a.title);
    if (!slug || seenSlugs[slug] || articleWords(a) < THIN_WORDS) return;
    seenSlugs[slug] = 1;
    var date = (a.date || today).replace(/\//g, '-');
    // normalise DD-MM-YYYY → YYYY-MM-DD if needed
    if (/^\d{2}-\d{2}-\d{4}$/.test(date)) {
      var parts = date.split('-');
      date = parts[2] + '-' + parts[1] + '-' + parts[0];
    }
    var sp = STATIC_SLUGS && STATIC_SLUGS[slug];
    if (STATIC_SLUGS && !sp) return;
    if (sp && sp.lastmod) date = sp.lastmod;
    urls.push('  <url><loc>' + SITE_URL + articleUrl(slug) + '</loc><lastmod>' + date + '</lastmod><changefreq>monthly</changefreq><priority>0.8</priority></url>');
  });
  urls.splice(1, 0, '  <url><loc>' + SITE_URL + '/archive.html</loc><lastmod>' + today + '</lastmod><changefreq>daily</changefreq><priority>0.6</priority></url>');
  // GD-STATIC-PAGES: hand-written pages (About, author profile) that live outside the CMS.
  // lastmod is the date each page was last edited by hand; bump it when you change the page.
  [
    { file: 'about/index.html', url: '/about/', lastmod: '2026-12-28', priority: '0.7' },
    { file: 'author/michael-eseigbe/index.html', url: '/author/michael-eseigbe/', lastmod: '2026-12-28', priority: '0.6' }
  ].forEach(function (p, i) {
    if (!fs.existsSync(p.file)) return;
    urls.splice(2 + i, 0, '  <url><loc>' + SITE_URL + p.url + '</loc><lastmod>' + p.lastmod + '</lastmod><changefreq>monthly</changefreq><priority>' + p.priority + '</priority></url>');
  });
  var sitemap = '<?xml version="1.0" encoding="UTF-8"?>\n'
    + '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'
    + urls.join('\n') + '\n</urlset>';
  fs.writeFileSync(OUT_MAP, sitemap, 'utf8');
  console.log('[SSG] Written ' + OUT_MAP + ' (' + urls.length + ' URLs)');
  // ── 6. Generate archive.html: one crawlable page linking to every article ──
  var groups = {}, order = [];
  articles.slice().sort(function(a, b) {
    var x = parseArticleDate(a.date), y = parseArticleDate(b.date);
    return (y ? y.getTime() : 0) - (x ? x.getTime() : 0);
  }).forEach(function(a) {
    var slug = slugify(a.title);
    if (!slug) return;
    var label = monthLabel(parseArticleDate(a.date));
    if (!groups[label]) { groups[label] = []; order.push(label); }
    groups[label].push('<li><a href="' + articleUrl(slug) + '">' + esc(a.title) + '</a></li>');
  });
  var archiveHtml = '<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">'
    + '<title>All Arsenal Articles | Gunners Den Archive</title>'
    + '<meta name="description" content="Every Gunners Den article in one place: Arsenal news, transfers, match reports, analysis and history, listed newest first.">'
    + '<link rel="canonical" href="' + SITE_URL + '/archive.html"><meta name="robots" content="index, follow">'
    + '<style>body{margin:0;background:#0b0b0b;color:#eee;font-family:Arial,Helvetica,sans-serif}.w{max-width:820px;margin:0 auto;padding:28px 18px 60px}a{color:#ffb3b5}h1{font-size:26px}h2{font-size:17px;margin:30px 0 8px;color:#9C824A}ul{padding-left:18px;line-height:1.8;margin:0}</style></head><body><div class="w">'
    + '<p><a href="/">&larr; Gunners Den home</a></p><h1>All Gunners Den Articles</h1>'
    + '<p style="color:#bbb">Arsenal news, transfers, match reports, analysis and history, newest first.</p>'
    + order.map(function(l) { return '<h2>' + esc(l) + '</h2><ul>' + groups[l].join('') + '</ul>'; }).join('')
    + '</div></body></html>';
  fs.writeFileSync('archive.html', archiveHtml, 'utf8');
  console.log('[SSG] Written archive.html (' + articles.length + ' articles)');
  console.log('[SSG] Done.');
}

main().catch(function(e) { console.error('[SSG] FAILED:', e.message); process.exit(1); });
