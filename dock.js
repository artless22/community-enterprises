/* Docking button: the first "Free Quick Assessment" button on the page glides
   into the header as it scrolls under it, and glides back when you scroll up. */
(function () {
  var nav = document.querySelector('nav');
  var wrap = nav && nav.querySelector('.wrap');
  if (!wrap) return;

  var src = Array.prototype.find.call(document.querySelectorAll('a.btn'), function (a) {
    return /free quick assessment/i.test(a.textContent);
  });
  if (!src) return;

  var dock = document.createElement('a');
  dock.className = 'dock';
  dock.href = src.getAttribute('href');
  dock.textContent = 'Free Quick Assessment';
  dock.setAttribute('aria-hidden', 'true');
  dock.tabIndex = -1;
  wrap.insertBefore(dock, wrap.querySelector('.menu-btn'));

  var waves = document.querySelector('.hero .waves');
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var home = null; // the docked button's resting position in the header

  function measure() {
    var t = dock.style.transform;
    dock.style.transform = 'none';
    home = dock.getBoundingClientRect();
    dock.style.transform = t;
  }

  function ease(t) { return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; }

  function update() {
    ticking = false;
    if (!home) measure();
    var navBottom = nav.getBoundingClientRect().bottom;
    var r = src.getBoundingClientRect();
    var start = navBottom + 12;          // begins as the button reaches the header
    var distance = r.height + 90;        // finishes about 140px of scrolling later
    var p = Math.min(1, Math.max(0, (start - r.top) / distance));
    if (reduce) p = p > 0 ? 1 : 0;

    // Fade the header waves: starts when the button starts moving, reaches zero
    // when the bottom edge of the waves lines up with the bottom of the header.
    if (waves) {
      var moved = start - r.top;
      var left = waves.getBoundingClientRect().bottom - navBottom;
      var f = moved <= 0 ? 0 : (left <= 0 ? 1 : moved / (moved + left));
      waves.style.opacity = (1 - f).toFixed(3);
    }

    if (p <= 0) {
      dock.classList.remove('on');
      dock.style.transform = '';
      src.style.visibility = '';
      dock.setAttribute('aria-hidden', 'true');
      dock.tabIndex = -1;
      return;
    }

    src.style.visibility = 'hidden';
    dock.classList.add('on');
    var k = 1 - ease(p);                 // 1 = sitting on the page, 0 = docked
    var s = r.height / home.height;
    var dx = (r.left + r.width / 2) - (home.left + home.width / 2);
    var dy = (r.top + r.height / 2) - (home.top + home.height / 2);
    dock.style.transform = 'translate(' + (dx * k).toFixed(1) + 'px,' + (dy * k).toFixed(1) + 'px) scale(' + (1 + (s - 1) * k).toFixed(3) + ')';

    var docked = p >= 1;
    dock.setAttribute('aria-hidden', docked ? 'false' : 'true');
    dock.tabIndex = docked ? 0 : -1;
  }

  var ticking = false;
  function onScroll() {
    if (!ticking) { ticking = true; requestAnimationFrame(update); }
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', function () { measure(); onScroll(); });
  window.addEventListener('load', function () { measure(); update(); });
  update();
})();
