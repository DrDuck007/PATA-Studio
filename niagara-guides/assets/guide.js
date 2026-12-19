// Afkrydsning af trin og tjekpunkter. Gemmes i browseren pr. guide.
(function () {
  'use strict';
  var art = document.querySelector('article.guide');
  if (!art) return;
  var noegle = 'niagara-guides:' + (art.getAttribute('data-version') || '') + ':' + art.getAttribute('data-id');
  var gemt = {};
  try { gemt = JSON.parse(localStorage.getItem(noegle) || '{}'); } catch (e) { gemt = {}; }
  var bokse = art.querySelectorAll('input[type=checkbox][data-n]');
  var trin = art.querySelectorAll('.trinpunkt input');
  var fremdrift = document.getElementById('fremdrift');

  function opdater() {
    var n = 0;
    Array.prototype.forEach.call(trin, function (b) {
      var li = b.closest('.trinpunkt');
      if (li) li.classList.toggle('udført', b.checked);
      if (b.checked) n++;
    });
    if (fremdrift) fremdrift.textContent = trin.length ? n + ' af ' + trin.length + ' trin udført' : '';
  }
  function gem() {
    try { localStorage.setItem(noegle, JSON.stringify(gemt)); } catch (e) { /* fx privat vindue */ }
  }
  Array.prototype.forEach.call(bokse, function (b) {
    var k = b.getAttribute('data-n');
    b.checked = !!gemt[k];
    b.addEventListener('change', function () { gemt[k] = b.checked; gem(); opdater(); });
  });
  var nulstil = document.getElementById('nulstil');
  if (nulstil) nulstil.addEventListener('click', function () {
    if (!confirm('Fjern alle afkrydsninger i denne guide?')) return;
    gemt = {}; gem();
    Array.prototype.forEach.call(bokse, function (b) { b.checked = false; });
    opdater();
  });
  var print = document.getElementById('print');
  if (print) print.addEventListener('click', function () { window.print(); });
  opdater();
})();
