/* New Year greeting: fireworks animation engine (canvas).
   Temporary file. Delete together with newyear.js and newyear.css (see the comments in index.html). */
(function () {
  'use strict';

  var COLORS = ['#e4ce61', '#c5a93c', '#ffffff', '#6fa3e6', '#3b78cb', '#f6d77a', '#ff9f5a', '#a9c8f0'];
  var rockets = [], sparks = [], raf = 0, last = 0, nextLaunch = 0, ctx, cv, W = 0, H = 0, dpr = 1;

  function rnd(a, b) { return a + Math.random() * (b - a); }
  function pick() { return COLORS[(Math.random() * COLORS.length) | 0]; }

  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = cv.clientWidth; H = cv.clientHeight;
    cv.width = W * dpr; cv.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function launch() {
    var x = rnd(W * 0.12, W * 0.88);
    rockets.push({ x: x, y: H + 10, vx: rnd(-0.6, 0.6), vy: -rnd(H * 0.0135, H * 0.017), ty: rnd(H * 0.16, H * 0.5), c: pick() });
  }

  function burst(x, y, c) {
    var kind = Math.random(), n = (window.innerWidth < 600 ? 55 : 95) | 0, i, a, s, c2 = pick();
    for (i = 0; i < n; i++) {
      a = (Math.PI * 2 * i) / n + rnd(-0.05, 0.05);
      // ring: all sparks at one speed; sphere: random speeds
      s = kind < 0.4 ? 4.2 : rnd(1.2, 5.2);
      sparks.push({ x: x, y: y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, life: 1, decay: rnd(0.008, 0.016), r: rnd(1.2, 2.4), c: kind > 0.75 && i % 2 ? c2 : c });
    }
    if (kind > 0.55) { // inner glitter
      for (i = 0; i < 26; i++) { a = rnd(0, 6.283); s = rnd(0.4, 2); sparks.push({ x: x, y: y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, life: 1, decay: rnd(0.012, 0.022), r: 1.1, c: '#ffffff' }); }
    }
  }

  function frame(t) {
    var dt = Math.min((t - last) / 16.67 || 1, 3), i, r, p;
    last = t;

    // fade old frames so moving points leave trails
    ctx.globalCompositeOperation = 'destination-out';
    ctx.fillStyle = 'rgba(0,0,0,' + (0.2 * Math.min(dt, 2)) + ')';
    ctx.fillRect(0, 0, W, H);
    ctx.globalCompositeOperation = 'lighter';

    if (t > nextLaunch) { launch(); nextLaunch = t + rnd(380, 900); }

    for (i = rockets.length - 1; i >= 0; i--) {
      r = rockets[i];
      r.x += r.vx * dt; r.y += r.vy * dt; r.vy += 0.035 * dt;
      ctx.beginPath(); ctx.fillStyle = r.c; ctx.arc(r.x, r.y, 2.2, 0, 6.283); ctx.fill();
      if (r.y <= r.ty || r.vy >= -1) { burst(r.x, r.y, r.c); rockets.splice(i, 1); }
    }
    for (i = sparks.length - 1; i >= 0; i--) {
      p = sparks[i];
      p.vx *= Math.pow(0.985, dt); p.vy = p.vy * Math.pow(0.985, dt) + 0.045 * dt;
      p.x += p.vx * dt; p.y += p.vy * dt; p.life -= p.decay * dt;
      if (p.life <= 0) { sparks.splice(i, 1); continue; }
      ctx.globalAlpha = Math.max(p.life, 0);
      ctx.beginPath(); ctx.fillStyle = p.c; ctx.arc(p.x, p.y, p.r * (0.6 + p.life * 0.6), 0, 6.283); ctx.fill();
    }
    ctx.globalAlpha = 1;
    raf = requestAnimationFrame(frame);
  }

  window.AUFireworks = {
    start: function (canvas) {
      cv = canvas; ctx = cv.getContext('2d');
      resize(); window.addEventListener('resize', resize);
      rockets.length = 0; sparks.length = 0; last = performance.now(); nextLaunch = last + 200;
      launch(); setTimeout(launch, 250); setTimeout(launch, 520);
      raf = requestAnimationFrame(frame);
    },
    stop: function () {
      cancelAnimationFrame(raf); window.removeEventListener('resize', resize);
      rockets.length = 0; sparks.length = 0;
      if (ctx) ctx.clearRect(0, 0, W, H);
    }
  };
})();
