(function () {
  // old links pointed at the calculator on this page; it has its own page now
  if (location.hash === '#calculator') { location.replace('/calculator'); return; }

  var calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var all = function (s, el) { return Array.prototype.slice.call((el || document).querySelectorAll(s)); };

  /* hero: one example from enquiry to finished, for the type of business picked */
  var kinds = {
    trades: { steps: ['Enquiry', 'Quote', 'Booking', 'Paid'], name: 'Sam', day: 3,
      ask: 'Hi, can I get a quote to fix some boards on my deck? Sam', reply: 'Thanks Sam, we have your request. A couple of quick questions so we can quote it properly.',
      one: ['Quote for Sam', 'Approved by Sam', 'Replace damaged boards', 'Sand and oil the deck', 'Take the old timber away', 'Quote sent', 'Opened'],
      week: 'Sam gets a confirmation now and a reminder the day before.',
      end: ['Invoice for Sam', ['Job marked finished', 'Thu 2:10pm'], ['Invoice sent', 'Thu 2:10pm'], ['Payment received', 'Paid'], ['Filed for your accountant', 'Done']],
      you: ['Nothing. The reply goes out straight away, even after hours.', 'Check the quote and tap send.', 'Nothing. The job lands in your calendar.', 'Do the job. The paperwork follows it.'],
      real: ['/work/gattera-electrical', 'Gattera Electrical'] },
    workshop: { steps: ['Enquiry', 'Quote', 'Drop-off', 'Paid'], name: 'Mia', day: 1,
      ask: 'Hi, my bike is due for a service. Any room next week? Mia', reply: "Thanks Mia, yes. Tell us the model and anything you've noticed, and we'll send you a quote.",
      one: ['Quote for Mia', 'Approved by Mia', 'Full service', 'New front tyre', 'Brake check', 'Quote sent', 'Opened'],
      week: 'Mia picks a drop-off day and gets a reminder the day before.',
      end: ["Mia's bike", ['Job marked finished', 'Tue 3:30pm'], ['Ready to collect message', 'Sent'], ['Invoice sent', 'Tue 3:30pm'], ['Payment received', 'Paid']],
      you: ['Nothing. The reply goes out straight away, even after hours.', 'Check the quote and tap send.', 'Nothing. The drop-off lands in your calendar.', 'Fix the bike. The messages and invoice follow.'],
      real: ['/work/kidd-motorcycles', 'Kidd Motorcycles'] },
    clinic: { steps: ['Enquiry', 'Forms', 'Visit', 'Paid'], name: 'Alex', day: 2,
      ask: 'Hi, are you taking new clients? After work suits me best. Alex', reply: 'Hi Alex, yes we are. Here is a short form to get you started, then you can pick a time.',
      one: ['New client: Alex', 'All returned', 'Contact details', 'Consent form', 'Reason for visit', 'Forms sent', 'Opened'],
      week: 'Alex gets a confirmation now and a reminder the day before.',
      end: ["Alex's visit", ['Visit finished', 'Wed 5:50pm'], ['Payment received', 'Paid'], ['Receipt sent', 'Done'], ['Next visit offered', 'Sent']],
      you: ['Nothing. The reply goes out straight away, even after hours.', 'Nothing. The forms go out and come back on their own.', 'Nothing. The visit lands in your calendar.', 'See your client. The admin follows.'],
      real: ['/work/tahlia-mcnamara', 'Tahlia McNamara'] },
    training: { steps: ['Enquiry', 'Follow-up', 'Call', 'Enrolled'], name: 'Ben', day: 3,
      ask: 'Hi, when does the next course start? Can I study at night? Ben', reply: "Thanks Ben, here is the course guide with the next dates. When's a good time to call you?",
      one: ['Following up Ben', 'Ben replied', 'Course guide sent', 'Reminder sent on day 2', 'Reminder sent on day 5', 'Call time picked', 'Thursday'],
      week: 'Ben gets a confirmation now and a reminder the day before.',
      end: ['Enrolment for Ben', ['Call finished', 'Thu 11:20am'], ['Enrolment form', 'Sent'], ['Form returned', 'Done'], ['Welcome email', 'Sent']],
      you: ['Nothing. The reply goes out straight away, even after hours.', 'Nothing. Reminders go out until there is an answer.', 'Nothing. The call lands in your calendar.', 'Make the call. The paperwork follows it.'],
      real: ['/work/training-provider', 'a training provider'] }
  };
  var flow = document.querySelector('.flow');
  if (flow) {
    var steps = all('.flow-step', flow), scenes = all('.scene', flow), line = flow.querySelector('.flow-line');
    var you = flow.querySelector('.flow-you p'), pause = flow.querySelector('.flow-pause'), real = document.querySelector('.flow-real');
    var picks = all('.picks button', flow), kind = kinds.trades, at = 0, timer = null, playing = !calm, inView = true;
    var good = /^(Paid|Done|Sent)$/;
    var text = function (el, t) { el.textContent = t; };
    var load = function (k) {
      kind = kinds[k];
      picks.forEach(function (p) { p.setAttribute('aria-pressed', String(p.dataset.kind === k)); });
      steps.forEach(function (s, i) { text(s.querySelector('span'), kind.steps[i]); });
      var m = scenes[0].querySelectorAll('.msg'); text(m[0], kind.ask); text(m[1], kind.reply);
      var o = kind.one, li = scenes[1].querySelectorAll('li');
      scenes[1].querySelector('.scene-title').firstChild.nodeValue = o[0] + ' ';
      text(scenes[1].querySelector('.scene-title .chip'), o[1]);
      for (var i = 0; i < 3; i++) text(li[i], o[i + 2]);
      text(li[3].children[0], o[5]); text(li[3].children[1], o[6]);
      var nw = scenes[2].querySelector('.new'); text(nw, kind.name); scenes[2].querySelectorAll('.day')[kind.day].appendChild(nw);
      text(scenes[2].querySelector('p'), kind.week);
      text(scenes[3].querySelector('.scene-title'), kind.end[0]);
      Array.prototype.forEach.call(scenes[3].querySelectorAll('li'), function (el, n) {
        var r = kind.end[n + 1], c = el.querySelector('.chip');
        el.firstChild.nodeValue = r[0] + ' '; text(c, r[1]); c.className = 'chip' + (good.test(r[1]) ? ' good' : '');
      });
      real.setAttribute('href', real.dataset.base ? real.dataset.base + kind.real[0] : kind.real[0]); text(real, 'See a real one: ' + kind.real[1]);
    };
    var show = function (n) {
      at = n;
      steps.forEach(function (s, i) {
        s.classList.toggle('on', i === n); s.classList.toggle('done', i < n);
        if (i === n) s.setAttribute('aria-current', 'step'); else s.removeAttribute('aria-current');
      });
      scenes.forEach(function (s, i) { s.classList.toggle('on', i === n); });
      line.style.transform = 'scaleX(' + n / (steps.length - 1) + ')';
      text(you, kind.you[n]);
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
      ['Quote ready', 'wait', 'Send the quote', "Tap the button to move Sam's job along."],
      ['Quote sent', 'wait', 'Sam approves it', 'The quote is with Sam. If there is no answer, a follow-up goes out.'],
      ['Booked Thu', '', 'Mark it finished', 'Approved. The job is in the calendar and Sam has a confirmation.'],
      ['Invoice sent', 'wait', 'Sam pays', 'The invoice went out by itself, with a reminder if it runs late.'],
      ['Paid', 'good', 'Start again', 'Paid and filed. Nothing to chase.']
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
      document.getElementById('slot-note').innerHTML = '<b style="color:var(--navy)">Booked for ' + s.dataset.when + '.</b> The customer gets a confirmation now and a reminder the day before, and it is already in your calendar.';
    });
  });

  var lists = {
    enquiries: [['Priya', 'Asked about a new gate', 'New'], ['Leo', 'Wants a call after 3pm', 'New'], ['Hannah', 'Sent photos of the fence', 'New']],
    quotes: [['Sam', 'Deck repair, sent Monday', 'Follow-up tomorrow'], ['Omar', 'Pergola, sent today', 'Waiting']],
    jobs: [['Tue 9:00am', 'Fence panels, Leo', 'Booked'], ['Wed 1:30pm', 'Gate motor, Priya', 'Booked'], ['Thu 8:30am', 'Deck repair, Sam', 'Booked']],
    overdue: [['Grace', 'Shed door, 4 days late', 'Reminder sent']]
  };
  var tiles = all('.tile');
  var fill = function (key) {
    var ul = document.getElementById('tile-list');
    ul.textContent = '';
    lists[key].forEach(function (r) {
      var li = document.createElement('li'), d = document.createElement('div'), b = document.createElement('b'), sm = document.createElement('small'), c = document.createElement('span');
      b.textContent = r[0]; sm.textContent = r[1]; c.textContent = r[2]; c.className = 'chip';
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
