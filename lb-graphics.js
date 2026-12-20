/* Gunners Den live-blog graphic generator.
   Draws original 1080x1440 (3:4) match-event graphics on a canvas: no player photos; club badges are drawn when the teams are known.
   gdMakeGraphic({type, minute, home, away, hs, as, text, status}) -> Promise<Blob (image/jpeg)> */
(function (global) {
  var W = 1080, H = 1440;
  var FONT = "Oswald, 'Bebas Neue', Impact, 'Arial Narrow', sans-serif";

  var THEMES = {
    goal:     { label: 'GOAL',        bg1: '#e10613', bg2: '#8f0009', ink: '#ffffff', accent: '#ffffff', stripe: '#000000' },
    sub:      { label: 'SUB',         bg1: '#1b1f27', bg2: '#0b0d12', ink: '#ffffff', accent: '#2ee6a6', stripe: '#ffffff' },
    ht:       { label: 'HALF TIME',   bg1: '#20242d', bg2: '#0b0d12', ink: '#ffffff', accent: '#ef0107', stripe: '#ffffff' },
    ft:       { label: 'FULL TIME',   bg1: '#e10613', bg2: '#6d0006', ink: '#ffffff', accent: '#ffffff', stripe: '#000000' },
    ko:       { label: 'KICK OFF',    bg1: '#20242d', bg2: '#0b0d12', ink: '#ffffff', accent: '#ef0107', stripe: '#ffffff' },
    red:      { label: 'RED CARD',    bg1: '#2a0508', bg2: '#0b0d12', ink: '#ffffff', accent: '#ff2a2a', stripe: '#ffffff' },
    yellow:   { label: 'YELLOW CARD', bg1: '#2b2606', bg2: '#0b0d12', ink: '#ffffff', accent: '#ffd400', stripe: '#ffffff' },
    var:      { label: 'VAR',         bg1: '#0f1c33', bg2: '#070b14', ink: '#ffffff', accent: '#4aa3ff', stripe: '#ffffff' },
    breaking: { label: 'BREAKING',    bg1: '#111111', bg2: '#000000', ink: '#ffffff', accent: '#ef0107', stripe: '#ffffff' },
    update:   { label: 'UPDATE',      bg1: '#d4001c', bg2: '#7c0008', ink: '#ffffff', accent: '#ffffff', stripe: '#000000' }
  };

  function pickTheme(o) {
    var t = String(o.type || '').toLowerCase();
    if (t === 'whistle') {
      var s = (o.text || '') + ' ' + (o.status || '') + ' ' + (o.body || '');
      if (/half.?time|\bht\b/i.test(s)) return 'ht';
      if (/kick.?off|\bko\b|under way|underway/i.test(s)) return 'ko';
      return 'ft';
    }
    return THEMES[t] ? t : 'breaking';
  }

  function fitFont(ctx, text, weight, maxW, startPx, minPx) {
    var px = startPx;
    while (px > minPx) {
      ctx.font = weight + ' ' + px + 'px ' + FONT;
      if (ctx.measureText(text).width <= maxW) break;
      px -= 4;
    }
    return px;
  }

  function stripes(ctx, th) {
    ctx.save();
    ctx.globalAlpha = 0.07;
    ctx.fillStyle = th.stripe;
    for (var i = -6; i < 16; i++) {
      var x = i * 150;
      ctx.beginPath();
      ctx.moveTo(x, 0); ctx.lineTo(x + 70, 0);
      ctx.lineTo(x + 70 - 520, H); ctx.lineTo(x - 520, H);
      ctx.closePath(); ctx.fill();
    }
    ctx.restore();
  }

  function ball(ctx, cx, cy, r, color, alpha) {
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.strokeStyle = color; ctx.fillStyle = color; ctx.lineWidth = r * 0.045;
    ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.stroke();
    function poly(px, py, pr, rot) {
      ctx.beginPath();
      for (var k = 0; k < 5; k++) {
        var a = rot + k * 2 * Math.PI / 5;
        var x = px + pr * Math.cos(a), y = py + pr * Math.sin(a);
        if (k === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
      ctx.closePath(); ctx.fill();
    }
    poly(cx, cy, r * 0.30, -Math.PI / 2);
    for (var k = 0; k < 5; k++) {
      var a = -Math.PI / 2 + k * 2 * Math.PI / 5;
      var ex = cx + r * 0.30 * Math.cos(a), ey = cy + r * 0.30 * Math.sin(a);
      var ox = cx + r * 0.62 * Math.cos(a), oy = cy + r * 0.62 * Math.sin(a);
      ctx.beginPath(); ctx.moveTo(ex, ey); ctx.lineTo(ox, oy); ctx.stroke();
      poly(cx + r * 0.88 * Math.cos(a), cy + r * 0.88 * Math.sin(a), r * 0.17, a + Math.PI / 2);
    }
    ctx.restore();
  }

  function card(ctx, x, y, w, h, color, rot) {
    ctx.save();
    ctx.translate(x + w / 2, y + h / 2); ctx.rotate(rot);
    ctx.shadowColor = 'rgba(0,0,0,.45)'; ctx.shadowBlur = 40; ctx.shadowOffsetY = 18;
    ctx.fillStyle = color;
    var r = 26, hw = w / 2, hh = h / 2;
    ctx.beginPath();
    ctx.moveTo(-hw + r, -hh); ctx.lineTo(hw - r, -hh); ctx.quadraticCurveTo(hw, -hh, hw, -hh + r);
    ctx.lineTo(hw, hh - r); ctx.quadraticCurveTo(hw, hh, hw - r, hh);
    ctx.lineTo(-hw + r, hh); ctx.quadraticCurveTo(-hw, hh, -hw, hh - r);
    ctx.lineTo(-hw, -hh + r); ctx.quadraticCurveTo(-hw, -hh, -hw + r, -hh);
    ctx.closePath(); ctx.fill();
    ctx.restore();
  }

  function arrow(ctx, x, y, size, up, color) {
    ctx.save();
    ctx.fillStyle = color;
    ctx.translate(x, y);
    if (!up) ctx.scale(1, -1);
    ctx.beginPath();
    ctx.moveTo(0, -size); ctx.lineTo(size * 0.95, size * 0.1); ctx.lineTo(size * 0.38, size * 0.1);
    ctx.lineTo(size * 0.38, size); ctx.lineTo(-size * 0.38, size); ctx.lineTo(-size * 0.38, size * 0.1);
    ctx.lineTo(-size * 0.95, size * 0.1);
    ctx.closePath(); ctx.fill();
    ctx.restore();
  }

  /* ---------- read the graphic text out of the update text ---------- */
  var STOP = ('goal goals goooal gooal arsenal gunners gooners penalty pen full half time kick off var substitution substitutions sub subs change changes yellow red card cards booking booked '
    + 'what and the a an it he his she her they them we our their this that these those brilliant superb great unbelievable incredible here there now then wow massive big another second first third '
    + 'fourth fifth stunning fantastic beautiful sensational oh yes no after before just back early late disaster disallowed check checking decision confirmed official breaking update referee ref '
    + 'manager boss arteta rose minute minutes half-time full-time kickoff kick-off ft ht live score scores scored leads lead lead lead lose lost win won draw drawn deflected assist assisted cross '
    + 'free kick corner shot header volley strike finish finishes finished sent dismissed straight second-half first-half emirates stadium premier league champions cup replaces replace comes come '
    + 'coming makes way replaced taken withdrawn into on for in is are was were be been to of at by with from but or so if as will would should could has have had not out up down over under '
    + 'own penalties missed saved save keeper goalkeeper offside handball foul tackle injury injured stretcher').split(' ');
  var STOPSET = {}; STOP.forEach(function (w) { STOPSET[w] = 1; });
  var PARTICLES = { van: 1, von: 1, de: 1, der: 1, da: 1, di: 1, dos: 1, del: 1, le: 1, la: 1 };

  function words(text) {
    return String(text || '').replace(/['\u2019]s\b/g, '').replace(/[^A-Za-z'\u2019\-\s]/g, ' ').split(/\s+/).filter(Boolean);
  }
  function teamWords(o) {
    var set = {};
    [o.home, o.away].forEach(function (t) { words(t).forEach(function (w) { set[w.toLowerCase()] = 1; }); });
    return set;
  }
  function isNameWord(w, team) {
    var lw = w.toLowerCase();
    if (STOPSET[lw] || team[lw]) return false;
    if (/^goa+l+s?$/i.test(w)) return false;
    if (w.length < 2) return false;
    if (/^[A-Z][a-z'\u2019\-A-Z]+$/.test(w)) return true;   // Gyokeres, Lewis-Skelly, ODEGAARD
    return false;
  }
  // returns the surnames found in order, e.g. "Declan Rice and Bukayo Saka" -> ['RICE','SAKA']
  function namesIn(text, team) {
    var ws = words(text), out = [], i = 0;
    while (i < ws.length) {
      if (isNameWord(ws[i], team)) {
        var j = i, last = ws[i];
        while (j + 1 < ws.length && isNameWord(ws[j + 1], team)) { j++; last = ws[j]; }
        var part = (i > 0 && PARTICLES[ws[i - 1].toLowerCase()]) ? ws[i - 1] + ' ' : '';
        if (!part && j > i && PARTICLES[ws[j - 1] && ws[j - 1].toLowerCase()]) part = '';
        out.push((part + last).toUpperCase());
        i = j + 1;
      } else if (PARTICLES[ws[i].toLowerCase()] && i + 1 < ws.length && isNameWord(ws[i + 1], team)) {
        var k = i + 1, l2 = ws[k];
        while (k + 1 < ws.length && isNameWord(ws[k + 1], team)) { k++; l2 = ws[k]; }
        out.push((ws[i] + ' ' + l2).toUpperCase());
        i = k + 1;
      } else { i++; }
    }
    var seen = {}, uniq = [];
    out.forEach(function (n) { if (!seen[n]) { seen[n] = 1; uniq.push(n); } });
    return uniq;
  }
  function joinNames(list) { return list.slice(0, 3).join(' & '); }

  function extractText(o) {
    var type = String(o.type || '').toLowerCase();
    var body = String(o.body || '');
    var team = teamWords(o);
    var key = pickTheme(o);
    var low = body.toLowerCase();

    if (key === 'goal') {
      var cut = body.split(/assist|set up by|cross from|pass from|courtesy of|fed by|laid on|\bfrom a\b/i)[0];
      var n = namesIn(cut, team);
      if (!n.length) n = namesIn(body, team);
      var s = n[0] || '';
      if (s && /own.?goal|\bog\b/i.test(body)) s += ' (OG)';
      else if (s && /pen(alty|\b)|spot.?kick/i.test(body)) s += ' (PEN)';
      return s;
    }
    if (key === 'sub') {
      var on = [], off = [], m;
      if ((m = body.match(/([\s\S]+?)\b(?:makes way for|is replaced by|are replaced by|replaced by|is taken off for|subbed off for|withdrawn for|taken off for)\b([\s\S]+)/i))) {
        off = namesIn(m[1], team); on = namesIn(m[2], team);
      } else if ((m = body.match(/([\s\S]+?)\b(?:coming on for|comes on for|come on for|on for|replaces|replacing|in for|replace)\b([\s\S]+)/i))) {
        on = namesIn(m[1], team); off = namesIn(m[2], team);
      } else if ((m = body.match(/([\s\S]+?)\boff\b[,:;\s\-]+([\s\S]+?)\bon\b/i))) {
        off = namesIn(m[1], team); on = namesIn(m[2], team);
      } else if ((m = body.match(/\bon\b[:\s\-]+([\s\S]+?)\boff\b[:\s\-]*([\s\S]*)/i))) {
        on = namesIn(m[1], team); off = namesIn(m[2], team);
      } else {
        var all = namesIn(body, team);
        on = all.slice(0, 1); off = all.slice(1, 2);
        if (all.length >= 4) { on = all.slice(0, 2); off = all.slice(2, 4); }
      }
      if (!on.length && !off.length) return '';
      return joinNames(on) + '|' + joinNames(off);
    }
    if (key === 'red' || key === 'yellow') {
      var cn = namesIn(body, team)[0] || '';
      if (cn && key === 'red' && /second yellow|2nd yellow|two yellows|\b2nd\b.*booking/i.test(body)) cn += ' (2ND YELLOW)';
      return cn;
    }
    if (key === 'var') {
      if (/disallow|chalked|ruled out|offside/i.test(body) && /goal/i.test(body)) return 'GOAL CHECK';
      if (/offside/i.test(body)) return 'OFFSIDE CHECK';
      if (/pen(alty|\b)/i.test(body)) return 'PENALTY CHECK';
      if (/red card|sent off|straight red/i.test(body)) return 'RED CARD CHECK';
      if (/handball/i.test(body)) return 'HANDBALL CHECK';
      return 'VAR CHECK';
    }
    if (key === 'ft' || key === 'ht') {
      var hs = parseInt(o.hs, 10), as = parseInt(o.as, 10);
      if (isNaN(hs) || isNaN(as)) return '';
      var arsHome = /arsenal/i.test(o.home || 'Arsenal'), arsAway = /arsenal/i.test(o.away || '');
      if (!arsHome && !arsAway) return '';
      var a = arsHome ? hs : as, b = arsHome ? as : hs;
      if (key === 'ft') return a > b ? 'ARSENAL WIN' : (a < b ? 'ARSENAL DEFEAT' : 'DRAW');
      return a > b ? 'ARSENAL LEAD' : (a < b ? 'ARSENAL TRAIL' : 'ALL SQUARE');
    }
    if (key === 'breaking') {
      var h = body.replace(/^\s*(breaking|official|exclusive)\W*/i, '').split(/[.!?:\n]/)[0].trim();
      if (h.length > 38) h = h.substring(0, 36).replace(/\s+\S*$/, '') + '...';
      return h.toUpperCase();
    }
    return '';
  }
  function drawCrest(ctx, img, cx, cy, size) {
    if (!img) return;
    ctx.save();
    ctx.shadowColor = 'rgba(0,0,0,.35)'; ctx.shadowBlur = 24; ctx.shadowOffsetY = 8;
    ctx.fillStyle = 'rgba(255,255,255,.94)';
    ctx.beginPath(); ctx.arc(cx, cy, size * 0.62, 0, Math.PI * 2); ctx.fill();
    ctx.shadowColor = 'transparent';
    var sc = Math.min(size / img.naturalWidth, size / img.naturalHeight);
    var w = img.naturalWidth * sc, h = img.naturalHeight * sc;
    ctx.drawImage(img, cx - w / 2, cy - h / 2, w, h);
    ctx.restore();
  }
  function loadCrest(name) {
    return new Promise(function (res) {
      var c = global.gdClubFind ? global.gdClubFind(name) : null;
      if (!c) return res(null);
      var im = new Image();
      var done = false;
      var t = setTimeout(function () { if (!done) { done = true; res(null); } }, 5000);
      im.onload = function () { if (!done) { done = true; clearTimeout(t); res(im); } };
      im.onerror = function () { if (!done) { done = true; clearTimeout(t); res(null); } };
      im.src = (global.GD_CREST_BASE || '/crests/') + c.slug + '.png';
    });
  }
  // adds the two badge images (when the clubs are known) to the options object
  function prepare(o) {
    o = o || {};
    var wantLogo = String(o.type || '').toLowerCase() === 'update';
    return Promise.all([loadCrest(o.home || 'Arsenal'), loadCrest(o.away || ''), wantLogo ? loadLogo() : Promise.resolve(null)]).then(function (r) {
      var p = {}; for (var k in o) p[k] = o[k];
      p._hc = r[0]; p._ac = r[1]; p._logo = r[2];
      return p;
    });
  }
  function minuteBadge(ctx, minuteIn, key) {
    var minute = String(minuteIn || '').trim();
    if (!minute) return;
    ctx.save();
    ctx.fillStyle = '#ffffff';
    var bw = 230, bh = 120, bx = W - bw - 50, by = 60;
    ctx.beginPath();
    ctx.moveTo(bx + 24, by); ctx.lineTo(bx + bw, by); ctx.lineTo(bx + bw - 24, by + bh); ctx.lineTo(bx, by + bh);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = (key === 'goal' || key === 'ft' || key === 'update') ? '#c3000a' : '#111';
    var mpx = fitFont(ctx, minute, '700', bw - 60, 84, 40);
    ctx.font = '700 ' + mpx + 'px ' + FONT;
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(minute, bx + bw / 2, by + bh / 2 + 4);
    ctx.restore();
  }
  function brandBar(ctx) {
    ctx.save();
    ctx.fillStyle = 'rgba(0,0,0,.55)';
    ctx.fillRect(0, H - 120, W, 120);
    ctx.fillStyle = '#ef0107'; ctx.fillRect(0, H - 120, W, 8);
    ctx.textBaseline = 'middle';
    ctx.textAlign = 'left';
    ctx.fillStyle = '#fff'; ctx.font = '700 54px ' + FONT;
    ctx.fillText('GUNNERS', 60, H - 56);
    var gw = ctx.measureText('GUNNERS ').width;
    ctx.fillStyle = '#ef0107'; ctx.fillText('DEN', 60 + gw, H - 56);
    ctx.textAlign = 'right'; ctx.fillStyle = '#fff'; ctx.globalAlpha = .85;
    ctx.font = '600 34px ' + FONT;
    ctx.fillText('LIVE  \u2022  GUNNERSDEN.NET', W - 50, H - 56);
    ctx.restore();
  }

  /* ---------- the Gunners Den logo, lifted out of logo.jpg as a white watermark ---------- */
  var logoP = null;
  function loadLogo() {
    if (logoP) return logoP;
    logoP = new Promise(function (res) {
      var im = new Image(), done = false;
      var t = setTimeout(function () { if (!done) { done = true; res(null); } }, 5000);
      im.onerror = function () { if (!done) { done = true; clearTimeout(t); res(null); } };
      im.onload = function () {
        if (done) return; done = true; clearTimeout(t);
        try {
          var c = document.createElement('canvas'); c.width = im.naturalWidth; c.height = im.naturalHeight;
          var x = c.getContext('2d'); x.drawImage(im, 0, 0);
          var d = x.getImageData(0, 0, c.width, c.height), p = d.data;
          var minX = c.width, minY = c.height, maxX = 0, maxY = 0;
          for (var yy = 0; yy < c.height; yy++) {
            for (var xx = 0; xx < c.width; xx++) {
              var i = (yy * c.width + xx) * 4;
              var lum = 0.299 * p[i] + 0.587 * p[i + 1] + 0.114 * p[i + 2];
              var a = Math.max(0, Math.min(1, (lum - 175) / 60));
              p[i] = 255; p[i + 1] = 255; p[i + 2] = 255; p[i + 3] = Math.round(a * 255);
              if (a > 0.5) { if (xx < minX) minX = xx; if (xx > maxX) maxX = xx; if (yy < minY) minY = yy; if (yy > maxY) maxY = yy; }
            }
          }
          x.putImageData(d, 0, 0);
          if (maxX <= minX || maxY <= minY) return res(null);
          // keep only the big GD mark: if a small block of wording sits below a clear gap, cut it off
          var rows = [], total = maxY - minY + 1;
          for (var ry = minY; ry <= maxY; ry++) { var cnt = 0; for (var rx = minX; rx <= maxX; rx++) { if (p[(ry * c.width + rx) * 4 + 3] > 128) cnt++; } rows.push(cnt); }
          var gapStart = -1, run = 0;
          for (var gi = Math.floor(total * 0.4); gi < total; gi++) {
            if (rows[gi] === 0) { if (!run) gapStart = gi; run++; if (run >= 6) break; } else if (run >= 6) { break; } else { run = 0; gapStart = -1; }
          }
          if (run >= 6 && gapStart > 0) {
            var below = 0; for (var bi = gapStart; bi < total; bi++) below += rows[bi] > 0 ? 1 : 0;
            if (below < total * 0.35) maxY = minY + gapStart - 1;
          }
          var out = document.createElement('canvas'); out.width = maxX - minX + 1; out.height = maxY - minY + 1;
          out.getContext('2d').drawImage(c, minX, minY, out.width, out.height, 0, 0, out.width, out.height);
          res(out);
        } catch (e) { res(null); }
      };
      im.src = global.GD_LOGO_URL || '/logo.jpg';
    }).then(function (l) { if (!l) logoP = null; return l; });
    return logoP;
  }

  function initials(name) {
    var w = String(name || '').replace(/[^A-Za-z\s]/g, ' ').trim().split(/\s+/).filter(Boolean);
    if (!w.length) return '?';
    return (w.length === 1 ? w[0].substring(0, 3) : w.slice(0, 3).map(function (q) { return q.charAt(0); }).join('')).toUpperCase();
  }
  function crestOrInitials(ctx, img, name, cx, cy, size) {
    if (img) { drawCrest(ctx, img, cx, cy, size); return; }
    ctx.save();
    ctx.shadowColor = 'rgba(0,0,0,.35)'; ctx.shadowBlur = 24; ctx.shadowOffsetY = 8;
    ctx.fillStyle = 'rgba(255,255,255,.94)';
    ctx.beginPath(); ctx.arc(cx, cy, size * 0.62, 0, Math.PI * 2); ctx.fill();
    ctx.shadowColor = 'transparent';
    ctx.fillStyle = '#8f0009'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    var t = initials(name), px = fitFont(ctx, t, '700', size * 0.9, 150, 50);
    ctx.font = '700 ' + px + 'px ' + FONT;
    ctx.fillText(t, cx, cy + 6);
    ctx.restore();
  }

  // the "Update" graphic: both club badges, the Gunners Den logo as a watermark, the score or the venue
  function drawUpdate(ctx, o, th) {
    var home = String(o.home || 'Arsenal'), away = String(o.away || 'Opponent');
    if (o._logo) {
      ctx.save();
      ctx.globalAlpha = 0.12;
      var lw = 1000, lh = lw * o._logo.height / o._logo.width;
      ctx.drawImage(o._logo, (W - lw) / 2, 520 - lh / 2, lw, lh);
      ctx.restore();
    }
    // top-left "live update" tag
    ctx.save();
    ctx.fillStyle = 'rgba(0,0,0,.32)';
    ctx.beginPath(); ctx.moveTo(50, 64); ctx.lineTo(470, 64); ctx.lineTo(446, 160); ctx.lineTo(50, 160); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(92, 112, 14, 0, Math.PI * 2); ctx.fill();
    ctx.font = '700 58px ' + FONT; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
    ctx.fillText('LIVE UPDATE', 124, 116);
    ctx.restore();

    var cy = 640, csz = 300, lx = 270, rx = 810;
    crestOrInitials(ctx, o._hc, home, lx, cy, csz);
    crestOrInitials(ctx, o._ac, away, rx, cy, csz);

    ctx.save();
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#ffffff';
    ctx.font = '700 84px ' + FONT; ctx.globalAlpha = .95;
    ctx.fillText('VS', W / 2, cy + 4);
    ctx.globalAlpha = 1; ctx.textBaseline = 'alphabetic';
    var hn = home.toUpperCase(), an = away.toUpperCase();
    var npx = Math.min(fitFont(ctx, hn, '700', 440, 56, 28), fitFont(ctx, an, '700', 440, 56, 28));
    ctx.font = '700 ' + npx + 'px ' + FONT;
    ctx.fillText(hn, lx, 930); ctx.fillText(an, rx, 930);

    var hasScore = o.hs !== undefined && o.hs !== '' && o.as !== undefined && o.as !== '';
    if (hasScore) {
      var st = String(o.hs) + ' \u2013 ' + String(o.as);
      var spx = fitFont(ctx, st, '700', 760, 240, 110);
      ctx.font = '700 ' + spx + 'px ' + FONT;
      ctx.shadowColor = 'rgba(0,0,0,.35)'; ctx.shadowBlur = 20;
      ctx.fillText(st, W / 2, 1190);
    } else {
      var venue = String(o.venue || '').trim().toUpperCase();
      ctx.font = '600 ' + (venue ? 62 : 54) + 'px ' + FONT;
      ctx.globalAlpha = .92;
      ctx.fillText(venue || 'FOLLOW THE LIVE BLOG', W / 2, 1150);
    }
    ctx.restore();
    minuteBadge(ctx, o.minute, 'update');
  }
  function draw(canvas, o) {
    var key = pickTheme(o), th = THEMES[key];
    var ctx = canvas.getContext('2d');
    canvas.width = W; canvas.height = H;

    var g = ctx.createLinearGradient(0, 0, W, H);
    g.addColorStop(0, th.bg1); g.addColorStop(1, th.bg2);
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    stripes(ctx, th);

    // soft vignette
    var v = ctx.createRadialGradient(W * 0.6, H * 0.45, 200, W * 0.6, H * 0.45, 1000);
    v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,.45)');
    ctx.fillStyle = v; ctx.fillRect(0, 0, W, H);

    if (key === 'update') { drawUpdate(ctx, o, th); brandBar(ctx); return canvas; }

    // big event artwork (centre)
    if (key === 'goal' || key === 'ft' || key === 'ht' || key === 'ko') {
      ball(ctx, 600, 560, 420, '#ffffff', key === 'goal' ? 0.16 : 0.10);
    } else if (key === 'red') {
      card(ctx, 450, 250, 360, 500, '#e5141b', -0.14);
    } else if (key === 'yellow') {
      card(ctx, 450, 250, 360, 500, '#ffd400', -0.14);
    } else if (key === 'sub') {
      arrow(ctx, 520, 430, 150, true, th.accent);
      arrow(ctx, 700, 700, 150, false, '#ff4d5a');
    } else if (key === 'var') {
      ctx.save();
      ctx.strokeStyle = th.accent; ctx.lineWidth = 14; ctx.globalAlpha = .9;
      ctx.strokeRect(380, 260, 560, 400);
      ctx.fillStyle = th.accent; ctx.globalAlpha = .12; ctx.fillRect(380, 260, 560, 400);
      ctx.globalAlpha = 1; ctx.fillStyle = th.accent;
      ctx.fillRect(560, 690, 200, 22); ctx.fillRect(500, 712, 320, 14);
      ctx.restore();
    }

    // vertical label along the left edge
    ctx.save();
    ctx.translate(34, H - 150);
    ctx.rotate(-Math.PI / 2);
    var maxLen = H - 290;
    var px = fitFont(ctx, th.label, '700', maxLen, 250, 70);
    ctx.font = '700 ' + px + 'px ' + FONT;
    ctx.fillStyle = th.ink;
    ctx.textBaseline = 'top';
    ctx.fillText(th.label, 0, 0);
    ctx.restore();

    minuteBadge(ctx, o.minute, key);

    // scoreline (right column)
    var hasScore = o.hs !== undefined && o.hs !== '' && o.as !== undefined && o.as !== '';
    var home = String(o.home || 'Arsenal').toUpperCase();
    var away = String(o.away || 'Opponent').toUpperCase();
    if (hasScore && (key === 'goal' || key === 'ft' || key === 'ht' || key === 'sub' || key === 'red' || key === 'yellow' || key === 'var' || key === 'breaking')) {
      var compact = !(key === 'goal' || key === 'ft' || key === 'ht');
      ctx.save();
      ctx.textAlign = 'right'; ctx.textBaseline = 'alphabetic';
      var sx = W - 60;
      var snum = compact ? 190 : 380;
      var y1 = compact ? 880 : 640;
      ctx.fillStyle = th.ink;
      ctx.font = '700 ' + snum + 'px ' + FONT;
      ctx.fillText(String(o.hs), sx, y1);
      var csz = compact ? 84 : 170, nw1 = ctx.measureText(String(o.hs)).width;
      drawCrest(ctx, o._hc, sx - nw1 - csz * 0.62 - 24, y1 - snum * 0.36, csz);
      ctx.font = '600 38px ' + FONT;
      ctx.globalAlpha = .9;
      ctx.fillText(home, sx, y1 + 64);
      ctx.globalAlpha = 1;
      ctx.font = '700 ' + snum + 'px ' + FONT;
      var y2 = y1 + (compact ? 260 : 480);
      ctx.fillText(String(o.as), sx, y2);
      var nw2 = ctx.measureText(String(o.as)).width;
      drawCrest(ctx, o._ac, sx - nw2 - csz * 0.62 - 24, y2 - snum * 0.36, csz);
      ctx.font = '600 38px ' + FONT;
      ctx.globalAlpha = .9;
      ctx.fillText(away, sx, y2 + 64);
      ctx.restore();
    } else if (key === 'ko') {
      drawCrest(ctx, o._hc, 520, 360, 230);
      drawCrest(ctx, o._ac, 820, 360, 230);
      ctx.save();
      ctx.textAlign = 'right'; ctx.fillStyle = th.ink;
      var kpx = fitFont(ctx, home.length > away.length ? home : away, '700', 560, 120, 50);
      ctx.font = '700 ' + kpx + 'px ' + FONT;
      ctx.fillText(home, W - 60, 900);
      ctx.font = '600 70px ' + FONT; ctx.globalAlpha = .85;
      ctx.fillText('VS', W - 60, 990);
      ctx.globalAlpha = 1; ctx.font = '700 ' + kpx + 'px ' + FONT;
      ctx.fillText(away, W - 60, 1110);
      ctx.restore();
    }

    // main subject text (scorer / players / headline)
    var sub = String(o.text || '').trim() || extractText(o);
    if (sub && key !== 'ko') {
      ctx.save();
      ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
      var lines = [];
      if (key === 'sub' && sub.indexOf('|') > -1) {
        var pr = sub.split('|');
        lines = [];
        if (pr[0].trim()) lines.push({ t: 'ON  ' + pr[0].trim().toUpperCase(), c: th.accent });
        if (pr[1].trim()) lines.push({ t: 'OFF  ' + pr[1].trim().toUpperCase(), c: '#ff4d5a' });
      } else {
        lines = [{ t: sub.toUpperCase(), c: th.ink }];
      }
      var by0 = 1210 - (lines.length - 1) * 110;
      for (var i = 0; i < lines.length; i++) {
        var lp = fitFont(ctx, lines[i].t, '700', 400, 100, 40);
        ctx.font = '700 ' + lp + 'px ' + FONT;
        ctx.fillStyle = lines[i].c;
        ctx.shadowColor = 'rgba(0,0,0,.4)'; ctx.shadowBlur = 18;
        ctx.fillText(lines[i].t, 300, by0 + i * 110);
      }
      ctx.restore();
    }

    brandBar(ctx);

    return canvas;
  }

  global.gdMakeGraphic = function (o) {
    var load = (global.document && document.fonts && document.fonts.load)
      ? Promise.all([document.fonts.load('700 120px Oswald'), document.fonts.load('600 40px Oswald')]).catch(function () {})
      : Promise.resolve();
    return load.then(function () { return prepare(o || {}); }).then(function (po) {
      var c = document.createElement('canvas');
      draw(c, po);
      return new Promise(function (res, rej) {
        c.toBlob(function (b) { b ? res(b) : rej(new Error('Could not render graphic')); }, 'image/jpeg', 0.9);
      });
    });
  };
  global.gdDrawGraphic = draw;
  global.gdPrepareGraphic = prepare;
  global.gdExtractGraphicText = extractText;
})(window);
