/* DBEST brochure interactions. Everything works without this file; it adds motion and the lift. */
(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const store = {
    get(k) { try { return localStorage.getItem(k); } catch { return null; } },
    set(k, v) { try { localStorage.setItem(k, v); } catch {} }
  };

  /* top bar hairline + active section */
  const top = $('#top');
  const onScroll = () => top.classList.toggle('scrolled', scrollY > 8);
  addEventListener('scroll', onScroll, { passive: true }); onScroll();
  const navLinks = $$('.top-nav a');
  const secObs = new IntersectionObserver(es => es.forEach(en => {
    if (en.isIntersecting) navLinks.forEach(a => a.classList.toggle('on', a.getAttribute('href') === '#' + en.target.id));
  }), { rootMargin: '-45% 0px -50% 0px' });
  ['directory', 'projects', 'method', 'contact'].forEach(id => { const el = document.getElementById(id); el && secObs.observe(el); });

  /* reveal on scroll (only new things move) */
  const rvObs = new IntersectionObserver(es => es.forEach(en => {
    if (en.isIntersecting) { en.target.classList.add('in'); rvObs.unobserve(en.target); }
  }), { rootMargin: '0px 0px -8% 0px' });
  $$('.rv').forEach(el => calm ? el.classList.add('in') : rvObs.observe(el));

  /* ---------- the lift ---------- */
  const btns = $$('.fl'), floors = $$('.floor'), doors = $('#doors'), led = $('#led'), lift = $('.lift');
  const ptop = $('.panel-top');
  let cur = 0, busy = null;
  const names = btns.map(b => b.querySelector('.fl-l').textContent);
  function show(i, opts = {}) {
    i = (i + btns.length) % btns.length;
    const n = btns[i].dataset.n;
    btns.forEach((b, k) => { b.setAttribute('aria-selected', k === i); b.tabIndex = k === i ? 0 : -1; });
    led.textContent = n; ptop.dataset.name = names[i];
    if (!calm) { led.classList.remove('tick'); void led.offsetWidth; led.classList.add('tick'); }
    const swap = () => {
      floors.forEach((f, k) => { f.hidden = k !== i; f.classList.toggle('open', k === i && !opts.quiet); });
      doors.classList.remove('shut'); lift.classList.remove('moving');
    };
    cur = i; store.set('dbest-floor', i);
    if (opts.quiet || calm) return swap();
    clearTimeout(busy); doors.classList.add('shut'); lift.classList.add('moving');
    busy = setTimeout(swap, 300);
    if (opts.focus) btns[i].focus({ preventScroll: true });
    btns[i].scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: calm ? 'auto' : 'smooth' });
    hideHint();
  }
  btns.forEach((b, i) => b.addEventListener('click', () => { if (i !== cur) show(i); }));
  $('.buttons').addEventListener('keydown', e => {
    const k = e.key;
    if (k === 'ArrowRight' || k === 'ArrowDown') { e.preventDefault(); show(cur + 1, { focus: true }); }
    else if (k === 'ArrowLeft' || k === 'ArrowUp') { e.preventDefault(); show(cur - 1, { focus: true }); }
    else if (k === 'Home') { e.preventDefault(); show(0, { focus: true }); }
    else if (k === 'End') { e.preventDefault(); show(btns.length - 1, { focus: true }); }
  });
  // swipe between floors on the doors (phones)
  let sx = null, sy = null;
  doors.addEventListener('touchstart', e => { sx = e.touches[0].clientX; sy = e.touches[0].clientY; }, { passive: true });
  doors.addEventListener('touchend', e => {
    if (sx == null) return;
    const dx = e.changedTouches[0].clientX - sx, dy = e.changedTouches[0].clientY - sy;
    if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 1.5) show(cur + (dx < 0 ? 1 : -1));
    sx = null;
  }, { passive: true });
  const hint = $('#hint');
  let hintGone = false;
  function hideHint() { if (hintGone) return; hintGone = true; setTimeout(() => hint.classList.add('gone'), 1600); }
  const saved = parseInt(store.get('dbest-floor'), 10);
  show(Number.isInteger(saved) && saved >= 0 && saved < btns.length ? saved : 0, { quiet: true });

  /* ---------- projects filter ---------- */
  const chips = $$('.chip'), cards = $$('.card'), live = $('#live'), grid = $('#grid'), more = $('#more');
  // show 12 first; the rest one click away
  grid.classList.add('short'); more.hidden = false;
  $('#morebtn').addEventListener('click', () => {
    grid.classList.remove('short'); more.hidden = true;
    if (!calm) cards.slice(12).forEach((c, k) => { c.style.setProperty('--k', Math.min(k, 12)); c.classList.add('deal'); });
    cards[12].querySelector('a').focus({ preventScroll: true });
  });
  chips.forEach(c => c.addEventListener('click', () => {
    const f = c.dataset.f;
    if (f !== 'all') { grid.classList.remove('short'); more.hidden = true; }
    chips.forEach(x => x.setAttribute('aria-pressed', x === c));
    let k = 0, n = 0;
    cards.forEach(card => {
      const on = f === 'all' || card.dataset.region === f;
      const was = !card.classList.contains('hide');
      card.classList.toggle('hide', !on);
      card.classList.remove('deal');
      if (on) { n++; if (!was && !calm) { void card.offsetWidth; card.style.setProperty('--k', k++); card.classList.add('deal'); } }
    });
    live.textContent = `${n} projects shown`;
  }));

  /* ---------- project sheet with a link per project ---------- */
  const data = JSON.parse($('#data').textContent);
  const idx = Object.fromEntries(data.map((p, i) => [p.id, i]));
  const sheet = $('#sheet');
  let at = -1, opener = null;
  const visible = () => data.filter(p => { const c = $(`.card-a[data-open="${p.id}"]`); return c && !c.closest('.card').classList.contains('hide'); });
  function fill(i) {
    const p = data[i]; at = i;
    const ph = $('#sh-ph');
    if (p.img) {
      const ss = p.img.sizes.map(w => `${p.img.base}-${w}.webp ${Math.min(w, p.img.w)}w`).join(', ');
      ph.innerHTML = `<img src="${p.img.base}-480.webp" srcset="${ss}" sizes="(max-width:700px) 100vw, 540px" alt="${p.name.replace(/"/g, '&quot;')}">`;
    } else ph.innerHTML = `<span class="noimg"><span>${p.name}</span><small>No photograph in the profile</small></span>`;
    $('#sh-type').innerHTML = `<i aria-hidden="true"></i>${p.type}`; $('#sh-type').className = 'tag';
    $('#sh-name').textContent = p.name;
    $('#sh-loc').textContent = p.loc;
    $('#sh-bg').textContent = p.bg;
    $('#sh-scope').innerHTML = p.scope.map(s => `<li>${s}</li>`).join('');
    const list = visible(), pos = list.findIndex(x => x.id === p.id);
    $('#sh-count').textContent = `${pos + 1} of ${list.length}`;
    if (location.hash !== '#' + p.id) history.replaceState(null, '', '#' + p.id);
  }
  function open(id, from) {
    if (!(id in idx)) return;
    opener = from || document.activeElement;
    fill(idx[id]);
    if (!sheet.open) { sheet.showModal(); document.body.classList.add('locked'); }
    $('#sh-x').focus();
  }
  function step(d) {
    const list = visible(); if (!list.length) return;
    const pos = list.findIndex(x => x.id === data[at].id);
    fill(idx[list[(pos + d + list.length) % list.length].id]);
  }
  function close() { sheet.close(); }
  sheet.addEventListener('close', () => {
    document.body.classList.remove('locked');
    history.replaceState(null, '', location.pathname + location.search);
    opener && opener.focus && opener.focus({ preventScroll: true });
  });
  document.addEventListener('click', e => {
    const a = e.target.closest('[data-open]');
    if (!a) return;
    e.preventDefault(); open(a.dataset.open, a);
  });
  $('#sh-x').addEventListener('click', close);
  $('#sh-prev').addEventListener('click', () => step(-1));
  $('#sh-next').addEventListener('click', () => step(1));
  sheet.addEventListener('click', e => { if (e.target === sheet) close(); });
  sheet.addEventListener('keydown', e => {
    if (e.key === 'ArrowRight') step(1); else if (e.key === 'ArrowLeft') step(-1);
  });
  const fromHash = () => { const id = decodeURIComponent(location.hash.slice(1)); if (id in idx) open(id); };
  addEventListener('hashchange', fromHash); fromHash();

  /* ---------- method rail fills as you read ---------- */
  const steps = $('#steps'), fillEl = $('#railfill'), stEls = $$('.st');
  function rail() {
    const r = steps.getBoundingClientRect(), mid = innerHeight * 0.6;
    const p = Math.min(1, Math.max(0, (mid - r.top) / r.height));
    fillEl.style.setProperty('--p', p.toFixed(3));
    stEls.forEach(s => s.classList.toggle('lit', s.getBoundingClientRect().top < mid));
  }
  let raf = 0;
  addEventListener('scroll', () => { if (!raf) raf = requestAnimationFrame(() => { raf = 0; rail(); }); }, { passive: true });
  rail();

  /* ---------- copy that confirms ---------- */
  $$('.copy').forEach(b => b.addEventListener('click', async () => {
    try { await navigator.clipboard.writeText(b.dataset.copy); b.textContent = 'Copied'; b.classList.add('ok'); }
    catch { b.textContent = 'Select it'; }
    setTimeout(() => { b.textContent = 'Copy'; b.classList.remove('ok'); }, 1800);
  }));

  /* ---------- Dubai local time ---------- */
  const clock = $('#clock');
  const fmt = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Dubai', hour: 'numeric', minute: '2-digit', hour12: true });
  const tickClock = () => { clock.textContent = `It's ${fmt.format(new Date()).replace(' ', ' ')} in Dubai`; };
  tickClock(); setInterval(tickClock, 30000);
})();
