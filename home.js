(function () {
  // old links pointed at the calculator on this page; it has its own page now
  if (location.hash === '#calculator') { location.replace('/calculator'); return; }

  var calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var all = function (s, el) { return Array.prototype.slice.call((el || document).querySelectorAll(s)); };

  /* hero: one enquiry from the website form to booked, for the type of business picked */
  var kinds = {
    trades: { last: 'Booked', name: 'Sam', day: 3, need: 'A quote to fix some boards on my deck', reply: 'Thanks Sam, we have your request. When is a good time to call?', real: ['/work/gattera-electrical', 'Gattera Electrical'] },
    workshop: { last: 'Booked', name: 'Mia', day: 1, need: 'A service for my bike, next week if you can', reply: 'Thanks Mia, we have your request. Which model is it, and when is a good time to call?', real: ['/work/kidd-motorcycles', 'Kidd Motorcycles'] },
    clinic: { last: 'Booked', name: 'Alex', day: 2, need: 'A first appointment, after work if possible', reply: 'Hi Alex, thanks for getting in touch. What days suit you best after work?', real: ['/work/tahlia-mcnamara', 'Tahlia McNamara'] },
    training: { last: 'Call booked', name: 'Ben', day: 3, need: 'When does the next course start?', reply: "Thanks Ben, we have your question. When's a good time to call and go through the dates?", real: ['/work/training-provider', 'a training provider'] }
  };
  var part = ['Nothing. Your website takes enquiries day and night.', 'Nothing. The reply goes out straight away, even after hours.', 'Nothing. It checks in for you, and stops when they reply.', 'Make the call and lock it in.'];
  var flow = document.querySelector('.flow');
  if (flow) {
    var steps = all('.flow-step', flow), scenes = all('.scene', flow), line = flow.querySelector('.flow-line');
    var you = flow.querySelector('.flow-you p'), pause = flow.querySelector('.flow-pause'), real = document.querySelector('.flow-real');
    var picks = all('.picks button', flow), kind = kinds.trades, at = 0, timer = null, playing = !calm, inView = true;
      var text = function (el, t) { el.textContent = t; };
    var load = function (k) {
      kind = kinds[k];
      picks.forEach(function (p) { p.setAttribute('aria-pressed', String(p.dataset.kind === k)); });
      text(steps[3].querySelector('span'), kind.last);
      var f = scenes[0].querySelectorAll('.mini p'); text(f[0], kind.name); text(f[1], kind.need);
      var m = scenes[1].querySelectorAll('p'); text(m[0], kind.need); text(m[1], kind.name + ', 7:42pm'); text(m[2], kind.reply);
      var title = scenes[2].querySelector('.scene-title'); title.firstChild.nodeValue = 'Following up ' + kind.name + ' '; text(title.querySelector('.chip'), kind.name + ' replied');
      var nw = scenes[3].querySelector('.new'); text(nw, kind.name); scenes[3].querySelectorAll('.day')[kind.day].appendChild(nw);
      text(scenes[3].querySelector('p'), kind.name + ' is booked in, from an enquiry that came in after hours.');
      real.setAttribute('href', real.dataset.base ? real.dataset.base + kind.real[0] : kind.real[0]); text(real, 'See something we built: ' + kind.real[1]);
    };
    var show = function (n) {
      at = n;
      steps.forEach(function (s, i) {
        s.classList.toggle('on', i === n); s.classList.toggle('done', i < n);
        if (i === n) s.setAttribute('aria-current', 'step'); else s.removeAttribute('aria-current');
      });
      scenes.forEach(function (s, i) { s.classList.toggle('on', i === n); });
      line.style.transform = 'scaleX(' + n / (steps.length - 1) + ')';
      text(you, part[n]);
    };
    var tick = function () {
      clearTimeout(timer);
      if (playing && inView) timer = setTimeout(function () { show((at + 1) % steps.length); tick(); }, 4600);
    };
    var setPlaying = function (p) { playing = p; text(pause, p ? 'Pause' : 'Play'); tick(); };
    steps.forEach(function (s, i) { s.addEventListener('click', function () { show(i); setPlaying(false); }); });
    picks.forEach(function (p) { p.addEventListener('click', function () { load(p.dataset.kind); show(0); setPlaying(!calm); }); });
    pause.addEventListener('click', function () { var p = !playing; if (p) show((at + 1) % steps.length); setPlaying(p); });
    if ('IntersectionObserver' in window) new IntersectionObserver(function (e) { inView = e[0].isIntersecting; tick(); }).observe(flow);
    show(0); setPlaying(playing);
  }

  /* what we build: pick one, see an example screen */
  var items = all('.build-item'), screens = all('.screen');
  items.forEach(function (item, n) {
    item.querySelector('button').addEventListener('click', function () {
      items.forEach(function (x, i) { x.classList.toggle('on', i === n); x.querySelector('button').setAttribute('aria-expanded', String(i === n)); });
      screens.forEach(function (x, i) { x.hidden = i !== n; x.classList.toggle('screen-in', i === n); });
    });
  });

  var go = document.getElementById('job-go');
  if (go) {
    var chip = document.getElementById('job-chip'), note = document.getElementById('job-note'), j = 0;
    var stages = [
      ['New, 7:42pm', 'wait', 'See the reply', 'Sam enquired after hours. Tap the button to see what happens.'],
      ['Answered 7:42pm', '', 'Two days later', 'Sam heard back straight away. No answer yet, so a check-in is lined up.'],
      ['Checked in', '', 'Sam replies', 'A short, polite check-in went out in your business name.'],
      ['Ready for your call', 'good', 'Call Sam', 'Sam replied, so the check-ins stopped. You get an alert with the details.'],
      ['Booked Thu', 'good', 'Start again', 'Booked in. All you did was make the call.']
    ];
    go.addEventListener('click', function () {
      j = (j + 1) % stages.length;
      chip.textContent = stages[j][0]; chip.className = 'chip ' + stages[j][1];
      go.textContent = stages[j][2]; note.textContent = stages[j][3];
    });
  }

  var slots = all('.slot');
  slots.forEach(function (s) {
    s.addEventListener('click', function () {
      slots.forEach(function (x) { if (!x.disabled) x.setAttribute('aria-pressed', String(x === s)); });
      document.getElementById('slot-note').innerHTML = '<span class="msg in">' + s.dataset.when + '</span><span class="msg out">Thanks, we have your request. When is a good time to call?</span>They hear back straight away, and you know what they need before you pick up the phone.';
    });
  });

  var lists = {
    accounting: [['Your invoices', 'Stay right where they are', 'Keep it'], ['Enquiries before the invoice', 'Nothing keeps track of these yet', 'We fix this'], ['Customer details', 'Typed in more than once', 'We fix this']],
    jobs: [['Quotes and job cards', 'Your team already knows how to use it', 'Keep it'], ['Website enquiries', 'Never make it into the job software', 'We fix this'], ['Quotes that go quiet', 'Nobody has time to chase them', 'We fix this']],
    calendar: [['Your calendar', 'Works fine, everyone checks it', 'Keep it'], ['Booking a time', 'Takes four messages back and forth', 'We fix this'], ['Reminders', 'Sent by hand, when you remember', 'We fix this']],
    sheet: [['What is in it', 'Moved across and checked', 'Keep it'], ['Who needs a reply', 'Only you know, and it is in your head', 'We fix this'], ['Three versions of it', 'Swapped for one list everyone can see', 'We fix this']]
  };
  var tiles = all('.tile');
  var fill = function (key) {
    var ul = document.getElementById('tile-list');
    ul.textContent = '';
    lists[key].forEach(function (r) {
      var li = document.createElement('li'), d = document.createElement('div'), b = document.createElement('b'), sm = document.createElement('small'), c = document.createElement('span');
      b.textContent = r[0]; sm.textContent = r[1]; c.textContent = r[2]; c.className = 'chip ' + (r[2] === 'Keep it' ? 'good' : 'wait');
      d.appendChild(b); d.appendChild(sm); li.appendChild(d); li.appendChild(c); ul.appendChild(li);
    });
  };
  tiles.forEach(function (t) {
    t.addEventListener('click', function () { tiles.forEach(function (x) { x.setAttribute('aria-pressed', String(x === t)); }); fill(t.dataset.list); });
  });

  /* gentle movement on scroll, and the three figures counting up */
  if (calm || !('IntersectionObserver' in window)) return;
  document.documentElement.classList.add('js');
  var roomy = window.innerHeight >= 560;
  if (roomy) document.documentElement.classList.add('moving');

  /* scroll-linked: the apps pulling together, and the line through the three steps */
  var join = document.querySelector('.join'), stage = document.querySelector('.join-stage'), pile = document.querySelector('.pile');
  var apps = all('.app'), one = document.querySelector('.one'), path = document.querySelector('.path'), queued = false;
  var clamp = function (n) { return Math.max(0, Math.min(1, n)); };
  var ease = function (n) { return n * n * (3 - 2 * n); };
  var draw = function () {
    queued = false;
    var vh = window.innerHeight, box = join.getBoundingClientRect();
    if (roomy && box.top < vh && box.bottom > 0) {
      var p = clamp((68 - box.top) / (box.height - stage.offsetHeight)), w = pile.offsetWidth, ht = pile.offsetHeight;
      var spread = w < 500 ? .78 : 1;
      var nodes = [];
      apps.forEach(function (el, i) {
        var k = ease(clamp((p - .12 - i * .03) / .42)), away = 1 - k;
        el.style.transform = 'translate(-50%,-50%) translate(' + (el.dataset.x / 100 * w * away * spread) + 'px,' + (el.dataset.y / 100 * ht * away) + 'px) rotate(' + el.dataset.r * away + 'deg) scale(' + (1 - .35 * k) + ')';
        el.style.opacity = 1 - clamp((k - .72) / .28);
        nodes.push({ x: el.dataset.x / 100 * w * away * spread, y: el.dataset.y / 100 * ht * away, o: away });
      });
      var g = ease(clamp((p - .32) / .26));
      window.swiftJoin = { p: p, n: nodes };
      one.style.opacity = g; one.style.transform = 'translate(-50%,-50%) scale(' + (.82 + .18 * g) + ')';
    }
    var pb = path.getBoundingClientRect();
    path.style.setProperty('--p', clamp((vh * .8 - pb.top) / (vh * .4)).toFixed(3));
  };
  var ask = function () { if (!queued) { queued = true; requestAnimationFrame(draw); } };
  window.addEventListener('scroll', ask, { passive: true }); window.addEventListener('resize', ask); draw();

  var see = new IntersectionObserver(function (es) {
    es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('seen'); see.unobserve(e.target); } });
  }, { rootMargin: '0px 0px -8% 0px' });
  all('.rise').forEach(function (el) { see.observe(el); });

  var count = new IntersectionObserver(function (es) {
    es.forEach(function (e) {
      if (!e.isIntersecting) return;
      count.unobserve(e.target);
      var el = e.target, end = Number(el.dataset.to), pre = el.dataset.pre || '', t0 = null;
      var by = end >= 100000 ? 1000 : end >= 1000 ? 50 : 1;
      var put = function (n) { el.textContent = pre + (Math.round(n / by) * by).toLocaleString('en-AU'); };
      var step = function (t) {
        if (t0 === null) t0 = t;
        var k = Math.min((t - t0) / 1300, 1);
        put(end * (1 - Math.pow(1 - k, 3)));
        if (k < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
      setTimeout(function () { put(end); }, 1600);
    });
  }, { threshold: .6 });
  all('[data-to]').forEach(function (el) { count.observe(el); });
})();
