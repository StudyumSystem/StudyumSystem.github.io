// Footer region row on Apple's model (Igar, 6 Dec 2026): shows the visitor's region from their device settings,
// e.g. "Germany (English)" or "México (Español)", in the page's language. The language link beside it remembers the choice,
// so the automatic switch to Spanish (in the home page's head) never overrides someone who picked English.
(function () {
  var lang = document.documentElement.lang === 'es' ? 'es' : 'en';
  document.querySelectorAll('[data-lang]').forEach(function (a) {
    a.addEventListener('click', function () {
      try { localStorage.setItem('ms-lang', a.getAttribute('data-lang')); } catch (e) {}
    });
  });
  // The home page has a footer on each of its three pages (6 Dec 2026).
  var els = document.querySelectorAll('[data-region]');
  if (!els.length) return;
  var code = '';
  var langs = navigator.languages && navigator.languages.length ? navigator.languages : [navigator.language || ''];
  for (var i = 0; i < langs.length && !code; i++) {
    var m = /[-_]([A-Za-z]{2})(?:$|[-_])/.exec(langs[i] || '');
    if (m) code = m[1].toUpperCase();
  }
  if (!code) return;
  try {
    var name = new Intl.DisplayNames([lang], { type: 'region' }).of(code);
    if (name && name !== code) els.forEach(function (el) { el.textContent = name; });
  } catch (e) { /* older browsers keep the default */ }
})();
