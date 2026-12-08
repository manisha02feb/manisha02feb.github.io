(() => {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = (s) => document.querySelector(s);

  document.getElementById('year').textContent = new Date().getFullYear();

  /* ---------- name: split into letters for the load-in ---------- */
  let n = 0;
  document.querySelectorAll('[data-split]').forEach((line) => {
    const text = line.textContent;
    line.textContent = '';
    for (const c of text) {
      const s = document.createElement('span');
      s.className = 'ch';
      s.style.setProperty('--i', n++);
      s.textContent = c;
      line.appendChild(s);
    }
  });

  /* ---------- tenure ---------- */
  const start = new Date(2024, 0, 1);
  const now = new Date();
  const months = (now.getFullYear() - start.getFullYear()) * 12 + now.getMonth() - start.getMonth();
  const y = Math.floor(months / 12), m = months % 12;
  const tenure = [y && `${y} year${y > 1 ? 's' : ''}`, m && `${m} month${m > 1 ? 's' : ''}`].filter(Boolean).join(' ');

  /* ---------- console ---------- */
  const log = $('#log');
  const esc = (s) => s.replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));
  const stamp = () => new Date().toTimeString().slice(0, 8);
  const print = (html) => {
    const p = document.createElement('p');
    p.innerHTML = html;
    log.appendChild(p);
    log.scrollTop = log.scrollHeight;
  };
  const info = (src, msg) => `<span class="t">${stamp()}</span> <span class="info">INFO</span> <span class="k">${src}</span> : ${msg}`;

  const boot = () => [
    `<span class="hi"> :: Manisha Kumari ::</span>          <span class="dim">(software engineer)</span>`,
    ` `,
    info('main', 'Starting ManishaApplication using Java and Spring Boot'),
    info('education', 'B.E. Computer Science, CCET Panjab University, CGPA 8.69'),
    info('certification', 'Oracle Certified Associate, Java SE 8 Programmer'),
    info('HikariPool-1', 'Start completed, connected to PostgreSQL'),
    info('angular', 'Client compiled with TypeScript'),
    info('mapping', 'Mapped 3 projects: /supplier-connect, /hris, /erbc'),
    info('aws', 'Service running on Amazon ECS behind ELB'),
    `<span class="t">${stamp()}</span> <span class="warn">WARN</span> <span class="k">awards</span> : Smart India Hackathon 2022 finalist detected`,
    info('main', `<span class="hi">Started ManishaApplication in ${tenure} at Yamaha Motor Solutions India</span>`),
    `<span class="dim">Still running. Type help below.</span>`,
  ];

  let bootTimer;
  const runBoot = () => {
    clearTimeout(bootTimer);
    log.innerHTML = '';
    const lines = boot();
    if (reduced) { lines.forEach(print); return; }
    let i = 0;
    const next = () => {
      print(lines[i++]);
      if (i < lines.length) bootTimer = setTimeout(next, i < 3 ? 260 : 300 + Math.random() * 260);
    };
    bootTimer = setTimeout(next, 900);
  };
  runBoot();
  $('#replay').addEventListener('click', runBoot);

  const go = (id, label) => {
    document.getElementById(id).scrollIntoView({ behavior: reduced ? 'auto' : 'smooth' });
    return `Opening ${label}.`;
  };
  const commands = {
    help: () => 'Commands: about, work, stack, projects, background, contact, resume, clear',
    about: () => 'Software engineer at Yamaha Motor Solutions India since January 2024. Java, Spring Boot, Angular, PostgreSQL, AWS. Based in the Greater Delhi Area.',
    whoami: () => 'manisha',
    me: () => go('about', 'the about section'),
    work: () => go('work', 'the delivery lifecycle'),
    stack: () => go('stack', 'the stack'),
    projects: () => go('projects', 'the projects'),
    background: () => go('background', 'education and awards'),
    contact: () => go('contact', 'contact details'),
    resume: () => { setTimeout(() => { location.href = 'resume/'; }, 500); return 'Opening the resume.'; },
    java: () => 'openjdk, and an Oracle Certified Associate badge to go with it.',
  };
  $('#prompt').addEventListener('submit', (e) => {
    e.preventDefault();
    const input = $('#cmd');
    const raw = input.value.trim();
    input.value = '';
    if (!raw) return;
    clearTimeout(bootTimer);
    print(`<span class="warn">$</span> <span class="echo">${esc(raw)}</span>`);
    const cmd = raw.toLowerCase();
    if (cmd === 'clear') { log.innerHTML = ''; return; }
    const fn = commands[cmd];
    print(fn ? esc(fn()) : `<span class="dim">Command not found: ${esc(raw)}. Type help to see what works.</span>`);
  });

  /* ---------- delivery pipeline ---------- */
  const stages = [
    { title: 'Start with the people who need it',
      text: 'I work with clients, business stakeholders and cross-functional teams to pin down what is actually being asked for, before anything gets designed.',
      tags: ['Requirement analysis', 'Client communication', 'Agile'] },
    { title: 'Turn the requirement into a design',
      text: 'Business and client requirements become a technical solution: the APIs, the data model, the rules, and who is allowed to do what.',
      tags: ['Solution design', 'REST API design', 'Data modelling'] },
    { title: 'Build it across the stack',
      text: 'Backend in Java and Spring Boot, client in Angular and TypeScript, data in PostgreSQL through JPA and Hibernate. Security, authorization, validation and business rules are part of the build, and so is workflow automation.',
      tags: ['Java', 'Spring Boot', 'Angular', 'TypeScript', 'PostgreSQL', 'JPA/Hibernate'] },
    { title: 'Test it and close the defects',
      text: 'I take features through testing and defect resolution, and tune the PostgreSQL and Hibernate data workflows that turn out slow.',
      tags: ['Testing', 'Defect resolution', 'Query optimization', 'Postman'] },
    { title: 'Coordinate the release',
      text: 'I coordinate release and deployment on AWS, with services on Amazon ECS behind Elastic Load Balancing. As Configuration Controller and audit coordinator across several projects, I also keep release documentation, compliance and audit readiness in order.',
      tags: ['AWS ECS', 'AWS ELB', 'Configuration management', 'Audit and compliance'] },
    { title: 'Own it in production',
      text: 'When something breaks I do the root-cause analysis: logs, database behaviour, API failures, memory issues, connection-pool problems and performance bottlenecks. Then the fix goes back in as an enhancement.',
      tags: ['Incident resolution', 'Root-cause analysis', 'Performance', 'Post-release support'] },
  ];
  const buttons = [...document.querySelectorAll('#stages button')];
  const panel = $('#panel');
  let current = -1, auto;
  const show = (i) => {
    if (i === current) return;
    current = i;
    const s = stages[i];
    buttons.forEach((b, j) => {
      b.classList.toggle('on', j === i);
      b.classList.toggle('done', j < i);
      b.setAttribute('aria-pressed', j === i);
    });
    const pct = (i / (stages.length - 1)) * 100 + '%';
    $('#fill').style.width = pct;
    $('#token').style.left = pct;
    $('#panel-title').textContent = s.title;
    $('#panel-text').textContent = s.text;
    $('#panel-tags').innerHTML = s.tags.map((t) => `<li>${t}</li>`).join('');
    panel.classList.remove('swap');
    void panel.offsetWidth;
    panel.classList.add('swap');
  };
  const stopAuto = () => { clearInterval(auto); auto = null; };
  buttons.forEach((b) => {
    b.addEventListener('click', () => { stopAuto(); show(+b.dataset.i); });
  });
  show(0);
  if (!reduced && 'IntersectionObserver' in window) {
    let started = false;
    new IntersectionObserver((entries, obs) => {
      if (entries[0].isIntersecting && !started) {
        started = true;
        obs.disconnect();
        auto = setInterval(() => {
          if (current >= stages.length - 1) return stopAuto();
          show(current + 1);
        }, 2600);
      }
    }, { threshold: 0.6 }).observe($('#pipeline'));
    $('#pipeline').addEventListener('pointerdown', stopAuto);
    $('#pipeline').addEventListener('keydown', stopAuto);
  }

  /* ---------- nav: mark current section ---------- */
  const links = [...document.querySelectorAll('.top nav a')];
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (en.isIntersecting) links.forEach((a) => a.classList.toggle('on', a.hash === '#' + en.target.id));
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    links.forEach((a) => { const el = a.hash && document.querySelector(a.hash); if (el) io.observe(el); });
  }

  /* ---------- bokeh: the lights behind her in the photo ---------- */
  const cv = $('#bokeh');
  const ctx = cv.getContext('2d');
  const colours = ['182,140,255', '255,194,74', '214,92,170', '120,96,220'];
  let W, H, orbs = [], raf;
  const size = () => {
    const d = Math.min(devicePixelRatio || 1, 1.5);
    W = innerWidth; H = innerHeight;
    cv.width = W * d; cv.height = H * d;
    ctx.setTransform(d, 0, 0, d, 0, 0);
    const count = Math.round(Math.min(26, Math.max(10, W / 60)));
    orbs = Array.from({ length: count }, () => ({
      x: Math.random() * W, y: Math.random() * H,
      r: 30 + Math.random() * 110,
      c: colours[Math.floor(Math.random() * colours.length)],
      a: 0.03 + Math.random() * 0.07,
      vx: (Math.random() - 0.5) * 0.16, vy: -0.04 - Math.random() * 0.12,
      p: Math.random() * Math.PI * 2,
    }));
  };
  const draw = (t) => {
    ctx.clearRect(0, 0, W, H);
    for (const o of orbs) {
      if (!reduced) {
        o.x += o.vx; o.y += o.vy;
        if (o.y < -o.r) { o.y = H + o.r; o.x = Math.random() * W; }
        if (o.x < -o.r) o.x = W + o.r;
        if (o.x > W + o.r) o.x = -o.r;
      }
      const a = o.a * (0.75 + 0.25 * Math.sin(t / 1800 + o.p));
      const g = ctx.createRadialGradient(o.x, o.y, o.r * 0.55, o.x, o.y, o.r);
      g.addColorStop(0, `rgba(${o.c},${a})`);
      g.addColorStop(0.85, `rgba(${o.c},${a * 1.25})`);
      g.addColorStop(1, `rgba(${o.c},0)`);
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.arc(o.x, o.y, o.r, 0, Math.PI * 2); ctx.fill();
    }
    if (!reduced) raf = requestAnimationFrame(draw);
  };
  size(); draw(0);
  let rt;
  addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(() => { cancelAnimationFrame(raf); size(); draw(0); }, 150); });
  document.addEventListener('visibilitychange', () => {
    cancelAnimationFrame(raf);
    if (!document.hidden && !reduced) raf = requestAnimationFrame(draw);
  });
})();
