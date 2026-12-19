// Søgning på forsiden. Indekset (window.GUIDES) kommer fra sogeindeks.js, som er en genereret fil.
(function () {
  'use strict';
  var guides = window.GUIDES || [];
  var felt = document.getElementById('sog');
  var ud = document.getElementById('resultater');
  var antal = document.getElementById('antal');
  var emne = '';

  // Små bogstaver, ens bindestreger, og accenter fjernes (opgradér = opgrader). æ, ø og å bevares.
  // Hvert tegn bliver til ét tegn, så positioner i den normaliserede tekst passer til originalen.
  function norm(s) {
    s = String(s || '').toLowerCase().replace(/[\u2010-\u2015]/g, '-');
    var ud = '';
    for (var i = 0; i < s.length; i++) {
      var c = s.charAt(i);
      if (c.charCodeAt(0) > 127 && c !== 'å' && c !== 'æ' && c !== 'ø') {
        var d = c.normalize('NFD');
        if (d.length > 1 && d.charCodeAt(0) < 128) c = d.charAt(0);
      }
      ud += c;
    }
    return ud;
  }
  // Et søgeord med "aa", "ae" eller "oe" søger også på "å", "æ" og "ø" (fx "faerdig" finder "færdig").
  function varianter(o) {
    var v = [o];
    [['aa', 'å'], ['ae', 'æ'], ['oe', 'ø']].forEach(function (p) {
      if (o.indexOf(p[0]) >= 0) v.push(o.split(p[0]).join(p[1]));
    });
    var alle = o.replace(/aa/g, 'å').replace(/ae/g, 'æ').replace(/oe/g, 'ø');
    if (v.indexOf(alle) < 0) v.push(alle);
    return v;
  }
  function find(felt, o, fra) {
    var v = varianter(o), bedst = -1, len = o.length;
    for (var i = 0; i < v.length; i++) {
      var k = felt.indexOf(v[i], fra || 0);
      if (k >= 0 && (bedst < 0 || k < bedst)) { bedst = k; len = v[i].length; }
    }
    return {k: bedst, len: len};
  }
  function esc(s) { return String(s || '').replace(/[&<>"]/g, function (c) { return {'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;'}[c]; }); }
  // Markerer søgeord. Finder træf i den rå tekst og escaper først bagefter, så entiteter aldrig brydes.
  function marker(tekst, ord) {
    tekst = String(tekst || '');
    var n = norm(tekst), flag = new Array(tekst.length + 1);
    ord.forEach(function (o) {
      if (o.length < 2) return;
      varianter(o).forEach(function (v) {
        for (var k = n.indexOf(v); k >= 0; k = n.indexOf(v, k + 1)) {
          for (var j = k; j < k + v.length; j++) flag[j] = true;
        }
      });
    });
    var ud = '', i = 0;
    while (i < tekst.length) {
      var j = i, paa = !!flag[i];
      while (j < tekst.length && !!flag[j] === paa) j++;
      var del = esc(tekst.slice(i, j));
      ud += paa ? '<mark>' + del + '</mark>' : del;
      i = j;
    }
    return ud;
  }

  // Forbered søgefelter
  guides.forEach(function (g) {
    g._titel = norm(g.titel); g._ord = norm(g['nøgleord'].join(' '));
    g._resume = norm(g.resume + ' ' + g['gælder']); g._tekst = norm(g.tekst);
  });

  function point(g, ord) {
    var p = 0;
    for (var i = 0; i < ord.length; i++) {
      var o = ord[i], s = 0;
      if (find(g._titel, o).k >= 0) s += 10;
      if (find(g._ord, o).k >= 0) s += 6;
      if (find(g._resume, o).k >= 0) s += 3;
      if (find(g._tekst, o).k >= 0) s += 1;
      if (!s) return 0;          // alle ord skal findes
      p += s;
    }
    return p;
  }

  function uddrag(g, ord) {
    var t = g.tekst, lt = g._tekst;
    for (var i = 0; i < ord.length; i++) {
      var k = find(lt, ord[i]).k;
      if (k >= 0 && find(g._titel, ord[i]).k < 0) {
        var a = Math.max(0, k - 60), b = Math.min(t.length, k + 100);
        return (a ? '… ' : '') + marker(t.slice(a, b), ord) + (b < t.length ? ' …' : '');
      }
    }
    return '';
  }

  function kort(g, ord) {
    var u = ord.length ? uddrag(g, ord) : '';
    return '<a class="kort" href="guides/' + g.id + '.html">' +
      '<div class="ktitel">' + marker(g.titel, ord) + '</div>' +
      '<div class="kresume">' + marker(g.resume, ord) + '</div>' +
      '<div class="kmeta"><span>' + esc(g['gælder']) + '</span><span>Tid: ' + esc(g.tid) + '</span>' +
      '<span class="mærke ' + g.status.toLowerCase() + '">' + esc(g.status) + '</span></div>' +
      (u ? '<div class="kuddrag">' + u + '</div>' : '') + '</a>';
  }

  function vis() {
    var ord = norm(felt.value).split(/\s+/).filter(Boolean);
    var liste = guides.filter(function (g) { return !emne || g.emne === emne; });
    var html = '';
    if (ord.length) {
      var hits = liste.map(function (g) { return {g: g, p: point(g, ord)}; })
        .filter(function (x) { return x.p > 0; })
        .sort(function (a, b) { return b.p - a.p; });
      antal.textContent = hits.length ? hits.length + ' guide' + (hits.length === 1 ? '' : 's') + ' passer' : 'Ingen guides passer. Prøv et andet ord.';
      html = hits.map(function (x) { return kort(x.g, ord); }).join('');
    } else {
      antal.textContent = liste.length + ' guides i biblioteket';
      var grupper = {};
      liste.forEach(function (g) { var k = g.emne + (g.serie ? ' · ' + g.serie : ''); (grupper[k] = grupper[k] || []).push(g); });
      Object.keys(grupper).sort().forEach(function (k) {
        html += '<div class="gruppe"><h2>' + esc(k) + '</h2>' + grupper[k].map(function (g) { return kort(g, []); }).join('') + '</div>';
      });
    }
    ud.innerHTML = html;
  }

  felt.addEventListener('input', vis);
  felt.addEventListener('keydown', function (e) {
    if (e.key === 'Enter') { var f = ud.querySelector('a.kort'); if (f) location.href = f.getAttribute('href'); }
    if (e.key === 'Escape') { felt.value = ''; vis(); }
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === '/' && document.activeElement !== felt) { e.preventDefault(); felt.focus(); }
  });
  Array.prototype.forEach.call(document.querySelectorAll('.chip'), function (c) {
    c.addEventListener('click', function () {
      Array.prototype.forEach.call(document.querySelectorAll('.chip'), function (x) { x.classList.remove('aktiv'); });
      c.classList.add('aktiv'); emne = c.getAttribute('data-emne'); vis();
    });
  });
  var q = new URLSearchParams(location.search).get('q');
  if (q) felt.value = q;
  vis();
})();
