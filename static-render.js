/*
 * Gunners Den static article pages.
 *   GDStatic.buildAll(data) -> { pages: [{ slug, html, thin, lastmod, title }], skipped: n }
 * One real HTML page per article at /news/<slug>/ so Google (and anyone without JavaScript)
 * gets a normal page with its own URL. Pure function: same data in, same HTML out, so a rebuild
 * only commits the pages that actually changed. Used by build.js (Node) and tested in a browser.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.GDStatic = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  var SITE_URL = 'https://gunnersden.net';
  var SHARE_URL = 'https://share.gunnersden.net';
  var SITE_NAME = 'Gunners Den';

  // Named authors who get a full schema.org Person (url + sameAs) and a linked byline.
  // Add LinkedIn, GitHub etc. to sameAs ONLY for profiles this person actually runs.
  // liases are lower-case misspellings seen in the CMS that belong to the same person.
  var AUTHOR_PROFILES = {
    'michael eseigbe': {
      name: 'Michael Eseigbe',
      slug: 'michael-eseigbe',
      jobTitle: 'Founder & Arsenal Football Writer',
      image: '/author/michael-eseigbe.jpg',
      sameAs: ['https://x.com/TheGunnersD3n', 'https://x.com/Gunnersd3n'],
      aliases: ['michael eseigb', 'michael eseige']
    }
  };
  function authorProfile(n) {
    var k = String(n || '').trim().toLowerCase().replace(/\s+/g, ' ');
    for (var key in AUTHOR_PROFILES) {
      if (k === key || AUTHOR_PROFILES[key].aliases.indexOf(k) > -1) return AUTHOR_PROFILES[key];
    }
    return null;
  }
  // House bylines (and the misspellings seen in the CMS) are the Organization, never a made-up Person.
  var HOUSE_NAMES = ['gunnersden', 'gunnerden', 'gunnrsden', 'gunnerseden', 'gummersden', 'gunnersdeneditorial'];
  function isHouseName(n) { var k = String(n || '').toLowerCase().replace(/[^a-z]/g, ''); return HOUSE_NAMES.indexOf(k) > -1 || /^gunners?den$/.test(k); }
  // OPTIONAL: set to a key of AUTHOR_PROFILES (e.g. 'michael eseigbe') to credit house-byline articles to that
  // person in both the visible byline and the JSON-LD. Leave '' to keep them credited to the Gunners Den Organization.
  var HOUSE_BYLINE_PERSON = 'michael eseigbe';
  // true = every article is credited to HOUSE_BYLINE_PERSON, whatever the CMS author field says.
  var CREDIT_ALL_TO_HOUSE_PERSON = true;
  function authorUrl(p) { return SITE_URL + '/author/' + p.slug + '/'; }
  function authorNode(name) {
    var p = authorProfile(name);
    if (!p) return { '@type': 'Person', 'name': name };
    return { '@type': 'Person', '@id': authorUrl(p) + '#person', 'name': p.name, 'jobTitle': p.jobTitle, 'image': SITE_URL + p.image, 'url': authorUrl(p), 'sameAs': p.sameAs,
      'worksFor': { '@type': 'Organization', 'name': SITE_NAME, 'url': SITE_URL + '/' } };
  }
  function bylineAvatar(name) {
    var p = authorProfile(name);
    return p ? '<img class="av" src="' + p.image + '" alt="' + esc(p.name) + '" width="40" height="40">' : '<img class="av" src="/logo.jpg" alt="" width="40" height="40">';
  }
  function bylineName(name) {
    var p = authorProfile(name);
    return p ? '<a rel="author" style="color:inherit;text-decoration:none" href="/author/' + p.slug + '/">' + esc(p.name) + '</a>' : esc(name || SITE_NAME);
  }
  var FALLBACK_IMAGE = SITE_URL + '/og-image.png';
  var THIN_WORDS = 150;
  var CSS_V = '1';

  function esc(s) {
    return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  // Same rule as the site, Worker, Admin and build.js (keep identical).
  function slugify(title) {
    var s = String(title || '')
      .replace(/ß/g, 'ss').replace(/[øØ]/g, 'o').replace(/[æÆ]/g, 'ae')
      .replace(/[œŒ]/g, 'oe').replace(/[đĐ]/g, 'd').replace(/[łŁ]/g, 'l');
    s = s.normalize('NFD').replace(/[̀-ͯ]/g, '')
      .toLowerCase().replace(/[^a-z0-9\s-]/g, '').trim()
      .replace(/\s+/g, '-').replace(/-+/g, '-');
    if (s.length > 80) {
      var cut = s.slice(0, 80), i = cut.lastIndexOf('-');
      if (s.charAt(80) !== '-' && i >= 40) cut = cut.slice(0, i);
      s = cut.replace(/-+$/, '');
    }
    return s;
  }

  function cleanImage(url) {
    if (!url) return FALLBACK_IMAGE;
    var yt = String(url).match(/i\.ytimg\.com\/vi\/([^/?#]+)/);
    if (yt) return 'https://img.youtube.com/vi/' + yt[1] + '/maxresdefault.jpg';
    try {
      var u = new URL(url);
      var safe = ['bbci.co.uk', 'wikimedia.org', 'wikipedia.org', 'gunnersden.net', 'imgur.com', 'cloudinary.com', 'arsenal.com', 'premierleague.com', 'uefa.com', 'gstatic.com', 'tse1.mm.bing.net', 'tse2.mm.bing.net', 'tse3.mm.bing.net', 'tse4.mm.bing.net'];
      var wraps = /url=|%3A%2F%2F|https?:\/\//i.test(u.search);
      if (!safe.some(function (d) { return u.hostname.indexOf(d) !== -1; }) && u.search && !wraps) return u.origin + u.pathname;
    } catch (e) {}
    return String(url).replace(/^http:\/\//, 'https://');
  }
  // Resized copy through the site's image proxy (own uploads are served directly).
  function img(url, w, h) {
    var src = cleanImage(url || FALLBACK_IMAGE);
    if (src.indexOf(SHARE_URL + '/uploads/') === 0) return src;
    try {
      var u = new URL(src);
      if (u.hostname.indexOf('arsenal.com') !== -1 && !u.searchParams.get('fm')) { u.searchParams.set('fm', 'jpg'); src = u.toString(); }
    } catch (e) {}
    return SHARE_URL + '/img?url=' + encodeURIComponent(src) + (w ? '&w=' + w + '&h=' + h : '');
  }

  function seoTitle(a) {
    var base = String(a.seoTitle || a.title || '').trim(), suffix = ' | ' + SITE_NAME;
    if ((base + suffix).length <= 62) return base + suffix;
    if (base.length <= 60) return base;
    return base.slice(0, 59).replace(/\s+\S*$/, '').replace(/[\s,:;–—-]+$/, '') + '…';
  }

  function parseDate(d) {
    d = String(d || '').trim();
    var m = d.match(/^(\d{4})-(\d{2})-(\d{2})/);
    if (m) return Date.UTC(+m[1], +m[2] - 1, +m[3]);
    m = d.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
    if (m) return Date.UTC(+m[3], +m[2] - 1, +m[1]);
    var t = d ? Date.parse(d) : NaN;
    return isNaN(t) ? 0 : t;
  }
  function isoDay(ms) { return ms ? new Date(ms).toISOString().slice(0, 10) : ''; }
  function fmtDay(ts) { return new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/London', day: 'numeric', month: 'short', year: 'numeric' }).format(ts); }
  function fmtTime(ts) { return new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/London', hour: '2-digit', minute: '2-digit', hour12: false }).format(ts); }

  // Published = the article date (with a clock time when the id, a creation timestamp, is on that day).
  // Updated = stamped by the Admin whenever an article is edited.
  function stamps(a) {
    var idTs = Number(a.id) > 1e12 ? Number(a.id) : 0, dayMs = parseDate(a.date), out = { pub: '', upd: '', pubIso: '', updIso: '' }, base = dayMs;
    if (dayMs) {
      out.pub = fmtDay(dayMs + 43200000); out.pubIso = isoDay(dayMs);
      if (idTs && fmtDay(idTs) === out.pub) { out.pub = fmtTime(idTs) + ', ' + out.pub; out.pubIso = new Date(idTs).toISOString(); base = idTs; }
    } else if (idTs) { out.pub = fmtTime(idTs) + ', ' + fmtDay(idTs); out.pubIso = new Date(idTs).toISOString(); base = idTs; }
    var u = a.updated ? Date.parse(a.updated) : NaN;
    if (!isNaN(u) && u - base > 10 * 60000) { out.upd = fmtTime(u) + ', ' + fmtDay(u); out.updIso = new Date(u).toISOString(); }
    return out;
  }

  function plain(a) {
    return String(a.body || '').replace(/\[[a-z]+\d*(?::[^\]]*)?\]/gi, ' ').replace(/<[^>]+>/g, ' ').replace(/&nbsp;|&amp;/g, ' ');
  }
  function words(a) { return plain(a).split(/\s+/).filter(Boolean).length; }

  function ytId(u) {
    var m = String(u || '').match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?(?:[^#]*&)?v=|embed\/|shorts\/|v\/))([A-Za-z0-9_-]{6,})/);
    return m ? m[1] : '';
  }

  // ---------- body: CMS text + markers -> clean HTML ----------
  function inline(t) {
    return t.replace(/&(?!#?\w+;)/g, '&amp;').replace(/\*\*([^*\n]+?)\*\*/g, '<strong>$1</strong>');
  }
  function safeHtml(h) {
    return h.replace(/<script[\s\S]*?<\/script>/gi, '').replace(/<style[\s\S]*?<\/style>/gi, '').replace(/\son[a-z]+\s*=\s*("[^"]*"|'[^']*')/gi, '');
  }
  function bodyHtml(a, ctx) {
    var b = String(a.body || '').replace(/\r\n?/g, '\n');
    b = b.replace(/\s*(\[(?:img[1-4]|vid[1-3]|whatsapp|tweet:[^\]\n]+|readmore:[^\]\n]*)\])\s*/gi, '\n\n$1\n\n');
    var out = [];
    b.split(/\n{2,}/).forEach(function (blk) {
      blk = blk.trim();
      if (!blk) return;
      var m;
      if ((m = blk.match(/^\[img([1-4])\]$/i))) {
        var n = +m[1], u = n === 1 ? a.image : a['image' + n], cap = n === 1 ? a.imageCaption : a['image' + n + 'Caption'];
        if (u) out.push('<figure><img src="' + esc(img(u, 1000, 625)) + '" alt="' + esc(cap || a.title) + '" loading="lazy" width="1000" height="625">' + (cap ? '<figcaption>' + esc(cap) + '</figcaption>' : '') + '</figure>');
        return;
      }
      if ((m = blk.match(/^\[vid([1-3])\]$/i))) {
        var vn = +m[1], vu = vn === 1 ? a.video : a['video' + vn], id = ytId(vu);
        if (id) out.push('<div class="vid"><iframe src="https://www.youtube-nocookie.com/embed/' + id + '" title="' + esc(a.title) + '" loading="lazy" allowfullscreen></iframe></div>');
        else if (vu) out.push('<p><a href="' + esc(vu) + '" rel="noopener">Watch the video</a></p>');
        return;
      }
      if ((m = blk.match(/^\[tweet:([^\]]+)\]$/i))) {
        out.push('<blockquote class="twitter-tweet" data-theme="dark"><a href="' + esc(m[1].trim()) + '">View the post on X</a></blockquote>');
        return;
      }
      if (/^\[whatsapp\]$/i.test(blk)) {
        if (ctx.whatsapp) out.push('<p class="wa-box"><svg class="ic" aria-hidden="true"><use href="/social-icons.svg#whatsapp"/></svg><a href="' + esc(ctx.whatsapp) + '" rel="noopener">Join the Gunners Den WhatsApp channel</a> for the latest Arsenal news.</span></p>');
        return;
      }
      if ((m = blk.match(/^\[readmore:([^\]]*)\]$/i))) {
        var topic = m[1].trim().toLowerCase(), hits = [];
        if (topic) for (var i = 0; i < ctx.sorted.length && hits.length < 2; i++) {
          var o = ctx.sorted[i];
          if (o !== a && String(o.title).toLowerCase().indexOf(topic) !== -1) hits.push(o);
        }
        if (hits.length) out.push('<aside class="readmore"><b>Read more</b>' + hits.map(function (o) { return '<a href="/news/' + ctx.slugOf(o) + '/">' + esc(o.title) + '</a>'; }).join('') + '</aside>');
        return;
      }
      if (/^\[[a-z]+\d*(?::[^\]]*)?\]$/i.test(blk)) return; // any other leftover marker
      if ((m = blk.match(/^#{2,3}[ \t]+(.+)$/))) { out.push('<h2>' + inline(m[1].trim()) + '</h2>'); return; }
      if (blk.charAt(0) === '<') { out.push(safeHtml(blk)); return; }
      out.push('<p>' + inline(blk.replace(/\[[a-z]+\d*(?::[^\]]*)?\]/gi, '')).replace(/\n/g, '<br>') + '</p>');
    });
    return out.join('\n');
  }

  function iconLink(id, href, label) {
    return '<a class="sb sb-' + id + '" href="' + href + '" target="_blank" rel="noopener noreferrer" aria-label="' + label + '" title="' + label + '"><svg class="ic" aria-hidden="true"><use href="/social-icons.svg#' + id + '"/></svg></a>';
  }
  function shareRow(url, title) {
    var u = encodeURIComponent(url), t = encodeURIComponent(title), both = encodeURIComponent(title + ' ' + url);
    return '<div class="share"><span>Share</span>'
      + iconLink('facebook', 'https://www.facebook.com/sharer/sharer.php?u=' + u, 'Share on Facebook')
      + iconLink('x', 'https://twitter.com/intent/tweet?text=' + t + '&amp;url=' + u, 'Share on X')
      + iconLink('whatsapp', 'https://wa.me/?text=' + t + '%20' + u, 'Share on WhatsApp')
      + iconLink('telegram', 'https://t.me/share/url?url=' + u + '&amp;text=' + t, 'Share on Telegram')
      + iconLink('reddit', 'https://www.reddit.com/submit?url=' + u + '&amp;title=' + t, 'Share on Reddit')
      + iconLink('threads', 'https://www.threads.net/intent/post?text=' + both, 'Share on Threads')
      + iconLink('bluesky', 'https://bsky.app/intent/compose?text=' + both, 'Share on Bluesky')
      + '</div>';
  }

  function render(a, ctx, idx) {
    var slug = ctx.slugOf(a), url = SITE_URL + '/news/' + slug + '/', st = stamps(a), thin = words(a) < THIN_WORDS;
    var title = String(a.title || '').trim(), cat = a.cat || 'News';
    var desc = String(a.excerpt || '').trim();
    if (desc.length < 70) { var fb = plain(a).replace(/\s+/g, ' ').trim(); if (fb.length > desc.length) desc = fb; }
    if (!desc) desc = title;
    if (desc.length > 160) desc = desc.slice(0, 157).replace(/\s+\S*$/, '') + '…';
    var ogImg = img(a.image || FALLBACK_IMAGE, 1200, 630);
    var author = a.author && !isHouseName(a.author) ? a.author : '';
    if (CREDIT_ALL_TO_HOUSE_PERSON && HOUSE_BYLINE_PERSON && AUTHOR_PROFILES[HOUSE_BYLINE_PERSON]) author = AUTHOR_PROFILES[HOUSE_BYLINE_PERSON].name;
    if (!author && HOUSE_BYLINE_PERSON && AUTHOR_PROFILES[HOUSE_BYLINE_PERSON]) author = AUTHOR_PROFILES[HOUSE_BYLINE_PERSON].name;

    var ld = {
      '@context': 'https://schema.org', '@type': 'NewsArticle',
      'headline': title.slice(0, 110), 'description': desc, 'image': [cleanImage(a.image || FALLBACK_IMAGE)],
      'author': author ? authorNode(author) : { '@type': 'Organization', 'name': SITE_NAME, 'url': SITE_URL + '/' },
      'publisher': { '@type': 'Organization', 'name': SITE_NAME, 'logo': { '@type': 'ImageObject', 'url': SITE_URL + '/logo.jpg' } },
      'mainEntityOfPage': { '@type': 'WebPage', '@id': url }, 'articleSection': cat, 'inLanguage': 'en-GB', 'isAccessibleForFree': true
    };
    if (st.pubIso) { ld.datePublished = st.pubIso; ld.dateModified = st.updIso || st.pubIso; }
    var crumbs = { '@context': 'https://schema.org', '@type': 'BreadcrumbList', 'itemListElement': [
      { '@type': 'ListItem', 'position': 1, 'name': 'Gunners Den', 'item': SITE_URL + '/' },
      { '@type': 'ListItem', 'position': 2, 'name': title, 'item': url } ] };

    // "Keep reading": the neighbours of this article by date (stable: a new article only touches the newest few pages).
    var seen = {}, pick = [];
    function add(o) { if (o && o !== a && !seen[ctx.slugOf(o)]) { seen[ctx.slugOf(o)] = 1; pick.push(o); } }
    for (var d = 1; d <= 3; d++) { add(ctx.sorted[idx - d]); add(ctx.sorted[idx + d]); }
    var cl = ctx.byCat[cat] || [], ci = cl.indexOf(a);
    for (var e = 1; e <= 2; e++) { add(cl[ci - e]); add(cl[ci + e]); }
    pick = pick.slice(0, 8);
    var more = pick.map(function (o) {
      return '<a class="mc" href="/news/' + ctx.slugOf(o) + '/">' + (o.image ? '<img src="' + esc(img(o.image, 480, 320)) + '" alt="" loading="lazy" width="240" height="160">' : '')
        + '<span class="tag">' + esc(o.cat || 'News') + '</span><b>' + esc(o.title) + '</b></a>';
    }).join('');

    var hero = a.image && String(a.body || '').indexOf('[img1]') === -1
      ? '<figure class="hero"><img src="' + esc(img(a.image, 1200, 675)) + '" alt="' + esc(a.imageCaption || title) + '" width="1200" height="675" fetchpriority="high">' + (a.imageCaption ? '<figcaption>' + esc(a.imageCaption) + '</figcaption>' : '') + '</figure>' : '';
    var topVideo = '';
    if (a.video && String(a.body || '').indexOf('[vid1]') === -1) { var vid = ytId(a.video); if (vid) topVideo = '<div class="vid"><iframe src="https://www.youtube-nocookie.com/embed/' + vid + '" title="' + esc(title) + '" loading="lazy" allowfullscreen></iframe></div>'; }

    var head = '<!DOCTYPE html>\n<html lang="en-GB" prefix="og: http://ogp.me/ns#">\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width,initial-scale=1">\n'
      + '<title>' + esc(seoTitle(a)) + '</title>\n<meta name="description" content="' + esc(desc) + '">\n'
      + '<meta name="robots" content="' + (thin ? 'noindex, follow' : 'index, follow, max-image-preview:large') + '">\n'
      + '<link rel="canonical" href="' + url + '">\n<meta name="theme-color" content="#3A0C17">\n'
      + '<link rel="icon" href="/favicon.ico" sizes="any"><link rel="icon" type="image/png" sizes="192x192" href="/favicon-192x192.png"><link rel="apple-touch-icon" href="/apple-touch-icon.png">\n'
      + '<meta property="og:type" content="article"><meta property="og:site_name" content="' + SITE_NAME + '"><meta property="og:locale" content="en_GB">\n'
      + '<meta property="og:title" content="' + esc(title) + ' | ' + SITE_NAME + '"><meta property="og:description" content="' + esc(desc) + '">\n'
      + '<meta property="og:image" content="' + esc(ogImg) + '"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta property="og:url" content="' + url + '">\n'
      + '<meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="' + esc(title) + '"><meta name="twitter:description" content="' + esc(desc) + '"><meta name="twitter:image" content="' + esc(ogImg) + '">\n'
      + (st.pubIso ? '<meta property="article:published_time" content="' + st.pubIso + '">\n' : '') + (st.updIso ? '<meta property="article:modified_time" content="' + st.updIso + '">\n' : '')
      + '<meta property="article:section" content="' + esc(cat) + '">\n'
      + '<script type="application/ld+json">' + JSON.stringify(ld).replace(/</g, '\\u003c') + '</script>\n'
      + '<script type="application/ld+json">' + JSON.stringify(crumbs).replace(/</g, '\\u003c') + '</script>\n'
      + '<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>\n'
      + '<link href="https://fonts.googleapis.com/css2?family=Archivo:wdth,wght@62..100,700..900&family=Source+Serif+4:wght@400;600&display=swap" rel="stylesheet">\n'
      + '<link rel="stylesheet" href="/news.css?v=' + CSS_V + '">\n'
      + '<style>@media(max-width:560px){.top nav a:nth-child(3){display:none}}</style>\n'
      + '<script async src="https://www.googletagmanager.com/gtag/js?id=G-MQ33J2G6TG"></script>\n'
      + '<script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-8388193608953143" crossorigin="anonymous" data-overlays="none"></script>\n'
      + '<script>window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag("js",new Date());gtag("config","G-MQ33J2G6TG");</script>\n'
      + '<!-- GD-HEYCATCH:start -->\n<script type=\"module\">\nimport { analytics } from \'https://esm.sh/@heycatch/sdk@0.8.6\';\nanalytics.init({ projectKey: \'hck_pk_C90lY6hT7j8SZHB3jCR9CAY4qh1nIFNJ\', requestBatching: false, install: { framework: \'web\', agent: \'claude-code\' } });\nwindow.gdTrack = function (name, props) { try { analytics.trackEvent(name, props); } catch (e) {} };\n</script>\n<!-- GD-HEYCATCH:end -->\n'
  + '</head>\n<body>\n';

    var bar = '<header class="top"><a class="brand" href="/"><img src="/logo.jpg" alt="" width="40" height="40"><span>GUNNERS<em>DEN</em></span></a>'
      + '<nav aria-label="Main"><a href="/">Home</a><a href="/archive.html">All articles</a><a href="/about/">About</a></nav>'
      + '<div class="soc">' + iconLink('x', 'https://x.com/TheGunnersD3n', 'X') + iconLink('instagram', 'https://instagram.com/the.GunnersDen', 'Instagram') + iconLink('youtube', 'https://youtube.com/@GunnersDen', 'YouTube') + iconLink('facebook', 'https://facebook.com/gunnersd3n', 'Facebook') + '</div></header>\n';

    var main = '<main class="art"><article>\n'
      + '<nav class="crumb" aria-label="Breadcrumb"><a href="/">Home</a><span>›</span><span>' + esc(cat) + '</span></nav>\n'
      + '<span class="label">' + esc(cat) + '</span>\n<h1>' + esc(title) + '</h1>\n'
      + '<div class="by">' + bylineAvatar(author) + '<span><b>' + bylineName(author) + '</b>, Editorial</span>'
      + (st.pub ? '<span class="dt">Published: ' + esc(st.pub) + '</span>' : '') + (st.upd ? '<span class="dt">Updated: ' + esc(st.upd) + '</span>' : '') + '</div>\n'
      + hero + '\n' + shareRow(url, title) + '\n' + topVideo + '\n'
      + (a.excerpt ? '<p class="stand">' + esc(a.excerpt) + '</p>\n' : '')
      + '<div class="body">\n' + bodyHtml(a, ctx) + '\n</div>\n'
      + shareRow(url, title) + '\n</article>\n'
      + (more ? '<section class="more"><h2>Keep reading</h2><div class="mg">' + more + '</div></section>\n' : '')
      + '</main>\n'
      + '<footer class="foot"><p><a href="/">Gunners Den</a> is an independent Arsenal fan site and is not affiliated with Arsenal Football Club.</p><p><a href="/">Home</a> · <a href="/archive.html">All articles</a> · <a href="/about/">About us</a></p></footer>\n'
      + '<script async src="https://platform.twitter.com/widgets.js" charset="utf-8"></script>\n</body>\n</html>\n';

    return { slug: slug, html: head + bar + main, thin: thin, lastmod: st.updIso ? st.updIso.slice(0, 10) : (st.pubIso ? st.pubIso.slice(0, 10) : ''), title: title };
  }

  function buildAll(data) {
    var all = (data && data.articles || []).filter(function (a) { return a && a.title && slugify(a.title); });
    var site = (data && data.site) || {};
    var seenSlug = {}, list = [];
    all.forEach(function (a) { var s = slugify(a.title); if (!seenSlug[s]) { seenSlug[s] = 1; list.push(a); } });
    var sorted = list.slice().sort(function (x, y) { return (parseDate(y.date) - parseDate(x.date)) || (Number(y.id) - Number(x.id)) || (slugify(x.title) < slugify(y.title) ? -1 : 1); });
    var byCat = {};
    sorted.forEach(function (a) { (byCat[a.cat || 'News'] = byCat[a.cat || 'News'] || []).push(a); });
    var ctx = { sorted: sorted, byCat: byCat, whatsapp: site.whatsappChannel || '', slugOf: function (a) { return slugify(a.title); } };
    var pages = sorted.map(function (a, i) { return render(a, ctx, i); });
    return { pages: pages, skipped: all.length - list.length };
  }

  return { buildAll: buildAll, slugify: slugify, THIN_WORDS: THIN_WORDS };
});
