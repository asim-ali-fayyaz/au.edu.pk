/* Air University: Academic Calendar 2026-2027
   Builds the calendar from the data below (one row per month, weeks in 5 blocks of Mon-Sun),
   so dates can be edited here without touching the markup. */
(function () {
  'use strict';

  /* ---------------- helpers ---------------- */
  const $ = (s, r) => (r || document).querySelector(s);
  const pad = n => String(n).padStart(2, '0');
  const key = d => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
  const dt = s => { const p = s.split('-').map(Number); return new Date(p[0], p[1] - 1, p[2]); };
  const add = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
  const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const MONL = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  const WDL = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  const WH = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  const days = (ym, list) => list.map(n => ym + '-' + pad(n));
  const short = d => d.getDate() + ' ' + MON[d.getMonth()];
  const range = (a, b) => { const s = dt(a), e = dt(b); return a === b ? short(s) + ' ' + s.getFullYear() : short(s) + (s.getFullYear() !== e.getFullYear() ? ' ' + s.getFullYear() : '') + ' to ' + short(e) + ' ' + e.getFullYear(); };

  /* ---------------- data ---------------- */
  const SEM = {
    fall: { name: 'Fall 2026', band: 'FALL 26' },
    spring: { name: 'Spring 2027', band: 'SPRING 27' },
    summer: { name: 'Summer 2027', band: 'SUMMER 27' }
  };

  // start = the Monday that begins the row; from..to = dates shown; offL/offR = merged white block before/after
  const ROWS = [
    { sem: 'fall', m: '2026-09', start: '2026-08-31', from: '2026-09-01', to: '2026-09-30' },
    { sem: 'fall', m: '2026-10', start: '2026-09-28', from: '2026-10-01', to: '2026-11-01' },
    { sem: 'fall', m: '2026-11', start: '2026-11-02', from: '2026-11-02', to: '2026-11-30' },
    { sem: 'fall', m: '2026-12', start: '2026-11-30', from: '2026-12-01', to: '2026-12-31' },
    { sem: 'fall', m: '2027-01', start: '2026-12-28', from: '2027-01-01', to: '2027-01-19', offR: true },
    { sem: 'spring', m: '2027-01', start: '2026-12-28', from: '2027-01-20', to: '2027-01-31', offL: true },
    { sem: 'spring', m: '2027-02', start: '2027-02-01', from: '2027-02-01', to: '2027-02-28' },
    { sem: 'spring', m: '2027-03', start: '2027-03-01', from: '2027-03-01', to: '2027-03-31' },
    { sem: 'spring', m: '2027-04', start: '2027-03-29', from: '2027-04-01', to: '2027-04-30' },
    { sem: 'spring', m: '2027-05', start: '2027-04-26', from: '2027-05-01', to: '2027-05-30' },
    { sem: 'spring', m: '2027-06', start: '2027-05-31', from: '2027-05-31', to: '2027-06-22', offR: true },
    { sem: 'summer', m: '2027-06', start: '2027-05-31', from: '2027-06-23', to: '2027-06-30', offL: true },
    { sem: 'summer', m: '2027-07', start: '2027-06-28', from: '2027-07-01', to: '2027-08-01' },
    { sem: 'summer', m: '2027-08', start: '2027-08-02', from: '2027-08-02', to: '2027-08-31' }
  ];

  // [from, to, text, category, optional short text for continuation rows]
  const BARS = [
    ['2026-09-03', '2026-09-06', 'Registration Fall 2026', 'reg'],
    ['2026-09-21', '2026-09-30', 'Seerat / Quranic Seminars', 'sem'],
    ['2026-10-31', '2026-11-08', 'Mid-Semester Exams', 'exam'],
    ['2026-11-12', '2026-12-03', 'MBBS Prof 2 - 4 Annual Exams', 'mbbs', 'Prof 2 - 4 Annual'],
    ['2026-12-04', '2026-12-06', 'Air Nexus', 'air'],
    ['2026-12-14', '2026-12-31', 'MBBS Prof 1 & 5 Annual Exams', 'mbbs'],
    ['2027-01-01', '2027-01-14', 'MBBS Prof 5 Annual Exams', 'mbbs'],
    ['2027-01-01', '2027-01-11', 'End-Semester Exams', 'exam'],
    ['2027-01-20', '2027-01-24', 'Registration Spring 2027', 'reg'],
    ['2027-01-25', '2027-02-12', 'MBBS Prof 2 - 4 Supply Exams', 'mbbs'],
    ['2027-02-22', '2027-03-05', 'MBBS Prof 1 Supply Exams', 'mbbs'],
    ['2027-03-18', '2027-04-09', 'MBBS Prof 5 Supply Exams', 'mbbs'],
    ['2027-03-24', '2027-03-31', 'Seerat / Quranic Seminars', 'sem'],
    ['2027-04-03', '2027-04-11', 'Mid-Semester Exams', 'exam'],
    ['2027-04-24', '2027-04-26', 'Air Tech', 'air'],
    ['2027-06-03', '2027-06-14', 'End-Semester Exams', 'exam'],
    ['2027-06-23', '2027-06-27', 'Registration Summer 2027', 'reg'],
    ['2027-07-26', '2027-07-28', 'MSE', 'exam', null, 'Mid-Semester Exams (MSE)'],
    ['2027-08-23', '2027-08-25', 'ESE', 'exam', null, 'End-Semester Exams (ESE)']
  ];

  // [from, to, name]
  const HOLS = [
    ['2026-11-09', '2026-11-09', 'Iqbal Day'], ['2026-12-25', '2026-12-25', 'Quaid Day'], ['2027-02-05', '2027-02-05', 'Kashmir Day'],
    ['2027-03-08', '2027-03-12', 'Eid ul Fitr'], ['2027-03-23', '2027-03-23', 'Pakistan Day'], ['2027-05-01', '2027-05-01', 'Labour Day'],
    ['2027-05-13', '2027-05-18', 'Eid ul Azha'], ['2027-05-28', '2027-05-28', 'Youm-e-Takbeer'], ['2027-08-14', '2027-08-15', 'Ashura']
  ];

  // Saturdays that follow a weekday timetable (online classes, regular programs)
  const ONLINE = {
    '2026-09-19': 'Mo', '2026-10-03': 'Tu', '2026-10-17': 'Wd', '2026-11-14': 'Th', '2026-11-28': 'Fr', '2026-12-12': 'Mo', '2026-12-19': 'Fr',
    '2027-02-13': 'Fr', '2027-02-27': 'Mo', '2027-03-20': 'Tu', '2027-04-17': 'Th', '2027-05-08': 'Tu', '2027-05-22': 'Fr',
    '2027-07-03': 'Mo', '2027-07-10': 'Tu', '2027-07-17': 'Wd', '2027-07-24': 'Mo', '2027-07-31': 'Tu', '2027-08-07': 'Wd'
  };
  const CONSOL = ['2026-12-28', '2026-12-29', '2026-12-30', '2027-05-31', '2027-06-01', '2027-06-02'];
  const RESULT = ['2027-01-15', '2027-01-19', '2027-06-18', '2027-06-22', '2027-08-30'];

  const MARKS = {
    '2026-09-07': [1], '2026-12-01': [6], '2026-12-24': [2], '2026-12-29': [3], '2027-01-15': [4, 7], '2027-01-19': [5], '2027-01-25': [1],
    '2027-05-27': [2], '2027-06-01': [3], '2027-06-18': [4], '2027-06-22': [5], '2027-06-28': [1], '2027-07-05': [6], '2027-07-21': [7],
    '2027-08-20': [2], '2027-08-30': [4]
  };
  const MARK_TXT = { 1: 'Semester start', 2: 'Last day of classes', 3: 'FYP & semester consolidation', 4: 'ESE result posting', 5: 'UFC & semester close', 6: 'Migration application open', 7: 'Transfer application open' };

  const WK_REGULAR = [].concat(
    days('2026-09', [12, 13, 19, 20, 26, 27]), days('2026-10', [3, 4, 10, 11, 17, 18, 24, 25]), days('2026-11', [14, 15, 21, 22, 28, 29]),
    days('2026-12', [5, 6, 12, 13, 19, 20, 26, 27]), days('2027-01', [30, 31]), days('2027-02', [6, 7, 13, 14, 20, 21, 27, 28]),
    days('2027-03', [20, 21, 27, 28]), days('2027-04', [17, 18, 24, 25]), days('2027-05', [1, 2, 8, 9, 22, 23, 29, 30]));
  const WK_ONLINE = [].concat(days('2026-09', [25]), days('2026-10', [16]), days('2026-11', [27]), days('2026-12', [11]), days('2027-02', [12, 26]),
    days('2027-03', [19]), days('2027-04', [16, 30]), days('2027-05', [21]));
  const WK_EXAM = [].concat(days('2026-10', [31]), days('2026-11', [1, 7, 8]), days('2027-01', [2, 3, 9, 10]), days('2027-04', [3, 4, 10, 11]), days('2027-06', [5, 6, 12, 13]));

  /* ---------------- per-date info (for cells, tooltip and highlight) ---------------- */
  const info = {};
  const at = k => info[k] || (info[k] = { cats: new Set(), items: [], mark: [], dot: null, fill: null, label: '' });
  const push = (k, cat, text, color) => { const o = at(k); o.cats.add(cat); o.items.push({ t: text, c: color }); return o; };

  HOLS.forEach(h => {
    let d = dt(h[0]); const end = dt(h[1]);
    const multi = h[0] !== h[1];
    while (d <= end) {
      const o = push(key(d), 'hol', 'Holiday: ' + h[2], '#101010'); o.fill = 'hol'; o.label = multi ? '' : 'H';
      if (h[1] === '2027-08-15' || h[0] === h[1]) o.label = 'H';
      d = add(d, 1);
    }
  });
  Object.keys(ONLINE).forEach(k => { const o = push(k, 'onl', 'Online classes, regular programs (' + ONLINE[k] + ' timetable)', '#231d7a'); o.fill = o.fill || 'onl'; o.label = ONLINE[k]; });
  CONSOL.forEach(k => { const o = push(k, 'con', 'Consolidation day', '#ffef2a'); o.fill = o.fill || 'con'; });
  RESULT.forEach(k => { const o = push(k, 'res', 'Result posting / UFC', '#ff2fb0'); o.fill = o.fill || 'res'; });
  Object.keys(MARKS).forEach(k => MARKS[k].forEach(n => { const o = push(k, 'm' + n, MARK_TXT[n], '#e4ce61'); o.mark.push(n); }));
  WK_REGULAR.forEach(k => { const o = push(k, 'wr', 'Weekend program: regular classes', '#a8744e'); o.dot = 'wr'; });
  WK_ONLINE.forEach(k => { const o = push(k, 'wo', 'Online classes', '#35c0d2'); o.dot = 'wo'; });
  WK_EXAM.forEach(k => { const o = push(k, 'we', 'Mid- / end-semester exams', '#2f4a22'); o.dot = 'we'; });
  const BC = { exam: '#2f4a22', mbbs: '#a3123c', reg: '#7b5b00', air: '#f28c00', sem: '#ffffff' };
  BARS.forEach(b => {
    for (let d = dt(b[0]), e = dt(b[1]); d <= e; d = add(d, 1)) push(key(d), b[3], (b[5] || b[2]) + ' (' + range(b[0], b[1]) + ')', BC[b[3]]);
  });

  /* ---------------- render ---------------- */
  const grid = $('#calGrid');
  const tip = $('#tip');
  const today = key(new Date());
  let first = true;

  function el(tag, cls, html) { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }

  function render(filter) {
    const rows = ROWS.filter(r => filter === 'all' || r.sem === filter);
    grid.style.setProperty('--rows', rows.length);
    grid.querySelectorAll(':scope > :not(noscript)').forEach(n => n.remove());
    grid.classList.remove('is-in');
    const frag = document.createDocumentFragment();

    // weekday header: Mon..Sun five times
    for (let i = 0; i < 35; i++) { const h = el('div', 'wh' + (i % 7 > 4 ? ' is-we' : ''), WH[i % 7]); h.style.gridColumn = i + 3; h.style.gridRow = 1; frag.appendChild(h); }

    const where = {};            // date key -> { ri, col }
    rows.forEach((r, ri) => {
      const row = ri + 2, start = dt(r.start), from = dt(r.from), to = dt(r.to);
      const base = +r.m.slice(5) - 1;

      const ml = el('div', 'ml s-' + r.sem, '<b>' + MON[base] + '</b><small>' + r.m.slice(0, 4) + '</small>');
      ml.style.gridRow = row; ml.style.setProperty('--ri', ri); frag.appendChild(ml);

      let offA = -1, offB = -1;
      for (let i = 0; i < 35; i++) {
        const d = add(start, i), k = key(d), col = i + 3;
        const before = d < from, after = d > to;
        if ((before && r.offL) || (after && r.offR)) { offA = offA < 0 ? i : offA; offB = i; continue; }
        const o = info[k];
        const inRange = !before && !after;
        const c = el('div', 'cd s-' + r.sem + (i % 7 > 4 ? ' we' : '') + (inRange ? '' : ' blank'));
        c.style.gridRow = row; c.style.gridColumn = col; c.style.setProperty('--ri', ri);
        if (inRange) {
          where[k] = { ri: ri, col: i };
          let top = '<b class="n">' + d.getDate() + '</b>';
          if (d.getMonth() !== base) top += '<small class="mo">' + MON[d.getMonth()] + '</small>';
          if (o && o.dot) top += '<i class="dot ' + o.dot + '"></i>';
          let html = '<span class="top">' + top + '</span>';
          if (o) {
            if (o.mark.length) html += '<span class="hxs">' + o.mark.map(n => '<i class="hx"><em>' + n + '</em></i>').join('') + '</span>';
            if (o.label) html += '<span class="lb">' + o.label + '</span>';
            if (o.fill) c.classList.add(o.fill);
            c.dataset.c = Array.from(o.cats).join(' ');
            c.classList.add('has');
            c.tabIndex = 0;
          }
          c.dataset.d = k;
          if (k === today) c.classList.add('is-today');
          c.innerHTML = html;
        }
        frag.appendChild(c);
      }
      if (offA >= 0) { const s = el('div', 'off-span'); s.style.gridRow = row; s.style.gridColumn = (offA + 3) + ' / ' + (offB + 4); s.style.setProperty('--ri', ri); frag.appendChild(s); }
    });

    // semester bands (vertical label spanning its rows)
    let i = 0;
    while (i < rows.length) {
      let j = i; while (j + 1 < rows.length && rows[j + 1].sem === rows[i].sem) j++;
      const b = el('div', 'band s-' + rows[i].sem, SEM[rows[i].sem].band);
      b.style.gridRow = (i + 2) + ' / ' + (j + 3); b.style.setProperty('--ri', i); frag.appendChild(b);
      i = j + 1;
    }

    // bars: split per row, then stack in lanes from the bottom
    const segs = [];
    BARS.forEach((b, bi) => {
      const per = {};
      for (let d = dt(b[0]), e = dt(b[1]); d <= e; d = add(d, 1)) { const w = where[key(d)]; if (w) (per[w.ri] = per[w.ri] || []).push(w.col); }
      Object.keys(per).forEach((ri, n) => { const cols = per[ri]; segs.push({ ri: +ri, c1: Math.min.apply(null, cols), c2: Math.max.apply(null, cols), b: b, bi: bi, first: n === 0 }); });
    });
    const byRow = {};
    segs.forEach(s => (byRow[s.ri] = byRow[s.ri] || []).push(s));
    Object.keys(byRow).forEach(ri => {
      const lanes = [];
      byRow[ri].sort((a, b) => a.c1 - b.c1 || a.bi - b.bi).forEach(s => {
        let l = 0; while (lanes[l] !== undefined && lanes[l] >= s.c1) l++;
        lanes[l] = s.c2; s.lane = l;
        const n = s.c2 - s.c1 + 1, b = s.b;
        const a = el('div', 'bar b-' + b[3], n >= 3 ? (s.first ? b[2] : (b[4] || b[2])) : '');
        a.style.gridRow = (+ri + 2); a.style.gridColumn = (s.c1 + 3) + ' / ' + (s.c2 + 4); a.style.setProperty('--lane', l); a.style.setProperty('--ri', ri);
        a.dataset.c = b[3]; a.dataset.t = (b[5] || b[2]); a.dataset.r = range(b[0], b[1]); a.tabIndex = 0;
        a.setAttribute('aria-label', (b[5] || b[2]) + ', ' + range(b[0], b[1]));
        frag.appendChild(a);
      });
    });

    // long holiday labels (Eid breaks)
    HOLS.filter(h => h[0] !== h[1] && h[1] !== '2027-08-15').forEach(h => {
      const a = where[h[0]], z = where[h[1]]; if (!a || !z) return;
      const t = el('div', 'hl', h[2]); t.style.gridRow = a.ri + 2; t.style.gridColumn = (a.col + 3) + ' / ' + (z.col + 4); frag.appendChild(t);
    });

    grid.appendChild(frag);
    applyFocus();
    if (first) { first = false; grid.classList.add('is-in'); setTimeout(() => grid.classList.remove('is-in'), 1400); }
  }

  /* ---------------- legend highlight ---------------- */
  const picked = new Set();
  const clearBtn = $('#lgClear');
  function applyFocus() {
    grid.classList.toggle('has-focus', picked.size > 0);
    grid.querySelectorAll('[data-c]').forEach(n => {
      const hit = picked.size && n.dataset.c.split(' ').some(c => picked.has(c));
      n.classList.toggle('hit', !!hit);
    });
    document.querySelectorAll('.lg-i').forEach(b => b.setAttribute('aria-pressed', picked.has(b.dataset.f) ? 'true' : 'false'));
    clearBtn.hidden = picked.size === 0;
  }
  document.querySelectorAll('.lg-i').forEach(b => b.addEventListener('click', () => { const f = b.dataset.f; picked.has(f) ? picked.delete(f) : picked.add(f); applyFocus(); }));
  clearBtn.addEventListener('click', () => { picked.clear(); applyFocus(); });

  /* ---------------- semester switch ---------------- */
  const segBtns = document.querySelectorAll('.cal-seg [data-sem]');
  segBtns.forEach(b => b.addEventListener('click', () => {
    segBtns.forEach(x => { const on = x === b; x.classList.toggle('is-on', on); x.setAttribute('aria-pressed', on ? 'true' : 'false'); });
    render(b.dataset.sem);
  }));

  /* ---------------- tooltip ---------------- */
  function showTip(target, x, y) {
    let html;
    if (target.classList.contains('bar')) {
      html = '<h3>' + target.dataset.t + '</h3><p class="sub">' + target.dataset.r + '</p>';
    } else {
      const k = target.dataset.d, o = info[k], d = dt(k);
      if (!o) return hideTip();
      const r = ROWS.find(r => k >= r.from && k <= r.to);
      html = '<h3>' + WDL[d.getDay()] + ', ' + d.getDate() + ' ' + MONL[d.getMonth()] + ' ' + d.getFullYear() + '</h3><p class="sub">' + (r ? SEM[r.sem].name : '') + '</p><ul>' +
        o.items.map(i => '<li><i style="--ic:' + i.c + '"></i><span>' + i.t + '</span></li>').join('') + '</ul>';
    }
    tip.innerHTML = html; tip.hidden = false;
    const w = tip.offsetWidth, h = tip.offsetHeight;
    let L = x + 16, T = y + 16;
    if (L + w > innerWidth - 8) L = x - w - 16;
    if (T + h > innerHeight - 8) T = y - h - 16;
    tip.style.transform = 'translate(' + Math.max(8, L) + 'px,' + Math.max(8, T) + 'px)';
  }
  function hideTip() { tip.hidden = true; }
  const hot = n => n && n.closest && n.closest('.cd.has, .bar');
  grid.addEventListener('pointermove', e => { const t = hot(e.target); t ? showTip(t, e.clientX, e.clientY) : hideTip(); });
  grid.addEventListener('pointerleave', hideTip);
  grid.addEventListener('focusin', e => { const t = hot(e.target); if (t) { const r = t.getBoundingClientRect(); showTip(t, r.left + r.width / 2, r.top + r.height / 2); } });
  grid.addEventListener('focusout', hideTip);

  /* ---------------- toolbar ---------------- */
  const wide = window.matchMedia('(min-width: 1280px)');
  const lgBtn = $('#legendBtn');
  function syncLegend() {
    const open = wide.matches ? !document.body.classList.contains('legend-off') : document.body.classList.contains('legend-open');
    lgBtn.setAttribute('aria-expanded', open);
  }
  lgBtn.addEventListener('click', () => { document.body.classList.toggle(wide.matches ? 'legend-off' : 'legend-open'); syncLegend(); });
  wide.addEventListener('change', syncLegend);
  document.addEventListener('keydown', e => {
    if (e.key !== 'Escape') return;
    if (picked.size) { picked.clear(); applyFocus(); } else if (document.body.classList.contains('legend-open')) { document.body.classList.remove('legend-open'); syncLegend(); }
  });
  $('#printBtn').addEventListener('click', () => window.print());
  const fs = $('#fsBtn');
  if (!document.documentElement.requestFullscreen) fs.hidden = true;
  fs.addEventListener('click', () => { document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen(); });
  document.addEventListener('fullscreenchange', () => { fs.firstElementChild.className = document.fullscreenElement ? 'fas fa-compress' : 'fas fa-expand'; });

  // keep the mobile legend drawer just under the header, whatever height the header wraps to
  const head = $('.cal-head');
  const fit = () => document.documentElement.style.setProperty('--head-h', head.offsetHeight + 'px');
  window.addEventListener('resize', fit); fit();

  render('all');
  syncLegend();
})();
