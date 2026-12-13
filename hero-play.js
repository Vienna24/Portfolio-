/* Hero playground: letters react to the cursor, pills can be thrown around, strap reacts to scroll, soft spotlight follows you */
(function () {
  var hero = document.querySelector('.section-hero');
  if (!hero || typeof gsap === 'undefined') return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var fine = window.matchMedia('(pointer: fine)').matches;
  var page = document.querySelector('.page') || window;

  function start() {
    var h1 = hero.querySelector('.hero-text h1'); if (!h1) return;
    var lines = [].slice.call(h1.querySelectorAll('.hero-line'));
    if (!lines.length) return;
    h1.setAttribute('aria-label', h1.textContent.replace(/\s+/g, ' ').trim());

    /* 1. split into words + chars (after the entrance has finished) */
    var chars = [];
    lines.forEach(function (ln) {
      var text = ln.textContent; ln.textContent = ''; ln.setAttribute('aria-hidden', 'true');
      text.split(/(\s+)/).forEach(function (part) {
        if (/^\s+$/.test(part)) { ln.appendChild(document.createTextNode(' ')); return; }
        if (!part) return;
        var w = document.createElement('span'); w.className = 'hp-w';
        part.split('').forEach(function (c) { var s = document.createElement('span'); s.className = 'hp-c'; s.textContent = c; w.appendChild(s); chars.push(s); });
        ln.appendChild(w);
      });
    });
    hero.classList.add('hp-live');
    var Q = chars.map(function (c) {
      return { el: c, y: gsap.quickTo(c, 'y', { duration: .45, ease: 'power3.out' }), r: gsap.quickTo(c, 'rotation', { duration: .5, ease: 'power3.out' }), s: gsap.quickTo(c, 'scale', { duration: .45, ease: 'power3.out' }), hot: false };
    });

    /* one-time wave to show it's alive */
    gsap.fromTo(chars, { y: 0 }, { y: -16, duration: .28, yoyo: true, repeat: 1, ease: 'sine.inOut', stagger: { each: .035, from: 'start' } });

    /* 2. spotlight */
    var glow = document.createElement('div'); glow.className = 'hp-glow'; var wr = hero.querySelector('.section-hero-wrapper') || hero; wr.insertBefore(glow, wr.firstChild);
    var gx = gsap.quickTo(glow, 'x', { duration: .7, ease: 'power3.out' }), gy = gsap.quickTo(glow, 'y', { duration: .7, ease: 'power3.out' });

    /* 3. pills: magnetic + throwable */
    var pills = [].slice.call(hero.querySelectorAll('.hero-text .hero-pill'));
    var P = pills.map(function (p) {
      p.classList.add('hp-pill');
      return { el: p, x: gsap.quickTo(p, 'x', { duration: .5, ease: 'power3.out' }), y: gsap.quickTo(p, 'y', { duration: .5, ease: 'power3.out' }), drag: false };
    });
    P.forEach(function (o) {
      var sx, sy, ox, oy, vx = 0, vy = 0, lx, ly, lt;
      o.el.addEventListener('pointerdown', function (e) {
        o.drag = true; o.el.setPointerCapture(e.pointerId); sx = e.clientX; sy = e.clientY; ox = gsap.getProperty(o.el, 'x'); oy = gsap.getProperty(o.el, 'y'); lx = sx; ly = sy; lt = performance.now();
        gsap.killTweensOf(o.el, 'x,y'); gsap.to(o.el, { scale: 1.12, rotation: '+=4', duration: .25, ease: 'back.out(3)' }); o.el.classList.add('grab');
      });
      o.el.addEventListener('pointermove', function (e) {
        if (!o.drag) return;
        var now = performance.now(), dt = Math.max(1, now - lt); vx = (e.clientX - lx) / dt; vy = (e.clientY - ly) / dt; lx = e.clientX; ly = e.clientY; lt = now;
        gsap.set(o.el, { x: ox + e.clientX - sx, y: oy + e.clientY - sy, rotation: gsap.utils.clamp(-18, 18, vx * 18) });
      });
      function up() {
        if (!o.drag) return; o.drag = false; o.el.classList.remove('grab');
        gsap.to(o.el, { x: '+=' + vx * 160, y: '+=' + vy * 160, duration: .35, ease: 'power2.out', onComplete: function () {
          gsap.to(o.el, { x: 0, y: 0, rotation: 0, scale: 1, duration: 1.4, ease: 'elastic.out(1,.38)' });
        } });
      }
      o.el.addEventListener('pointerup', up); o.el.addEventListener('pointercancel', up);
    });

    /* 4. cursor reactions */
    var R = 170, rects = [], mx = -999, my = -999, raf = 0;
    function measure() { rects = Q.map(function (q) { var r = q.el.getBoundingClientRect(); return { cx: r.left + r.width / 2, cy: r.top + r.height / 2 }; }); }
    function frame() {
      raf = 0; measure();
      Q.forEach(function (q, i) {
        var dx = mx - rects[i].cx, dy = my - rects[i].cy, d = Math.sqrt(dx * dx + dy * dy), k = d < R ? 1 - d / R : 0;
        q.y(-k * 30); q.r(-(dx / R) * k * 14); q.s(1 + k * .16);
        var hot = k > .45; if (hot !== q.hot) { q.hot = hot; gsap.to(q.el, { color: hot ? '#FF7A59' : '#5B3FA6', duration: .3, overwrite: 'auto' }); }
      });
      P.forEach(function (o) {
        if (o.drag) return;
        var r = o.el.getBoundingClientRect(), cx = r.left + r.width / 2 - gsap.getProperty(o.el, 'x'), cy = r.top + r.height / 2 - gsap.getProperty(o.el, 'y'), dx = mx - cx, dy = my - cy, d = Math.sqrt(dx * dx + dy * dy);
        if (d < 190) { var k = 1 - d / 190; o.x(dx * k * .22); o.y(dy * k * .22); } else { o.x(0); o.y(0); }
      });
    }
    if (fine) {
      window.addEventListener('pointermove', function (e) {
        var hr = hero.getBoundingClientRect();
        if (e.clientY < hr.top || e.clientY > hr.bottom) { if (mx !== -999) { mx = my = -999; if (!raf) raf = requestAnimationFrame(frame); } return; }
        mx = e.clientX; my = e.clientY; gx(mx - hr.left - 260); gy(my - hr.top - 260); glow.style.opacity = 1;
        if (!raf) raf = requestAnimationFrame(frame);
      }, { passive: true });
      hero.addEventListener('pointerleave', function () { mx = my = -999; glow.style.opacity = 0; if (!raf) raf = requestAnimationFrame(frame); });
    }

    /* 5. click / tap a letter: pop */
    chars.forEach(function (c) {
      c.addEventListener('pointerdown', function () {
        gsap.timeline().to(c, { scale: 1.5, rotation: gsap.utils.random(-25, 25), y: -34, duration: .18, ease: 'power2.out' })
          .to(c, { scale: 1, rotation: 0, y: 0, duration: 1.1, ease: 'elastic.out(1,.35)' });
      });
    });

    /* 6. strap reacts to scrolling: faster with speed, reverses when you scroll up */
    var tw = null, tp = document.querySelector('.hero-marquee-tp');
    if (tp) { var all = gsap.getTweensOf(tp); tw = all.filter(function (t) { return t.repeat && t.repeat() === -1; })[0] || all[0]; }
    if (tw) {
      var last = page === window ? window.scrollY : page.scrollTop, target = 1, cur = 1;
      var onS = function () {
        var y = page === window ? window.scrollY : page.scrollTop, dy = y - last; last = y;
        if (Math.abs(dy) > 1) target = (dy >= 0 ? 1 : -1) * Math.min(7, 1 + Math.abs(dy) * .28);
      };
      (page === window ? window : page).addEventListener('scroll', onS, { passive: true });
      gsap.ticker.add(function () { target += (Math.sign(target || 1) - target) * .04; cur += (target - cur) * .12; tw.timeScale(cur); });
    }
  }
  var go = function () { setTimeout(start, 2600); };
  if (document.readyState === 'complete') go(); else addEventListener('load', go);
})();
