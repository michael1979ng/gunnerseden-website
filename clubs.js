/* Gunners Den club badge lookup.
   Type a club name anywhere (live-blog title, pinned score) and get its badge.
   Badges live in /crests/<slug>.png. Data: [slug, display name, [aliases]]. */
(function (g) {
  var CLUBS = [["arsenal","Arsenal",["gunners","afc","arsenal fc"]],["aston-villa","Aston Villa",["villa"]],["bournemouth","Bournemouth",["afc bournemouth","cherries"]],["brentford","Brentford",["bees"]],["brighton","Brighton \u0026 Hove Albion",["brighton and hove albion","brighton hove albion","seagulls","Brighton","Brighton and Hove Albion"]],["chelsea","Chelsea",["blues"]],["coventry","Coventry City",["coventry","sky blues","Coventry"]],["crystal-palace","Crystal Palace",["palace","eagles"]],["everton","Everton",["toffees"]],["fulham","Fulham",["cottagers"]],["hull","Hull City",["hull","tigers"]],["ipswich","Ipswich Town",["ipswich","tractor boys","Ipswich"]],["leeds","Leeds United",["leeds","lufc","Leeds"]],["liverpool","Liverpool",["reds"]],["man-city","Manchester City",["man city","mcfc"]],["man-utd","Manchester United",["man utd","man united","mufc"]],["newcastle","Newcastle United",["newcastle","magpies","nufc","Newcastle"]],["nottm-forest","Nottingham Forest",["forest","nottm forest"]],["sunderland","Sunderland",["black cats"]],["tottenham","Tottenham Hotspur",["spurs","tottenham","thfc","Tottenham"]],["west-ham","West Ham United",["west ham","hammers","West Ham"]],["wolves","Wolverhampton Wanderers",["wolves","wolverhampton","Wolves"]],["burnley","Burnley",["clarets"]],["leicester","Leicester City",["leicester","foxes","Leicester"]],["southampton","Southampton",["saints"]],["middlesbrough","Middlesbrough",["boro"]],["sheffield-utd","Sheffield United",["sheffield utd","blades"]],["watford","Watford",["hornets"]],["norwich","Norwich City",["norwich","canaries","Norwich"]],["luton","Luton Town",["luton","hatters","Luton"]],["real-madrid","Real Madrid",["los blancos"]],["barcelona","Barcelona",["barca","fc barcelona","FC Barcelona"]],["atletico-madrid","Atletico Madrid",["atletico","atl\u00e9tico madrid","atl\u00e9tico","Atl\u00e9tico Madrid"]],["villarreal","Villarreal",["yellow submarine"]],["real-betis","Real Betis",["betis"]],["sevilla","Sevilla",["sevilla fc"]],["athletic-club","Athletic Club",["athletic bilbao","bilbao","Athletic Bilbao"]],["real-sociedad","Real Sociedad",["sociedad"]],["girona","Girona",["girona fc"]],["valencia","Valencia",["valencia cf"]],["bayern","Bayern Munich",["bayern","fc bayern","bayern munchen","bayern m\u00fcnchen","Bayern M\u00fcnchen"]],["dortmund","Borussia Dortmund",["dortmund","bvb","Dortmund"]],["leipzig","RB Leipzig",["leipzig","Leipzig"]],["stuttgart","VfB Stuttgart",["stuttgart","Stuttgart"]],["leverkusen","Bayer Leverkusen",["leverkusen","Leverkusen"]],["frankfurt","Eintracht Frankfurt",["frankfurt"]],["inter","Inter Milan",["inter","internazionale","Inter","Internazionale"]],["ac-milan","AC Milan",["milan","Milan"]],["juventus","Juventus",["juve"]],["napoli","Napoli",["ssc napoli"]],["roma","AS Roma",["roma","Roma"]],["atalanta","Atalanta",["atalanta bc"]],["lazio","Lazio",["ss lazio"]],["como","Como",["como 1907","Como 1907"]],["fiorentina","Fiorentina",["acf fiorentina"]],["bologna","Bologna",["bologna fc"]],["psg","Paris Saint-Germain",["psg","paris saint germain","paris sg","Paris SG","PSG"]],["marseille","Marseille",["olympique marseille","Olympique Marseille"]],["monaco","AS Monaco",["monaco","Monaco"]],["lille","Lille",["losc","LOSC Lille"]],["lens","RC Lens",["lens","rc lens","Lens"]],["lyon","Olympique Lyonnais",["lyon","olympique lyonnais","Lyon"]],["nice","Nice",["ogc nice","OGC Nice"]],["brest","Brest",["stade brestois","Stade Brestois"]],["benfica","Benfica",["sl benfica"]],["porto","FC Porto",["porto","fc porto","Porto"]],["sporting-cp","Sporting CP",["sporting","sporting lisbon","Sporting Lisbon"]],["braga","Braga",["sc braga","SC Braga"]],["psv","PSV Eindhoven",["psv","psv eindhoven","PSV"]],["ajax","Ajax",["afc ajax"]],["feyenoord","Feyenoord",[]],["club-brugge","Club Brugge",["brugge","club brugge kv"]],["union-sg","Union Saint-Gilloise",["union sg","union saint gilloise","Union SG"]],["anderlecht","Anderlecht",["rsc anderlecht"]],["celtic","Celtic",["celtic fc"]],["rangers","Rangers",["rangers fc"]],["galatasaray","Galatasaray",["gala"]],["fenerbahce","Fenerbahce",["fenerbah\u00e7e","Fenerbah\u00e7e"]],["besiktas","Besiktas",["be\u015fikta\u015f","Be\u015fikta\u015f"]],["slavia-prague","Slavia Prague",["slavia praha","slavia","Slavia Praha"]],["sparta-prague","Sparta Prague",["sparta praha","sparta","Sparta Praha"]],["viktoria-plzen","Viktoria Plzen",["plzen","viktoria plze\u0148","Viktoria Plze\u0148"]],["shakhtar","Shakhtar Donetsk",["shakhtar"]],["dynamo-kyiv","Dynamo Kyiv",["dynamo kiev","dynamo kyiv","Dynamo Kiev"]],["salzburg","Red Bull Salzburg",["salzburg","rb salzburg","Salzburg"]],["sturm-graz","Sturm Graz",["sturm"]],["lask","LASK",["lask linz","LASK Linz"]],["young-boys","Young Boys",["bsc young boys","BSC Young Boys"]],["basel","FC Basel",["basel","Basel"]],["copenhagen","FC Copenhagen",["fc copenhagen","fc k\u00f8benhavn","copenhagen","Copenhagen","FC K\u00f8benhavn"]],["midtjylland","FC Midtjylland",["midtjylland","Midtjylland"]],["bodo-glimt","Bod\u00f8/Glimt",["bodo glimt","bod\u00f8/glimt","bodo/glimt","Bodo/Glimt"]],["viking","Viking FK",["viking","Viking"]],["red-star","Red Star Belgrade",["crvena zvezda","red star","Crvena Zvezda"]],["dinamo-zagreb","Dinamo Zagreb",["gnk dinamo zagreb","GNK Dinamo Zagreb"]],["olympiacos","Olympiacos",["olympiakos"]],["panathinaikos","Panathinaikos",[]],["aek-athens","AEK Athens",["aek"]],["slovan-bratislava","Slovan Bratislava",["slovan"]],["qarabag","Qarabag",["qaraba\u011f","Qaraba\u011f"]],["kairat","Kairat Almaty",["kairat","Kairat"]],["pafos","Pafos FC",["pafos","Pafos"]],["lech-poznan","Lech Poznan",["lech pozna\u0144","lech","Lech Pozna\u0144"]],["legia-warsaw","Legia Warsaw",["legia","Legia Warszawa"]],["maccabi-tel-aviv","Maccabi Tel Aviv",[]]];
  // single words that fit several clubs: never matched on their own
  var GENERIC = { united: 1, city: 1, forest: 1, palace: 1, villa: 1, blues: 1, reds: 1, saints: 1, eagles: 1,
    bees: 1, foxes: 1, hatters: 1, blades: 1, hornets: 1, canaries: 1, tigers: 1, seagulls: 1, cherries: 1,
    toffees: 1, magpies: 1, clarets: 1, hammers: 1, spurs: 0, wolves: 0, lens: 0, nice: 0, union: 1, sporting: 0,
    athletic: 1, real: 1, olympique: 1, atletico: 0, inter: 0, milan: 0, sturm: 0, lech: 0, viking: 0, sabah: 0, basel: 0 };

  function norm(s) {
    s = String(s == null ? '' : s).toLowerCase();
    try { s = s.normalize('NFD').replace(/[\u0300-\u036f]/g, ''); } catch (e) {}
    return s.replace(/&/g, ' and ').replace(/\u00f8/g, 'o').replace(/[^a-z0-9]+/g, ' ').trim();
  }
  function variants(k) {
    var out = [k];
    var a = k.replace(/^(fc|afc|ac|as|sc|rc|ssc|ss|cf|fk|sk|bsc|vfb|rb|1 fc)\s+/, '').trim();
    var b = k.replace(/\s+(fc|afc|cf|sc|fk|bc|kv)$/, '').trim();
    if (a && a !== k) out.push(a);
    if (b && b !== k) out.push(b);
    return out;
  }

  var byKey = {}, bySlug = {}, textKeys = [];
  CLUBS.forEach(function (c) {
    var slug = c[0], name = c[1], aliases = c[2] || [];
    bySlug[slug] = c;
    var all = [name, slug.replace(/-/g, ' ')].concat(aliases);
    all.forEach(function (raw) {
      variants(norm(raw)).forEach(function (k) {
        if (!k || (GENERIC[k] === 1)) return;
        if (!byKey[k]) byKey[k] = slug;
      });
    });
  });

  // alternation for scanning free text (titles). Typed forms, with and without accents.
  var forms = {};
  CLUBS.forEach(function (c) {
    [c[1]].concat(c[2] || []).forEach(function (raw) {
      var n = norm(raw);
      if (!n || n.length < 3 || GENERIC[n] === 1) return;
      forms[String(raw).trim()] = c[0];
      var plain = String(raw); try { plain = plain.normalize('NFD').replace(/[\u0300-\u036f]/g, ''); } catch (e) {}
      forms[plain.trim()] = c[0];
      forms[String(raw).replace(/&/g, 'and').trim()] = c[0];
    });
  });
  var formList = Object.keys(forms).sort(function (a, b) { return b.length - a.length; });
  function reEsc(s) { return s.replace(/[.*+?^${}()|[\]\\\/]/g, '\\$&'); }
  var TITLE_RE = formList.length
    ? new RegExp('(^|[^A-Za-z0-9\\u00C0-\\u024F])(' + formList.map(reEsc).join('|') + ')(?![A-Za-z0-9\\u00C0-\\u024F])', 'gi')
    : null;

  function plainEsc(s) {
    return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }
  function find(name) {
    var n = norm(name);
    if (!n) return null;
    var s = byKey[n];
    if (!s) { var v = variants(n); for (var i = 0; i < v.length && !s; i++) s = byKey[v[i]]; }
    return s ? { slug: s, name: bySlug[s][1] } : null;
  }
  function img(slug, cls) {
    return '<img class="gd-crest' + (cls ? ' ' + cls : '') + '" src="/crests/' + slug + '.png" alt="" width="24" height="24" loading="lazy" decoding="async" onerror="this.style.display=\'none\'">';
  }
  // one team name (whole field): badge before the name, or after it for the away side
  function teamHtml(name, after) {
    var c = find(name), t = plainEsc(name);
    if (!c) return t;
    return after ? t + img(c.slug) : img(c.slug) + t;
  }
  // free text such as a title: a badge goes in front of every club name found
  function textHtml(text) {
    var s = String(text == null ? '' : text);
    if (!TITLE_RE) return plainEsc(s);
    var out = '', last = 0, m;
    TITLE_RE.lastIndex = 0;
    while ((m = TITLE_RE.exec(s))) {
      var start = m.index + m[1].length, word = m[2];
      var slug = forms[word];
      if (!slug) { var f = find(word); slug = f && f.slug; }
      out += plainEsc(s.slice(last, start));
      out += slug ? img(slug) + plainEsc(word) : plainEsc(word);
      last = start + word.length;
      if (m[0].length === 0) TITLE_RE.lastIndex++;
    }
    return out + plainEsc(s.slice(last));
  }

  // names of the clubs found in a piece of text, in order (e.g. a blog title)
  function clubsInText(text) {
    var s = String(text == null ? '' : text), out = [], seen = {}, m;
    if (!TITLE_RE) return out;
    TITLE_RE.lastIndex = 0;
    while ((m = TITLE_RE.exec(s))) {
      var slug = forms[m[2]]; if (!slug) { var f = find(m[2]); slug = f && f.slug; }
      if (slug && !seen[slug]) { seen[slug] = 1; out.push(bySlug[slug][1]); }
      if (m[0].length === 0) TITLE_RE.lastIndex++;
    }
    return out;
  }
  // [home, away] guessed from a title: "Bayern vs Arsenal" -> [Bayern Munich, Arsenal]; "Man City live" -> [Arsenal, Manchester City]
  function titleTeams(text) {
    var n = clubsInText(text);
    if (!n.length) return [];
    if (n.length === 1) return /arsenal/i.test(n[0]) ? [n[0], ''] : ['Arsenal', n[0]];
    return [n[0], n[1]];
  }

  g.GD_CLUBS = CLUBS;
  g.gdClubFind = find;
  g.gdCrestUrl = function (name) { var c = find(name); return c ? '/crests/' + c.slug + '.png' : ''; };
  g.gdTeamHtml = teamHtml;
  g.gdTextHtml = textHtml;
  g.gdClubsInText = clubsInText;
  g.gdTitleTeams = titleTeams;
})(window);
