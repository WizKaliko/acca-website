/* Who controls the market (/market/): small enhancements on top of the static page.
   1. Latest moves: redraws the dated log from data.js (window.MARKET.moves), newest first, and marks entries
      added since this browser's last visit. It uses localStorage only: no cookies, nothing sent anywhere.
      If storage is off, nothing is marked and the list still works.
   2. Lookup: adds a filter box to the store and brand index. Without JavaScript the A to Z index still works.
   3. Opens a collapsed section when a link points into it, and opens every section for printing. */
(function () {
  'use strict';
  var SHOW = 5, SEEN_KEY = 'acca-market-seen';
  var SEE = {
    lookup: 'Who owns your dispensary?', states: 'Florida, Illinois and Pennsylvania up close',
    brands: 'Every brand and who owns it', money: 'The money, company by company', groups: 'The trade groups',
    rules: 'Every rule fight we tracked', equity: 'Equity and the rules', method: 'How we did this'
  };
  var FOOTNOTE = '*Green Thumb sold these brands to RYTHM, Inc. in 2025, keeps a stake of about a third and licenses them back in its 14 states.';

  // ---------- pure helpers (tested under node) ----------
  function sortMoves(list) {
    return (list || []).map(function (m, i) { return { m: m, i: i }; })
      .sort(function (a, b) { return a.m.date < b.m.date ? 1 : a.m.date > b.m.date ? -1 : a.i - b.i; })
      .map(function (x) { return x.m; });
  }
  function newSince(moves, seen) {
    var o = {};
    if (!seen) return o;
    moves.forEach(function (m) { if (m.date > seen) o[m.id] = true; });
    return o;
  }
  function latestLine(m) { return m.lead ? 'Latest: ' + m.lead : 'Latest, ' + m.label + ': ' + m.text; }
  function seeLabel(key) { return /^ch[1-9]$/.test(key || '') ? 'Chapter ' + key.slice(2) : (SEE[key] || ''); }
  function earlierLabel(n) { return '(' + n + ' earlier ' + (n === 1 ? 'move' : 'moves') + ')'; }
  function norm(s) {
    s = String(s == null ? '' : s);
    if (s.normalize) s = s.normalize('NFD');
    return s.toLowerCase().replace(/[^a-z0-9]/g, '');
  }
  function matches(items, q) {
    var n = norm(q);
    if (!n) return [];
    return items.filter(function (it) { return norm(it.name).indexOf(n) !== -1; });
  }
  function pick(items, q) {
    var n = norm(q), hits = matches(items, q);
    var exact = hits.filter(function (it) { return norm(it.name) === n; });
    if (exact.length) return { show: exact, hits: hits };
    return { show: hits.length === 1 ? hits : [], hits: hits };
  }
  function joinAnd(a) { return a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1]; }
  function describe(it) {
    var s = [];
    if (it.kind === 'store') s.push(it.name + ' is a store chain owned by ' + it.owner + '.');
    else if (it.note === 'rythm') s.push(it.name + ' is sold by ' + it.owner + '.*');
    else s.push(it.name + ' is a brand owned by ' + it.owner + '.');
    var states = it.states ? it.states.split(', ').filter(Boolean) : [];
    if (states.length) s.push('Our store counts on this page list it in ' + joinAnd(states) + '.');
    else if (it.kind === 'brand') s.push("Our brand list doesn't say which states carry it.");
    return s;
  }

  var api = { sortMoves: sortMoves, newSince: newSince, latestLine: latestLine, seeLabel: seeLabel,
    earlierLabel: earlierLabel, norm: norm, matches: matches, pick: pick, describe: describe };
  if (typeof module !== 'undefined' && module.exports) { module.exports = api; return; }

  var doc = document;
  var $ = function (id) { return doc.getElementById(id); };
  function el(tag, cls, text) {
    var n = doc.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }
  function seenGet() { try { return window.localStorage.getItem(SEEN_KEY); } catch (e) { return null; } }
  function seenSet(v) { try { window.localStorage.setItem(SEEN_KEY, v); } catch (e) { /* storage off */ } }

  // ---------- 1. latest moves ----------
  (function () {
    var D = window.MARKET, top = $('moves'), older = $('moves-older');
    if (!D || !D.moves || !D.moves.length || !top || !older) return;
    var moves = sortMoves(D.moves), fresh = newSince(moves, seenGet());
    function item(m) {
      var li = el('li'); li.id = 'move-' + m.id; li.setAttribute('data-date', m.date);
      var t = el('time', null, m.label); t.setAttribute('datetime', m.date); li.appendChild(t);
      if (fresh[m.id]) { li.className = 'mk-new'; t.appendChild(el('span', 'mk-new-tag', 'New')); }
      var box = el('div');
      box.appendChild(el('p', 'mk-mtag', m.tag));
      box.appendChild(el('p', 'mk-mtext', m.text));
      var src = el('p', 'mk-msrc');
      if (m.url) { var a = el('a', null, m.source); a.href = m.url; src.appendChild(a); } else src.appendChild(doc.createTextNode(m.source));
      var see = seeLabel(m.see);
      if (see) { var s = el('span', 'mk-see'), sa = el('a', null, see); sa.href = '#' + m.see; s.appendChild(sa); src.appendChild(doc.createTextNode(' ')); src.appendChild(s); }
      box.appendChild(src); li.appendChild(box);
      return li;
    }
    function fill(list, items) { while (list.firstChild) list.removeChild(list.firstChild); items.forEach(function (m) { list.appendChild(item(m)); }); }
    fill(top, moves.slice(0, SHOW));
    fill(older, moves.slice(SHOW));
    var more = $('moves-more'), n = moves.length - SHOW;
    if (more) { more.hidden = n < 1; if ($('moves-more-n')) $('moves-more-n').textContent = earlierLabel(n); }
    var latest = $('mk-latest');
    if (latest) {
      latest.textContent = latestLine(moves[0]);
      if (fresh[moves[0].id]) latest.appendChild(el('span', 'mk-newflag', ' New since your last visit.'));
    }
    seenSet(moves[0].date);
  })();

  // ---------- 2. lookup ----------
  (function () {
    var form = $('find-form'), q = $('find-q'), out = $('find-result'), index = $('find-index');
    if (!form || !q || !out || !index) return;
    var lis = Array.prototype.slice.call(index.querySelectorAll('li[data-name]'));
    var items = lis.map(function (li) {
      return { name: li.getAttribute('data-name'), kind: li.getAttribute('data-kind'), owner: li.getAttribute('data-owner'),
        file: li.getAttribute('data-file'), states: li.getAttribute('data-states'), note: li.getAttribute('data-note') };
    });
    var dl = $('find-names'), seen = {};
    if (dl) items.forEach(function (it) { if (!seen[it.name]) { seen[it.name] = 1; var o = el('option'); o.value = it.name; dl.appendChild(o); } });
    form.hidden = false;

    function render(it) {
      var box = el('div', 'mk-hit');
      box.appendChild(el('p', 'mk-owner-big', it.owner));
      describe(it).forEach(function (s) { box.appendChild(el('p', null, s)); });
      if (it.note === 'rythm') box.appendChild(el('p', 'mk-foot', FOOTNOTE));
      var ul = el('ul', 'mk-leaders'), li = el('li');
      if (it.file) {
        var a = el('a', null, 'Read the ' + it.owner + ' file'); a.href = '#' + it.file;
        li.appendChild(a);
      } else li.appendChild(el('span', null, "We don't have a full file on " + it.owner + ' yet.'));
      ul.appendChild(li); box.appendChild(ul);
      return box;
    }
    function update() {
      var v = q.value, r = pick(items, v), hit = [];
      r.hits.forEach(function (it) { hit.push(it); });
      lis.forEach(function (li, i) { li.hidden = !!norm(v) && hit.indexOf(items[i]) < 0; });
      while (out.firstChild) out.removeChild(out.firstChild);
      if (!norm(v)) return;
      if (r.show.length) { r.show.forEach(function (it) { out.appendChild(render(it)); }); return; }
      if (r.hits.length) { if ($('index')) $('index').open = true; out.appendChild(el('p', 'mk-count', r.hits.length + ' names match. Pick one from the index below.')); return; }
      var p = el('p', null, 'Not on our list yet. '), a = el('a', null, 'Tell us the store name.');
      a.href = '/scorecard/corrections/'; p.appendChild(a); out.appendChild(p);
    }
    q.addEventListener('input', update);
    form.addEventListener('submit', function (ev) { ev.preventDefault(); update(); var a = out.querySelector('a'); if (a) a.focus(); });
  })();

  // ---------- 3. open collapsed sections for links and printing ----------
  function openTo(id) {
    var t = id && $(id);
    if (!t) return null;
    for (var n = t; n; n = n.parentNode) if (n.nodeName === 'DETAILS') n.open = true;
    return t;
  }
  function fromHash() {
    var h = (location.hash || '').slice(1);
    try { h = decodeURIComponent(h); } catch (e) { /* keep raw */ }
    var t = openTo(h);
    if (t) t.scrollIntoView();
  }
  doc.addEventListener('click', function (ev) {
    var a = ev.target && ev.target.closest ? ev.target.closest('a[href^="#"]') : null;
    if (a) openTo(a.getAttribute('href').slice(1));
  });
  window.addEventListener('hashchange', fromHash);
  if (location.hash) fromHash();
  var closed = [];
  window.addEventListener('beforeprint', function () {
    closed = Array.prototype.filter.call(doc.querySelectorAll('details'), function (d) { return !d.open; });
    closed.forEach(function (d) { d.open = true; });
  });
  window.addEventListener('afterprint', function () { closed.forEach(function (d) { d.open = false; }); closed = []; });
})();
