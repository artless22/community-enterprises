/* Scroll reveal: elements fade and rise into place once, then stay. */
(function () {
  var SEL = [
    '.hero .eyebrow', '.hero h1', '.hero .lead', '.hero .actions',
    '.section-head', '.group-title', '.group-intro',
    '.card', '.pkg', '.pillar', '.path > div',
    '.prose > *', '.split > div > .btn',
    '.svc-cat > h3', '.svc-cat > p', '.svc-list li',
    '.checks li', '.faq-group > h2', 'details',
    '.contact-card', '.note', 'section > .wrap > p',
    '.cta-band h2', '.cta-band p', '.cta-band .actions',
    '.foot-grid > div'
  ].join(',');

  var all = Array.prototype.slice.call(document.querySelectorAll(SEL));
  // Skip anything nested inside another revealed element, so blocks move as one.
  var els = all.filter(function (el) {
    var p = el.parentElement;
    while (p) { if (all.indexOf(p) !== -1) return false; p = p.parentElement; }
    return true;
  });

  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduce || !('IntersectionObserver' in window)) {
    els.forEach(function (el) { el.classList.add('in'); });
    return;
  }

  // Stagger siblings that enter together (cards in a row, list items, hero lines).
  els.forEach(function (el) {
    el.classList.add('reveal');
    var i = 0, s = el.previousElementSibling;
    while (s && i < 6) { if (els.indexOf(s) !== -1) i++; s = s.previousElementSibling; }
    el.style.setProperty('--d', (i * 0.09).toFixed(2) + 's');
  });

  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (e.isIntersecting) {
        e.target.classList.add('in');
        io.unobserve(e.target); // reveal once; it stays visible
      }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });

  els.forEach(function (el) { io.observe(el); });

  // Clear the stagger delay after the reveal so hover effects stay instant.
  document.addEventListener('transitionend', function (e) {
    if (e.target.classList && e.target.classList.contains('in')) e.target.style.removeProperty('--d');
  });
})();
