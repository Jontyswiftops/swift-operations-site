/* moving background: tangled work goes in, clean lanes come out in the shape of the Swift arrow */
(function () {
  var calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var COOL = '142,170,204', AMBER = '224,165,72';
  var seed = 7, rnd = function () { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  var smooth = function (a, b, x) { x = Math.max(0, Math.min(1, (x - a) / (b - a))); return x * x * (3 - 2 * x); };

  function glow(rgb) {
    var c = document.createElement('canvas'); c.width = c.height = 64;
    var g = c.getContext('2d'), r = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    r.addColorStop(0, 'rgba(255,250,240,1)'); r.addColorStop(.16, 'rgba(' + rgb + ',.95)'); r.addColorStop(.45, 'rgba(' + rgb + ',.22)'); r.addColorStop(1, 'rgba(' + rgb + ',0)');
    g.fillStyle = r; g.fillRect(0, 0, 64, 64); return c;
  }
  var coolDot = glow(COOL), amberDot = glow(AMBER);

  /* runs one canvas, only while it is on screen */
  function run(canvas, draw) {
    if (!canvas) return;
    var ctx = canvas.getContext('2d'), w = 0, h = 0, on = false, raf = 0, t0 = null;
    var ptr = { x: 0, y: 0, k: 0, tx: 0, ty: 0, tk: 0 };
    var frame = function (now) {
      raf = 0;
      if (t0 === null) t0 = now;
      ptr.x += (ptr.tx - ptr.x) * .14; ptr.y += (ptr.ty - ptr.y) * .14; ptr.k += (ptr.tk - ptr.k) * .07;
      ctx.clearRect(0, 0, w, h);
      if (w) draw(ctx, w, h, calm ? 30 : (now - t0) / 1000, ptr);
      if (on && !calm) raf = requestAnimationFrame(frame);
    };
    var wake = function () { if (!raf) raf = requestAnimationFrame(frame); };
    var size = function () {
      w = canvas.offsetWidth; h = canvas.offsetHeight;
      var d = Math.min(window.devicePixelRatio || 1, 2, Math.sqrt(4200000 / Math.max(1, w * h)));
      canvas.width = Math.round(w * d); canvas.height = Math.round(h * d); ctx.setTransform(d, 0, 0, d, 0, 0); wake();
    };
    new ResizeObserver(size).observe(canvas); size();
    new IntersectionObserver(function (e) { on = e[0].isIntersecting; if (on) wake(); }).observe(canvas);
    if (!calm) {
      canvas.parentElement.addEventListener('pointermove', function (e) {
        if (e.pointerType !== 'mouse') return;
        var b = canvas.getBoundingClientRect(); ptr.tx = e.clientX - b.left; ptr.ty = e.clientY - b.top;
        if (ptr.k < .02) { ptr.x = ptr.tx; ptr.y = ptr.ty; } ptr.tk = 1;
      });
      canvas.parentElement.addEventListener('pointerleave', function () { ptr.tk = 0; });
    } else if (document.fonts) document.fonts.ready.then(wake);
  }

  /* everything below works "along" the flow and "across" it, so it runs sideways on wide screens and downwards on phones */
  function lanes(ctx, o) {
    var t = o.t, L = o.a1 - o.a0, gap = (o.c1 - o.c0) / o.count, mid = (o.count - 1) / 2, j, n;
    var at = function (a, c) { return o.wide ? [a, c] : [c, a]; };
    var push = function (a, c) {
      var p = at(a, c); if (o.ptr.k < .01) return p;
      var dx = p[0] - o.ptr.x, dy = p[1] - o.ptr.y, f = Math.exp(-(dx * dx + dy * dy) / 9800) * 26 * o.ptr.k;
      return o.wide ? [p[0], p[1] + (dy < 0 ? -f : f)] : [p[0] + (dx < 0 ? -f : f), p[1]];
    };
    var s = at(o.a0, 0), e = at(o.a1, 0), g = ctx.createLinearGradient(s[0], s[1], e[0], e[1]);
    g.addColorStop(0, 'rgba(' + AMBER + ',' + .62 * o.from + ')'); g.addColorStop(o.dim || .5, 'rgba(' + AMBER + ',' + .3 * (o.from + o.to) / 2 + ')'); g.addColorStop(1, 'rgba(' + AMBER + ',' + .3 * o.to + ')');
    ctx.strokeStyle = g; ctx.lineWidth = 1.3;
    var reach = o.a0 + L * o.grow;
    for (j = 0; j < o.count; j++) {
      var c = o.c0 + gap * (j + .5);
      ctx.beginPath();
      for (var a = o.a0; a < reach + 14; a += 14) { var p = push(Math.min(a, reach), c); if (a === o.a0) ctx.moveTo(p[0], p[1]); else ctx.lineTo(p[0], p[1]); }
      ctx.stroke();
    }
    var slope = Math.min(gap * .8, 26), every = o.every || 300, tail = Math.min(110, every * .4), first = (t * (o.speed || 95)) % every;
    for (n = 0; first + n * every < L + slope * mid; n++) {
      for (j = 0; j < o.count; j++) {
        var head = o.a0 + first + n * every - Math.abs(j - mid) * slope;
        if (head < o.a0 || head > reach) continue;
        var fade = o.from + (o.to - o.from) * smooth(0, o.dim || .5, (head - o.a0) / L), cc = o.c0 + gap * (j + .5);
        var q = push(head, cc), b = push(Math.max(o.a0, head - tail), cc), tg = ctx.createLinearGradient(b[0], b[1], q[0], q[1]);
        tg.addColorStop(0, 'rgba(' + AMBER + ',0)'); tg.addColorStop(1, 'rgba(255,214,140,' + fade + ')');
        ctx.strokeStyle = tg; ctx.lineWidth = 2.6; ctx.beginPath(); ctx.moveTo(b[0], b[1]); ctx.lineTo(q[0], q[1]); ctx.stroke();
        ctx.globalAlpha = fade; ctx.drawImage(amberDot, q[0] - 11, q[1] - 11, 22, 22); ctx.globalAlpha = 1;
      }
    }
  }

  function tangle(target, opt) {
    var many = 64, ls = [], i;
    for (i = 0; i < many; i++) ls.push({ s: rnd(), p: rnd() * 6.3, q: rnd() * 6.3, r: rnd() * 6.3, f: 4 + rnd() * 6, g: 7 + rnd() * 7, m: .35 + rnd() * .9, o: .25 + rnd() * .75, v: .05 + rnd() * .07, z: rnd() });
    return function (ctx, w, h, t, ptr) {
      var box = ctx.canvas.getBoundingClientRect(), r = target.getBoundingClientRect(), wide = w >= 900;
      var L = wide ? r.left - box.left : r.top - box.top, out = wide ? r.right - box.left : r.bottom - box.top;
      var c0 = wide ? r.top - box.top : r.left - box.left, c1 = wide ? r.bottom - box.top : r.right - box.left;
      var inset = Math.min(16, (c1 - c0) * .12), n = wide ? opt.lines : Math.round(opt.lines * .5);
      c0 += inset; c1 -= inset;
      var lo = wide ? Math.max(20, c0 - opt.above) : -10, hi = wide ? Math.min(h - 10, c1 + opt.below) : w + 10;
      var amp = wide ? 46 : 26, arrive = calm ? 1 : smooth(0, 1.7, t), k;
      var spot = function (l, idx, u) {
        var loose = Math.pow(1 - u, 1.15), port = c0 + (c1 - c0) * (idx + .5) / n;
        var c = (lo + (hi - lo) * l.s) * (1 - smooth(.12, 1, u)) + port * smooth(.12, 1, u);
        c += loose * amp * l.m * (Math.sin(u * l.f + t * .55 + l.p) + .7 * Math.sin(u * l.g - t * .8 + l.q));
        var a = u * L + loose * smooth(0, .12, u) * amp * 1.5 * l.m * Math.sin(u * l.g + t * .45 + l.r);
        var x = wide ? a : c, y = wide ? c : a;
        if (ptr.k > .01) { var dx = x - ptr.x, dy = y - ptr.y, d = Math.sqrt(dx * dx + dy * dy) + .01, f = Math.exp(-d * d / 12000) * 46 * ptr.k; x += dx / d * f; y += dy / d * f; }
        return [x, y];
      };
      var g = wide ? ctx.createLinearGradient(0, 0, L, 0) : ctx.createLinearGradient(0, 0, 0, L), open = Math.max(.5, 1 - 90 / L);
      if (wide) { g.addColorStop(0, 'rgba(' + COOL + ',.3)'); g.addColorStop(.6, 'rgba(' + COOL + ',.62)'); g.addColorStop(1, 'rgba(' + COOL + ',.85)'); }
      else { g.addColorStop(0, 'rgba(' + COOL + ',.05)'); g.addColorStop(open, 'rgba(' + COOL + ',.15)'); g.addColorStop(1, 'rgba(' + COOL + ',.8)'); }
      ctx.strokeStyle = g; ctx.lineWidth = 1.1; ctx.lineJoin = 'round';
      for (k = 0; k < n; k++) {
        ctx.globalAlpha = ls[k].o; ctx.beginPath();
        var last = null;
        for (i = 0; i <= 56; i++) {
          var u = i / 56; if (u > arrive) break;
          var p = spot(ls[k], k, u);
          if (!last) ctx.moveTo(p[0], p[1]); else ctx.quadraticCurveTo(last[0], last[1], (last[0] + p[0]) / 2, (last[1] + p[1]) / 2);
          last = p;
        }
        if (last && arrive === 1) ctx.lineTo(last[0], last[1]);
        ctx.stroke();
      }
      for (k = 0; k < n; k += 2) {
        var z = (t * ls[k].v * 1.6 + ls[k].z) % 1, uu = Math.max(0, Math.min(1, z + .05 * Math.sin(z * 26)));
        if (uu > arrive) continue;
        var s = spot(ls[k], k, uu);
        ctx.globalAlpha = wide ? .9 * smooth(0, .15, uu) : .12 + .8 * smooth(open - .1, 1, uu); ctx.drawImage(coolDot, s[0] - 9, s[1] - 9, 18, 18);
      }
      ctx.globalAlpha = 1;
      lanes(ctx, { wide: wide, a0: out, a1: wide ? w : h, c0: c0, c1: c1, count: wide ? opt.lanes : Math.min(opt.lanes, 7), t: t, ptr: ptr, from: 1, to: wide ? .85 : .16, dim: wide ? .5 : Math.min(.5, 110 / Math.max(1, h - out)), grow: calm ? 1 : smooth(1.3, 2.6, t), every: opt.every });
      if (opt.also) opt.also(ctx, w, h, t, ptr, box, wide);
    };
  }

  var flow = document.querySelector('.flow'), stats = document.querySelector('.stats');
  if (flow) run(document.querySelector('.top .bg'), tangle(flow, { lines: 60, lanes: 9, above: 210, below: 130, every: 300, also: function (ctx, w, h, t, ptr, box, wide) {
    if (!wide) return;
    var s = stats.getBoundingClientRect();
    lanes(ctx, { wide: true, a0: 0, a1: w, c0: s.top - box.top + 84, c1: s.bottom - box.top - 10, count: 9, t: t, ptr: ptr, from: .2, to: .2, grow: 1, every: 620, speed: 80 });
  } }));

  var end = document.querySelector('.finish .btn');
  if (end) run(document.querySelector('.finish .bg'), tangle(end, { lines: 40, lanes: 5, above: 260, below: 110, every: 260 }));

  /* the apps section: threads between every app, then clean lanes once they become one system */
  var links = [[0, 1], [0, 3], [1, 2], [2, 4], [3, 5], [5, 6], [6, 4], [0, 5], [1, 5], [2, 6], [3, 1], [4, 1], [3, 6], [0, 2], [5, 4]];
  run(document.querySelector('.join .bg'), function (ctx, w, h, t, ptr) {
    var J = window.swiftJoin; if (!J) return;
    var box = ctx.canvas.getBoundingClientRect(), pb = document.querySelector('.pile').getBoundingClientRect(), cx = pb.left - box.left + pb.width / 2, cy = pb.top - box.top + pb.height / 2;
    links.forEach(function (l, i) {
      var a = J.n[l[0]], b = J.n[l[1]], o = Math.min(a.o, b.o); if (o < .02) return;
      var ax = cx + a.x, ay = cy + a.y, bx = cx + b.x, by = cy + b.y, dx = bx - ax, dy = by - ay, len = Math.sqrt(dx * dx + dy * dy) + .01, sag = len * .26;
      for (var s = 0; s < 3; s++) {
        var k = sag * Math.sin(t * (.5 + s * .13) + i * 1.7 + s * 2.1), k2 = sag * Math.cos(t * (.43 + s * .1) + i * 2.3 + s);
        var p1x = ax + dx * .3 - dy / len * k, p1y = ay + dy * .3 + dx / len * k, p2x = ax + dx * .7 + dy / len * k2, p2y = ay + dy * .7 - dx / len * k2;
        ctx.globalAlpha = o * (s ? .28 : .6); ctx.strokeStyle = 'rgb(' + COOL + ')'; ctx.lineWidth = 1.1;
        ctx.beginPath(); ctx.moveTo(ax, ay); ctx.bezierCurveTo(p1x, p1y, p2x, p2y, bx, by); ctx.stroke();
        if (s === 0) {
          var u = .5 + .5 * Math.sin(t * .9 + i * 1.3), v = 1 - u, x = v * v * v * ax + 3 * v * v * u * p1x + 3 * v * u * u * p2x + u * u * u * bx, y = v * v * v * ay + 3 * v * v * u * p1y + 3 * v * u * u * p2y + u * u * u * by;
          ctx.globalAlpha = o; ctx.drawImage(coolDot, x - 9, y - 9, 18, 18);
        }
      }
    });
    ctx.globalAlpha = 1;
    var grow = smooth(.52, .82, J.p); if (grow <= 0) return;
    var one = document.querySelector('.one').getBoundingClientRect(), wide = w >= 760;
    if (wide) {
      lanes(ctx, { wide: true, a0: one.right - box.left - 4, a1: w, c0: one.top - box.top + 14, c1: one.bottom - box.top - 14, count: 9, t: t, ptr: ptr, from: 1, to: .8, grow: grow, every: 300 });
      ctx.save(); ctx.beginPath(); ctx.rect(one.left - box.left - (one.left - box.left) * grow, 0, (one.left - box.left) * grow + 4, h); ctx.clip();
      lanes(ctx, { wide: true, a0: 0, a1: one.left - box.left + 4, c0: one.top - box.top + 14, c1: one.bottom - box.top - 14, count: 9, t: t, ptr: ptr, from: .45, to: 1, grow: 1, every: 300 });
      ctx.restore();
    } else lanes(ctx, { wide: false, a0: one.bottom - box.top - 4, a1: h, c0: one.left - box.left + 14, c1: one.right - box.left - 14, count: 7, t: t, ptr: ptr, from: 1, to: .7, grow: grow, every: 170 });
  });

  /* the laptop and phone lean towards the mouse */
  var big = document.querySelector('.work-big');
  if (big && !calm) {
    var dev = big.querySelector('.hero-devices');
    big.addEventListener('pointermove', function (e) {
      if (e.pointerType !== 'mouse') return;
      var b = big.getBoundingClientRect(), x = (e.clientX - b.left) / b.width - .5, y = (e.clientY - b.top) / b.height - .5;
      dev.style.transform = 'perspective(1100px) rotateY(' + x * 9 + 'deg) rotateX(' + -y * 7 + 'deg)';
    });
    big.addEventListener('pointerleave', function () { dev.style.transform = ''; });
  }
})();
