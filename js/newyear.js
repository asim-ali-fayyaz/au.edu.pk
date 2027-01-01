/* New Year greeting: shows "Happy New Year 2027 from Air University" with fireworks.
   - Appears only on 1 January 2027 (the visitor's local date), once per browser session.
   - Preview any day by opening the page with ?newyear=1
   - Builds its own markup, so index.html only needs the comment-marked link and script tags.
   Temporary file. To remove the greeting: delete newyear.js, newyear-fireworks.js, newyear.css
   and the three tags marked "NEW YEAR" in index.html. */
(function () {
  'use strict';

  var now = new Date();
  var isToday = now.getFullYear() === 2027 && now.getMonth() === 0 && now.getDate() === 1;
  var forced = /[?&]newyear=1(&|$)/.test(location.search);
  var seen = false;
  try { seen = sessionStorage.getItem('au-newyear-2027') === '1'; } catch (e) { }
  if (!(isToday || forced) || (seen && !forced)) return;

  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var root, timer, prevFocus;

  function build() {
    root = document.createElement('div');
    root.className = 'ny';
    root.setAttribute('role', 'dialog');
    root.setAttribute('aria-modal', 'true');
    root.setAttribute('aria-labelledby', 'nyTitle');
    root.innerHTML =
      '<canvas class="ny-canvas" aria-hidden="true"></canvas>' +
      '<div class="ny-card">' +
      '<img class="ny-logo" src="images/logo-golden.png" alt="" width="300" height="246">' +
      '<p class="ny-small">Air University wishes you a</p>' +
      '<h2 class="ny-title" id="nyTitle"><span>Happy New Year</span><strong>2027</strong></h2>' +
      '<p class="ny-from">from Air University</p>' +
      '<p class="ny-wish">May the year ahead bring learning, discovery and success to every student, teacher and friend of our university.</p>' +
      '<button type="button" class="ny-btn">Continue to the website</button>' +
      '</div>';
    document.body.appendChild(root);
    document.body.classList.add('ny-lock');
    prevFocus = document.activeElement;
    root.querySelector('.ny-btn').addEventListener('click', close);
    document.addEventListener('keydown', onKey);
    root.querySelector('.ny-btn').focus();
    requestAnimationFrame(function () { root.classList.add('is-in'); });
    if (!reduce && window.AUFireworks) window.AUFireworks.start(root.querySelector('.ny-canvas'));
    timer = setTimeout(close, 14000);
    try { sessionStorage.setItem('au-newyear-2027', '1'); } catch (e) { }
  }

  function onKey(e) { if (e.key === 'Escape') close(); }

  function close() {
    clearTimeout(timer);
    document.removeEventListener('keydown', onKey);
    root.classList.remove('is-in');
    root.classList.add('is-out');
    setTimeout(function () {
      if (window.AUFireworks) window.AUFireworks.stop();
      root.remove();
      document.body.classList.remove('ny-lock');
      if (prevFocus && prevFocus.focus) prevFocus.focus();
    }, 700);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', build); else build();
})();
