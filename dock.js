/* Header wave fade: begins when the bottom of the page title lines up with the
   bottom of the header, and finishes when the bottom of the waves does. */
(function () {
  var nav = document.querySelector('nav');
  var h1 = document.querySelector('.hero h1');
  var waves = document.querySelector('.hero .waves');
  if (!nav || !h1 || !waves) return;
  var layers = waves.querySelectorAll('use');
  if (layers.length < 2) return;
  // wrap the front wave so it can be flattened without disturbing its rolling motion
  var front = layers[layers.length - 1];
  var calm = document.createElementNS('http://www.w3.org/2000/svg', 'g');
  front.parentNode.insertBefore(calm, front);
  calm.appendChild(front);

  function textBottom() {
    // bottom of the last line of the title text itself
    var range = document.createRange();
    range.selectNodeContents(h1);
    var rects = range.getClientRects();
    return rects.length ? rects[rects.length - 1].bottom : h1.getBoundingClientRect().bottom;
  }

  function fade() {
    var navBottom = nav.getBoundingClientRect().bottom;
    var passed = navBottom - textBottom();                         // > 0 once the title is under the header
    var left = waves.getBoundingClientRect().bottom - navBottom;   // waves still below the header
    var f = passed <= 0 ? 0 : (left <= 0 ? 1 : passed / (passed + left));
    // the three light-blue swells fade out...
    for (var i = 0; i < layers.length - 1; i++) layers[i].style.opacity = (1 - f).toFixed(3);
    // ...while the front wave calms: its swells shrink toward a flat line that lands
    // on the bottom edge of the waves exactly as that edge meets the header
    var k = 1 - f, base = 42 + 10 * f;
    calm.setAttribute('transform', 'translate(0,' + (base - 42 * k).toFixed(3) + ') scale(1,' + k.toFixed(4) + ')');
  }

  window.addEventListener('scroll', fade, { passive: true });
  window.addEventListener('resize', fade);
  window.addEventListener('load', fade);
  fade();
})();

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
    // near the bottom of a page there may not be enough scroll left to finish the
    // move, so stretch it to finish exactly at the end of the page instead
    var s0 = r.top + window.scrollY - start;
    var maxS = document.documentElement.scrollHeight - window.innerHeight;
    if (s0 + distance > maxS && maxS > s0) p = Math.min(1, Math.max(0, (window.scrollY - s0) / (maxS - s0)));
    if (reduce) p = p > 0 ? 1 : 0;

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
