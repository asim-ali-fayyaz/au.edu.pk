/* ==========================================================================
   Air University – animations.js
   All animation / transition behaviour lives here. CSS holds the visual
   states (.reveal, .is-visible, .is-scrolled); this file only toggles them.

   Modules:
   1. Scroll reveal
   2. Count-up stats
   3. Navbar shrink + active link
   4. Scroll progress + back-to-top
   5. Hero video: play/pause control + fallback
   6. VC section parallax
   7. Mega menu (hover-intent on desktop)
   8. Partner logo fallbacks
   ========================================================================== */
(() => {
  'use strict';

  const root = document.documentElement;
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Enables the hidden initial state in CSS only when JS is running,
  // so content is never invisible for users without JS.
  root.classList.add('js');

  const $  = (sel, ctx = document) => ctx.querySelector(sel);
  const $$ = (sel, ctx = document) => Array.from(ctx.querySelectorAll(sel));

  /* 1. SCROLL REVEAL ------------------------------------------------------ */
  function initReveal() {
    const items = $$('.reveal');
    if (!items.length) return;

    if (prefersReduced || !('IntersectionObserver' in window)) {
      items.forEach(el => el.classList.add('is-visible'));
      return;
    }

    // Stagger siblings inside a [data-reveal-group] container
    $$('[data-reveal-group]').forEach(group => {
      $$('.reveal', group).forEach((el, i) => {
        el.style.setProperty('--reveal-delay', `${i * 90}ms`);
      });
    });

    const io = new IntersectionObserver((entries, obs) => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-visible');
        obs.unobserve(entry.target);
      });
    }, { threshold: 0.15, rootMargin: '0px 0px -40px 0px' });

    items.forEach(el => io.observe(el));
  }

  /* 2. COUNT-UP STATS ------------------------------------------------------
     Markup: <span data-count="100" data-prefix="Rs." data-suffix="B">0</span> */
  function formatCount(el, value) {
    const prefix = el.dataset.prefix || '';
    const suffix = el.dataset.suffix || '';
    const decimals = Number(el.dataset.decimals || 0);
    el.textContent = `${prefix}${value.toLocaleString('en-US', {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals
    })}${suffix}`;
  }

  function animateCount(el) {
    const target = parseFloat(el.dataset.count);
    const duration = 1800;
    const start = performance.now();

    const tick = now => {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);     // easeOutCubic
      formatCount(el, target * eased);
      if (progress < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }

  function initCounters() {
    const counters = $$('[data-count]');
    if (!counters.length) return;

    if (prefersReduced || !('IntersectionObserver' in window)) {
      counters.forEach(el => formatCount(el, parseFloat(el.dataset.count)));
      return;
    }

    const io = new IntersectionObserver((entries, obs) => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        animateCount(entry.target);
        obs.unobserve(entry.target);
      });
    }, { threshold: 0.6 });

    counters.forEach(el => io.observe(el));
  }

  /* 3. NAVBAR SHRINK + ACTIVE LINK ---------------------------------------- */
  function initNavbar() {
    const nav = $('.navbar-au');
    if (!nav) return;

    const links = $$('.navbar-au .nav-link[href^="#"]').filter(a => a.getAttribute('href').length > 1);
    const sections = links
      .map(a => $(a.getAttribute('href')))
      .filter(Boolean);

    // Hide the header while scrolling down, bring it back as soon as the visitor scrolls up
    let lastY = window.scrollY;
    const toggler = $('.navbar-au .navbar-toggler');
    const menuOpen = () => nav.querySelector('.navbar-collapse.show, .dropdown-menu.show') || nav.matches(':focus-within') && nav.querySelector('.has-mega:hover');
    const onScroll = () => {
      const y = window.scrollY;
      nav.classList.toggle('is-scrolled', y > 40);
      const dy = y - lastY;
      if (y < 80 || dy < -6 || menuOpen()) nav.classList.remove('is-hidden');
      else if (dy > 6) nav.classList.add('is-hidden');
      if (Math.abs(dy) > 6) lastY = y;

      // Active link = the nearest section whose top has passed the nav
      // (compared by position, not menu order, so the menu can be arranged freely)
      const offset = nav.offsetHeight + 80;
      let current = null;
      let best = -Infinity;
      sections.forEach(sec => {
        const gap = sec.getBoundingClientRect().top - offset;
        if (gap <= 0 && gap > best) { best = gap; current = sec.id; }
      });
      links.forEach(a => {
        const active = a.getAttribute('href') === `#${current}`;
        a.classList.toggle('active', active);
        if (active) a.setAttribute('aria-current', 'true');
        else a.removeAttribute('aria-current');
      });
    };

    onScroll();
    return onScroll;
  }

  /* 4. SCROLL PROGRESS + BACK-TO-TOP -------------------------------------- */
  function initProgress() {
    const bar = $('.scroll-progress');
    const topBtn = $('.to-top');

    const update = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const ratio = max > 0 ? window.scrollY / max : 0;
      if (bar) bar.style.transform = `scaleX(${ratio})`;
      if (topBtn) topBtn.classList.toggle('is-shown', window.scrollY > 600);
    };

    if (topBtn) {
      topBtn.addEventListener('click', () => {
        window.scrollTo({ top: 0, behavior: prefersReduced ? 'auto' : 'smooth' });
      });
    }
    update();
    return update;
  }

  /* 5. HERO VIDEO ---------------------------------------------------------
     - Respects reduced motion (starts paused)
     - Pause/play button (WCAG 2.2.2: moving content > 5s needs a control)
     - Pauses when the hero is off-screen to save battery/data */
  function initHeroVideo() {
    const video = $('.hero-video video');
    const btn = $('.video-toggle');
    if (!video) return;

    const setIcon = playing => {
      if (!btn) return;
      btn.innerHTML = `<i class="fas ${playing ? 'fa-pause' : 'fa-play'}" aria-hidden="true"></i>`;
      btn.setAttribute('aria-label', playing ? 'Pause background video' : 'Play background video');
      btn.setAttribute('aria-pressed', String(!playing));
    };

    let userPaused = prefersReduced;
    if (prefersReduced) { video.removeAttribute('autoplay'); video.pause(); }
    setIcon(!userPaused);

    if (btn) {
      btn.addEventListener('click', () => {
        if (video.paused) { userPaused = false; video.play().catch(() => {}); }
        else { userPaused = true; video.pause(); }
        setIcon(!video.paused);
      });
    }

    if ('IntersectionObserver' in window) {
      new IntersectionObserver(([entry]) => {
        if (userPaused) return;
        if (entry.isIntersecting) video.play().catch(() => {});
        else video.pause();
      }, { threshold: 0.1 }).observe($('.hero-video'));
    }

    // If the file is missing/unsupported, the navy background + overlay remain.
    video.addEventListener('error', () => { if (btn) btn.hidden = true; }, true);
  }

  /* 6. VC SECTION PARALLAX ------------------------------------------------ */
  function initParallax() {
    const section = $('.vc-section');
    if (!section || prefersReduced) return;

    return () => {
      const rect = section.getBoundingClientRect();
      if (rect.bottom < 0 || rect.top > window.innerHeight) return;
      const progress = (window.innerHeight - rect.top) / (window.innerHeight + rect.height); // 0..1
      section.style.setProperty('--vc-shift', `${(progress - 0.5) * 80}px`);
    };
  }

  /* 7. MEGA MENU ----------------------------------------------------------
     - Mouse devices (desktop): opens on hover with a short close delay so the
       pointer can travel from the link down into the panel without it closing.
       Clicking the top-level link then scrolls to its section.
     - Touch / small screens: Bootstrap's normal click-to-toggle is untouched. */
  function initMegaMenu() {
    const items = $$('.navbar-au .has-mega');
    if (!items.length || !window.bootstrap) return;

    const hoverMode = window.matchMedia('(hover: hover) and (min-width: 992px)');
    const instance = item => bootstrap.Dropdown.getOrCreateInstance($('[data-bs-toggle="dropdown"]', item));

    items.forEach(item => {
      const toggle = $('[data-bs-toggle="dropdown"]', item);
      let closeTimer;

      item.addEventListener('mouseenter', () => {
        if (!hoverMode.matches) return;
        clearTimeout(closeTimer);
        items.forEach(other => { if (other !== item) instance(other).hide(); });
        instance(item).show();
      });

      item.addEventListener('mouseleave', () => {
        if (!hoverMode.matches) return;
        closeTimer = setTimeout(() => instance(item).hide(), 180);
      });

      // With hover-open, a click should navigate rather than toggle the panel shut
      toggle.addEventListener('click', e => {
        if (!hoverMode.matches) return;
        e.stopPropagation();
        e.preventDefault();
        const target = $(toggle.getAttribute('href'));
        if (target) target.scrollIntoView({ behavior: prefersReduced ? 'auto' : 'smooth' });
        instance(item).hide();
      });
    });

    // Close the panel (and the mobile menu) after choosing an in-page link
    $$('.mega-menu a[href^="#"]').forEach(link => {
      link.addEventListener('click', () => {
        items.forEach(item => instance(item).hide());
        const collapse = $('#navbarNav');
        if (collapse && collapse.classList.contains('show')) {
          bootstrap.Collapse.getOrCreateInstance(collapse).hide();
        }
      });
    });
  }

  /* 8. PARTNER LOGO FALLBACKS ---------------------------------------------
     <img class="partner-logo" data-fallback="url|url" data-initials="AB">.
     Tries the next source on error (or when only a tiny 16px favicon comes back),
     then falls back to a gold monogram so a card never shows a broken image. */
  function initLogos() {
    const monogram = img => {
      const m = document.createElement('span');
      m.className = 'partner-mono';
      m.setAttribute('aria-hidden', 'true');
      m.textContent = img.dataset.initials || '•';
      img.replaceWith(m);
    };
    $$('img.partner-logo').forEach(img => {
      const queue = (img.dataset.fallback || '').split('|').filter(Boolean);
      const next = () => { if (queue.length) img.src = queue.shift(); else monogram(img); };
      img.addEventListener('error', next);
      img.addEventListener('load', () => { if (img.naturalWidth && img.naturalWidth < 32 && queue.length) next(); });
      if (img.complete && img.naturalWidth === 0) next();
    });
  }



  /* 9. ABOUT BENTO: one card opens to full width, the rest shrink below it --
     Uses a FLIP animation so cards glide to their new place. Esc or the Close
     button puts everything back. */
  function initAboutBento() {
    const grid = document.querySelector('[data-bento]');
    if (!grid) return;
    const tiles = Array.from(grid.querySelectorAll('.ab-tile'));

    const apply = (openTile) => {
      tiles.forEach((t) => {
        const on = t === openTile;
        t.classList.toggle('is-open', on);
        const b = t.querySelector('.ab-toggle');
        if (b) b.setAttribute('aria-expanded', on ? 'true' : 'false');
      });
      grid.classList.toggle('has-open', !!openTile);
    };

    const toggle = (tile) => {
      const opening = tile.classList.contains('is-open') ? null : tile;
      const first = new Map(tiles.map((t) => [t, t.getBoundingClientRect()]));
      apply(opening);
      if (!prefersReduced) {
        tiles.forEach((t) => {
          const a = first.get(t), z = t.getBoundingClientRect();
          const dx = a.left - z.left, dy = a.top - z.top, sx = a.width / z.width, sy = a.height / z.height;
          if (!dx && !dy && sx === 1 && sy === 1) return;
          t.animate(
            [{ transformOrigin: 'top left', transform: `translate(${dx}px, ${dy}px) scale(${sx}, ${sy})` },
             { transformOrigin: 'top left', transform: 'none' }],
            { duration: 520, easing: 'cubic-bezier(.2,.8,.2,1)' }
          );
        });
      }
      const target = opening || tile;
      requestAnimationFrame(() => {
        const nav = document.querySelector('.navbar');
        const off = (nav ? nav.offsetHeight : 80) + 16;
        const y = grid.getBoundingClientRect().top + window.scrollY - off;
        window.scrollTo({ top: y, behavior: prefersReduced ? 'auto' : 'smooth' });
        const btn = target.querySelector('.ab-toggle');
        if (btn) btn.focus({ preventScroll: true });
      });
    };

    tiles.forEach((t) => {
      const b = t.querySelector('.ab-toggle');
      if (b) b.addEventListener('click', () => toggle(t));
    });
    document.addEventListener('keydown', (e) => {
      if (e.key !== 'Escape') return;
      const open = grid.querySelector('.ab-tile.is-open');
      if (open) toggle(open);
    });
  }


  /* BOOT ------------------------------------------------------------------ */
  /* Announcements: opens on a visitor's first visit (per browser session); closes only via a close button */

  /* Quick links modals: live search, placeholder links, jump to other modals */
  function initQuickLinks() {
    document.querySelectorAll('.ql-modal').forEach(modal => {
      const input = modal.querySelector('[data-ql-search]');
      const cats = modal.querySelectorAll('.ql-cat');
      const empty = modal.querySelector('.ql-empty');
      input.addEventListener('input', () => {
        const q = input.value.trim().toLowerCase();
        let shown = 0;
        cats.forEach(cat => {
          const catHit = cat.querySelector('h3').textContent.toLowerCase().includes(q);
          let any = false;
          cat.querySelectorAll('li').forEach(li => { const hit = !q || catHit || li.textContent.toLowerCase().includes(q); li.hidden = !hit; any = any || hit; });
          cat.hidden = !any; if (any) shown++;
        });
        empty.hidden = shown > 0;
      });
      modal.addEventListener('hidden.bs.modal', () => { input.value = ''; input.dispatchEvent(new Event('input')); });
      modal.querySelectorAll('a[href="#"]').forEach(a => a.addEventListener('click', e => e.preventDefault()));
      modal.querySelectorAll('[data-ql-open]').forEach(a => a.addEventListener('click', e => {
        e.preventDefault();
        const next = document.querySelector(a.dataset.qlOpen);
        modal.addEventListener('hidden.bs.modal', () => bootstrap.Modal.getOrCreateInstance(next).show(), { once: true });
        bootstrap.Modal.getInstance(modal).hide();
      }));
    });
  }

  function initAnnouncements() {
    const el = document.getElementById('announcementsModal');
    if (!el || typeof bootstrap === 'undefined') return;
    const KEY = 'au-announcements-seen';
    let seen = false;
    try { seen = sessionStorage.getItem(KEY) === '1'; } catch (e) { /* storage unavailable: show every time */ }
    if (seen) return;
    el.addEventListener('hidden.bs.modal', () => { try { sessionStorage.setItem(KEY, '1'); } catch (e) { /* ignore */ } }, { once: true });
    window.setTimeout(() => bootstrap.Modal.getOrCreateInstance(el).show(), 600);
  }

  /* ---------- Campus map: dotted map of Pakistan. All campuses are shown; a click on a campus name zooms to it ---------- */
  function initCampusMap() {
    const sec = document.getElementById('campus-map');
    const data = window.AU_PK;
    if (!sec || !data) return null;
    const cv = sec.querySelector('.cmap-globe'), ctx = cv.getContext('2d');
    const stage = sec.querySelector('.cmap-stage');
    const cards = [...sec.querySelectorAll('.cmap-card')];
    const pills = [...sec.querySelectorAll('.cmap-pill')];
    const pillBox = sec.querySelector('.cmap-pills');

    // map pixels <-> lon/lat (the map image spans lon 60.87-77.84, lat 23.69-37.10)
    const MW = data.w, MH = data.h, PXLON = MW / 16.97, PXLAT = MH / 13.41, KF = 3.2;
    const pos = cards.map(c => ({ x: (+c.dataset.lng - 60.87) * PXLON, y: (37.1 - +c.dataset.lat) * PXLAT, ox: +c.dataset.ox, oy: +c.dataset.oy }));
    const mid = { x: MW / 2, y: MH / 2 };

    let W = 0, SH = 0, dpr = 1, top = 0, bottom = 0, s0 = 1, cardH = 0, vis = true, sel = 0, lastY = 0, picked = false;   // the main campus is selected by default
    const v = { x: pos[0].x, y: pos[0].y, fz: 1 };
    const fc = cards.map((_, i) => i === 0 ? 1 : 0), oc = cards.map((_, i) => i === 0 ? 1 : 0);

    function size() {
      dpr = Math.min(2, window.devicePixelRatio || 1);
      W = stage.clientWidth; SH = stage.clientHeight;
      cv.width = W * dpr; cv.height = SH * dpr;
      top = 86; bottom = SH - pillBox.offsetHeight - 24;
      s0 = Math.min((bottom - top) * 0.97 / MH, W * 0.94 / MW);
      cardH = cards[0].offsetHeight;
    }
    function select(i, byUser = true) {
      sel = i; lastY = window.scrollY; picked = byUser;
      pills.forEach(p => p.classList.toggle('is-active', +p.dataset.i === i));
    }
    const ease = (cur, tgt, dt, rate) => cur + (tgt - cur) * (1 - Math.exp(-dt * rate));

    let prev = 0;
    function frame(t) {
      requestAnimationFrame(frame);
      if (!vis) { prev = t; return; }
      const dt = Math.min(0.05, (t - (prev || t)) / 1000); prev = t;
      const tgt = sel >= 0 ? pos[sel] : mid;
      v.x = ease(v.x, tgt.x, dt, 3); v.y = ease(v.y, tgt.y, dt, 3); v.fz = ease(v.fz, sel >= 0 ? 1 : 0, dt, 3);
      const rem = Math.hypot(v.x - tgt.x, v.y - tgt.y);
      const k = Math.max(0.95, (1 + (KF - 1) * v.fz) * (sel >= 0 ? 1 / (1 + rem / 170) : 1));
      const sc = s0 * k;
      const ay0 = (top + bottom) / 2, pinY = top + (bottom - top) * 0.8;
      const ax = W / 2, ay = ay0 + (pinY - ay0) * v.fz;
      const px = x => ax + (x - v.x) * sc, py = y => ay + (y - v.y) * sc;

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, W, SH);
      // dots
      const rr = Math.max(0.9, data.s * sc * 0.22);
      ctx.fillStyle = 'rgba(98,108,140,0.85)'; ctx.beginPath();
      for (let i = 0; i < data.rows.length; i++) {
        const y = py(data.rows[i][0]); if (y < -8 || y > SH + 8) continue;
        const xs = data.rows[i][1];
        for (let j = 0; j < xs.length; j++) {
          const x = px(xs[j]); if (x < -8 || x > W + 8) continue;
          ctx.moveTo(x + rr, y); ctx.arc(x, y, rr, 0, 6.2832);
        }
      }
      ctx.fill();

      const sOv = Math.min(0.46, Math.max(0.27, 0.42 * s0 / 0.95));
      const pulse = (t / 1400) % 1;
      cards.forEach((c, i) => {
        fc[i] = ease(fc[i], sel === i ? 1 : 0, dt, 4);
        oc[i] = ease(oc[i], sel < 0 || sel === i ? 1 : 0, dt, 5);
        const sx = px(pos[i].x), sy = py(pos[i].y);
        const cx0 = sx + pos[i].ox * s0 * Math.max(1, k * 0.6), cy0 = sy + pos[i].oy * s0 * Math.max(1, k * 0.6);
        const f = fc[i], S = sOv + (1 - sOv) * f, half = 184 * sOv + 4, cxc = Math.min(Math.max(cx0, half), W - half);
        const X = cxc + (W / 2 - cxc) * f, Y = cy0 + ((pinY - 34) - cy0) * f;
        // leader line + marker
        const on = sel === i;
        if (oc[i] > 0.05) {
          if (f < 0.9) { ctx.strokeStyle = `rgba(32,30,110,${(0.4 * oc[i] * (1 - f)).toFixed(2)})`; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(X, Y); ctx.stroke(); }
          const col = on ? '42,111,207' : '240,162,74', R = on ? 22 : 14;
          const rg = ctx.createRadialGradient(sx, sy, 0, sx, sy, R);
          rg.addColorStop(0, `rgba(${col},${(0.5 * oc[i]).toFixed(2)})`); rg.addColorStop(1, `rgba(${col},0)`);
          ctx.fillStyle = rg; ctx.beginPath(); ctx.arc(sx, sy, R, 0, 6.2832); ctx.fill();
          ctx.fillStyle = `rgba(${col},${oc[i].toFixed(2)})`; ctx.beginPath(); ctx.arc(sx, sy, on ? 5 : 3.5, 0, 6.2832); ctx.fill();
          if (on) { ctx.strokeStyle = `rgba(${col},${(1 - pulse).toFixed(2)})`; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(sx, sy, 6 + pulse * 26, 0, 6.2832); ctx.stroke(); }
        }
        c.style.transform = `translate(${X.toFixed(1)}px, ${(Y - cardH).toFixed(1)}px) scale(${S.toFixed(3)})`;
        c.style.opacity = oc[i].toFixed(2);
        c.style.zIndex = on ? 9 : 3 + i;
        c.style.pointerEvents = oc[i] > 0.5 ? 'auto' : 'none';
      });
    }

    pills.forEach(p => p.addEventListener('click', () => select(+p.dataset.i)));
    cards.forEach((c, i) => {
      c.addEventListener('click', () => select(sel === i ? -1 : i));
      c.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); select(sel === i ? -1 : i); } });
    });
    document.addEventListener('keydown', e => { if (e.key === 'Escape' && sel >= 0) select(-1); });
    // scrolling shows the whole map again, but only after the visitor has picked a campus (the default main campus stays)
    window.addEventListener('scroll', () => { if (sel >= 0 && picked && Math.abs(window.scrollY - lastY) > 30) select(-1); }, { passive: true });
    if ('IntersectionObserver' in window) new IntersectionObserver(es => { vis = es[0].isIntersecting; }, { threshold: 0 }).observe(sec);
    window.addEventListener('resize', size);
    size(); select(0, false); requestAnimationFrame(frame);
    return null;
  }

  /* ---------- VC message: pinned full-screen section with parallax; vision / mission pills ---------- */
  function initVcSection() {
    const sec = document.getElementById('vc-message');
    if (!sec) return null;
    const stage = sec.querySelector('.vc-stage');
    const next = sec.nextElementSibling;
    const layers = [...sec.querySelectorAll('[data-vc-speed]')];
    const panels = [...sec.querySelectorAll('.vc-panel')];
    const pills = [...sec.querySelectorAll('.vc-pill')];
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const show = (name) => {
      panels.forEach(p => { const on = p.dataset.panel === name; p.classList.toggle('is-on', on); p.setAttribute('aria-hidden', on ? 'false' : 'true'); });
      pills.forEach(b => b.setAttribute('aria-pressed', b.dataset.target === name ? 'true' : 'false'));
    };
    pills.forEach(b => b.addEventListener('click', () => show(b.dataset.target)));

    const update = function () {
      if (window.innerWidth < 992 || reduce || !next) { stage.style.transform = ''; layers.forEach(l => { l.style.transform = ''; }); return; }
      const vh = window.innerHeight;
      const top = sec.getBoundingClientRect().top;            // > 0 while the section scrolls into view
      const nextTop = next.getBoundingClientRect().top;       // the section that slides over it
      // stays still until the next section covers half the screen, then scrolls away with it
      const shift = Math.min(0, nextTop - vh * 0.5);
      stage.style.transform = shift ? `translate3d(0, ${shift.toFixed(1)}px, 0)` : '';
      // parallax progress: -1 (entering) .. 0 (pinned) .. +1 (covered)
      const enter = top > 0 ? -Math.min(1, top / vh) : 0;
      const cover = top <= 1 ? Math.min(1, Math.max(0, 1 - nextTop / vh)) : 0;
      const p = enter + cover;
      layers.forEach(l => { l.style.transform = `translate3d(0, ${(p * parseFloat(l.dataset.vcSpeed)).toFixed(1)}px, 0)`; });
    };
    window.addEventListener('load', update);
    return update;
  }

  document.addEventListener('DOMContentLoaded', () => {
    initReveal();
    initCounters();
    initHeroVideo();
    initMegaMenu();
    initLogos();
    initAboutBento();
    initAnnouncements();
    initQuickLinks();

    const handlers = [initNavbar(), initProgress(), initParallax(), initCampusMap(), initVcSection()].filter(Boolean);

    // One rAF-throttled scroll listener for everything
    let ticking = false;
    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => {
        handlers.forEach(fn => fn());
        ticking = false;
      });
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    onScroll();
  });
})();