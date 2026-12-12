/*
 * Gunners Den - home page renderer (v3 dark redesign)
 *
 * One pure function, GDHome.build(state), turns the CMS data into the HTML for
 * the home page sections. It touches no DOM, so the SAME code runs in two places:
 *   - the browser (loaded by index.html, re-renders when the data changes)
 *   - the site build (build.js requires it and bakes the HTML into index.html)
 * That keeps the pre-rendered page (for Google) and the live page identical.
 *
 * Pin to top: an article with  pinned: true  becomes the lead story.
 */
(function (root, factory) {
  var api = factory();
  if (typeof module === 'object' && module.exports) { module.exports = api; }
  else { root.GDHome = api; }
})(typeof self !== 'undefined' ? self : this, function () {

  var MONTHS = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
  var IMG_PROXY = 'https://share.gunnersden.net/img';

  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  // Same slug rule as the site, Worker, build.js and Admin. Keep identical.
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

  function parseDate(d) {
    d = String(d || '').trim();
    var m = d.match(/^(\d{4})-(\d{2})-(\d{2})/);
    if (m) return new Date(+m[1], +m[2] - 1, +m[3]);
    m = d.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
    if (m) return new Date(+m[3], +m[2] - 1, +m[1]);
    var t = d ? new Date(d) : null;
    return t && !isNaN(t) ? t : null;
  }

  // Same rule as the site's gdIsArchive(): older than a year, undated, or imported from the old blog.
  function isArchive(a) {
    if (a.origUrl) return true;
    var p = parseDate(a.date);
    if (!p) return true;
    return (Date.now() - p.getTime()) > 365 * 86400000;
  }

  function isPinned(a) { return a && (a.pinned === true || a.pinned === 'true' || a.pinned === 1); }

  function shortDate(a) {
    var p = parseDate(a.date);
    return p ? MONTHS[p.getMonth()] + ' ' + p.getDate() : esc(a.date || '');
  }

  function cut(s, n) {
    s = String(s == null ? '' : s).replace(/\s+/g, ' ').trim();
    return s.length > n ? s.slice(0, n - 1).replace(/\s+\S*$/, '').replace(/[\s,;:.\-]+$/, '') + '…' : s;
  }

  function px(u, w, h) {
    if (!u) return '';
    u = String(u).replace(/^http:\/\//, 'https://');
    return IMG_PROXY + '?w=' + w + '&h=' + h + '&url=' + encodeURIComponent(u);
  }

  function img(a, w, h, eager) {
    var u = px(a.image, w, h);
    if (!u) return '<span class="hv3-noimg"></span>';
    return '<img src="' + esc(u) + '" alt="" width="' + w + '" height="' + h + '"' +
      (eager ? ' fetchpriority="high"' : ' loading="lazy" decoding="async"') + '>';
  }

  // true: article links are the clean /news/<slug>/ pages (build.js sets false if they could not be built)
  var cleanUrls = true;
  function link(a, cls, inner) {
    var s = slugify(a.title);
    return '<a class="' + cls + '" href="' + (cleanUrls === false ? '/?article=' : '/news/') + esc(s) + (cleanUrls === false ? '' : '/') + '" onclick="openArticle(\'' + esc(s) + '\');return false">' + inner + '</a>';
  }

  function cat(a) { return '<span class="hv3-cat">' + esc(a.cat || 'News') + '</span>'; }

  // ---- fixtures: the last result plus the next five games, across competitions ----
  function fxTime(r) {
    var s = String((r && r.date) || '').replace(/\./g, ' ').replace(/Sept/i, 'Sep').replace(/\s+/g, ' ').trim();
    var t = Date.parse(s);
    return isNaN(t) ? null : t;
  }

  function pickFixtures(state) {
    var all = []
      .concat(state.results || [], state.uclFixtures || [])
      .map(function (r, i) { return { r: r, i: i, t: fxTime(r) }; })
      .filter(function (x) { return x.t !== null && (x.r.home || x.r.away); });
    all.sort(function (a, b) { return (a.t - b.t) || (a.i - b.i); });
    function done(x) { return x.r.result && x.r.result !== 'TBD'; }
    var played = all.filter(done);
    var cutoff = Date.now() - 24 * 3600 * 1000;
    var upcoming = all.filter(function (x) { return !done(x) && x.t >= cutoff; });
    var out = [];
    if (played.length) out.push(played[played.length - 1]);
    return out.concat(upcoming.slice(0, 5));
  }

  function ticket(x) {
    var r = x.r, d = new Date(x.t), isDone = r.result && r.result !== 'TBD';
    var day = d.getDate(), mon = MONTHS[d.getMonth()];
    var score = String(r.score || '').replace(/\s+/g, '');
    var mid = isDone ? '<span class="hv3-sc">' + esc(score) + '</span>' : '<span class="hv3-vs">v</span>';
    var tag = isDone ? '<span class="hv3-ft">Full time</span>' : '<span class="hv3-cmp">' + esc(r.comp || 'Premier League') + '</span>';
    return '<a class="hv3-tk' + (isDone ? ' done' : '') + '" href="#" onclick="showPage(\'matchday\',document.querySelectorAll(\'.nl\')[2]);return false">' +
      '<span class="hv3-stub"><b>' + day + '</b>' + mon + '</span>' +
      '<span class="hv3-tkbody">' + tag + '<span class="hv3-teams"><i>' + esc(r.home) + '</i>' + mid + '<i>' + esc(r.away) + '</i></span></span></a>';
  }

  // ---- article selection (shared by every section) ----
  function plan(state) {
    var every = (state.articles || []).filter(function (a) { return a && a.title; });
    var live = every.filter(function (a) { return !isArchive(a); });
    var used = {};
    function take(a) { used[a.id] = 1; return a; }
    function free(a) { return !used[a.id]; }

    var lead = null, i;
    for (i = 0; i < every.length; i++) { if (isPinned(every[i])) { lead = every[i]; break; } }  // pinned wins, newest pinned first
    if (!lead) { for (i = 0; i < live.length; i++) { if (live[i].image) { lead = live[i]; break; } } }
    if (!lead) lead = live[0] || null;
    if (lead) take(lead);

    function pickNext(n, needImg) {
      var out = [];
      for (var j = 0; j < live.length && out.length < n; j++) {
        if (free(live[j]) && (!needImg || live[j].image)) out.push(take(live[j]));
      }
      return out;
    }
    var side = pickNext(4, false);
    var grid = pickNext(3, true);
    var list = pickNext(5, false);

    // From the stands: the newest three opinion pieces, picked automatically. Any article filed
    // under a category containing "Opinion" (Opinion, Player Opinion...) or titled "Opinion: ..."
    // qualifies, newest first by date then by id, and even if it is also the lead story.
    function isOpinion(a) { return /opinion/i.test(a.cat || '') || /^\s*opinion\s*[:\-\u2013\u2014]/i.test(a.title || ''); }
    var stands = live.filter(isOpinion).sort(function (a, b) {
      return String(b.date || '').localeCompare(String(a.date || '')) || ((Number(b.id) || 0) - (Number(a.id) || 0));
    }).slice(0, 3);
    function byCat(re, n) {
      return live.filter(function (a) { return re.test(a.cat || '') && a.image; }).slice(0, n);
    }
    return {
      lead: lead, side: side, grid: grid, list: list, stands: stands,
      transfers: byCat(/^Transfers?$/, 4), reports: byCat(/^Match Report$/, 4)
    };
  }

  function sec(title, more) {
    return '<h2 class="hv3-sec">' + esc(title) + '</h2>' + (more || '');
  }

  function miniRow(a) {
    return link(a, 'hv3-lr sm', '<span><b>' + esc(cut(a.title, 88)) + '</b><span class="hv3-d2">' + shortDate(a) + '</span></span>' + img(a, 220, 147, false));
  }

  // Fixtures as matchday tickets. Rendered into its own slot, right under the masthead.
  function strip(state) {
    var fx = pickFixtures(state || {});
    if (!fx.length) return '';
    return '<section class="hv3-strip" aria-label="Fixtures and results"><div class="hv3-wrap">' +
           '<h2 class="hv3-strip-h">Live on Gunners Den</h2><div class="hv3-rail">' + fx.map(ticket).join('') + '</div></div></section>';
  }

  function build(state) {
    state = state || {};
    var p = plan(state), h = '';


    h += '<div class="hv3-wrap">';

    // 2) top stories
    if (p.lead) {
      h += sec('Top stories');
      h += '<div class="hv3-lead"><div>' +
        link(p.lead, 'hv3-pic', img(p.lead, 1200, 675, true)) +
        link(p.lead, 'hv3-panel', cat(p.lead) + '<h3>' + esc(cut(p.lead.title, 130)) + '</h3><p>' + esc(cut(p.lead.excerpt, 190)) + '</p>') +
        '</div><div class="hv3-side">' +
        p.side.map(function (a) {
          return link(a, 'hv3-row' + (a.image ? '' : ' nothumb'), (a.image ? img(a, 236, 177, false) : '') + '<span>' + cat(a) + '<b>' + esc(cut(a.title, 84)) + '</b></span>');
        }).join('') + '</div></div>';
    } else {
      h += sec('Top stories') + '<p class="hv3-empty">No articles published yet.</p>';
    }

    // 3) latest: one wide + two narrow, then list rows
    if (p.grid.length || p.list.length) {
      h += sec('Latest');
      if (p.grid.length) {
        h += '<div class="hv3-latest">' + p.grid.map(function (a, i) {
          return link(a, 'hv3-lc' + (i === 0 ? ' big' : ''),
            img(a, i === 0 ? 900 : 600, i === 0 ? 600 : 400, false) + cat(a) +
            '<h3>' + esc(cut(a.title, i === 0 ? 100 : 80)) + '</h3>' + (i === 0 && a.excerpt ? '<p>' + esc(cut(a.excerpt, 150)) + '</p>' : ''));
        }).join('') + '</div>';
      }
      if (p.list.length) {
        h += '<div class="hv3-list">' + p.list.map(function (a) {
          return link(a, 'hv3-lr', '<span class="hv3-d">' + shortDate(a) + '</span><span>' + cat(a) + '<b>' + esc(cut(a.title, 110)) + '</b></span>' + img(a, 300, 200, false));
        }).join('') + '</div>';
      }
      h += '<p class="hv3-morewrap"><a class="hv3-more" href="#" onclick="showPage(\'news\',document.querySelectorAll(\'.nl\')[1]);return false">More news</a></p>';
    }
    h += '</div>';

    // 4) from the stands: the newest opinion pieces
    if (p.stands.length) {
      h += '<section class="hv3-band"><div class="hv3-wrap">' + sec('From the stands') + '<div class="hv3-ops">' +
        p.stands.map(function (a) {
          return link(a, 'hv3-op', '<q>' + esc(cut(a.title, 105)) + '</q><span>' + esc(a.author || 'Gunners Den') + '</span>');
        }).join('') + '</div></div></section>';
    }

    h += '<div class="hv3-wrap">';

    // 5) prediction league ticket (leaderboard is filled in by the page once it loads)
    h += '<div class="hv3-pt"><div class="l"><h2>Gooner Prediction League</h2>' +
         '<p>Pick the score and the first scorer, climb the table, and bring a friend for bonus points.</p>' +
         '<a class="hv3-btn" href="#" onclick="showPage(\'predictions\',document.querySelectorAll(\'.nl\')[9]);return false">Make your prediction</a></div>' +
         '<div class="r"><b>Top predictors</b><ol id="hv3Top"><li class="muted"><span>Loading the leaderboard</span></li></ol></div></div>';

    // 6) clips
    var vids = (state.videos || []).slice(-4).reverse();
    if (vids.length) {
      h += sec('Best clips') + '<div class="hv3-vids">' + vids.map(function (v) {
        var id = encodeURIComponent(v.ytId || '');
        return '<a class="hv3-vid" href="https://www.youtube.com/watch?v=' + id + '" target="_blank" rel="noopener">' +
          '<span class="hv3-vp" style="background-image:url(\'https://img.youtube.com/vi/' + id + '/mqdefault.jpg\')"><em>Watch</em></span><b>' + esc(cut(v.title, 66)) + '</b></a>';
      }).join('') + '</div>';
    }

    // 7) transfers and match reports
    if (p.transfers.length || p.reports.length) {
      h += '<div class="hv3-cols">' +
        '<div>' + sec('Transfers') + p.transfers.map(miniRow).join('') + '</div>' +
        '<div>' + sec('Match reports') + p.reports.map(miniRow).join('') + '</div></div>';
    }
    h += '</div>';
    return h;
  }

  return { build: build, strip: strip, plan: plan, pickFixtures: pickFixtures, slugify: slugify, isArchive: isArchive,
    get cleanUrls() { return cleanUrls; }, set cleanUrls(v) { cleanUrls = v; } };
});
