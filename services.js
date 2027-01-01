/* services page: the picker, the systems list and gentle movement */
(function () {
  var all = function (s) { return Array.prototype.slice.call(document.querySelectorAll(s)); };
  var picks = all('.pick .picks button'), answers = all('.answer');
  picks.forEach(function (b, n) {
    b.addEventListener('click', function () {
      picks.forEach(function (x, i) { x.setAttribute('aria-pressed', String(i === n)); });
      answers.forEach(function (x, i) { x.classList.toggle('on', i === n); });
    });
  });
  var items = all('.sys .build-item');
  items.forEach(function (item, n) {
    item.querySelector('button').addEventListener('click', function () {
      items.forEach(function (x, i) { var on = i === n; x.classList.toggle('on', on); x.querySelector('button').setAttribute('aria-expanded', String(on)); });
    });
  });
  if (matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) return;
  document.documentElement.classList.add('js');
  var see = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('seen'); see.unobserve(e.target); } }); }, { rootMargin: '0px 0px -15% 0px' });
  all('.rise').forEach(function (el) { see.observe(el); });
  var path = document.querySelector('.path'), queued = false;
  var draw = function () { queued = false; var vh = innerHeight; path.style.setProperty('--p', Math.max(0, Math.min(1, (vh * .8 - path.getBoundingClientRect().top) / (vh * .4))).toFixed(3)); };
  addEventListener('scroll', function () { if (!queued) { queued = true; requestAnimationFrame(draw); } }, { passive: true }); draw();
})();
/* The example video loads only when scrolled into view, plays muted on a loop, and pauses when off screen.
   People who have asked their device for less motion get a still image with play controls instead. */
(function () {
  var v = document.getElementById('reel-quote');
  if (!v) return;
  var load = function () { if (!v.getAttribute('src')) v.src = v.getAttribute('data-src'); };
  if (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) {
    v.controls = true; v.addEventListener('play', load); v.addEventListener('click', load); load(); return;
  }
  new IntersectionObserver(function (es) {
    es.forEach(function (e) {
      if (e.isIntersecting) { load(); var p = v.play(); if (p && p.catch) p.catch(function () { v.controls = true; }); }
      else v.pause();
    });
  }, { threshold: 0.35 }).observe(v);
})();
/* Links such as /services#own: line the section up again once fonts and images have settled,
   unless the visitor has already started scrolling. */
(function () {
  var t = /^#[\w-]+$/.test(location.hash) && document.querySelector(location.hash), moved = false;
  if (!t) return;
  ['wheel', 'touchstart', 'keydown', 'mousedown'].forEach(function (n) { addEventListener(n, function () { moved = true; }, { passive: true, once: true }); });
  var align = function () { if (!moved) t.scrollIntoView({ behavior: 'instant', block: 'start' }); };
  addEventListener('load', function () { (document.fonts ? document.fonts.ready : Promise.resolve()).then(function () { align(); setTimeout(align, 400); }); });
})();
