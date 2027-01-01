/* Academics Department page: sticky page menu with scroll-spy, tab panels, programme search, policy details. */
(function () {
  'use strict';

  /* ---- page menu: smooth scroll + highlight the section being read ---- */
  const subnav = document.getElementById('acSubnav');
  const pills = [...document.querySelectorAll('.ac-pill')];
  const nav = document.querySelector('.navbar-au');
  const secs = pills.map(p => document.getElementById(p.dataset.sec)).filter(Boolean);

  // keep the page menu directly under the site header, and at the top when the header slides away
  function syncTop() {
    if (!subnav || !nav) return;
    const hidden = nav.classList.contains('is-hidden');
    document.body.style.setProperty('--ac-top', hidden ? '0px' : nav.offsetHeight + 'px');
  }
  if (nav && 'MutationObserver' in window) new MutationObserver(syncTop).observe(nav, { attributes: true, attributeFilter: ['class'] });
  window.addEventListener('resize', syncTop);
  syncTop();

  pills.forEach(p => p.addEventListener('click', e => {
    const t = document.getElementById(p.dataset.sec);
    if (!t) return;
    e.preventDefault();
    const off = (subnav ? subnav.offsetHeight : 0) + 8;
    window.scrollTo({ top: t.getBoundingClientRect().top + window.scrollY - off, behavior: 'smooth' });
    history.replaceState(null, '', '#' + p.dataset.sec);
  }));

  function spy() {
    const line = (subnav ? subnav.offsetHeight : 0) + 120;
    let cur = secs[0];
    secs.forEach(s => { if (s.getBoundingClientRect().top <= line) cur = s; });
    pills.forEach(p => {
      const on = cur && p.dataset.sec === cur.id;
      p.classList.toggle('is-active', on);
      if (on) { p.setAttribute('aria-current', 'true'); const box = p.parentElement; if (box.scrollWidth > box.clientWidth) box.scrollTo({ left: p.offsetLeft - 20, behavior: 'smooth' }); } else p.removeAttribute('aria-current');
    });
  }
  let tick = false;
  window.addEventListener('scroll', () => { if (tick) return; tick = true; requestAnimationFrame(() => { spy(); tick = false; }); }, { passive: true });
  spy();

  /* ---- tabs (Overview, Academic Programs): switch panels on the same page ---- */
  document.querySelectorAll('[data-tabs]').forEach(box => {
    const tabs = [...box.querySelectorAll('.ac-tab')];
    const panels = [...box.querySelectorAll('.ac-tabpanel')];
    const show = name => {
      tabs.forEach(t => { const on = t.dataset.tab === name; t.classList.toggle('is-active', on); t.setAttribute('aria-selected', on ? 'true' : 'false'); });
      panels.forEach(p => { const on = p.dataset.panel === name; p.hidden = !on; p.classList.toggle('is-on', on); });
    };
    tabs.forEach((t, i) => {
      t.addEventListener('click', () => show(t.dataset.tab));
      t.addEventListener('keydown', e => {
        const k = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
        if (!k) return; e.preventDefault();
        const n = tabs[(i + k + tabs.length) % tabs.length]; n.focus(); show(n.dataset.tab);
      });
    });
  });

  /* ---- programme search ---- */
  document.querySelectorAll('[data-filter]').forEach(input => {
    const key = input.dataset.filter;
    const rows = [...document.querySelectorAll('[data-list="' + key + '"] .ac-row')];
    const count = document.querySelector('[data-count="' + key + '"]');
    const none = document.querySelector('[data-none="' + key + '"]');
    input.addEventListener('input', () => {
      const q = input.value.trim().toLowerCase();
      let n = 0;
      rows.forEach(r => { const hit = !q || r.dataset.n.includes(q); r.hidden = !hit; if (hit) n++; });
      count.textContent = n + (n === 1 ? ' programme' : ' programmes');
      none.hidden = n > 0;
    });
  });

  /* ---- policy details (modal with previous / next) ---- */
  const modal = document.getElementById('policyModal');
  if (modal) {
    const cards = [...document.querySelectorAll('.ac-pol')];
    const $t = document.getElementById('policyTitle'), $x = document.getElementById('policyText'), $n = document.getElementById('policyNo');
    let cur = 0;
    const fill = i => {
      cur = (i + cards.length) % cards.length;
      const c = cards[cur];
      $n.textContent = 'Policy ' + (cur + 1) + ' of ' + cards.length;
      $t.textContent = c.dataset.title; $x.textContent = c.dataset.text;
    };
    cards.forEach((c, i) => c.addEventListener('click', () => fill(i)));
    document.getElementById('policyPrev').addEventListener('click', () => fill(cur - 1));
    document.getElementById('policyNext').addEventListener('click', () => fill(cur + 1));
  }
})();
