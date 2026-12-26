/* «Что нового»: шапка, меню языков, появление плиток, снег. Тексты уже в HTML (prerender), языки — отдельные страницы */
(() => {
  const $ = s => document.querySelector(s), $$ = s => Array.from(document.querySelectorAll(s));
  const nav = $('#nav'), menu = $('#menu'), burger = $('#burger'), box = $('#lang'), btn = $('#langBtn');
  const still = matchMedia('(prefers-reduced-motion: reduce)');

  const onScroll = () => nav.classList.toggle('scrolled', scrollY > 24);
  addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  const setMenu = open => {
    menu.hidden = !open;
    nav.classList.toggle('open', open);
    document.documentElement.style.overflow = open ? 'hidden' : '';
    burger.setAttribute('aria-expanded', String(open));
    burger.setAttribute('aria-label', open ? burger.dataset.close : burger.dataset.open);
  };
  const setLang = open => { box.classList.toggle('open', open); btn.setAttribute('aria-expanded', String(open)); };
  burger.addEventListener('click', () => setMenu(menu.hidden));
  btn.addEventListener('click', () => setLang(!box.classList.contains('open')));
  menu.addEventListener('click', e => { if (e.target.closest('a')) setMenu(false); });
  document.addEventListener('click', e => {
    if (!box.contains(e.target)) setLang(false);
    if (!menu.hidden && !nav.contains(e.target)) setMenu(false);
  });
  addEventListener('keydown', e => {
    if (e.key !== 'Escape') return;
    if (box.classList.contains('open')) { setLang(false); btn.focus(); }
    if (!menu.hidden) { setMenu(false); burger.focus(); }
  });
  matchMedia('(min-width: 900px)').addEventListener('change', e => { if (e.matches) setMenu(false); });
  // выбранный язык помнит и главная
  $$('.lang-opt').forEach(a => a.addEventListener('click', () => { try { localStorage.setItem('sl_lang', a.dataset.lang); } catch (e) { /* storage blocked */ } }));

  /* плитки: появляются, когда доехали до экрана */
  if (!still.matches && 'IntersectionObserver' in window) {
    const io = new IntersectionObserver(list => list.forEach(x => {
      if (x.isIntersecting) { x.target.classList.remove('wait'); io.unobserve(x.target); }
    }), { rootMargin: '0px 0px -8% 0px' });
    $$('.nt').forEach(el => { if (el.getBoundingClientRect().top > innerHeight * 0.92) { el.classList.add('wait'); io.observe(el); } });
  }

  /* снег на новогодней плитке: рисуется, только пока плитка видна */
  const cv = $('#snow');
  if (cv && cv.getContext) {
    const g = cv.getContext('2d'), N = 60;
    const fl = Array.from({ length: N }, (_, i) => ({ x: (i * 0.618) % 1, y: (i * 0.377) % 1, r: 0.8 + (i % 5) * 0.45, v: 0.02 + (i % 7) * 0.006, s: i * 1.7 }));
    let w = 0, h = 0, raf = 0, on = false;
    const size = () => {
      const k = Math.min(devicePixelRatio || 1, 2);
      w = cv.clientWidth; h = cv.clientHeight;
      cv.width = w * k; cv.height = h * k; g.setTransform(k, 0, 0, k, 0, 0);
    };
    const draw = ms => {
      const t = ms / 1000;
      g.clearRect(0, 0, w, h);
      g.fillStyle = '#fff';
      fl.forEach(f => {
        g.globalAlpha = 0.25 + f.r * 0.17;
        g.beginPath();
        g.arc(f.x * w + Math.sin(t * 0.6 + f.s) * 10, ((f.y + t * f.v) % 1) * (h + 12) - 6, f.r, 0, 6.3);
        g.fill();
      });
      raf = on && !still.matches ? requestAnimationFrame(draw) : 0;
    };
    const play = v => { on = v; if (on && !raf) raf = requestAnimationFrame(draw); };
    size(); draw(4000);
    addEventListener('resize', () => { size(); if (!raf) draw(4000); });
    if ('IntersectionObserver' in window) new IntersectionObserver(l => play(l[l.length - 1].isIntersecting && !document.hidden)).observe(cv);
    document.addEventListener('visibilitychange', () => play(!document.hidden));
  }
})();
