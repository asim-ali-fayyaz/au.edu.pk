/* Department of Computer Science page: sticky pills, scroll-spy, parallax, expandable messages, group details, board search. */
(function () {
  'use strict';
  const nav = document.querySelector('.navbar-au');
  const pills = [...document.querySelectorAll('.cs-pill')];
  const secs = pills.map(p => document.getElementById(p.dataset.sec)).filter(Boolean);
  const bar = document.getElementById('csSubnav');
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* pills sit right under the site header, and at the top while the header is hidden */
  function syncTop() {
    if (!nav) return;
    document.body.style.setProperty('--cs-top', (nav.classList.contains('is-hidden') ? 0 : nav.offsetHeight) + 'px');
  }
  if (nav && 'MutationObserver' in window) new MutationObserver(syncTop).observe(nav, { attributes: true, attributeFilter: ['class'] });
  window.addEventListener('resize', syncTop);
  syncTop();

  pills.forEach(p => p.addEventListener('click', e => {
    const t = document.getElementById(p.dataset.sec);
    if (!t) return;
    e.preventDefault();
    window.scrollTo({ top: t.getBoundingClientRect().top + window.scrollY - (bar ? bar.offsetHeight : 0) - 12, behavior: 'smooth' });
    history.replaceState(null, '', '#' + p.dataset.sec);
  }));

  function spy() {
    const line = (bar ? bar.offsetHeight : 0) + 140;
    let cur = null;
    secs.forEach(s => { if (s.getBoundingClientRect().top <= line) cur = s; });
    pills.forEach(p => {
      const on = !!cur && p.dataset.sec === cur.id;
      p.classList.toggle('is-active', on);
      if (on) { p.setAttribute('aria-current', 'true'); const box = p.parentElement; if (box.scrollWidth > box.clientWidth) box.scrollTo({ left: p.offsetLeft - 20, behavior: 'smooth' }); } else p.removeAttribute('aria-current');
    });
  }

  /* ---- parallax: carousel photos, decorative rings and dots in every section, photos inside tiles ---- */
  document.querySelectorAll('.cs-sec').forEach(s => {
    ['ring', 'dots'].forEach(k => { const d = document.createElement('div'); d.className = 'cs-px cs-px-' + k; d.dataset.px = k; d.setAttribute('aria-hidden', 'true'); s.prepend(d); });
  });
  const hero = document.querySelector('.cs-hero');
  const slides = [...document.querySelectorAll('.cs-slide')];
  const layers = [...document.querySelectorAll('.cs-px')];
  const tiles = [...document.querySelectorAll('.cs-img')];
  const vh = () => window.innerHeight;
  function parallax() {
    const H = vh();
    if (hero) {
      const y = Math.min(window.scrollY, hero.offsetHeight) * 0.28;
      slides.forEach(i => { if (i.isConnected) i.style.transform = 'translate3d(0,' + y + 'px,0)'; });
    }
    layers.forEach(l => {
      const r = l.parentElement.getBoundingClientRect();
      if (r.bottom < -100 || r.top > H + 100) return;
      const p = (r.top + r.height / 2 - H / 2) / H;
      l.style.transform = 'translate3d(0,' + (l.dataset.px === 'ring' ? p * -90 : p * 60) + 'px,0)';
    });
    tiles.forEach(i => {
      if (!i.isConnected) return;
      const r = i.parentElement.getBoundingClientRect();
      if (r.bottom < 0 || r.top > H) return;
      const p = (r.top + r.height / 2 - H / 2) / H;
      i.style.transform = 'translate3d(0,' + (p * -26) + 'px,0)';
    });
  }
  let tick = false;
  function onScroll() { if (tick) return; tick = true; requestAnimationFrame(() => { spy(); if (!reduce) parallax(); tick = false; }); }
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll);
  window.addEventListener('load', onScroll);
  spy(); if (!reduce) parallax();

  /* ---- messages: short text with "... more"; more shows the full message and the contact details ---- */
  document.querySelectorAll('[data-expand]').forEach(box => {
    const key = box.dataset.expand, short = box.querySelector('.cs-short'), full = box.querySelector('.cs-full');
    const reveal = document.querySelector('[data-reveal="' + key + '"]');
    const set = open => {
      short.hidden = open; full.hidden = !open; if (reveal) reveal.hidden = !open;
      box.querySelectorAll('button').forEach(b => b.setAttribute('aria-expanded', open ? 'true' : 'false'));
      if (!open) box.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
      onScroll();
    };
    box.querySelector('.cs-moretxt').addEventListener('click', () => set(true));
    box.querySelector('.cs-lesstxt').addEventListener('click', () => set(false));
  });

  /* ---- research group details ---- */
  const gm = document.getElementById('groupModal');
  if (gm) gm.addEventListener('show.bs.modal', e => {
    const d = e.relatedTarget && e.relatedTarget.dataset; if (!d) return;
    document.getElementById('groupTitle').textContent = d.title;
    document.getElementById('groupDesc').textContent = d.desc;
    document.getElementById('groupHead').textContent = d.head;
    const ul = document.getElementById('groupMembers'); ul.innerHTML = '';
    d.members.split('|').forEach(m => { const li = document.createElement('li'); li.textContent = m; ul.appendChild(li); });
  });


  /* ---- program details modal with quick-switch pills ---- */
  const PROGRAMS = {
 "bscs-m": {
  "short": "BSCS Morning",
  "level": "Bachelor",
  "title": "Bachelor of Science in Computer Sciences (BSCS - Morning)",
  "overview": "BS program is fully accredited with HEC/NCEAC. Curriculum is also fully aligned with NCEAC guidelines and HEC undergraduate policy.",
  "duration": "4 Years (8 Semesters)",
  "eligibility": [
   "As per AU admission rules which is fully aligned with NCEAC guidelines."
  ],
  "pos": [
   {
    "c": "PO 1",
    "t": "Computing knowledge, skills, and creativity",
    "d": "Demonstrate computing knowledge and skills with a strong focus on innovation, entrepreneurship and life-long learning."
   },
   {
    "c": "PO 2",
    "t": "Ethics and social responsibility",
    "d": "Have ethical and moral values along with a keen sense of social responsibility."
   },
   {
    "c": "PO 3",
    "t": "Communication and Leadership Skills",
    "d": "Have effective communication skills required in the computing profession, as a team player or a leader for industry and society."
   }
  ],
  "gas": [
   {
    "c": "GA 1",
    "t": "Academic Education",
    "d": "Prepare graduates having educational depth and breadth knowledge and prepare Computing professionals."
   },
   {
    "c": "GA 2",
    "t": "Knowledge for Solving Computing Problems",
    "d": "Apply knowledge of computing fundamentals, knowledge of a computing specialization, and mathematics, science, and domain knowledge appropriate for the computing specialization to the abstraction and conceptualization of computing models from defined problems and requirements."
   },
   {
    "c": "GA 3",
    "t": "Problem Analysis",
    "d": "Identify, formulate, research literature, and solve complex computing problems reaching substantiated conclusions using fundamental principles of mathematics, computing sciences, and relevant domain disciplines."
   },
   {
    "c": "GA 4",
    "t": "Design/ Development of Solutions",
    "d": "Design and evaluate solutions for complex computing problems, and design and evaluate systems, components, or processes that meet specified needs with appropriate consideration for public health and safety, cultural, societal, and environmental considerations"
   },
   {
    "c": "GA 5",
    "t": "Modern Tool Usage",
    "d": "Create, select, adapt, and apply appropriate techniques, resources, and modern computing tools to complex computing activities, with an understanding of the limitations."
   },
   {
    "c": "GA 6",
    "t": "Individual and Teamwork",
    "d": "Function effectively as an individual and as a member or leader in diverse teams and in multi-disciplinary settings. An ability to apply reasoning informed by contextual knowledge to assess societal, health, safety, legal and cultural issues and the consequent responsibilities relevant to professional engineering practice and solution to complex engineering problems."
   },
   {
    "c": "GA 7",
    "t": "Communication",
    "d": "Communicate effectively with the computing community and with society at large about complex computing activities by being able to comprehend and write effective reports, design documentation, make effective presentations, and give and understand clear instructions."
   },
   {
    "c": "GA 8",
    "t": "Computing Professionalism and Society",
    "d": "Understand and assess societal, health, safety, legal, and cultural issues within local and global contexts, and the consequential responsibilities relevant to professional computing practice."
   },
   {
    "c": "GA 9",
    "t": "Ethics",
    "d": "Understand and commit to professional ethics, responsibilities, and norms of professional computing practice."
   },
   {
    "c": "GA 10",
    "t": "Life-long Learning",
    "d": "Recognize the need, and have the ability, to engage in independent learning for continual development as a computing professional."
   }
  ],
  "coursesTitle": null,
  "courses": []
 },
 "bscs-a": {
  "short": "BSCS Afternoon",
  "level": "Bachelor",
  "title": "Bachelor of Science in Computer Sciences (BSCS - Afternoon)",
  "pending": true,
  "pos": [],
  "gas": []
 },
 "bsit": {
  "short": "BSIT",
  "level": "Bachelor",
  "title": "Bachelor of Science in Information Technology (BSIT)",
  "overview": "The basic intention of an academic Program in Computer Science is to develop the student’s critical professional thinking and intuition. The curriculum must be structured to provide a balanced mixture of theory and practical experiences at foundation and advance levels to make the graduate capable of sound professional decisions.",
  "duration": "4 Years (8 Semesters)",
  "eligibility": [
   "As per AU admission rules which is fully aligned with NCEAC guidelines."
  ],
  "pos": [
   {
    "c": "PO 1",
    "t": "Computing knowledge, skills, and creativity",
    "d": "Demonstrate computing knowledge and skills with a strong focus on innovation, entrepreneurship and life-long learning."
   },
   {
    "c": "PO 2",
    "t": "Ethics and social responsibility",
    "d": "Have ethical and moral values along with a keen sense of social responsibility."
   },
   {
    "c": "PO 3",
    "t": "Communication and Leadership Skills",
    "d": "Have effective communication skills required in the computing profession, as a team player or a leader for industry and society."
   }
  ],
  "gas": [
   {
    "c": "GA 1",
    "t": "Academic Education",
    "d": "Prepare graduates having educational depth and breadth knowledge and prepare Computing professionals."
   },
   {
    "c": "GA 2",
    "t": "Knowledge for Solving Computing Problems",
    "d": "Apply knowledge of computing fundamentals, knowledge of a computing specialization, and mathematics, science, and domain knowledge appropriate for the computing specialization to the abstraction and conceptualization of computing models from defined problems and requirements."
   },
   {
    "c": "GA 3",
    "t": "Problem Analysis",
    "d": "Identify, formulate, research literature, and solve complex computing problems reaching substantiated conclusions using fundamental principles of mathematics, computing sciences, and relevant domain disciplines."
   },
   {
    "c": "GA 4",
    "t": "Design/ Development of Solutions",
    "d": "Design and evaluate solutions for complex computing problems, and design and evaluate systems, components, or processes that meet specified needs with appropriate consideration for public health and safety, cultural, societal, and environmental considerations"
   },
   {
    "c": "GA 5",
    "t": "Modern Tool Usage",
    "d": "Create, select, adapt, and apply appropriate techniques, resources, and modern computing tools to complex computing activities, with an understanding of the limitations."
   },
   {
    "c": "GA 6",
    "t": "Individual and Teamwork",
    "d": "Function effectively as an individual and as a member or leader in diverse teams and in multi-disciplinary settings. An ability to apply reasoning informed by contextual knowledge to assess societal, health, safety, legal and cultural issues and the consequent responsibilities relevant to professional engineering practice and solution to complex engineering problems."
   },
   {
    "c": "GA 7",
    "t": "Communication",
    "d": "Communicate effectively with the computing community and with society at large about complex computing activities by being able to comprehend and write effective reports, design documentation, make effective presentations, and give and understand clear instructions."
   },
   {
    "c": "GA 8",
    "t": "Computing Professionalism and Society",
    "d": "Understand and assess societal, health, safety, legal, and cultural issues within local and global contexts, and the consequential responsibilities relevant to professional computing practice."
   },
   {
    "c": "GA 9",
    "t": "Ethics",
    "d": "Understand and commit to professional ethics, responsibilities, and norms of professional computing practice."
   },
   {
    "c": "GA 10",
    "t": "Life-long Learning",
    "d": "Recognize the need, and have the ability, to engage in independent learning for continual development as a computing professional."
   }
  ],
  "courses": []
 },
 "bsbit": {
  "short": "BSBIT",
  "level": "Bachelor",
  "title": "Bachelor of Bioinformatics (BSBIT)",
  "overview": "The basic intention of an academic Program in Computer Science is to develop the student’s critical professional thinking and intuition. The curriculum must be structured to provide a balanced mixture of theory and practical experiences at foundation and advance levels to make the graduate capable of sound professional decisions.",
  "duration": "4 Years (8 Semesters)",
  "eligibility": [
   "As per AU admission rules which is fully aligned with NCEAC guidelines."
  ],
  "pos": [
   {
    "c": "PO 1",
    "t": "Computing knowledge, skills, and creativity",
    "d": "Demonstrate computing knowledge and skills with a strong focus on innovation, entrepreneurship and life-long learning."
   },
   {
    "c": "PO 2",
    "t": "Ethics and social responsibility",
    "d": "Have ethical and moral values along with a keen sense of social responsibility."
   },
   {
    "c": "PO 3",
    "t": "Communication and Leadership Skills",
    "d": "Have effective communication skills required in the computing profession, as a team player or a leader for industry and society."
   }
  ],
  "gas": [
   {
    "c": "GA 1",
    "t": "Academic Education",
    "d": "Prepare graduates having educational depth and breadth knowledge and prepare Computing professionals."
   },
   {
    "c": "GA 2",
    "t": "Knowledge for Solving Computing Problems",
    "d": "Apply knowledge of computing fundamentals, knowledge of a computing specialization, and mathematics, science, and domain knowledge appropriate for the computing specialization to the abstraction and conceptualization of computing models from defined problems and requirements."
   },
   {
    "c": "GA 3",
    "t": "Problem Analysis",
    "d": "Identify, formulate, research literature, and solve complex computing problems reaching substantiated conclusions using fundamental principles of mathematics, computing sciences, and relevant domain disciplines."
   },
   {
    "c": "GA 4",
    "t": "Design/ Development of Solutions",
    "d": "Design and evaluate solutions for complex computing problems, and design and evaluate systems, components, or processes that meet specified needs with appropriate consideration for public health and safety, cultural, societal, and environmental considerations"
   },
   {
    "c": "GA 5",
    "t": "Modern Tool Usage",
    "d": "Create, select, adapt, and apply appropriate techniques, resources, and modern computing tools to complex computing activities, with an understanding of the limitations."
   },
   {
    "c": "GA 6",
    "t": "Individual and Teamwork",
    "d": "Function effectively as an individual and as a member or leader in diverse teams and in multi-disciplinary settings. An ability to apply reasoning informed by contextual knowledge to assess societal, health, safety, legal and cultural issues and the consequent responsibilities relevant to professional engineering practice and solution to complex engineering problems."
   },
   {
    "c": "GA 7",
    "t": "Communication",
    "d": "Communicate effectively with the computing community and with society at large about complex computing activities by being able to comprehend and write effective reports, design documentation, make effective presentations, and give and understand clear instructions."
   },
   {
    "c": "GA 8",
    "t": "Computing Professionalism and Society",
    "d": "Understand and assess societal, health, safety, legal, and cultural issues within local and global contexts, and the consequential responsibilities relevant to professional computing practice."
   },
   {
    "c": "GA 9",
    "t": "Ethics",
    "d": "Understand and commit to professional ethics, responsibilities, and norms of professional computing practice."
   },
   {
    "c": "GA 10",
    "t": "Life-long Learning",
    "d": "Recognize the need, and have the ability, to engage in independent learning for continual development as a computing professional."
   }
  ],
  "courses": []
 },
 "mscs": {
  "short": "MSCS Evening",
  "level": "Master",
  "title": "Master of Science in Computer Sciences (MSCS Evening)",
  "overview": "The Master of Science in Computer Science program provides students the opportunity to combine a sound foundation in Computer Science with concentrated knowledge in the latest developments in particular areas. The program provides preparation in the advanced principles and processes of computation and training in applying these principles in application areas in industry, science, government, and business. The program emphasizes on course work along with practical assignments and research project.",
  "duration": "2 Years",
  "eligibility": [
   "16 years education with minimum 130 Credit Hrs in relevant subject (Computer Science, Computer Engineering, Software Engineering or Information Technology.)",
   "At least 50% marks or 2.00/4.00 CGPA",
   "AU-GAT(Gen) at least 60% score OR NTS-GAT-C(Gen) at least 50% score or GRE (general) with minimum of 151 score in Quantitative Reasoning, 145 in Verbal Reasoning, and 3.5/6.0 in analytical writing.",
   "Final interview"
  ],
  "pos": [],
  "gas": [],
  "coursesTitle": "The following core courses are to be completed before entering the MS (CS) program.",
  "courses": [
   "Analysis of Algorithms",
   "Assembly Lang. / Computer Architecture",
   "Computer Networks",
   "Computer Programming",
   "Data Structures",
   "Database Systems",
   "Operating Systems",
   "Software Engineering",
   "Theory of Automata"
  ]
 },
 "phd": {
  "short": "PhD CS Evening",
  "level": "PhD",
  "title": "PhD Computer Science (PhD CS Evening)",
  "overview": "The PhD in Computer Science program provides students the opportunity to combine a sound foundation in Computer Science with concentrated knowledge in the latest developments in particular areas. The program provides preparation in the advanced principles and processes of computation and training in applying these principles in application areas in industry, science, government, and business. The program emphasizes on course work along with practical assignments and research project.",
  "duration": "3 Years",
  "eligibility": [
   "18 years M/Mphil degree in computer science or relevant field with minimum CGPA 3.0 At least 60% score in GRE/NTS GAT (subject) or equivalent Air University Test with at least 70 % score.",
   "GRE (general) with minimum 300 score (155 in Quantitative Reasoning, 145 in Verbal Reasoning, and 3.5/6.0 in analytical writing).",
   "Final interview"
  ],
  "pos": [],
  "gas": [],
  "coursesTitle": "The following Elective courses are to be completed before entering the PhD (CS) program.",
  "courses": [
   "Analysis of Algorithms",
   "Assembly Lang. / Computer Architecture",
   "Computer Networks",
   "Computer Programming",
   "Data Structures",
   "Database Systems",
   "Operating Systems",
   "Software Engineering",
   "Theory of Automata"
  ]
 }
};
  const pm = document.getElementById('progModal');
  if (pm) {
    const pills = document.getElementById('progPills'), body = document.getElementById('progBody');
    const el = (tag, cls, txt) => { const n = document.createElement(tag); if (cls) n.className = cls; if (txt != null) n.textContent = txt; return n; };
    Object.keys(PROGRAMS).forEach(k => {
      const b = el('button', 'cs-ppill', PROGRAMS[k].short); b.type = 'button'; b.dataset.k = k; b.setAttribute('role', 'tab');
      b.addEventListener('click', () => render(k)); pills.appendChild(b);
    });
    function list(items, cls) { const ul = el('ul', cls); items.forEach(t => ul.appendChild(el('li', null, t))); return ul; }
    function block(title, node) { const s = el('section', 'cs-pblock'); s.appendChild(el('h3', null, title)); s.appendChild(node); return s; }
    function render(k) {
      const p = PROGRAMS[k];
      document.getElementById('progTitle').textContent = p.title;
      document.getElementById('progLevel').textContent = p.level + ' program';
      pills.querySelectorAll('.cs-ppill').forEach(b => { const on = b.dataset.k === k; b.classList.toggle('is-active', on); b.setAttribute('aria-selected', on ? 'true' : 'false'); if (on && pills.scrollWidth > pills.clientWidth) pills.scrollTo({ left: b.offsetLeft - 20, behavior: 'smooth' }); });
      body.innerHTML = ''; body.scrollTop = 0;
      if (p.pending) { body.appendChild(el('p', 'cs-pnote', 'Details for this program will be added here.')); return; }
      body.appendChild(el('p', 'cs-pover', p.overview));
      const facts = el('div', 'cs-pfacts');
      [['Duration', p.duration], ['Level', p.level], ['Offered by', 'Department of Computer Science']].forEach(f => { const d = el('div'); d.appendChild(el('span', null, f[0])); d.appendChild(el('b', null, f[1])); facts.appendChild(d); });
      body.appendChild(facts);
      body.appendChild(block('Eligibility Criteria', list(p.eligibility, 'cs-ptick')));
      if (p.coursesTitle) { const w = el('div'); w.appendChild(el('p', 'cs-pnote2', p.coursesTitle)); w.appendChild(list(p.courses, 'cs-pchips')); body.appendChild(block('Prerequisite Courses', w)); }
      if (p.pos.length) { const g = el('div', 'cs-pgrid3'); p.pos.forEach(o => { const c = el('article', 'cs-pcard'); c.appendChild(el('b', null, o.c)); c.appendChild(el('h4', null, o.t)); c.appendChild(el('p', null, o.d)); g.appendChild(c); }); body.appendChild(block('Program Objectives (POs)', g)); }
      if (p.gas.length) { const g = el('div', 'cs-pgas'); p.gas.forEach(o => { const c = el('article', 'cs-pga'); c.appendChild(el('b', null, o.c)); const d = el('div'); d.appendChild(el('h4', null, o.t)); d.appendChild(el('p', null, o.d)); c.appendChild(d); g.appendChild(c); }); body.appendChild(block('Graduate Attributes (GAs)', g)); }
    }
    pm.addEventListener('show.bs.modal', e => { const k = e.relatedTarget && e.relatedTarget.dataset.prog; render(k && PROGRAMS[k] ? k : 'bscs-m'); });
  }
})();