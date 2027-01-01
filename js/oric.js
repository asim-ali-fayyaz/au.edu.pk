/* ORIC page: sticky page menu that sits under the site header, scroll-spy and smooth scroll for in-page sections. */
(function () {
  'use strict';
  const subnav = document.getElementById('orSubnav');
  const nav = document.querySelector('.navbar-au');
  const pills = [...document.querySelectorAll('.or-pill[data-sec]')];
  const secs = pills.map(p => document.getElementById(p.dataset.sec)).filter(Boolean);

  function syncTop() {
    if (!nav) return;
    document.body.style.setProperty('--or-top', (nav.classList.contains('is-hidden') ? 0 : nav.offsetHeight) + 'px');
  }
  if (nav && 'MutationObserver' in window) new MutationObserver(syncTop).observe(nav, { attributes: true, attributeFilter: ['class'] });
  window.addEventListener('resize', syncTop);
  syncTop();

  pills.forEach(p => p.addEventListener('click', e => {
    const t = document.getElementById(p.dataset.sec);
    if (!t) return;
    e.preventDefault();
    const off = (nav && !nav.classList.contains("is-hidden") ? nav.offsetHeight : 0) + 16;
    window.scrollTo({ top: t.getBoundingClientRect().top + window.scrollY - off, behavior: 'smooth' });
    history.replaceState(null, '', '#' + p.dataset.sec);
  }));

  function spy() {
    const line = 160;
    let cur = secs[0];
    secs.forEach(s => { if (s.getBoundingClientRect().top <= line) cur = s; });
    pills.forEach(p => p.classList.toggle('is-active', !!cur && p.dataset.sec === cur.id));
  }
  let tick = false;
  window.addEventListener('scroll', () => { if (tick) return; tick = true; requestAnimationFrame(() => { spy(); tick = false; }); }, { passive: true });
  spy();
})();
