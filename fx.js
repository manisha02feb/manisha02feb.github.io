(() => {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const $ = (s) => document.querySelector(s);
  const $$ = (s) => [...document.querySelectorAll(s)];

  /* marquee: duplicate once for a seamless loop */
  const track = $('.marquee-track');
  if (track) track.innerHTML += track.innerHTML;

  /* highlighted source for the about card */
  const code = $('#code');
  const src = [
    '<span class="an">@Service</span>',
    '<span class="kw">public class</span> <span class="ty">Manisha</span> <span class="kw">implements</span> <span class="ty">SoftwareEngineer</span> {',
    '',
    '    <span class="kw">private final</span> <span class="ty">String</span> company = <span class="st">"Yamaha Motor Solutions India"</span>;',
    '    <span class="kw">private final</span> <span class="ty">List</span>&lt;<span class="ty">String</span>&gt; stack = <span class="ty">List</span>.<span class="fn">of</span>(',
    '        <span class="st">"Java"</span>, <span class="st">"Spring Boot"</span>, <span class="st">"Angular"</span>, <span class="st">"PostgreSQL"</span>, <span class="st">"AWS"</span>);',
    '',
    '    <span class="an">@Override</span>',
    '    <span class="kw">public</span> <span class="ty">Solution</span> <span class="fn">deliver</span>(<span class="ty">Requirement</span> need) {',
    '        <span class="kw">return</span> <span class="fn">design</span>(need).<span class="fn">build</span>().<span class="fn">test</span>().<span class="fn">release</span>().<span class="fn">support</span>();',
    '    }',
    '',
    '    <span class="cm">// production issue? find the root cause, then fix it</span>',
    '    <span class="kw">void</span> <span class="fn">onIncident</span>(<span class="ty">Logs</span> logs) { <span class="fn">rootCause</span>(logs).<span class="fn">resolve</span>(); }',
    '}',
  ].join('\n');
  const typeCode = () => {
    code.innerHTML = src;
    if (reduced) return;
    const walker = document.createTreeWalker(code, NodeFilter.SHOW_TEXT);
    const nodes = [];
    while (walker.nextNode()) nodes.push([walker.currentNode, walker.currentNode.nodeValue]);
    nodes.forEach(([nd]) => { nd.nodeValue = ''; });
    let i = 0, j = 0;
    const tick = () => {
      for (let k = 0; k < 3 && i < nodes.length; k++) {
        const [nd, full] = nodes[i];
        nd.nodeValue = full.slice(0, ++j);
        if (j >= full.length) { i++; j = 0; }
      }
      if (i < nodes.length) setTimeout(tick, 14);
    };
    tick();
  };

  /* counters */
  const count = (el) => {
    const end = parseFloat(el.dataset.count), dec = +(el.dataset.dec || 0), suf = el.dataset.suffix || '';
    if (reduced) { el.textContent = end.toFixed(dec) + suf; return; }
    const t0 = performance.now(), dur = 1500;
    const step = (t) => {
      const p = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - p, 4);
      el.textContent = (end * e).toFixed(dec) + suf;
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };

  if (reduced || !('IntersectionObserver' in window)) {
    document.documentElement.classList.add('no-fx');
    if (code) code.innerHTML = src;
    return;
  }

  /* typed role line */
  const typed = $('#typed');
  if (typed) {
    const roles = ['Java developer', 'Spring Boot engineer', 'Angular developer', 'Production troubleshooter', 'Oracle Certified Associate'];
    let r = 0, c = 0, del = false;
    const loop = () => {
      const word = roles[r];
      c += del ? -1 : 1;
      typed.textContent = word.slice(0, c);
      let wait = del ? 35 : 75;
      if (!del && c === word.length) { del = true; wait = 1700; }
      else if (del && c === 0) { del = false; r = (r + 1) % roles.length; wait = 350; }
      setTimeout(loop, wait);
    };
    setTimeout(loop, 1300);
  }

  /* name letters become playful after their entrance */
  $$('.name .ch').forEach((ch) => ch.addEventListener('animationend', () => ch.classList.add('done'), { once: true }));

  /* headings: word by word */
  $$('.block-head h2, .contact h2').forEach((h) => {
    const words = h.textContent.trim().split(/\s+/);
    h.setAttribute('aria-label', h.textContent.trim());
    h.innerHTML = words.map((w, i) => `<span class="w" aria-hidden="true"><span style="--wi:${i}">${w}</span></span>`).join(' ');
    h.classList.add('hw');
  });

  /* reveal on scroll */
  const groups = ['.block-head p', '.code-card', '.about-text > p', '.stat', '.stages li', '.stage-panel', '.flow > li', '.also > div', '.project', '.sub', '.rows li', '.mail', '.links li'];
  groups.forEach((sel) => {
    const byParent = new Map();
    $$(sel).forEach((el) => {
      const k = byParent.get(el.parentElement) || 0;
      byParent.set(el.parentElement, k + 1);
      el.classList.add('rv');
      el.style.setProperty('--d', k * 90 + 'ms');
    });
  });
  const io = new IntersectionObserver((entries) => {
    entries.forEach((en) => {
      if (!en.isIntersecting) return;
      const el = en.target;
      io.unobserve(el);
      el.classList.add('in');
      if (el.classList.contains('code-card')) setTimeout(typeCode, 350);
      el.querySelectorAll('[data-count]').forEach(count);
      if (el.classList.contains('rv')) {
        const d = parseInt(el.style.getPropertyValue('--d')) || 0;
        setTimeout(() => { el.classList.remove('rv', 'in'); el.style.removeProperty('--d'); }, 1100 + d);
      }
    });
  }, { threshold: 0.15, rootMargin: '0px 0px -6% 0px' });
  $$('.rv, .hw, .rows').forEach((el) => io.observe(el));

  /* scroll progress */
  const bar = $('#progress');
  const onScroll = () => {
    const max = document.documentElement.scrollHeight - innerHeight;
    bar.style.transform = `scaleX(${max > 0 ? scrollY / max : 0})`;
  };
  addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* network canvas */
  const cv = document.createElement('canvas');
  cv.id = 'net';
  cv.setAttribute('aria-hidden', 'true');
  document.body.prepend(cv);
  const ctx = cv.getContext('2d');
  let W, H, pts = [], mouse = { x: -9999, y: -9999 }, raf;
  const size = () => {
    const d = Math.min(devicePixelRatio || 1, 1.5);
    W = innerWidth; H = innerHeight;
    cv.width = W * d; cv.height = H * d;
    ctx.setTransform(d, 0, 0, d, 0, 0);
    const n = Math.round(Math.min(95, (W * H) / 15000));
    pts = Array.from({ length: n }, () => ({ x: Math.random() * W, y: Math.random() * H, vx: (Math.random() - .5) * .45, vy: (Math.random() - .5) * .45 }));
  };
  const LINK = 140, REACH = 210;
  const draw = () => {
    ctx.clearRect(0, 0, W, H);
    for (const p of pts) {
      p.x += p.vx; p.y += p.vy;
      if (p.x < 0 || p.x > W) p.vx *= -1;
      if (p.y < 0 || p.y > H) p.vy *= -1;
      const dx = mouse.x - p.x, dy = mouse.y - p.y, dm = Math.hypot(dx, dy);
      if (dm < REACH) {
        p.x -= (dx / dm) * .6; p.y -= (dy / dm) * .6;
        ctx.strokeStyle = `rgba(255,194,74,${(1 - dm / REACH) * .55})`;
        ctx.lineWidth = 1;
        ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(mouse.x, mouse.y); ctx.stroke();
      }
    }
    ctx.lineWidth = 1;
    for (let i = 0; i < pts.length; i++) {
      const a = pts[i];
      for (let j = i + 1; j < pts.length; j++) {
        const b = pts[j], dx = a.x - b.x, dy = a.y - b.y;
        if (Math.abs(dx) > LINK || Math.abs(dy) > LINK) continue;
        const d = Math.hypot(dx, dy);
        if (d < LINK) {
          ctx.strokeStyle = `rgba(182,140,255,${(1 - d / LINK) * .26})`;
          ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
        }
      }
      ctx.fillStyle = 'rgba(214,190,255,.6)';
      ctx.beginPath(); ctx.arc(a.x, a.y, 1.6, 0, 6.283); ctx.fill();
    }
    raf = requestAnimationFrame(draw);
  };
  size(); draw();
  let rt;
  addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(size, 150); });
  document.addEventListener('visibilitychange', () => { cancelAnimationFrame(raf); if (!document.hidden) draw(); });

  if (!fine) return;

  /* pointer effects */
  const glow = $('#glow');
  const wrap = $('#tilt');
  addEventListener('pointermove', (e) => {
    mouse.x = e.clientX; mouse.y = e.clientY;
    glow.style.setProperty('--x', e.clientX + 'px');
    glow.style.setProperty('--y', e.clientY + 'px');
    if (wrap && scrollY < innerHeight) {
      const nx = e.clientX / innerWidth - .5, ny = e.clientY / innerHeight - .5;
      wrap.style.setProperty('--ry', nx * 14 + 'deg');
      wrap.style.setProperty('--rx', -ny * 10 + 'deg');
      wrap.style.setProperty('--px', -nx * 14 + 'px');
      wrap.style.setProperty('--py', -ny * 10 + 'px');
    }
  }, { passive: true });
  document.addEventListener('pointerleave', () => { mouse.x = mouse.y = -9999; });

  $$('.node, .project, .stage-panel, .stat, .code-card').forEach((el) => {
    el.classList.add('spot');
    el.addEventListener('pointermove', (e) => {
      const r = el.getBoundingClientRect();
      el.style.setProperty('--mx', e.clientX - r.left + 'px');
      el.style.setProperty('--my', e.clientY - r.top + 'px');
    });
  });
  $$('.node, .stat, .code-card').forEach((el) => {
    el.classList.add('tilt');
    el.addEventListener('pointermove', (e) => {
      if (el.classList.contains('rv')) return;
      const r = el.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
      el.style.transform = `perspective(900px) rotateX(${-y * 9}deg) rotateY(${x * 9}deg) translateY(-4px)`;
    });
    el.addEventListener('pointerleave', () => { el.style.transform = ''; });
  });
  $$('.btn, .links a').forEach((el) => {
    el.addEventListener('pointermove', (e) => {
      const r = el.getBoundingClientRect();
      el.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * .28}px, ${(e.clientY - r.top - r.height / 2) * .4}px)`;
    });
    el.addEventListener('pointerleave', () => { el.style.transform = ''; });
  });
})();
