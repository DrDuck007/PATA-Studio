/* CTS-intro på PATA-Studio: døgnet i bygningen (forsiden) og spillet "hold 21 °C" (side 3). Ingen data sendes eller gemmes. */
(function () {
  var $ = function (s, r) { return (r || document).querySelector(s); }, $$ = function (s, r) { return [].slice.call((r || document).querySelectorAll(s)); };
  var da = function (n, d) { return n.toFixed(d).replace('.', ','); };
  var ro = window.matchMedia('(prefers-reduced-motion: reduce)');

  /* ---- Døgnet i bygningen. Tallene er et tænkt eksempel. ---- */
  var rod = $('#ps-dag');
  if (rod) {
    var tid = $('#ps-dag-tid'), spil = $('#ps-dag-spil'), knap = $('#ps-dag-cts'), sker = $('#ps-dag-sker');
    var t = 5.5, rest = 24, cts = true, koerer = false, liv = 0, synlig = true, sidst = 0, fase = {luft: 0, vand: 0}, st, raf = 0;
    var kurve = function (p, x) { for (var i = 1; i < p.length; i++) if (x <= p[i][0]) return p[i - 1][1] + (p[i][1] - p[i - 1][1]) * (x - p[i - 1][0]) / (p[i][0] - p[i - 1][0]); return p[p.length - 1][1]; };
    var TEMP = [[0, 18], [6, 18], [8, 21], [17, 21], [23, 18], [24, 18]];
    var HAENDER = {
      til: [[0, 'Natten er sænket til 18 °C. Ventilationen står stille.'], [6, 'Tidsprogrammet starter ventilationen. Varmen går op til dagtemperatur.'], [7.5, 'Alarm: filteret skal snart skiftes. Driften ser det på skærmen.'], [9, 'Der er 21 °C. CTS holder temperaturen.'], [13, 'Mødelokalet er fuldt. CTS giver mere luft.'], [14.6, 'Mødet er slut. Ventilationen går ned igen.'], [17, 'Alle er gået hjem. Ventilationen stopper, og varmen sænkes.']],
      fra: [[0, 'Huset er tomt. Ventilationen og varmen kører alligevel.'], [7.5, 'Filteret er ved at stoppe til. Ingen får besked.'], [9, 'Her er for varmt. Ingen skruer ned.'], [13, 'Mødelokalet er fuldt. Anlægget mærker det ikke.'], [14.6, 'Alt kører på samme måde som i nat.'], [17, 'Alle er gået hjem. Alt kører videre på fuld kraft.']]
    };
    var regn = function () {
      var x = t, s = {};
      s.temp = cts ? kurve(TEMP, x) : kurve([[0, 23.5], [8, 23.5], [12, 24.5], [16, 24.5], [21, 23.5], [24, 23.5]], x);
      s.luft = !cts ? 100 : x < 6 || x >= 17 ? 0 : x >= 13 && x < 14.6 ? 85 : 55;
      s.varme = !cts ? 100 : x < 6 ? 20 : x < 8 ? 100 : x < 17 ? 35 : x < 23 ? 0 : 20;
      s.timer = !cts ? x : Math.max(0, Math.min(x, 17) - 6);
      s.alarm = cts && x >= 7.5 && x < 9;
      var h = HAENDER[cts ? 'til' : 'fra']; s.tekst = h[0][1]; h.forEach(function (e) { if (x >= e[0]) s.tekst = e[1]; });
      return s;
    };
    var folk = $$('.folk g', rod), rum = $$('.rum', rod), vinger = $$('.vinge', rod);
    vinger.forEach(function (v) { v._v = 0; });
    var saet = function (id, v) { var e = document.getElementById(id); if (e.textContent !== v) e.textContent = v; };
    var tegn = function () {
      st = regn();
      var m = Math.round(t * 6) * 10, ur = ('0' + Math.floor(m / 60)).slice(-2) + '.' + ('0' + m % 60).slice(-2);
      var nat = 1 - Math.max(0, Math.min(1, t < 12 ? (t - 6) / 2.5 : (18.5 - t) / 2.5));
      rod.style.setProperty('--nat', nat.toFixed(3)); rod.style.setProperty('--varme', st.varme / 100); rod.style.setProperty('--luft', st.luft ? 1 : 0);
      rod.classList.toggle('alarm-til', st.alarm); rod.classList.toggle('er-nat', nat > .65);
      var bue = function (e, fra, til) { var a = Math.PI * (((t - fra + 24) % 24) / til); e.setAttribute('transform', 'translate(' + (280 - 235 * Math.cos(a)).toFixed(1) + ' ' + (300 - 250 * Math.sin(a)).toFixed(1) + ')'); };
      bue($('.sol', rod), 6.5, 11.5); bue($('.maane', rod), 17.5, 13.5);
      $('.sol', rod).style.opacity = t > 6.5 && t < 18 ? 1 : 0; $('.maane', rod).style.opacity = t < 7 || t > 17.5 ? 1 : 0;
      var inde = {};
      folk.forEach(function (f) { var her = t >= +f.dataset.fra && t < +f.dataset.til; f.classList.toggle('her', her); if (her) inde[f.dataset.rum] = 1; });
      rum.forEach(function (r) { r.classList.toggle('lys', !!inde[r.dataset.rum]); });
      saet('ps-dag-ur', ur); saet('ps-d-temp', da(st.temp, 1) + ' °C'); saet('ps-d-luft', st.luft + ' %'); saet('ps-d-varme', st.varme + ' %'); saet('ps-d-timer', da(st.timer, 1) + ' t');
      if (sker.textContent !== st.tekst) sker.textContent = st.tekst;
      if (+tid.value !== m) tid.value = m;
      tid.setAttribute('aria-valuetext', 'klokken ' + ur); tid.style.setProperty('--p', t / 24);
    };
    var billede = function (nu) {
      raf = 0;
      var dt = Math.min(.1, (nu - sidst) / 1000 || 0); sidst = nu;
      if (koerer) { t += dt * .6; rest -= dt * .6; if (t >= 24) t -= 24; if (rest <= 0) stop(); tegn(); }
      var f = koerer || nu < liv;
      if (f) {
        vinger.forEach(function (v) { v._v = (v._v + dt * 4.2 * (v.classList.contains('pumpe') ? (st.varme ? 90 : 0) : st.luft)) % 360; v.setAttribute('transform', 'rotate(' + v._v.toFixed(1) + ' ' + v.dataset.x + ' ' + v.dataset.y + ')'); });
        fase.luft -= dt * st.luft * .5; fase.vand -= dt * (st.varme ? 22 : 0);
        rod.style.setProperty('--f-luft', (fase.luft % 240).toFixed(1)); rod.style.setProperty('--f-vand', (fase.vand % 240).toFixed(1));
        igang();
      }
    };
    var igang = function () { if (!raf && synlig) raf = requestAnimationFrame(billede); };
    var vaek = function () { if (!ro.matches) liv = performance.now() + 4000; if (!raf) sidst = performance.now(); igang(); };
    var vis = function () { spil.classList.toggle('koerer', koerer); $('span', spil).textContent = koerer ? 'Pause' : 'Afspil'; sker.setAttribute('aria-live', koerer ? 'off' : 'polite'); };
    var stop = function () { koerer = false; vis(); };
    var start = function () { koerer = true; rest = 24; sidst = performance.now(); vis(); igang(); };
    spil.addEventListener('click', function () { if (koerer) { stop(); liv = 0; } else start(); });
    tid.addEventListener('input', function () { stop(); t = Math.min(23.99, tid.value / 60); tegn(); vaek(); });
    knap.addEventListener('click', function () { cts = !cts; rod.dataset.cts = cts ? 'til' : 'fra'; knap.setAttribute('aria-checked', cts); tegn(); vaek(); });
    if ('IntersectionObserver' in window) new IntersectionObserver(function (e) { synlig = e[0].isIntersecting; if (synlig) { sidst = performance.now(); igang(); } }).observe(rod);
    $('.ps-dag-panel', rod).hidden = false;
    if (ro.matches) { t = 9; tegn(); vis(); } else { tegn(); start(); }
  }

  /* ---- Spillet: hold 21 °C. Samme rum, vejr og vindue for dig og for CTS. 1 sekund = 10 minutter. ---- */
  var sp = $('#ps-spil');
  if (sp) {
    var LAENGDE = 30, DT = .05, ventil = $('#ps-ventil'), svar = $('#ps-spil-svar'), bStart = $('#ps-spil-start'), bCts = $('#ps-spil-cts');
    var X = function (s) { return 40 + s * 20; }, Y = function (T) { return 118 - (T - 21) * 26; };
    var baand = $('.baand', sp); baand.setAttribute('y', Y(21.5)); baand.setAttribute('height', Y(20.5) - Y(21.5));
    $('.maal-linje', sp).setAttribute('d', 'M40 ' + Y(21) + 'H640');
    $('.akse', sp).innerHTML = [17, 19, 21, 23, 25].map(function (T) { return '<text x="32" y="' + (Y(T) + 5) + '" text-anchor="end">' + T + '</text>'; }).join('') + '<text x="640" y="256" text-anchor="end">5 timer</text><text x="40" y="256">0</text>';
    var nyt = function () { return {s: 0, T: 19.5, R: .4, I: .4, inde: 0, n: 0, p: []}; };
    var trin = function (o, v) {
      var aaben = o.s >= 12 && o.s < 18, ude = 4 - 3 * Math.sin(o.s / 5);
      if (v === null) { var e = 21 - o.T; o.I = Math.max(0, Math.min(1, o.I + .06 * e * DT)); v = Math.max(0, Math.min(1, o.I + .8 * e)); }
      o.v = v; o.R += (v - o.R) * DT / 1.5; o.T += (ude + o.R * 38 / (aaben ? 1.4 : 1) - o.T) * DT / 8;
      o.s += DT; o.n++; if (Math.abs(o.T - 21) <= .5) o.inde++;
      if (o.n % 4 === 0) o.p.push(X(o.s).toFixed(1) + ',' + Math.max(4, Math.min(234, Y(o.T))).toFixed(1));
    };
    var pct = function (o) { return Math.round(o.inde / o.n * 100); }, dig = null, igang2 = false;
    var koer = function (hvem) {
      if (igang2) return; igang2 = true;
      var o = nyt(), linje = $(hvem === 'du' ? '.k-du' : '.k-cts', sp), prik = $('.prik', sp), f = performance.now(), rest = 0;
      if (hvem === 'du') { $('.k-cts', sp).setAttribute('points', ''); ventil.value = 40; ventil.focus(); }
      linje.setAttribute('points', ''); bStart.disabled = bCts.disabled = true; bCts.hidden = hvem === 'du'; ventil.disabled = hvem !== 'du';
      sp.dataset.hvem = hvem; svar.textContent = hvem === 'du' ? 'Du styrer ventilen.' : 'CTS styrer ventilen.'; prik.style.opacity = 1;
      var hurtig = hvem === 'du' ? 1 : 3;
      requestAnimationFrame(function b(nu) {
        rest += Math.min(.1, Math.max(0, (nu - f) / 1000)) * hurtig; f = nu;
        while (rest >= DT && o.s < LAENGDE) { trin(o, hvem === 'du' ? ventil.value / 100 : null); rest -= DT; }
        if (hvem === 'cts') ventil.value = o.v * 100;
        $('#ps-ventil-tal').textContent = Math.round(ventil.value) + ' %'; $('#ps-spil-t').textContent = da(o.T, 1) + ' °C';
        linje.setAttribute('points', o.p.join(' ')); prik.setAttribute('cx', X(o.s)); prik.setAttribute('cy', Math.max(6, Math.min(230, Y(o.T))));
        if (o.s < LAENGDE) return requestAnimationFrame(b);
        igang2 = false; prik.style.opacity = 0; bStart.disabled = bCts.disabled = ventil.disabled = false; bStart.textContent = 'Prøv igen';
        if (hvem === 'du') { dig = pct(o); bCts.hidden = false; svar.textContent = 'Du holdt båndet i ' + dig + ' % af tiden. Kan CTS gøre det bedre?'; }
        else { var c = pct(o); bCts.hidden = true; svar.textContent = 'Du: ' + dig + ' %. CTS: ' + c + ' %. ' + (dig > c ? 'Du slog CTS. Men CTS gør det hele døgnet, i alle rum på samme tid.' : 'CTS måler og retter hele tiden, også når ingen kigger.'); }
      });
    };
    ventil.addEventListener('input', function () { $('#ps-ventil-tal').textContent = ventil.value + ' %'; });
    bStart.addEventListener('click', function () { koer('du'); }); bCts.addEventListener('click', function () { koer('cts'); });
    sp.hidden = false;
  }
})();
