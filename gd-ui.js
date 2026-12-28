/*
 * Gunners Den UI kit (dark redesign)
 *   GDIcons  - official brand icons (Simple Icons, CC0) used by every social widget
 *   GDUI     - share bar (brand-colour buttons)
 *   GDArticle- the article page layout (talkSPORT-style structure)
 * Loaded by index.html. If this file ever fails to load, the site falls back to the old widgets.
 */
(function (root) {
  'use strict';

  var PATHS = {"facebook":"M9.101 23.691v-7.98H6.627v-3.667h2.474v-1.58c0-4.085 1.848-5.978 5.858-5.978.401 0 .955.042 1.468.103a8.68 8.68 0 0 1 1.141.195v3.325a8.623 8.623 0 0 0-.653-.036 26.805 26.805 0 0 0-.733-.009c-.707 0-1.259.096-1.675.309a1.686 1.686 0 0 0-.679.622c-.258.42-.374.995-.374 1.752v1.297h3.919l-.386 2.103-.287 1.564h-3.246v8.245C19.396 23.238 24 18.179 24 12.044c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.628 3.874 10.35 9.101 11.647Z","x":"M14.234 10.162 22.977 0h-2.072l-7.591 8.824L7.251 0H.258l9.168 13.343L.258 24H2.33l8.016-9.318L16.749 24h6.993zm-2.837 3.299-.929-1.329L3.076 1.56h3.182l5.965 8.532.929 1.329 7.754 11.09h-3.182z","instagram":"M7.0301.084c-1.2768.0602-2.1487.264-2.911.5634-.7888.3075-1.4575.72-2.1228 1.3877-.6652.6677-1.075 1.3368-1.3802 2.127-.2954.7638-.4956 1.6365-.552 2.914-.0564 1.2775-.0689 1.6882-.0626 4.947.0062 3.2586.0206 3.6671.0825 4.9473.061 1.2765.264 2.1482.5635 2.9107.308.7889.72 1.4573 1.388 2.1228.6679.6655 1.3365 1.0743 2.1285 1.38.7632.295 1.6361.4961 2.9134.552 1.2773.056 1.6884.069 4.9462.0627 3.2578-.0062 3.668-.0207 4.9478-.0814 1.28-.0607 2.147-.2652 2.9098-.5633.7889-.3086 1.4578-.72 2.1228-1.3881.665-.6682 1.0745-1.3378 1.3795-2.1284.2957-.7632.4966-1.636.552-2.9124.056-1.2809.0692-1.6898.063-4.948-.0063-3.2583-.021-3.6668-.0817-4.9465-.0607-1.2797-.264-2.1487-.5633-2.9117-.3084-.7889-.72-1.4568-1.3876-2.1228C21.2982 1.33 20.628.9208 19.8378.6165 19.074.321 18.2017.1197 16.9244.0645 15.6471.0093 15.236-.005 11.977.0014 8.718.0076 8.31.0215 7.0301.0839m.1402 21.6932c-1.17-.0509-1.8053-.2453-2.2287-.408-.5606-.216-.96-.4771-1.3819-.895-.422-.4178-.6811-.8186-.9-1.378-.1644-.4234-.3624-1.058-.4171-2.228-.0595-1.2645-.072-1.6442-.079-4.848-.007-3.2037.0053-3.583.0607-4.848.05-1.169.2456-1.805.408-2.2282.216-.5613.4762-.96.895-1.3816.4188-.4217.8184-.6814 1.3783-.9003.423-.1651 1.0575-.3614 2.227-.4171 1.2655-.06 1.6447-.072 4.848-.079 3.2033-.007 3.5835.005 4.8495.0608 1.169.0508 1.8053.2445 2.228.408.5608.216.96.4754 1.3816.895.4217.4194.6816.8176.9005 1.3787.1653.4217.3617 1.056.4169 2.2263.0602 1.2655.0739 1.645.0796 4.848.0058 3.203-.0055 3.5834-.061 4.848-.051 1.17-.245 1.8055-.408 2.2294-.216.5604-.4763.96-.8954 1.3814-.419.4215-.8181.6811-1.3783.9-.4224.1649-1.0577.3617-2.2262.4174-1.2656.0595-1.6448.072-4.8493.079-3.2045.007-3.5825-.006-4.848-.0608M16.953 5.5864A1.44 1.44 0 1 0 18.39 4.144a1.44 1.44 0 0 0-1.437 1.4424M5.8385 12.012c.0067 3.4032 2.7706 6.1557 6.173 6.1493 3.4026-.0065 6.157-2.7701 6.1506-6.1733-.0065-3.4032-2.771-6.1565-6.174-6.1498-3.403.0067-6.156 2.771-6.1496 6.1738M8 12.0077a4 4 0 1 1 4.008 3.9921A3.9996 3.9996 0 0 1 8 12.0077","reddit":"M12 0C5.373 0 0 5.373 0 12c0 3.314 1.343 6.314 3.515 8.485l-2.286 2.286C.775 23.225 1.097 24 1.738 24H12c6.627 0 12-5.373 12-12S18.627 0 12 0Zm4.388 3.199c1.104 0 1.999.895 1.999 1.999 0 1.105-.895 2-1.999 2-.946 0-1.739-.657-1.947-1.539v.002c-1.147.162-2.032 1.15-2.032 2.341v.007c1.776.067 3.4.567 4.686 1.363.473-.363 1.064-.58 1.707-.58 1.547 0 2.802 1.254 2.802 2.802 0 1.117-.655 2.081-1.601 2.531-.088 3.256-3.637 5.876-7.997 5.876-4.361 0-7.905-2.617-7.998-5.87-.954-.447-1.614-1.415-1.614-2.538 0-1.548 1.255-2.802 2.803-2.802.645 0 1.239.218 1.712.585 1.275-.79 2.881-1.291 4.64-1.365v-.01c0-1.663 1.263-3.034 2.88-3.207.188-.911.993-1.595 1.959-1.595Zm-8.085 8.376c-.784 0-1.459.78-1.506 1.797-.047 1.016.64 1.429 1.426 1.429.786 0 1.371-.369 1.418-1.385.047-1.017-.553-1.841-1.338-1.841Zm7.406 0c-.786 0-1.385.824-1.338 1.841.047 1.017.634 1.385 1.418 1.385.785 0 1.473-.413 1.426-1.429-.046-1.017-.721-1.797-1.506-1.797Zm-3.703 4.013c-.974 0-1.907.048-2.77.135-.147.015-.241.168-.183.305.483 1.154 1.622 1.964 2.953 1.964 1.33 0 2.47-.81 2.953-1.964.057-.137-.037-.29-.184-.305-.863-.087-1.795-.135-2.769-.135Z","threads":"M18.263 11.097c-.03-3.486-1.92-5.586-5.111-5.586-2.13 0-3.922.963-4.863 2.499l2.062 1.438c.535-.843 1.272-1.543 2.628-1.543 1.528 0 2.318.85 2.544 2.431a15 15 0 0 0-2.236-.173c-4.125 0-6.068 1.867-6.068 4.336s1.943 3.99 4.804 3.99c3.139 0 5.013-2.115 5.781-4.735.798.361 1.348 1.204 1.348 2.47 0 3.387-3.907 5.232-7.22 5.232-4.885 0-8.077-3.207-8.077-8.424 0-6.392 4.223-10.487 9.9-10.487 3.808 0 5.69 1.671 6.97 3.914l2.108-1.475C21.44 2.078 18.331 0 13.663 0 6.227 0 1.168 5.277 1.168 12.934c0 7 4.953 11.066 10.856 11.066 4.878 0 9.809-2.846 9.809-7.716 0-2.545-1.46-4.231-3.569-5.187m-6.33 4.855c-1.077 0-2.026-.512-2.026-1.453 0-1.483 1.822-1.934 3.606-1.934.678 0 1.34.045 1.927.173-.422 1.927-1.671 3.215-3.508 3.214Z","telegram":"M11.944 0A12 12 0 0 0 0 12a12 12 0 0 0 12 12 12 12 0 0 0 12-12A12 12 0 0 0 12 0a12 12 0 0 0-.056 0zm4.962 7.224c.1-.002.321.023.465.14a.506.506 0 0 1 .171.325c.016.093.036.306.02.472-.18 1.898-.962 6.502-1.36 8.627-.168.9-.499 1.201-.82 1.23-.696.065-1.225-.46-1.9-.902-1.056-.693-1.653-1.124-2.678-1.8-1.185-.78-.417-1.21.258-1.91.177-.184 3.247-2.977 3.307-3.23.007-.032.014-.15-.056-.212s-.174-.041-.249-.024c-.106.024-1.793 1.14-5.061 3.345-.48.33-.913.49-1.302.48-.428-.008-1.252-.241-1.865-.44-.752-.245-1.349-.374-1.297-.789.027-.216.325-.437.893-.663 3.498-1.524 5.83-2.529 6.998-3.014 3.332-1.386 4.025-1.627 4.476-1.635z","bluesky":"M5.202 2.857C7.954 4.922 10.913 9.11 12 11.358c1.087-2.247 4.046-6.436 6.798-8.501C20.783 1.366 24 .213 24 3.883c0 .732-.42 6.156-.667 7.037-.856 3.061-3.978 3.842-6.755 3.37 4.854.826 6.089 3.562 3.422 6.299-5.065 5.196-7.28-1.304-7.847-2.97-.104-.305-.152-.448-.153-.327 0-.121-.05.022-.153.327-.568 1.666-2.782 8.166-7.847 2.97-2.667-2.737-1.432-5.473 3.422-6.3-2.777.473-5.899-.308-6.755-3.369C.42 10.04 0 4.615 0 3.883c0-3.67 3.217-2.517 5.202-1.026","tiktok":"M12.525.02c1.31-.02 2.61-.01 3.91-.02.08 1.53.63 3.09 1.75 4.17 1.12 1.11 2.7 1.62 4.24 1.79v4.03c-1.44-.05-2.89-.35-4.2-.97-.57-.26-1.1-.59-1.62-.93-.01 2.92.01 5.84-.02 8.75-.08 1.4-.54 2.79-1.35 3.94-1.31 1.92-3.58 3.17-5.91 3.21-1.43.08-2.86-.31-4.08-1.03-2.02-1.19-3.44-3.37-3.65-5.71-.02-.5-.03-1-.01-1.49.18-1.9 1.12-3.72 2.58-4.96 1.66-1.44 3.98-2.13 6.15-1.72.02 1.48-.04 2.96-.04 4.44-.99-.32-2.15-.23-3.02.37-.63.41-1.11 1.04-1.36 1.75-.21.51-.15 1.07-.14 1.61.24 1.64 1.82 3.02 3.5 2.87 1.12-.01 2.19-.66 2.77-1.61.19-.33.4-.67.41-1.06.1-1.79.06-3.57.07-5.36.01-4.03-.01-8.05.02-12.07z","whatsapp":"M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z","youtube":"M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z"};
  var BRAND = {
    x: '#000000', facebook: '#1877F2', instagram: '#E4405F', youtube: '#FF0000', whatsapp: '#25D366',
    telegram: '#26A5E4', reddit: '#FF4500', threads: '#000000', bluesky: '#0085FF', tiktok: '#000000', link: '#2a303a'
  };
  var NAMES = {
    x: 'X', facebook: 'Facebook', instagram: 'Instagram', youtube: 'YouTube', whatsapp: 'WhatsApp',
    telegram: 'Telegram', reddit: 'Reddit', threads: 'Threads', bluesky: 'Bluesky', tiktok: 'TikTok', link: 'Copy link'
  };
  // a simple chain-link glyph for "copy link"
  PATHS.link = 'M3.9 12c0-1.71 1.39-3.1 3.1-3.1h4V7H7c-2.76 0-5 2.24-5 5s2.24 5 5 5h4v-1.9H7c-1.71 0-3.1-1.39-3.1-3.1zM8 13h8v-2H8v2zm9-6h-4v1.9h4c1.71 0 3.1 1.39 3.1 3.1s-1.39 3.1-3.1 3.1h-4V17h4c2.76 0 5-2.24 5-5s-2.24-5-5-5z';

  function esc(s) {
    return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  var GDIcons = {
    names: NAMES,
    brand: function (n) { return BRAND[n] || '#333'; },
    svg: function (n, size) {
      var d = PATHS[n]; if (!d) return '';
      size = size || 20;
      return '<svg class="gdi" width="' + size + '" height="' + size + '" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" focusable="false"><path d="' + d + '"/></svg>';
    }
  };

  // ---------- share bar: brand-colour square buttons ----------
  var GDUI = {
    shareBar: function (url, title) {
      var enc = encodeURIComponent(url), t = encodeURIComponent(title), both = encodeURIComponent(title + ' ' + url);
      var links = [
        ['facebook', 'https://www.facebook.com/sharer/sharer.php?u=' + enc],
        ['x',        'https://twitter.com/intent/tweet?text=' + t + '&url=' + enc],
        ['whatsapp', 'https://wa.me/?text=' + t + '%20' + enc],
        ['telegram', 'https://t.me/share/url?url=' + enc + '&text=' + t],
        ['reddit',   'https://www.reddit.com/submit?url=' + enc + '&title=' + t],
        ['threads',  'https://www.threads.net/intent/post?text=' + both],
        ['bluesky',  'https://bsky.app/intent/compose?text=' + both]
      ];
      return '<div class="share-bar gd-share"><span class="share-label">Share</span>' +
        links.map(function (l) {
          return '<a class="gd-sb sb-' + l[0] + '" href="' + l[1] + '" target="_blank" rel="noopener noreferrer" aria-label="Share on ' + NAMES[l[0]] + '" title="Share on ' + NAMES[l[0]] + '">' + GDIcons.svg(l[0], 20) + '</a>';
        }).join('') +
        '<button type="button" class="gd-sb sb-link" onclick="copyShareLink(this)" aria-label="Copy link" title="Copy link">' + GDIcons.svg('link', 20) + '</button></div>';
    }
  };

  // ---------- article page ----------
  var MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  var ROUTES = { news: ['News', 1], matchday: ['Matchday', 2], history: ['History', 3], features: ['Features', 4], fanzone: ['Fan Zone', 5], women: ['Women', 6] };
  var IMG = 'https://share.gunnersden.net/img';

  function px(u, w, h) {
    if (!u) return '';
    return IMG + '?w=' + w + '&h=' + h + '&url=' + encodeURIComponent(String(u).replace(/^http:\/\//, 'https://'));
  }
  function slug(h, a) { return h.slug ? h.slug(a.title) : String(a.id); }
  function link(h, a, cls, inner) {
    var s = slug(h, a);
    return '<a class="' + cls + '" href="/news/' + esc(s) + '/" onclick="openArticle(\'' + esc(s) + '\');return false">' + inner + '</a>';
  }
  function cut(s, n) {
    s = String(s == null ? '' : s).replace(/\s+/g, ' ').trim();
    return s.length > n ? s.slice(0, n - 1).replace(/\s+\S*$/, '') + '…' : s;
  }
  function londonDate(ts) {
    try { return new Date(ts).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'Europe/London' }); }
    catch (e) { var d = new Date(ts); return d.getDate() + ' ' + MON[d.getMonth()] + ' ' + d.getFullYear(); }
  }
  function londonTime(ts) {
    try { return new Date(ts).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit', timeZone: 'Europe/London' }); }
    catch (e) { return ''; }
  }
  // "Published" comes from the article date; the clock time is only shown when the article id
  // (a creation timestamp) falls on that same day. "Updated" is stamped by the Admin on every edit.
  function stamps(art) {
    var out = { pub: '', upd: '' }, idTs = Number(art.id) > 1e12 ? Number(art.id) : 0, base = 0;
    var m = String(art.date || '').match(/^(\d{4})-(\d{2})-(\d{2})/);
    if (m) {
      var dayMs = Date.UTC(+m[1], +m[2] - 1, +m[3]);
      out.pub = londonDate(dayMs + 43200000);
      base = dayMs;
      if (idTs && londonDate(idTs) === out.pub) { out.pub = londonTime(idTs) + ', ' + out.pub; base = idTs; }
    } else if (idTs) { out.pub = londonTime(idTs) + ', ' + londonDate(idTs); base = idTs; }
    else out.pub = esc(art.date || '');
    var u = art.updated ? Date.parse(art.updated) : NaN;
    if (!isNaN(u) && u - base > 10 * 60000) out.upd = londonTime(u) + ', ' + londonDate(u);
    return out;
  }

  // Turn plain text (blank-line separated) into paragraphs; leave headings, markers and HTML blocks alone.
  var SPECIAL = /^\s*(<(h[1-6]|div|figure|blockquote|ul|ol|table|iframe|section|hr|aside|p|img|a\s)\b|<\/|#{2,3}\s|\[(img\d|vid\d|whatsapp|tweet:|readmore:))/i;
  function blocks(body) {
    body = String(body || '').replace(/\r\n?/g, '\n');
    if (/<\/p>/i.test(body)) return { html: body, paras: (body.match(/<\/p>/gi) || []).length, splittable: false };
    var out = [], para = [], count = 0;
    function flush() { if (para.length) { out.push('<p>' + para.join(' ') + '</p>'); para = []; count++; } }
    body.split('\n').forEach(function (line) {
      if (!line.trim()) { flush(); return; }
      if (SPECIAL.test(line)) { flush(); out.push(line.trim()); return; }
      para.push(line.trim());
    });
    flush();
    return { list: out, paras: count, splittable: true };
  }

  function mostRead(h, n, excludeId) {
    var views = {}; try { views = JSON.parse(localStorage.getItem('gd_art_views') || '{}'); } catch (e) {}
    return h.live().filter(function (a) { return String(a.id) !== String(excludeId); })
      .sort(function (a, b) { return (views[b.id] || 0) - (views[a.id] || 0); }).slice(0, n);
  }

  function render(art, h) {
    var cat = art.cat || 'News';
    var route = (h.catRoute && h.catRoute[cat]) || 'news';
    var rt = ROUTES[route] || ROUTES.news;
    var body = String(art.body || '');
    var hasImg1 = body.indexOf('[img1]') > -1, hasVid1 = body.indexOf('[vid1]') > -1;
    var st = stamps(art);

    // body: paragraphs + the two inline blocks
    var b = blocks(body), bodyForSite;
    if (b.splittable) {
      var seen = 0, parts = [];
      b.list.forEach(function (blk) {
        parts.push(blk);
        if (blk.indexOf('<p>') === 0) {
          seen++;
          if (seen === 3 && b.paras >= 7) parts.push('<div class="gdv3-slot" data-slot="nl"></div>');
          if (seen === 7 && b.paras >= 11) parts.push('<div class="gdv3-slot" data-slot="mr"></div>');
        }
      });
      bodyForSite = parts.join('\n');
    } else bodyForSite = b.html;
    var bodyHtml = h.bodyHtml(Object.assign({}, art, { body: bodyForSite }));

    var wa = (h.state.site && h.state.site.whatsappChannel) || '';
    var nlBox = '<aside class="gdv3-nl"><b>Get every <i>Gunners Den</i> story</b><span>Match reports, previews and transfer news, free in your inbox.</span><button type="button" onclick="openSubModal()">Subscribe free</button></aside>';
    var mrItems = mostRead(h, 4, art.id);
    var mrBox = '<section class="gdv3-mr"><h3>Most read on Gunners Den</h3>' + mrItems.map(function (a) {
      return link(h, a, 'gdv3-mrow', (a.image ? '<img src="' + esc(px(a.image, 240, 160)) + '" alt="" loading="lazy" width="120" height="80">' : '') + '<b>' + esc(cut(a.title, 84)) + '</b>');
    }).join('') + '</section>';
    bodyHtml = bodyHtml.replace('<div class="gdv3-slot" data-slot="nl"></div>', nlBox).replace('<div class="gdv3-slot" data-slot="mr"></div>', mrBox);

    var hero = (art.image && !hasImg1)
      ? '<figure class="gdv3-hero"><img src="' + esc(px(art.image, 1200, 675)) + '" alt="" width="1200" height="675" fetchpriority="high">' +
        (art.imageCaption ? '<figcaption>' + esc(art.imageCaption) + '</figcaption>' : '') + '</figure>' : '';
    var video = (art.video && !hasVid1) ? h.videoHtml(art.video) : '';

    // rail (desktop only) and the read-more grid
    var pool = h.live().filter(function (a) { return String(a.id) !== String(art.id); });
    var rail = pool.slice(0, 6).map(function (a) {
      return link(h, a, 'gdv3-rl', (a.image ? '<img src="' + esc(px(a.image, 192, 128)) + '" alt="" loading="lazy" width="96" height="64">' : '') + '<b>' + esc(cut(a.title, 74)) + '</b>');
    }).join('');
    var rmost = mostRead(h, 5, art.id).map(function (a, i) {
      return link(h, a, 'gdv3-rm', '<span class="n">' + (i + 1) + '</span><b>' + esc(cut(a.title, 70)) + '</b>');
    }).join('');
    var same = pool.filter(function (a) { return a.cat === cat; }), more = same.slice(0, 4);
    if (more.length < 4) more = more.concat(pool.filter(function (a) { return a.cat !== cat; }).slice(0, 4 - more.length));
    var grid = more.map(function (a) {
      return link(h, a, 'gdv3-kc', (a.image ? '<img src="' + esc(px(a.image, 480, 320)) + '" alt="" loading="lazy" width="240" height="160">' : '') +
        '<span class="gdv3-cat">' + esc(a.cat || 'News') + '</span><b>' + esc(cut(a.title, 84)) + '</b>');
    }).join('');

    var fanList = (window.siteState && siteState.fanArticles) || [];
    var isFanArt = fanList.some(function (f) { return String(f.id) === String(art.id); });
    var who = isFanArt
      ? (art.author && !/^gunners?\s?den$/i.test(art.author) ? esc(art.author) : 'Gunners Den')
      : '<a rel="author" style="color:inherit;text-decoration:none" href="/author/michael-eseigbe/">Michael Eseigbe</a>';
    var whoAv = isFanArt ? 'https://gunnersden.net/logo.jpg' : '/author/michael-eseigbe.jpg';
    var whoAlt = isFanArt ? '' : 'Michael Eseigbe';
    return '<div class="gdv3">' +
      '<article class="gdv3-main">' +
        '<nav class="gdv3-crumb" aria-label="Breadcrumb"><a href="#" onclick="closeReader();return false">Home</a><span>›</span>' +
        '<a href="#" onclick="closeReader();showPage(\'' + route + '\',document.querySelectorAll(\'.nl\')[' + rt[1] + ']);return false">' + rt[0] + '</a><span>›</span><span>' + esc(cat) + '</span></nav>' +
        '<span class="gdv3-label">' + esc(cat) + '</span>' +
        '<h1 class="gdv3-h1">' + (art.title || '') + '</h1>' +
        '<div class="gdv3-by"><img class="gdv3-av" src="' + whoAv + '" alt="' + whoAlt + '" width="40" height="40"><span><b>' + who + '</b>, Editorial</span>' +
        '<span class="gdv3-dt">Published: ' + st.pub + '</span>' + (st.upd ? '<span class="gdv3-dt">Updated: ' + st.upd + '</span>' : '') + '</div>' +
        hero +
        '<div class="gdv3-sharerow">' + h.shareHtml + (wa ? '<a class="gdv3-wa" href="' + esc(wa) + '" target="_blank" rel="noopener">' + GDIcons.svg('whatsapp', 16) + 'Join our WhatsApp channel</a>' : '') + '</div>' +
        video +
        (art.excerpt ? '<p class="gdv3-stand">' + esc(art.excerpt) + '</p>' : '') +
        '<div class="art-body">' + bodyHtml + '</div>' +
        '<div class="gdv3-sharerow gdv3-sharebottom">' + h.shareHtml + '</div>' +
        (grid ? '<section class="gdv3-more"><h3>Read more on Gunners Den</h3><div class="gdv3-kg">' + grid + '</div></section>' : '') +
      '</article>' +
      '<aside class="gdv3-rail"><div class="gdv3-panel"><h4>More for you</h4>' + rail + '</div>' +
      '<div class="gdv3-panel"><h4>Most read</h4>' + rmost + '</div></aside>' +
    '</div>';
  }

  root.GDIcons = GDIcons;
  root.GDUI = GDUI;
  root.GDArticle = { render: render, stamps: stamps, blocks: blocks };
})(typeof self !== 'undefined' ? self : this);
