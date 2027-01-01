/* Undergraduate Programmes page: pills switch the content on the same page. */
(function () {
  'use strict';
  const pills = [...document.querySelectorAll('.ug-pill')];
  const panels = [...document.querySelectorAll('.ug-panel')];
  if (!pills.length) return;

  // show one topic (no page load); keep the URL hash in sync so a topic can be linked or bookmarked
  function show(topic, opts) {
    const o = opts || {};
    if (!document.getElementById('panel-' + topic)) topic = pills[0].dataset.topic;
    pills.forEach(p => {
      const on = p.dataset.topic === topic;
      p.classList.toggle('is-active', on);
      p.setAttribute('aria-selected', on ? 'true' : 'false');
      p.tabIndex = on ? 0 : -1;
    });
    panels.forEach(p => {
      const on = p.id === 'panel-' + topic;
      p.hidden = !on;
      p.classList.toggle('is-on', on);
    });
    if (!o.noHash) history.replaceState(null, '', '#' + topic);
    if (o.scroll) {
      const stage = document.querySelector('.ug-pills');
      if (stage) window.scrollTo({ top: stage.getBoundingClientRect().top + window.scrollY - 90, behavior: 'smooth' });
    }
  }

  pills.forEach((p, i) => {
    p.addEventListener('click', () => show(p.dataset.topic));
    p.addEventListener('keydown', e => {                       // arrow keys move between pills
      const k = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
      if (!k) return;
      e.preventDefault();
      const n = pills[(i + k + pills.length) % pills.length];
      n.focus(); show(n.dataset.topic);
    });
  });
  document.querySelectorAll('[data-go]').forEach(b => b.addEventListener('click', () => show(b.dataset.go, { scroll: true })));
  window.addEventListener('hashchange', () => show(location.hash.slice(1), { noHash: true }));

  // programme search inside Eligibility Criteria
  const input = document.getElementById('ugSearch');
  if (input) {
    const items = [...document.querySelectorAll('.ug-acc')];
    const count = document.getElementById('ugCount');
    const none = document.getElementById('ugNone');
    input.addEventListener('input', () => {
      const q = input.value.trim().toLowerCase();
      let n = 0;
      items.forEach(it => {
        const hit = !q || it.dataset.title.includes(q);
        it.hidden = !hit;
        if (hit) n++;
      });
      count.textContent = n + (n === 1 ? ' programme' : ' programmes');
      none.hidden = n > 0;
    });
  }

  show(location.hash.slice(1) || pills[0].dataset.topic, { noHash: !location.hash });
})();
