/* =========================================================
   PONOROGO HEBAT — script.js
   Mode gelap/terang, menu hamburger, header scroll, reveal, counter, filter, playlist
   ========================================================= */
(() => {
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];

  /* ---------- Mode gelap / terang ----------
     Tema awal sudah dipasang oleh skrip kecil di <head> (anti-kedip).
     Di sini hanya mengatur tombol, penyimpanan pilihan, dan sinkronisasi. */
  const root = document.documentElement;
  const themeBtn = $('#themeToggle');
  const KEY = 'theme';
  const readSaved = () => { try { return localStorage.getItem(KEY); } catch (e) { return null; } };
  const applyTheme = (t) => {
    root.setAttribute('data-theme', t);
    if (themeBtn) {
      const light = t === 'light';
      themeBtn.setAttribute('aria-pressed', String(light));
      themeBtn.setAttribute('aria-label', light ? 'Ganti ke mode gelap' : 'Ganti ke mode terang');
      themeBtn.title = light ? 'Mode gelap' : 'Mode terang';
    }
  };
  applyTheme(root.getAttribute('data-theme') === 'light' ? 'light' : 'dark');

  if (themeBtn) {
    themeBtn.addEventListener('click', () => {
      const next = root.getAttribute('data-theme') === 'light' ? 'dark' : 'light';
      root.classList.add('theme-anim');
      applyTheme(next);
      try { localStorage.setItem(KEY, next); } catch (e) {}
      setTimeout(() => root.classList.remove('theme-anim'), 450);
    });
  }
  // Ikuti pengaturan sistem selama pengguna belum memilih sendiri
  const mq = matchMedia('(prefers-color-scheme: light)');
  const onSystem = (e) => { if (!readSaved()) applyTheme(e.matches ? 'light' : 'dark'); };
  mq.addEventListener ? mq.addEventListener('change', onSystem) : mq.addListener(onSystem);
  // Sinkron antar tab
  addEventListener('storage', (e) => {
    if (e.key === KEY && (e.newValue === 'light' || e.newValue === 'dark')) applyTheme(e.newValue);
  });

  /* ---------- Hamburger menu ---------- */
  const header = $('#header');
  const burger = $('#burger');
  const menu = $('#menu');
  const setMenu = (open) => {
    document.body.classList.toggle('menu-open', open);
    burger.setAttribute('aria-expanded', String(open));
    burger.setAttribute('aria-label', open ? 'Tutup menu' : 'Buka menu');
  };
  burger.addEventListener('click', () => setMenu(!document.body.classList.contains('menu-open')));
  $$('a', menu).forEach((a) => a.addEventListener('click', () => setMenu(false)));
  addEventListener('keydown', (e) => e.key === 'Escape' && setMenu(false));
  addEventListener('resize', () => innerWidth > 900 && setMenu(false));

  /* ---------- Header saat scroll ---------- */
  const onScroll = () => header.classList.toggle('scrolled', scrollY > 20);
  onScroll();
  addEventListener('scroll', onScroll, { passive: true });

  /* ---------- Reveal on scroll ---------- */
  const io = new IntersectionObserver(
    (entries) => entries.forEach((e) => {
      if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
    }),
    { threshold: 0.12 }
  );
  $$('.reveal').forEach((el) => io.observe(el));

  /* ---------- Counter angka ---------- */
  const counter = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (!e.isIntersecting) return;
      const el = e.target;
      const end = parseFloat(el.dataset.count);
      const suffix = el.dataset.suffix || '';
      const t0 = performance.now();
      const dur = 1600;
      const tick = (t) => {
        const p = Math.min((t - t0) / dur, 1);
        const eased = 1 - Math.pow(1 - p, 3);
        el.textContent = Math.round(end * eased).toLocaleString('id-ID') + suffix;
        if (p < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
      counter.unobserve(el);
    });
  }, { threshold: 0.6 });
  $$('[data-count]').forEach((el) => counter.observe(el));

  /* ---------- Filter wisata ---------- */
  const fbtns = $$('.fbtn');
  if (fbtns.length) {
    fbtns.forEach((btn) => btn.addEventListener('click', () => {
      fbtns.forEach((b) => b.classList.remove('on'));
      btn.classList.add('on');
      const f = btn.dataset.filter;
      $$('.place').forEach((p) => {
        p.classList.toggle('hide', f !== 'all' && !p.dataset.cat.split(' ').includes(f));
      });
    }));
  }

  /* ---------- Playlist lagu (demo) ----------
     Isi atribut data-audio="assets/audio/nama.mp3" pada .track
     untuk memutar audio asli. Jika kosong, hanya animasi demo. */
  const tracks = $$('.track');
  let currentAudio = null;
  const stopAll = () => {
    tracks.forEach((t) => t.classList.remove('playing'));
    if (currentAudio) { currentAudio.pause(); currentAudio = null; }
  };
  tracks.forEach((t) => {
    const btn = $('.play', t);
    const bar = $('.bar', t);
    btn.addEventListener('click', () => {
      const was = t.classList.contains('playing');
      stopAll();
      if (was) return;
      // restart animasi progress
      bar.style.animation = 'none'; void bar.offsetWidth; bar.style.animation = '';
      t.classList.add('playing');
      const src = t.dataset.audio;
      if (src) {
        currentAudio = new Audio(src);
        currentAudio.play().catch(() => {});
        currentAudio.addEventListener('ended', stopAll);
      }
    });
    bar.addEventListener('animationend', () => { if (!t.dataset.audio) t.classList.remove('playing'); });
  });

  /* ---------- Musik video tarian ---------- */
  const musicToggle = $('#musicToggle');
  const reogMusic = $('#reogMusic');
  const musicText = $('#musicText');

  if (musicToggle && reogMusic) {
    reogMusic.pause();
    reogMusic.volume = 0.6;

    musicToggle.addEventListener('click', () => {
      if (reogMusic.paused) {
        reogMusic.play().then(() => {
          musicToggle.classList.add('active');
          musicToggle.setAttribute('aria-pressed', 'true');
          musicToggle.setAttribute('aria-label', 'Matikan lagu Reog');
          musicText.textContent = 'Musik: On';
        }).catch(() => {});
      } else {
        reogMusic.pause();
        musicToggle.classList.remove('active');
        musicToggle.setAttribute('aria-pressed', 'false');
        musicToggle.setAttribute('aria-label', 'Nyalakan lagu Reog');
        musicText.textContent = 'Musik: Off';
      }
    });
  }
})();