(() => {
  const root = document.documentElement;
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const reduced = root.classList.contains('reduced');
  const finePointer = matchMedia('(hover: hover) and (pointer: fine)').matches;

  clearTimeout(window.__failsafe);

  /* ---------- plain helpers (work without GSAP) ---------- */
  $$('.year').forEach((el) => { el.textContent = new Date().getFullYear(); });
  const fmt = new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Kolkata' });
  const tick = () => $$('.clock').forEach((el) => { el.textContent = fmt.format(new Date()) + ' IST'; });
  tick();
  setInterval(tick, 30000);

  const tenure = $('#tenure');
  if (tenure) {
    const start = new Date(2024, 0, 1), now = new Date();
    const m = (now.getFullYear() - start.getFullYear()) * 12 + now.getMonth() - start.getMonth();
    const y = Math.floor(m / 12), mo = m % 12;
    tenure.textContent = [y && `${y} yr${y > 1 ? 's' : ''}`, mo && `${mo} mo`].filter(Boolean).join(' ');
  }

  const copyBtn = $('#copy-email');
  if (copyBtn) copyBtn.addEventListener('click', async () => {
    const label = $('#copy-label');
    try { await navigator.clipboard.writeText('manishakumari02feb@gmail.com'); label.textContent = 'Copied'; }
    catch { label.textContent = 'Select the email above to copy'; }
    setTimeout(() => { label.textContent = 'Copy email'; }, 2200);
  });

  if (finePointer) {
    document.addEventListener('pointermove', (e) => {
      const card = e.target.closest && e.target.closest('.glow');
      if (!card) return;
      const r = card.getBoundingClientRect();
      card.style.setProperty('--mx', e.clientX - r.left + 'px');
      card.style.setProperty('--my', e.clientY - r.top + 'px');
    }, { passive: true });
  }

  const gl = initShader($('#gl'));

  if (!window.gsap || !window.ScrollTrigger) { root.classList.remove('js'); return; }
  gsap.registerPlugin(ScrollTrigger);
  const hasSplit = !!window.SplitText;
  if (hasSplit) gsap.registerPlugin(SplitText);
  if (reduced) { gl && gl.still(); return; }

  /* ---------- smooth scroll ---------- */
  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
  ScrollTrigger.clearScrollMemory('manual');
  const lenis = new Lenis({ duration: 1.1, easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)), smoothWheel: true, touchMultiplier: 1.3 });
  window.__lenis = lenis;
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((time) => lenis.raf(time * 1000));
  gsap.ticker.lagSmoothing(0);

  /* ---------- page transitions ---------- */
  const curtain = $('#curtain');
  const names = { '/': 'Home', '/hire/': 'Hire me', '/resume/': 'Resume' };
  const leave = (url) => {
    curtain.classList.remove('idle');
    $('#curtain-label').textContent = names[url.pathname] || '';
    lenis.stop();
    gsap.timeline({ onComplete: () => { location.href = url.href; } })
      .set('.curtain-a, .curtain-b', { yPercent: 100 })
      .set('#curtain-label', { opacity: 0, y: 16 })
      .to('.curtain-a', { yPercent: 0, duration: .65, ease: 'expo.inOut' })
      .to('.curtain-b', { yPercent: 0, duration: .65, ease: 'expo.inOut' }, '-=.5')
      .to('#curtain-label', { opacity: 1, y: 0, duration: .35, ease: 'power3.out' }, '-=.2');
  };
  document.addEventListener('click', (e) => {
    const a = e.target.closest('a');
    if (!a || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    if (a.target === '_blank' || a.hasAttribute('download')) return;
    const href = a.getAttribute('href') || '';
    if (/^(mailto:|tel:)/.test(href)) return;
    const url = new URL(href, location.href);
    if (url.origin !== location.origin || /\.(pdf|jpe?g|png|webp)$/i.test(url.pathname)) return;
    e.preventDefault();
    if (url.pathname === location.pathname) {
      const target = url.hash ? $(url.hash) : 0;
      if (target !== null) lenis.scrollTo(target, { duration: 1.4, offset: url.hash ? -10 : 0 });
      return;
    }
    leave(url);
  });
  addEventListener('pageshow', (e) => {
    if (!e.persisted) return;
    gsap.set('.curtain-a, .curtain-b', { yPercent: -100 });
    curtain.classList.add('idle');
    lenis.start();
  });

  const split = (el, type, extra = {}) => (hasSplit ? SplitText.create(el, { type, ...extra }) : null);

  (document.fonts ? document.fonts.ready : Promise.resolve()).then(() => {
    scrollTo(0, 0);
    const intro = gsap.timeline({ onComplete: () => curtain.classList.add('idle') });
    intro.set('.curtain-a, .curtain-b', { yPercent: 0 })
      .to('.curtain-b', { yPercent: -100, duration: .85, ease: 'expo.inOut' })
      .to('.curtain-a', { yPercent: -100, duration: .85, ease: 'expo.inOut' }, '-=.7');
    build(intro);
    ScrollTrigger.refresh();
    if (location.hash && $(location.hash)) lenis.scrollTo($(location.hash), { immediate: true, offset: -10 });
  });

  function build(intro) {
    /* ---- hero / page title entrance ---- */
    const chars = $$('.hn').flatMap((el) => { const s = split(el, 'chars', { mask: 'chars' }); return s ? s.chars : []; });
    intro.from('.nav > *', { y: -20, opacity: 0, duration: .9, stagger: .06, ease: 'expo.out' }, '-=.45');
    if (chars.length) intro.from(chars, { yPercent: 110, duration: 1.25, stagger: .035, ease: 'expo.out' }, '<');
    if ($('.hero-photo-inner')) {
      intro.fromTo('.hero-photo-inner', { clipPath: 'inset(100% 0% 0% 0% round 200px 200px 28px 28px)' }, { clipPath: 'inset(0% 0% 0% 0% round 200px 200px 28px 28px)', duration: 1.4, ease: 'expo.inOut' }, '<.05')
        .from('.hero-photo img', { scale: 1.35, duration: 1.8, ease: 'expo.out' }, '<.25')
        .from('.tag', { scale: 0, opacity: 0, duration: .8, stagger: .08, ease: 'back.out(1.8)' }, '-=1')
        .from('.hero-card', { y: 20, opacity: 0, duration: .9, ease: 'expo.out' }, '-=.8')
        .add(startRotator, '-=.4');
    }
    if ($('.reveal-up')) intro.from('.reveal-up', { y: 22, opacity: 0, duration: 1, stagger: .07, ease: 'expo.out' }, '-=1.3');

    /* floating tags */
    $$('.tag').forEach((t, i) => gsap.to(t, { y: i % 2 ? 10 : -10, duration: 2.6 + i * .3, ease: 'sine.inOut', repeat: -1, yoyo: true, delay: i * .2 }));

    /* hero parallax */
    if ($('.hero')) {
      gsap.timeline({ scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } })
        .to('.hero-photo img', { yPercent: -10, ease: 'none' }, 0)
        .to('.hero-visual', { y: 60, ease: 'none' }, 0)
        .to('.hero-copy', { y: -40, opacity: .2, ease: 'none' }, 0);
    }

    /* ---- section headings ---- */
    $$('.split-lines').forEach((h) => {
      split(h, 'lines', { mask: 'lines', autoSplit: true, onSplit: (self) => gsap.from(self.lines, { yPercent: 105, duration: 1.1, stagger: .09, ease: 'expo.out', scrollTrigger: { trigger: h, start: 'top 88%' } }) });
    });
    $$('.sec-head .kicker, .work-intro .kicker, .process-head .kicker').forEach((k) => gsap.from(k, { opacity: 0, x: -16, duration: .9, ease: 'expo.out', scrollTrigger: { trigger: k, start: 'top 92%' } }));

    /* ---- bento ---- */
    if ($('.bento')) {
      gsap.from('.cell', { y: 50, opacity: 0, scale: .97, duration: 1.1, stagger: .07, ease: 'expo.out', scrollTrigger: { trigger: '.bento', start: 'top 82%' } });
      const s = split('.story', 'words', { wordsClass: 'word' });
      if (s) gsap.fromTo(s.words, { opacity: .15 }, { opacity: 1, stagger: .08, ease: 'none', scrollTrigger: { trigger: '.story', start: 'top 85%', end: 'bottom 55%', scrub: true } });
    }
    $$('[data-count]').forEach((el) => {
      const end = parseFloat(el.dataset.count), dec = +(el.dataset.dec || 0), o = { v: 0 };
      el.textContent = (0).toFixed(dec);
      gsap.to(o, { v: end, duration: 2, ease: 'power3.out', scrollTrigger: { trigger: el, start: 'top 92%', once: true }, onUpdate: () => { el.textContent = o.v.toFixed(dec); } });
    });

    /* ---- marquee ---- */
    const mq = $('.marquee');
    if (mq) {
      mq.appendChild($('.mq-track', mq).cloneNode(true));
      const loop = gsap.fromTo($$('.mq-track', mq), { xPercent: 0 }, { xPercent: -100, duration: 40, ease: 'none', repeat: -1 });
      let boost = 0;
      lenis.on('scroll', ({ velocity }) => { boost = gsap.utils.clamp(-4, 4, velocity * .15); });
      gsap.ticker.add(() => { loop.timeScale(1 + Math.abs(boost)); boost *= .92; });
    }

    /* ---- project mockups stay alive ---- */
    if ($('.bars')) gsap.to('.bars span', { scaleY: () => gsap.utils.random(.5, 1.12), duration: 1.6, ease: 'sine.inOut', stagger: { each: .12, repeat: -1, yoyo: true } });
    if ($('.sup-row')) {
      gsap.to('.sup-row', { backgroundColor: 'rgba(255, 181, 71, .1)', duration: .5, ease: 'sine.inOut', stagger: { each: .7, repeat: -1, yoyo: true, repeatDelay: 1.6 } });
      gsap.to('.sup-row span', { scaleX: () => gsap.utils.random(.7, 1.1), transformOrigin: '0 50%', duration: 1.4, ease: 'sine.inOut', stagger: { each: .2, repeat: -1, yoyo: true } });
    }
    if ($('.cal')) gsap.timeline({ repeat: -1, repeatDelay: .8 })
      .fromTo('.cal span', { scale: 0, opacity: 0 }, { scale: 1, opacity: 1, duration: .4, stagger: .025, ease: 'back.out(2)' })
      .fromTo('.toast', { y: 24, opacity: 0 }, { y: 0, opacity: 1, duration: .6, ease: 'back.out(1.8)' }, '+=.2')
      .to(['.toast', '.cal span'], { opacity: 0, duration: .45 }, '+=2.2');

    /* ---- pinned sections (wide screens) ---- */
    const mm = gsap.matchMedia();
    mm.add('(min-width: 981px)', () => {
      const track = $('#work-track');
      if (track) {
        const dist = () => track.scrollWidth - innerWidth;
        const horiz = gsap.to(track, {
          x: () => -dist(), ease: 'none',
          scrollTrigger: { trigger: '#work-pin', start: 'top top', end: () => '+=' + dist(), pin: true, scrub: 1, invalidateOnRefresh: true, anticipatePin: 1, onUpdate: (self) => gsap.set('#work-progress', { scaleX: self.progress }) },
        });
        $$('.proj').forEach((p) => gsap.from(p, { y: 60, rotate: 2.5, opacity: .3, ease: 'none', scrollTrigger: { trigger: p, containerAnimation: horiz, start: 'left 100%', end: 'left 55%', scrub: true } }));
      }
      const steps = $$('.step');
      if (!steps.length) return;
      const idx = $$('#process-index li'), ring = $('#ring'), ringN = $('#ring-n');
      const C = 2 * Math.PI * 92;
      let cur = 0;
      gsap.set(steps, { autoAlpha: 0 });
      gsap.set(steps[0], { autoAlpha: 1 });
      idx[0].classList.add('on');
      const show = (i) => {
        if (i === cur) return;
        const d = i > cur ? 1 : -1;
        gsap.to(steps[cur], { autoAlpha: 0, y: -30 * d, duration: .35, ease: 'power2.in', overwrite: true });
        gsap.fromTo(steps[i], { autoAlpha: 0, y: 36 * d }, { autoAlpha: 1, y: 0, duration: .7, delay: .12, ease: 'expo.out', overwrite: true });
        gsap.fromTo(ringN, { yPercent: 35 * d, opacity: 0 }, { yPercent: 0, opacity: 1, duration: .55, ease: 'expo.out' });
        ringN.textContent = i + 1;
        idx.forEach((li, j) => { li.classList.toggle('on', j === i); li.classList.toggle('done', j < i); });
        cur = i;
      };
      ScrollTrigger.create({
        trigger: '#process-pin', start: 'top top', end: () => '+=' + innerHeight * 2.6, pin: true, scrub: true,
        onUpdate: (self) => { ring.style.strokeDashoffset = C * (1 - self.progress); show(Math.min(steps.length - 1, Math.floor(self.progress * steps.length * .999))); },
      });
      return () => { gsap.set(steps, { clearProps: 'all' }); idx.forEach((li) => li.classList.remove('on', 'done')); };
    });
    mm.add('(max-width: 980px)', () => {
      $$('.proj, .step').forEach((el) => gsap.from(el, { y: 40, opacity: 0, duration: 1, ease: 'expo.out', scrollTrigger: { trigger: el, start: 'top 90%' } }));
    });

    /* ---- lists and cards ---- */
    $$('.stack-list, .edu-list').forEach((col) => gsap.from($$('.row, .col-title', col), { y: 26, opacity: 0, duration: .9, stagger: .06, ease: 'expo.out', scrollTrigger: { trigger: col, start: 'top 85%' } }));
    if ($('.offers')) gsap.from('.offer', { y: 50, opacity: 0, duration: 1.1, stagger: .1, ease: 'expo.out', scrollTrigger: { trigger: '.offers', start: 'top 88%' } });
    if ($('.links-grid')) gsap.from('.lg', { y: 30, opacity: 0, duration: .9, stagger: .06, ease: 'expo.out', scrollTrigger: { trigger: '.links-grid', start: 'top 92%' } });

    /* ---- footer ---- */
    gsap.from('.foot-big', { y: 40, opacity: 0, duration: 1.1, ease: 'expo.out', scrollTrigger: { trigger: '.foot', start: 'top 85%' } });
    gsap.from('.foot-actions > *', { y: 20, opacity: 0, duration: .9, stagger: .08, ease: 'expo.out', scrollTrigger: { trigger: '.foot', start: 'top 80%' } });

    /* ---- nav ---- */
    const nav = $('#nav');
    let lastY = 0;
    lenis.on('scroll', ({ scroll }) => {
      nav.classList.toggle('scrolled', scroll > 30);
      nav.classList.toggle('hide', scroll > lastY + 2 && scroll > innerHeight * .6);
      if (scroll < lastY - 2) nav.classList.remove('hide');
      lastY = scroll;
    });
    $$('.nav-links a[href*="#"]').forEach((a) => {
      const sec = $(a.hash);
      if (sec) ScrollTrigger.create({ trigger: sec, start: 'top 55%', end: 'bottom 55%', onToggle: (s) => a.classList.toggle('on', s.isActive) });
    });

    if (gl) gsap.ticker.add(() => gl.setScroll(Math.min(1, lenis.scroll / innerHeight)));
  }

  function startRotator() {
    const words = $$('#rotator span');
    if (words.length < 2) return;
    gsap.set(words, { yPercent: 110, opacity: 1 });
    gsap.set(words[0], { yPercent: 0 });
    let i = 0;
    setInterval(() => {
      const n = (i + 1) % words.length;
      gsap.to(words[i], { yPercent: -110, duration: .7, ease: 'expo.inOut' });
      gsap.fromTo(words[n], { yPercent: 110 }, { yPercent: 0, duration: .7, ease: 'expo.inOut' });
      i = n;
    }, 2400);
  }

  /* ---------- pointer extras ---------- */
  if (finePointer) {
    const cur = $('.cursor'), label = $('#cursor-label');
    const cx = gsap.quickSetter(cur, 'x', 'px'), cy = gsap.quickSetter(cur, 'y', 'px');
    addEventListener('pointermove', (e) => { cx(e.clientX); cy(e.clientY); gl && gl.setMouse(e.clientX / innerWidth, 1 - e.clientY / innerHeight); }, { passive: true });
    document.addEventListener('pointerover', (e) => {
      const t = e.target.closest('[data-cursor]');
      if (t) label.textContent = t.dataset.cursor;
      cur.classList.toggle('on', !!t);
    });
    $$('[data-magnetic]').forEach((el) => {
      const xTo = gsap.quickTo(el, 'x', { duration: .7, ease: 'elastic.out(1, .45)' });
      const yTo = gsap.quickTo(el, 'y', { duration: .7, ease: 'elastic.out(1, .45)' });
      el.addEventListener('pointermove', (e) => { const r = el.getBoundingClientRect(); xTo((e.clientX - r.left - r.width / 2) * .25); yTo((e.clientY - r.top - r.height / 2) * .3); });
      el.addEventListener('pointerleave', () => { xTo(0); yTo(0); });
    });
    const photo = $('#hero-photo');
    if (photo) {
      gsap.set(photo, { transformPerspective: 1000 });
      const ry = gsap.quickTo(photo, 'rotationY', { duration: 1, ease: 'power3' });
      const rx = gsap.quickTo(photo, 'rotationX', { duration: 1, ease: 'power3' });
      $('.hero').addEventListener('pointermove', (e) => { ry((e.clientX / innerWidth - .5) * 10); rx(-(e.clientY / innerHeight - .5) * 8); });
      $('.hero').addEventListener('pointerleave', () => { ry(0); rx(0); });
    }
  }

  /* ---------- WebGL background ---------- */
  function initShader(canvas) {
    if (!canvas) return null;
    const ctx = canvas.getContext('webgl', { antialias: false, alpha: false, powerPreference: 'low-power' });
    if (!ctx) return null;
    const vs = 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';
    const fs = `precision mediump float;
uniform vec2 r;uniform float t;uniform vec2 m;uniform float s;
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1.,0.)),f.x),mix(h(i+vec2(0.,1.)),h(i+vec2(1.,1.)),f.x),f.y);}
float fbm(vec2 p){float v=0.,a=.5;for(int i=0;i<5;i++){v+=a*n(p);p=p*2.03+vec2(1.7,9.2);a*=.5;}return v;}
void main(){
  vec2 uv=gl_FragCoord.xy/r;float k=r.x/r.y;vec2 p=vec2(uv.x*k,uv.y);
  float tt=t*.03;
  vec2 q=vec2(fbm(p*1.2+tt),fbm(p*1.2-tt+5.2));
  vec2 mm=vec2(m.x*k,m.y);float md=exp(-2.8*length(p-mm));
  float f=fbm(p*1.4+q*2.1+vec2(tt*.6,-tt*.4)+md*.3+s*.5);
  vec3 bg=vec3(.047,.039,.059);
  vec3 c1=vec3(.42,.30,.95),c2=vec3(1.,.36,.62),c3=vec3(1.,.70,.28);
  vec3 col=bg;
  col=mix(col,c1,smoothstep(.45,.92,f)*.38);
  col=mix(col,c2,smoothstep(.4,.9,f*q.x*1.5)*.22);
  col=mix(col,c3,smoothstep(.5,1.,f*q.y*1.5)*.14+md*.04);
  col*=1.-.65*length(uv-vec2(.5,.6));
  col=mix(col,bg,.3*s);
  gl_FragColor=vec4(max(col,bg*.7),1.);
}`;
    const sh = (type, src) => { const o = ctx.createShader(type); ctx.shaderSource(o, src); ctx.compileShader(o); return o; };
    const prog = ctx.createProgram();
    ctx.attachShader(prog, sh(ctx.VERTEX_SHADER, vs));
    ctx.attachShader(prog, sh(ctx.FRAGMENT_SHADER, fs));
    ctx.linkProgram(prog);
    if (!ctx.getProgramParameter(prog, ctx.LINK_STATUS)) return null;
    ctx.useProgram(prog);
    ctx.bindBuffer(ctx.ARRAY_BUFFER, ctx.createBuffer());
    ctx.bufferData(ctx.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), ctx.STATIC_DRAW);
    const loc = ctx.getAttribLocation(prog, 'p');
    ctx.enableVertexAttribArray(loc);
    ctx.vertexAttribPointer(loc, 2, ctx.FLOAT, false, 0, 0);
    const u = { r: ctx.getUniformLocation(prog, 'r'), t: ctx.getUniformLocation(prog, 't'), m: ctx.getUniformLocation(prog, 'm'), s: ctx.getUniformLocation(prog, 's') };
    const SCALE = .4;
    const resize = () => {
      canvas.width = Math.round(innerWidth * SCALE);
      canvas.height = Math.round(innerHeight * SCALE);
      ctx.viewport(0, 0, canvas.width, canvas.height);
      ctx.uniform2f(u.r, canvas.width, canvas.height);
    };
    resize();
    addEventListener('resize', resize);
    const mouse = { x: .7, y: .6, tx: .7, ty: .6 };
    let scroll = 0, raf = 0;
    const t0 = performance.now();
    const frame = (now) => {
      mouse.x += (mouse.tx - mouse.x) * .04;
      mouse.y += (mouse.ty - mouse.y) * .04;
      ctx.uniform1f(u.t, (now - t0) / 1000 + 20);
      ctx.uniform2f(u.m, mouse.x, mouse.y);
      ctx.uniform1f(u.s, scroll);
      ctx.drawArrays(ctx.TRIANGLE_STRIP, 0, 4);
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    document.addEventListener('visibilitychange', () => { cancelAnimationFrame(raf); if (!document.hidden && !reduced) raf = requestAnimationFrame(frame); });
    return {
      setMouse: (x, y) => { mouse.tx = x; mouse.ty = y; },
      setScroll: (v) => { scroll = v; },
      still: () => { cancelAnimationFrame(raf); ctx.uniform1f(u.t, 32); ctx.uniform2f(u.m, .7, .6); ctx.uniform1f(u.s, 0); ctx.drawArrays(ctx.TRIANGLE_STRIP, 0, 4); },
    };
  }
})();
