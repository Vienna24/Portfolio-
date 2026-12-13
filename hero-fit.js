/* Keeps the hero strap fully visible: the hero is one viewport tall and the strap's overhang gets its own space */
(function () {
  var hero = document.querySelector('.section-hero'), strap = document.querySelector('.hero-marquee');
  if (!hero || !strap) return;
  var last = -1;
  function fit() {
    hero.style.marginBottom = '0px';
    var over = Math.max(0, Math.ceil(strap.getBoundingClientRect().bottom - hero.getBoundingClientRect().bottom)) + 24;
    if (over !== last) {
      last = over; hero.style.marginBottom = over + 'px';
      if (window.ScrollTrigger) { clearTimeout(fit.t); fit.t = setTimeout(function () { ScrollTrigger.refresh(); }, 120); }
    } else hero.style.marginBottom = over + 'px';
  }
  addEventListener('load', fit); addEventListener('resize', fit);
  [300, 1200, 3000].forEach(function (t) { setTimeout(fit, t); });
  fit();
})();
