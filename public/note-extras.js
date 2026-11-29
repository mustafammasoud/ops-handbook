/* Note extras shared by sticky notes (docs pages) and the My Study notebook board.
   Highlights live inside the note text as invisible zero-width markers, so a note stays plain text
   (copy/search/backup keep working). A mirror layer behind the textarea paints the colors. */
(function () {
  var OPEN = '\u2063', CLOSE = '\u2064', IDX = ['\u200B', '\u200C', '\u200D', '\u2060', '\u2061'];
  var COLORS = [['Yellow', '#b8941f'], ['Pink', '#c0427f'], ['Green', '#2f9e5b'], ['Blue', '#3a7bd5'], ['Orange', '#d9731f']];
  var RE = /\u2063([\u200B\u200C\u200D\u2060\u2061])([\s\S]*?)\u2064/g;
  var ZW = /[\u2063\u2064\u200B\u200C\u200D\u2060\u2061]/g;
  function esc(s) { return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
  function strip(s) { return (s || '').replace(RE, '$2').replace(ZW, ''); }
  function html(s) {
    var out = '', last = 0, m; RE.lastIndex = 0;
    while ((m = RE.exec(s))) { out += esc(s.slice(last, m.index)) + '<mark class="nxm' + IDX.indexOf(m[1]) + '">' + esc(m[2]) + '</mark>'; last = m.index + m[0].length; }
    out += esc(s.slice(last)); return out.replace(ZW, '') + '\u200b';
  }
  function clean(s) { // drop orphan markers
    var out = '', open = false, i, c;
    for (i = 0; i < s.length; i++) {
      c = s[i];
      if (c == OPEN) { if (open) continue; if (IDX.indexOf(s[i + 1]) < 0 || s.indexOf(CLOSE, i + 2) < 0) continue; open = true; out += c; }
      else if (c == CLOSE) { if (!open) continue; open = false; out += c; }
      else out += c;
    }
    return open ? out.replace(/\u2063[\u200B\u200C\u200D\u2060\u2061]([^\u2064]*)$/, '$1') : out;
  }
  function md(title, body) {
    var t = (title || '').trim(), b = (body || '').replace(RE, function (a, k, x) { return k == IDX[0] ? '==' + x + '==' : x; }).replace(ZW, '');
    return (t ? '# ' + t + '\n\n' : '') + b.replace(/\s+$/, '') + '\n';
  }
  function download(name, text) {
    var a = document.createElement('a'), u = URL.createObjectURL(new Blob([text], { type: 'text/markdown' }));
    a.href = u; a.download = (name || 'note').replace(/[\\/:*?"<>|]+/g, '').trim().slice(0, 60) + '.md'; document.body.appendChild(a); a.click();
    setTimeout(function () { a.remove(); URL.revokeObjectURL(u); }, 500);
  }
  function copy(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) return navigator.clipboard.writeText(text).catch(fb);
    fb();
    function fb() { var t = document.createElement('textarea'); t.value = text; document.body.appendChild(t); t.select(); try { document.execCommand('copy'); } catch (e) {} t.remove(); }
  }
  var AL = ['auto', 'left', 'center', 'right'], ALN = { auto: 'Auto', left: 'Left', center: 'Center', right: 'Right' };
  function applyAlign(el, v) { el.style.textAlign = v == 'left' || v == 'center' || v == 'right' ? v : ''; }

  // ---- floating color bar -------------------------------------------------
  var bar, cur = null, px = 0, py = 0;
  function mkBar() {
    bar = document.createElement('div'); bar.className = 'nx-bar'; bar.hidden = true; bar.setAttribute('role', 'toolbar'); bar.setAttribute('aria-label', 'Highlight');
    COLORS.forEach(function (c, i) { var b = document.createElement('button'); b.type = 'button'; b.dataset.i = i; b.title = 'Highlight ' + c[0]; b.setAttribute('aria-label', 'Highlight ' + c[0]); b.style.background = c[1]; bar.appendChild(b); });
    var x = document.createElement('button'); x.type = 'button'; x.dataset.i = 'x'; x.className = 'nx-clear'; x.textContent = 'Clear'; x.title = 'Remove highlight'; bar.appendChild(x);
    bar.addEventListener('mousedown', function (e) { e.preventDefault(); });
    bar.addEventListener('pointerdown', function (e) { e.preventDefault(); });
    bar.addEventListener('click', function (e) { var b = e.target.closest('button'); if (b && cur) apply(cur, b.dataset.i); });
    document.body.appendChild(bar);
  }
  function apply(ta, i) {
    var s = ta.selectionStart, e = ta.selectionEnd; if (s == e) return;
    var v = ta.value, seg = v.slice(s, e).replace(RE, '$2').replace(ZW, '');
    if (i != 'x') seg = OPEN + IDX[+i] + seg + CLOSE;
    ta.focus(); ta.setSelectionRange(s, e);
    var ok = false; try { ok = document.execCommand('insertText', false, seg); } catch (er) {}
    if (!ok || ta.value === v) { ta.value = v.slice(0, s) + seg + v.slice(e); ta.dispatchEvent(new Event('input', { bubbles: true })); }
    var c = clean(ta.value);
    if (c !== ta.value) { ta.value = c; ta.dispatchEvent(new Event('input', { bubbles: true })); }
    ta.setSelectionRange(Math.min(s + (i == 'x' ? 0 : 2), ta.value.length), Math.min(s + seg.length - (i == 'x' ? 0 : 1), ta.value.length));
    ta.__nx && ta.__nx();
    hide();
  }
  function hide() { if (bar) bar.hidden = true; cur = null; }
  function check() {
    var a = document.activeElement;
    // The "..." menu has its own highlight row: never show both at once.
    if (document.querySelector('.sn-more[aria-expanded="true"], .nmore[aria-expanded="true"]')) { if (bar && !bar.hidden) hide(); return; }
    if (a && a.classList && a.classList.contains('nx-ta') && a.selectionStart != a.selectionEnd) {
      if (!bar) mkBar();
      cur = a; bar.hidden = false;
      var r = a.getBoundingClientRect(), w = bar.offsetWidth, h = bar.offsetHeight;
      var x = px && px >= r.left - 40 && px <= r.right + 40 ? px : r.left + 60, y = py && py >= r.top - 40 && py <= r.bottom + 40 ? py : r.top + 20;
      bar.style.left = Math.max(6, Math.min(innerWidth - w - 6, x - w / 2)) + 'px';
      bar.style.top = Math.max(6, Math.min(innerHeight - h - 6, y - h - 18)) + 'px';
    } else if (bar && !bar.hidden) hide();
  }
  var tick = function (e) { if (e && e.clientX != null) { px = e.clientX; py = e.clientY; } setTimeout(check, 0); };
  ['mouseup', 'pointerup', 'dblclick', 'keyup', 'select'].forEach(function (n) { document.addEventListener(n, tick, true); });
  document.addEventListener('selectionchange', function () { if (bar && !bar.hidden) setTimeout(check, 0); });
  document.addEventListener('mousedown', function (e) { if (bar && !bar.hidden && !bar.contains(e.target) && !(e.target.classList && e.target.classList.contains('nx-ta'))) hide(); }, true);
  addEventListener('scroll', function () { if (bar && !bar.hidden) hide(); }, true);

  // ---- mirror layer ---------------------------------------------------------
  function attach(ta) {
    if (ta.__nx) return; ta.classList.add('nx-ta');
    var m = document.createElement('div'); m.className = 'nx-mirror'; m.setAttribute('aria-hidden', 'true');
    var inner = document.createElement('div'); inner.className = 'nx-in'; m.appendChild(inner);
    ta.parentNode.insertBefore(m, ta);
    var sync = function () {
      var cs = getComputedStyle(ta);
      m.style.left = (ta.offsetLeft + ta.clientLeft) + 'px'; m.style.top = (ta.offsetTop + ta.clientTop) + 'px';
      m.style.width = ta.clientWidth + 'px'; m.style.height = ta.clientHeight + 'px';
      ['fontFamily', 'fontSize', 'fontWeight', 'lineHeight', 'letterSpacing', 'textAlign', 'paddingTop', 'paddingRight', 'paddingBottom', 'paddingLeft', 'direction'].forEach(function (k) { inner.style[k] = cs[k]; });
      inner.innerHTML = html(ta.value); inner.style.transform = 'translateY(' + (-ta.scrollTop) + 'px)';
    };
    ta.__nx = sync;
    ta.addEventListener('input', function () { requestAnimationFrame(sync); });
    ta.addEventListener('scroll', function () { inner.style.transform = 'translateY(' + (-ta.scrollTop) + 'px)'; });
    if (window.ResizeObserver) new ResizeObserver(function () { sync(); }).observe(ta);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(sync);
    requestAnimationFrame(function () { sync(); setTimeout(sync, 150); });
  }
  // Width of the longest line, measured without touching the textarea (changing its wrap attribute wipes Ctrl+Z in Firefox).
  var meas;
  function textW(e) {
    if (!meas) { meas = document.createElement('div'); meas.style.cssText = 'position:absolute;left:-9999px;top:0;visibility:hidden;white-space:pre;pointer-events:none'; document.body.appendChild(meas); }
    var cs = getComputedStyle(e);
    ['fontFamily', 'fontSize', 'fontWeight', 'letterSpacing', 'paddingLeft', 'paddingRight'].forEach(function (k) { meas.style[k] = cs[k]; });
    meas.textContent = strip(e.value) + '\u200b'; return meas.offsetWidth;
  }
  function oneLine(e, on) { e.style.whiteSpace = on ? 'pre' : 'pre-wrap'; e.style.overflowWrap = on ? 'normal' : 'anywhere'; }

  // ---- "..." more-options menu (one open at a time; closes on outside press, Esc, or when the note is rebuilt) ----
  var openM = null;
  function closeMenu() {
    if (!openM) return;
    openM.menu.classList.remove('open'); openM.btn.setAttribute('aria-expanded', 'false');
    openM.note.style.zIndex = openM.z; openM.menu.style.top = ''; openM.menu.style.left = ''; openM.menu.style.right = '';
    openM.menu.querySelectorAll('.nx-colors.open').forEach(function (c) { c.classList.remove('open'); });
    openM = null;
  }
  function moreMenu(note, btn, menu) {
    btn.addEventListener('click', function (e) {
      e.stopPropagation();
      if (openM && openM.menu === menu) return closeMenu();
      closeMenu();
      openM = { note: note, btn: btn, menu: menu, z: note.style.zIndex };
      note.style.zIndex = 60; menu.classList.add('open'); btn.setAttribute('aria-expanded', 'true'); hide();
      var r = menu.getBoundingClientRect(), dy = 0, dx = 0;
      if (r.bottom > innerHeight - 8) dy = innerHeight - 8 - r.bottom;
      if (r.top + dy < 8) dy = 8 - r.top;
      if (r.left < 8) dx = 8 - r.left; else if (r.right > innerWidth - 8) dx = innerWidth - 8 - r.right;
      if (dy || dx) { menu.style.top = (menu.offsetTop + dy) + 'px'; menu.style.right = 'auto'; menu.style.left = (menu.offsetLeft + dx) + 'px'; }
    });
    menu.addEventListener('pointerdown', function (e) { e.stopPropagation(); });
  }
  // The color row shows only the current color; pressing it opens all colors (returns true when it only opened/closed the row).
  function colorToggle(btn) {
    var row = btn.parentNode;
    if (!row.classList.contains('open')) { row.classList.add('open'); return true; }
    return false;
  }
  document.addEventListener('pointerdown', function (e) { if (openM && !openM.menu.contains(e.target) && !openM.btn.contains(e.target)) closeMenu(); }, true);
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && openM) { var b = openM.btn; closeMenu(); b.focus(); } }, true);
  addEventListener('resize', closeMenu);
  // "..." menu list: Align (Auto, Left, Center, Right) and Highlight selected text. Replaces the old cycle button.
  function menuExtras(alb, ta, getAl, setAl) {
    var box = document.createElement('div'); box.className = 'nx-mx';
    var r1 = document.createElement('div'); r1.className = 'nx-mr';
    var l1 = document.createElement('span'); l1.textContent = 'Align'; r1.appendChild(l1);
    var seg = document.createElement('div'); seg.className = 'nx-seg';
    AL.forEach(function (v) { var b = document.createElement('button'); b.type = 'button'; b.dataset.v = v; b.textContent = ALN[v]; b.addEventListener('click', function () { setAl(v); sync(); }); seg.appendChild(b); });
    r1.appendChild(seg);
    var r2 = document.createElement('div'); r2.className = 'nx-mr';
    var l2 = document.createElement('span'); l2.textContent = 'Highlight selected text'; r2.appendChild(l2);
    var dots = document.createElement('div'); dots.className = 'nx-dots';
    COLORS.forEach(function (c, i) { var b = document.createElement('button'); b.type = 'button'; b.className = 'nx-hd'; b.style.background = c[1]; b.title = 'Highlight ' + c[0]; b.setAttribute('aria-label', 'Highlight ' + c[0]); b.addEventListener('click', function () { apply(ta, i); }); dots.appendChild(b); });
    var x = document.createElement('button'); x.type = 'button'; x.className = 'nx-hx'; x.textContent = 'Clear'; x.addEventListener('click', function () { apply(ta, 'x'); }); dots.appendChild(x);
    r2.appendChild(dots);
    [r1, r2].forEach(function (r) { r.addEventListener('mousedown', function (e) { e.preventDefault(); }); });
    box.appendChild(r1); box.appendChild(r2);
    alb.style.display = 'none'; alb.parentNode.insertBefore(box, alb);
    function sync() { var v = getAl() || 'auto'; seg.querySelectorAll('button').forEach(function (b) { b.classList.toggle('on', b.dataset.v == v); }); }
    sync(); return sync;
  }
  window.hbNoteX = { menuExtras: menuExtras, moreMenu: moreMenu, closeMenu: closeMenu, colorToggle: colorToggle, textW: textW, oneLine: oneLine, attach: attach, strip: strip, md: md, download: download, copy: copy, clean: clean, AL: AL, ALN: ALN, applyAlign: applyAlign, COLORS: COLORS };
})();
