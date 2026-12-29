/* follow-up page: one enquiry shown from the customer's side and the owner's side at the same time */
(function () {
  var calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var all = function (s, el) { return Array.prototype.slice.call((el || document).querySelectorAll(s)); };
  var talk = document.querySelector('.talk'), steps = all('.flow-step', talk), bits = all('.bit', talk), line = talk.querySelector('.flow-line');
  var chip = document.getElementById('talk-chip'), you = talk.querySelector('.flow-you p'), pause = talk.querySelector('.flow-pause');
  var chips = [['Answered', ''], ['Checked in', ''], ['Ready for you', ' wait'], ['Booked', ' good']];
  var part = ['Nothing. The reply goes out straight away.', 'Nothing. The check-in goes out during your hours.', 'Call Sarah after 3.', 'Turn up and do the job.'];
  var at = 0, timer = null, playing = !calm, inView = true;
  var show = function (n) {
    at = n;
    steps.forEach(function (s, i) { s.classList.toggle('on', i === n); s.classList.toggle('done', i < n); if (i === n) s.setAttribute('aria-current', 'step'); else s.removeAttribute('aria-current'); });
    bits.forEach(function (b) {
      var from = Number(b.dataset.from), to = b.dataset.to ? Number(b.dataset.to) : 9, on = n >= from && n <= to;
      b.classList.toggle('on', on); b.classList.toggle('new', on && n === from);
    });
    line.style.transform = 'scaleX(' + n / (steps.length - 1) + ')';
    chip.textContent = chips[n][0]; chip.className = 'chip' + chips[n][1]; you.textContent = part[n];
  };
  var tick = function () { clearTimeout(timer); if (playing && inView) timer = setTimeout(function () { show((at + 1) % steps.length); tick(); }, 4200); };
  var setPlaying = function (p) { playing = p; pause.textContent = p ? 'Pause' : 'Play'; tick(); };
  steps.forEach(function (s, i) { s.addEventListener('click', function () { show(i); setPlaying(false); }); });
  pause.addEventListener('click', function () { var p = !playing; if (p) show((at + 1) % steps.length); setPlaying(p); });
  if ('IntersectionObserver' in window) new IntersectionObserver(function (e) { inView = e[0].isIntersecting; tick(); }).observe(talk);
  show(0); setPlaying(playing);
  if (calm || !('IntersectionObserver' in window)) return;
  document.documentElement.classList.add('js');
  var see = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('seen'); see.unobserve(e.target); } }); }, { rootMargin: '0px 0px -8% 0px' });
  all('.rise').forEach(function (el) { see.observe(el); });
})();
