/**
 * SANJU STUDIO — INTERACTIVE PORTFOLIO ENGINE
 * Zero framework dependencies · ES Module · View Transitions · Web Audio · Live Canvas Demos
 */

const DOMAIN_META = {
  frontend: {
    text: 'Responsive interfaces, canvas tooling, and zero-dependency browser apps like Glyphloom.',
    href: '#proj-glyphloom',
    cta: 'Try the live Glyphloom demo'
  },
  uiux: {
    text: 'Typography scale, contrast-audited color systems, progressive disclosure, and tactile micro-interactions.',
    href: '#focus',
    cta: 'Read the design craft notes'
  },
  product: {
    text: 'Turning ideas from parametric CAD and ESP32 hardware into usable, documented products like Orbis Rover.',
    href: '#proj-roboball',
    cta: 'Test the Orbis gyro simulator'
  },
  data: {
    text: 'Exploring dashboards, structured visual hierarchies, and clear information systems as part of my roadmap.',
    href: '#roadmap',
    cta: 'View learning roadmap'
  }
};

const ORBIS_SUBSYSTEMS = [
  {
    title: '220 mm Interlocking Spherical Shell',
    body: 'Parametric outer enclosure shipped both as full top/bottom hemispheres and an 8-piece quadrant split so the entire sphere prints cleanly on compact desktop FDM beds.',
    spec: 'cad/stl/shell/ · 220 mm ID · Full hemispheres + 8 print quadrants'
  },
  {
    title: 'Monolithic Coaxial Reaction-Wheel Chassis',
    body: 'Single watertight manifold3d solid combining a dual-deck vertical reaction-wheel arch (Z = 43 / 61 mm), unobstructed horizontal drive bays, and a fused lower 3S LiPo ballast tray.',
    spec: 'cad/scripts/build_monolithic_chassis.py · >= 2.0 mm flywheel clearance'
  },
  {
    title: '65 mm Perimeter-Weighted Flywheel',
    body: 'Parametric 65 mm reaction wheel with 12 perimeter M5 hex-nut ballast pockets maximizing rotational inertia on a 9 mm M2 brushless rotor hub (Emax ECOII 2004).',
    spec: 'cad/scripts/generate_flywheel.py · 65 mm OD · 12x M5 ballast pockets'
  },
  {
    title: 'ESP32 Reaction & Drive Firmware',
    body: 'Header-only C++ driver managing dual BLHeli_S 20A 3D-mode ESCs (50 Hz 16-bit LEDC), 50% duty-clamped 3S-safe TT drive motors, and a Z-axis gyro rate PID stabilizer.',
    spec: 'firmware/reaction_wheel/OrbisReactionDriver.hpp · 20 kHz drive PWM'
  },
  {
    title: 'WebSocket Telemetry & Failsafe Watchdog',
    body: 'Port 80/81 SoftAP interface streaming 20 Hz JSON pose, RPM, IMU attitude, and INA219 power telemetry with a strict 2000 ms comms watchdog and latched hardware E-stop.',
    spec: 'docs/COMMUNICATION_PROTOCOL.md · 50 Hz control loop · 20 Hz telemetry'
  }
];

class StudioAudio {
  constructor() {
    this.ctx = null;
    this.enabled = false;
    try {
      this.enabled = sessionStorage.getItem('sanju_studio_sound') === 'on';
    } catch (_) {
      this.enabled = false;
    }
  }

  ensure() {
    if (!this.ctx) {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return null;
      this.ctx = new Ctx();
    }
    if (this.ctx.state === 'suspended') this.ctx.resume().catch(() => {});
    return this.ctx;
  }

  setEnabled(next) {
    this.enabled = Boolean(next);
    try {
      sessionStorage.setItem('sanju_studio_sound', this.enabled ? 'on' : 'off');
    } catch (_) {}
    if (this.enabled) this.playTick(740);
  }

  playTick(freq = 860) {
    if (!this.enabled) return;
    const ctx = this.ensure();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, now);
    osc.frequency.exponentialRampToValueAtTime(freq * 0.55, now + 0.024);
    gain.gain.setValueAtTime(0.032, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.028);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.03);
  }
}

function isEditable(el) {
  if (!el) return false;
  return ['INPUT', 'TEXTAREA', 'SELECT'].includes(el.tagName) || el.isContentEditable;
}

export class StudioEngine {
  constructor() {
    this.audio = new StudioAudio();
    this.prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    this.specActive = false;
    this.specRaf = null;
    this.toastTimer = null;
    this.init();
  }

  init() {
    this.initAdaptiveHeader();
    this.initDepthGaugeFallback();
    this.initChapterCrumb();
    this.initMobileMenu();
    this.initSpecMode();
    this.initCommandPalette();
    this.initGlobalShortcuts();
    this.initReveals();
    this.initHandleFlip();
    this.initEmailCopy();
    this.initFocusDepthToggle();
    this.initHeroInstrument();
    this.initGlyphloomMiniDemo();
    this.initOrbisGyroSimulator();
    this.initOrbisSubsystems();
    this.initMotionSandbox();
    this.initContactForm();
  }

  showToast(msg) {
    let el = document.getElementById('studioToast');
    if (!el) {
      el = document.createElement('div');
      el.id = 'studioToast';
      el.className = 'studio-toast';
      el.setAttribute('role', 'status');
      el.setAttribute('aria-live', 'polite');
      document.body.appendChild(el);
    }
    el.textContent = msg;
    el.classList.add('is-visible');
    clearTimeout(this.toastTimer);
    this.toastTimer = setTimeout(() => el.classList.remove('is-visible'), 2200);
  }

  async copyEmail(email = 'drpsanju2007@gmail.com') {
    try {
      await navigator.clipboard.writeText(email);
      this.showToast(`Copied ${email}`);
    } catch (_) {
      this.showToast(email);
    }
    this.audio.playTick(780);
  }

  initAdaptiveHeader() {
    const header = document.getElementById('siteHeader');
    if (!header) return;
    const sections = Array.from(document.querySelectorAll('section[data-theme]'));
    let ticking = false;

    const update = () => {
      ticking = false;
      header.classList.toggle('is-scrolled', window.scrollY > 20);
      if (this.specActive) {
        header.classList.remove('is-dark-chapter');
        return;
      }
      const probeY = header.offsetHeight + 18;
      let dark = false;
      for (const sec of sections) {
        const r = sec.getBoundingClientRect();
        if (r.top <= probeY && r.bottom >= probeY) {
          dark = sec.dataset.theme === 'dark';
          break;
        }
      }
      header.classList.toggle('is-dark-chapter', dark);
    };

    const schedule = () => {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(update);
      }
    };

    this.refreshHeader = update;
    update();
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule, { passive: true });
  }

  initDepthGaugeFallback() {
    const bar = document.getElementById('depthGaugeBar');
    if (!bar) return;
    if (typeof CSS !== 'undefined' && CSS.supports && CSS.supports('animation-timeline: scroll()') && !this.prefersReduced) {
      return;
    }
    const update = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const ratio = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
      bar.style.transform = `scaleX(${ratio.toFixed(4)})`;
    };
    update();
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update, { passive: true });
  }

  initChapterCrumb() {
    const crumb = document.getElementById('chapterCrumb');
    const sections = Array.from(document.querySelectorAll('section[data-chapter]'));
    if (!crumb || !sections.length) return;
    const navLinks = Array.from(document.querySelectorAll('.nav-list a[href^="#"]'));

    const setChapter = (sec) => {
      const name = sec.getAttribute('data-chapter');
      if (!name || name === 'Intro') {
        crumb.classList.remove('is-active');
      } else {
        crumb.textContent = `/ ${name}`;
        crumb.classList.add('is-active');
      }
      const id = sec.id;
      navLinks.forEach((a) => {
        const h = a.getAttribute('href');
        const active =
          (h === '#focus' && id === 'focus') ||
          (h === '#proj-glyphloom' && (id === 'proj-glyphloom' || id === 'proj-roboball')) ||
          (h === '#roadmap' && id === 'roadmap');
        a.classList.toggle('is-active', active);
      });
    };

    const obs = new IntersectionObserver(
      (entries) => {
        const top = entries.filter((e) => e.isIntersecting).sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
        if (top) setChapter(top.target);
      },
      { threshold: [0.15, 0.4], rootMargin: '-12% 0px -45% 0px' }
    );
    sections.forEach((s) => obs.observe(s));
  }

  initMobileMenu() {
    const header = document.getElementById('siteHeader');
    const btn = document.querySelector('.mobile-menu-btn');
    const nav = document.getElementById('primaryNav');
    if (!btn || !nav) return;
    const label = btn.querySelector('span');

    const close = () => {
      nav.classList.remove('is-open');
      header?.classList.remove('is-menu-open');
      btn.setAttribute('aria-expanded', 'false');
      if (label) label.textContent = 'Menu';
      document.body.style.overflow = '';
    };

    btn.addEventListener('click', () => {
      const open = !nav.classList.contains('is-open');
      nav.classList.toggle('is-open', open);
      header?.classList.toggle('is-menu-open', open);
      btn.setAttribute('aria-expanded', String(open));
      if (label) label.textContent = open ? 'Close' : 'Menu';
      document.body.style.overflow = open ? 'hidden' : '';
      this.audio.playTick(open ? 760 : 540);
    });

    nav.querySelectorAll('a, button').forEach((el) => el.addEventListener('click', close));
    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && nav.classList.contains('is-open')) {
        close();
        btn.focus();
      }
    });
    window.addEventListener('resize', () => {
      if (window.innerWidth > 980 && nav.classList.contains('is-open')) close();
    });
  }

  initSpecMode() {
    const root = document.documentElement;
    const toggleBtn = document.getElementById('specToggleBtn');
    const exitBtn = document.getElementById('specExitBtn');
    const statsEl = document.getElementById('specStats');
    const themeMeta = document.querySelector('meta[name="theme-color"]');

    let frames = 0;
    let lastSample = performance.now();
    let fps = 60;

    const renderStats = () => {
      if (!statsEl) return;
      const nodes = document.getElementsByTagName('*').length;
      statsEl.textContent = `SPEC GRID · ${window.innerWidth}x${window.innerHeight} · ${nodes} nodes · ${fps} fps`;
    };

    const startHud = () => {
      if (this.specRaf) return;
      frames = 0;
      lastSample = performance.now();
      renderStats();
      const tick = (now) => {
        if (!this.specActive) {
          this.specRaf = null;
          return;
        }
        frames += 1;
        if (now - lastSample >= 600) {
          fps = Math.min(120, Math.max(1, Math.round((frames * 1000) / (now - lastSample))));
          frames = 0;
          lastSample = now;
          renderStats();
        }
        this.specRaf = requestAnimationFrame(tick);
      };
      this.specRaf = requestAnimationFrame(tick);
    };

    const apply = (next, silent = false) => {
      this.specActive = Boolean(next);
      root.classList.toggle('spec-mode', this.specActive);
      if (toggleBtn) toggleBtn.setAttribute('aria-pressed', String(this.specActive));
      if (themeMeta) themeMeta.setAttribute('content', this.specActive ? '#0f131d' : '#faf8f5');
      try {
        sessionStorage.setItem('sanju_studio_spec', this.specActive ? 'on' : 'off');
      } catch (_) {}
      if (this.specActive) {
        startHud();
      } else if (this.specRaf) {
        cancelAnimationFrame(this.specRaf);
        this.specRaf = null;
      }
      if (this.refreshHeader) this.refreshHeader();
      if (!silent) this.audio.playTick(this.specActive ? 640 : 500);
    };

    const toggle = (evt) => {
      let x = window.innerWidth * 0.84;
      let y = 34;
      if (evt && typeof evt.clientX === 'number' && (evt.clientX > 0 || evt.clientY > 0)) {
        x = evt.clientX;
        y = evt.clientY;
      } else if (toggleBtn) {
        const r = toggleBtn.getBoundingClientRect();
        if (r.width > 0) {
          x = r.left + r.width / 2;
          y = r.top + r.height / 2;
        }
      }
      const rad = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y)) + 24;
      root.style.setProperty('--vt-x', `${Math.round(x)}px`);
      root.style.setProperty('--vt-y', `${Math.round(y)}px`);
      root.style.setProperty('--vt-r', `${Math.ceil(rad)}px`);

      const next = !this.specActive;
      if (typeof document.startViewTransition === 'function' && !this.prefersReduced) {
        root.classList.add('vt-spec');
        try {
          const vt = document.startViewTransition(() => apply(next));
          vt.finished.finally(() => root.classList.remove('vt-spec'));
        } catch (_) {
          root.classList.remove('vt-spec');
          apply(next);
        }
      } else {
        apply(next);
      }
    };

    this.toggleSpec = toggle;
    if (toggleBtn) toggleBtn.addEventListener('click', (e) => toggle(e));
    if (exitBtn) exitBtn.addEventListener('click', (e) => this.specActive && toggle(e));
    window.addEventListener('resize', () => this.specActive && renderStats(), { passive: true });

    try {
      if (sessionStorage.getItem('sanju_studio_spec') === 'on') apply(true, true);
    } catch (_) {}
  }

  initCommandPalette() {
    const dialog = document.getElementById('cmdDialog');
    const openBtn = document.getElementById('cmdOpenBtn');
    const closeBtn = document.getElementById('cmdCloseBtn');
    const input = document.getElementById('cmdInput');
    const list = document.getElementById('cmdList');
    const soundStatus = document.getElementById('cmdSoundStatus');
    if (!dialog || !input || !list) return;

    const onIndex = Boolean(document.getElementById('focus'));
    let activeIdx = 0;
    let items = [];

    const updateSound = () => {
      if (soundStatus) soundStatus.textContent = `Clicks: ${this.audio.enabled ? 'On' : 'Off'}`;
    };

    const go = (target) => {
      if (dialog.open) dialog.close();
      if (target.startsWith('#') && onIndex) {
        const el = document.querySelector(target);
        if (el) el.scrollIntoView({ behavior: this.prefersReduced ? 'auto' : 'smooth' });
      } else if (target.startsWith('#')) {
        window.location.href = `index.html${target}`;
      } else {
        window.location.href = target;
      }
    };

    const commands = () => [
      {
        label: this.specActive ? 'Exit Design Spec Grid mode' : 'Enter Design Spec Grid mode',
        meta: 'Press G',
        kw: 'spec grid inspect blueprint redline layout',
        run: () => {
          if (dialog.open) dialog.close();
          if (this.toggleSpec) this.toggleSpec();
        }
      },
      {
        label: this.audio.enabled ? 'Mute tactile UI clicks' : 'Enable subtle tactile UI clicks',
        meta: 'Web Audio',
        kw: 'audio sound clicks mute',
        run: () => {
          this.audio.setEnabled(!this.audio.enabled);
          updateSound();
          this.showToast(this.audio.enabled ? 'Tactile clicks enabled' : 'Tactile clicks muted');
          render(input.value);
        }
      },
      {
        label: 'Copy email (drpsanju2007@gmail.com)',
        meta: 'Clipboard',
        kw: 'email mail contact copy sanju',
        run: () => {
          if (dialog.open) dialog.close();
          this.copyEmail('drpsanju2007@gmail.com');
        }
      },
      { label: 'Jump to Focus & Craft', meta: 'Chapter I', kw: 'focus frontend ui ux product data', run: () => go('#focus') },
      { label: 'Jump to Glyphloom live type demo', meta: 'Chapter II', kw: 'glyphloom typography canvas poster lyrics', run: () => go('#proj-glyphloom') },
      { label: 'Jump to Orbis Rover & gyro simulator', meta: 'Chapter III', kw: 'roboball orbis rover robotics cad esp32 gyro', run: () => go('#proj-roboball') },
      { label: 'Jump to Learning Roadmap', meta: 'Chapter IV', kw: 'roadmap react typescript nextjs tailwind upcoming', run: () => go('#roadmap') },
      { label: 'Open Notebook & Motion Sandbox', meta: 'Page', kw: 'notebook personal motion curves easing shelf', run: () => go('notebook.html') },
      { label: 'Open Contact & Availability', meta: 'Page', kw: 'contact email availability vit vellore', run: () => go('contact.html') },
      {
        label: 'Open GitHub (@that1cargazer)',
        meta: 'External',
        kw: 'github code that1cargazer repositories',
        run: () => {
          if (dialog.open) dialog.close();
          window.open('https://github.com/that1cargazer', '_blank', 'noopener,noreferrer');
        }
      }
    ];

    const syncHighlight = () => {
      list.querySelectorAll('.cmd-item-btn').forEach((btn, i) => {
        btn.classList.toggle('is-focused', i === activeIdx);
        btn.setAttribute('aria-selected', String(i === activeIdx));
      });
    };

    const render = (q = '') => {
      const s = q.trim().toLowerCase();
      items = s ? commands().filter((c) => `${c.label} ${c.meta} ${c.kw}`.toLowerCase().includes(s)) : commands();
      activeIdx = 0;
      list.innerHTML = '';
      if (!items.length) {
        const li = document.createElement('li');
        li.className = 'cmd-item-btn';
        li.textContent = 'No matching commands. Try "spec", "glyphloom", "roboball", or "notebook".';
        list.appendChild(li);
        return;
      }
      items.forEach((item, idx) => {
        const li = document.createElement('li');
        li.setAttribute('role', 'option');
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = `cmd-item-btn${idx === 0 ? ' is-focused' : ''}`;
        btn.innerHTML = `<span>${item.label}</span><span class="cmd-item-meta">${item.meta}</span>`;
        btn.addEventListener('mouseenter', () => {
          activeIdx = idx;
          syncHighlight();
        });
        btn.addEventListener('click', () => item.run());
        li.appendChild(btn);
        list.appendChild(li);
      });
    };

    const open = () => {
      updateSound();
      input.value = '';
      render('');
      dialog.showModal();
      input.focus();
      this.audio.playTick(760);
    };

    this.openPalette = open;
    if (openBtn) openBtn.addEventListener('click', open);
    if (closeBtn) closeBtn.addEventListener('click', () => dialog.close());
    dialog.addEventListener('click', (e) => {
      if (e.target === dialog) dialog.close();
    });
    input.addEventListener('input', () => render(input.value));
    input.addEventListener('keydown', (e) => {
      if (!items.length) return;
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        activeIdx = (activeIdx + 1) % items.length;
        syncHighlight();
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        activeIdx = (activeIdx - 1 + items.length) % items.length;
        syncHighlight();
      } else if (e.key === 'Enter') {
        e.preventDefault();
        items[activeIdx]?.run();
      }
    });
  }

  initGlobalShortcuts() {
    window.addEventListener('keydown', (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        if (this.openPalette) this.openPalette();
        return;
      }
      if (!e.ctrlKey && !e.metaKey && !e.altKey && e.key.toLowerCase() === 'g' && !isEditable(document.activeElement)) {
        const dlg = document.getElementById('cmdDialog');
        if (dlg && dlg.open) return;
        e.preventDefault();
        if (this.toggleSpec) this.toggleSpec();
      }
    });
  }

  initReveals() {
    const els = Array.from(document.querySelectorAll('[data-reveal]'));
    if (!els.length) return;
    if (this.prefersReduced || typeof IntersectionObserver === 'undefined') {
      els.forEach((el) => el.classList.add('is-revealed'));
      return;
    }
    const obs = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-revealed');
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12 }
    );
    els.forEach((el) => obs.observe(el));
  }

  initHandleFlip() {
    const btn = document.getElementById('handleFlipBtn');
    if (!btn) return;
    let showingHandle = true;
    btn.addEventListener('click', () => {
      showingHandle = !showingHandle;
      btn.textContent = showingHandle ? 'that1cargazer' : 'Sanju';
      this.audio.playTick(showingHandle ? 820 : 660);
    });
  }

  initEmailCopy() {
    document.querySelectorAll('[data-action="copy-email"]').forEach((btn) => {
      btn.addEventListener('click', () => this.copyEmail(btn.dataset.email || 'drpsanju2007@gmail.com'));
    });
  }

  initFocusDepthToggle() {
    const group = document.getElementById('focusDepthToggle');
    if (!group) return;
    const btns = Array.from(group.querySelectorAll('.depth-btn'));
    const panels = Array.from(document.querySelectorAll('[data-depth-collapse]'));

    btns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const detailed = btn.dataset.depth === 'detailed';
        btns.forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
        panels.forEach((p) => {
          p.classList.toggle('is-open', detailed);
          p.setAttribute('aria-hidden', String(!detailed));
        });
        this.audio.playTick(detailed ? 780 : 600);
      });
    });
  }

  /* --- Hero Pointer-Reactive 4-Domain Canvas --- */
  initHeroInstrument() {
    const canvas = document.getElementById('heroCraftCanvas');
    const readout = document.getElementById('domainReadoutText');
    const jumpLink = document.getElementById('domainJumpLink');
    const tabs = Array.from(document.querySelectorAll('.domain-btn'));
    if (!canvas || !tabs.length) return;

    const ctx = canvas.getContext('2d');
    let active = 'frontend';
    let tx = 0.56;
    let ty = 0.48;
    let px = 0.56;
    let py = 0.48;
    let visible = true;
    let t = 0;

    const select = (key) => {
      active = key;
      tabs.forEach((b) => b.setAttribute('aria-selected', String(b.dataset.domain === key)));
      const meta = DOMAIN_META[key];
      if (meta && readout && jumpLink) {
        readout.textContent = meta.text;
        jumpLink.href = meta.href;
        jumpLink.textContent = meta.cta;
      }
      this.audio.playTick(740);
    };

    tabs.forEach((b) => b.addEventListener('click', () => select(b.dataset.domain)));
    canvas.addEventListener('pointermove', (e) => {
      const r = canvas.getBoundingClientRect();
      tx = Math.min(1, Math.max(0, (e.clientX - r.left) / r.width));
      ty = Math.min(1, Math.max(0, (e.clientY - r.top) / r.height));
    });

    const obs = new IntersectionObserver((entries) => {
      visible = entries[0]?.isIntersecting ?? true;
    });
    obs.observe(canvas);

    const draw = () => {
      requestAnimationFrame(draw);
      if (!visible) return;
      px += (tx - px) * 0.14;
      py += (ty - py) * 0.14;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = canvas.clientWidth || 500;
      const h = canvas.clientHeight || 204;
      if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
        canvas.width = Math.round(w * dpr);
        canvas.height = Math.round(h * dpr);
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      t += this.prefersReduced ? 0 : 0.024;

      ctx.fillStyle = '#0c0d13';
      ctx.fillRect(0, 0, w, h);

      // Subtle dot grid
      ctx.fillStyle = 'rgba(250,248,245,0.08)';
      for (let gx = 16; gx < w; gx += 24) {
        for (let gy = 16; gy < h; gy += 24) {
          ctx.fillRect(gx, gy, 1.5, 1.5);
        }
      }

      if (active === 'frontend') {
        const boxW = 130 + px * (w - 210);
        const boxH = 116;
        const bx = (w - boxW) / 2;
        const by = (h - boxH) / 2;
        ctx.strokeStyle = '#7aa2ff';
        ctx.lineWidth = 1.5;
        ctx.strokeRect(bx, by, boxW, boxH);
        ctx.fillStyle = 'rgba(122,162,255,0.09)';
        ctx.fillRect(bx, by, boxW, 24);
        const cols = boxW > 300 ? 3 : boxW > 210 ? 2 : 1;
        const gap = 10;
        const cw = (boxW - gap * (cols + 1)) / cols;
        ctx.strokeStyle = 'rgba(250,248,245,0.28)';
        for (let i = 0; i < cols; i++) {
          ctx.strokeRect(bx + gap + i * (cw + gap), by + 34, cw, boxH - 44);
        }
        ctx.fillStyle = '#b7b2a8';
        ctx.font = '11px "JetBrains Mono", monospace';
        ctx.fillText(`viewport: ${Math.round(320 + px * 1120)}px · ${cols}-col grid`, 14, h - 12);
      } else if (active === 'uiux') {
        const cx = w * (0.25 + px * 0.5);
        const cy = h * (0.28 + py * 0.44);
        [24, 48, 76].forEach((r, idx) => {
          ctx.beginPath();
          ctx.arc(cx, cy, r + Math.sin(t + idx) * 2.5, 0, Math.PI * 2);
          ctx.strokeStyle = idx === 0 ? '#7aa2ff' : 'rgba(250,248,245,0.2)';
          ctx.lineWidth = idx === 0 ? 1.8 : 1;
          ctx.stroke();
        });
        ctx.strokeStyle = 'rgba(217,155,38,0.55)';
        ctx.setLineDash([4, 4]);
        ctx.beginPath();
        ctx.moveTo(0, cy);
        ctx.lineTo(w, cy);
        ctx.moveTo(cx, 0);
        ctx.lineTo(cx, h);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.fillStyle = '#b7b2a8';
        ctx.font = '11px "JetBrains Mono", monospace';
        ctx.fillText(`8px rhythm · focus (${Math.round(cx)}, ${Math.round(cy)})`, 14, h - 12);
      } else if (active === 'product') {
        const cx = w / 2;
        const cy = h / 2 - 4;
        const R = 64;
        const angle = (px - 0.5) * 1.4 + Math.sin(t * 0.7) * 0.12;
        ctx.strokeStyle = 'rgba(250,248,245,0.4)';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.arc(cx, cy, R, 0, Math.PI * 2);
        ctx.stroke();

        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(angle);
        ctx.strokeStyle = '#7aa2ff';
        ctx.lineWidth = 1.8;
        ctx.strokeRect(-26, -12, 52, 24);
        ctx.strokeStyle = '#d99b26';
        ctx.beginPath();
        ctx.arc(0, 0, 22, 0, Math.PI * 2);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(0, -R + 8);
        ctx.stroke();
        ctx.restore();

        ctx.fillStyle = '#b7b2a8';
        ctx.font = '11px "JetBrains Mono", monospace';
        ctx.fillText(`orbis 220mm shell · yaw ${(angle * 57.3).toFixed(1)} deg`, 14, h - 12);
      } else {
        const pad = 28;
        ctx.beginPath();
        for (let i = 0; i <= 40; i++) {
          const u = i / 40;
          const x = pad + u * (w - pad * 2);
          const v = 0.5 + 0.28 * Math.sin(u * 8 + t) + 0.16 * Math.cos(u * 15 - px * 4);
          const y = h - 30 - v * (h - 60);
          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.strokeStyle = '#7aa2ff';
        ctx.lineWidth = 2;
        ctx.stroke();

        const probeX = pad + px * (w - pad * 2);
        ctx.strokeStyle = 'rgba(250,248,245,0.28)';
        ctx.beginPath();
        ctx.moveTo(probeX, 18);
        ctx.lineTo(probeX, h - 26);
        ctx.stroke();
        ctx.fillStyle = '#b7b2a8';
        ctx.font = '11px "JetBrains Mono", monospace';
        ctx.fillText(`series sample t=${(px * 10).toFixed(1)}s · interactive inspection`, 14, h - 12);
      }
    };

    requestAnimationFrame(draw);
  }

  /* --- Chapter II: Glyphloom Live Generative Type Mini-Studio --- */
  initGlyphloomMiniDemo() {
    const canvas = document.getElementById('glyphloomMiniCanvas');
    const input = document.getElementById('glyphloomWordInput');
    const moodBtns = Array.from(document.querySelectorAll('.mood-btn'));
    if (!canvas || !input) return;

    const ctx = canvas.getContext('2d');
    const MOODS = {
      starlight: { bg: '#070914', text: '#faf8f5', primary: '#f4c652', secondary: '#4d7cff', soft: 'rgba(122,162,255,0.22)' },
      sakura: { bg: '#140b12', text: '#fff6f8', primary: '#ff8fb3', secondary: '#f3a765', soft: 'rgba(255,143,179,0.2)' },
      tide: { bg: '#07141d', text: '#f2f9fc', primary: '#56cfe1', secondary: '#7aa2ff', soft: 'rgba(86,207,225,0.2)' }
    };
    let mood = 'starlight';
    let word = input.value || 'sanju';
    let visible = true;
    let t = 0;

    input.addEventListener('input', () => {
      word = (input.value || 'sanju').slice(0, 14);
    });

    moodBtns.forEach((b) => {
      b.addEventListener('click', () => {
        mood = b.dataset.mood || 'starlight';
        moodBtns.forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
        this.audio.playTick(760);
      });
    });

    const obs = new IntersectionObserver((entries) => {
      visible = entries[0]?.isIntersecting ?? true;
    });
    obs.observe(canvas);

    const hash = (n) => {
      const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
      return x - Math.floor(x);
    };

    const drawStarburst = (x, y, r, color) => {
      ctx.save();
      ctx.translate(x, y);
      ctx.strokeStyle = color;
      ctx.lineWidth = 1.4;
      for (let i = 0; i < 8; i++) {
        const a = (i * Math.PI) / 4;
        const len = i % 2 === 0 ? r : r * 0.55;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(Math.cos(a) * len, Math.sin(a) * len);
        ctx.stroke();
      }
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.22, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    };

    const drawCrescent = (x, y, r, rot, color) => {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(rot);
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.arc(0, 0, r, 0.55, Math.PI * 2 - 0.55, false);
      ctx.arc(r * 0.42, 0, r * 0.82, Math.PI * 2 - 0.68, 0.68, true);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    };

    const drawSakuraBlossom = (x, y, r, rot, color, center) => {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(rot);
      ctx.fillStyle = color;
      for (let p = 0; p < 5; p++) {
        ctx.save();
        ctx.rotate((p * Math.PI * 2) / 5);
        ctx.beginPath();
        ctx.ellipse(0, -r * 0.62, r * 0.34, r * 0.58, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
      ctx.fillStyle = center;
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.22, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    };

    const draw = () => {
      requestAnimationFrame(draw);
      if (!visible) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = canvas.clientWidth || 900;
      const h = canvas.clientHeight || 360;
      if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
        canvas.width = Math.round(w * dpr);
        canvas.height = Math.round(h * dpr);
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      t += this.prefersReduced ? 0 : 0.016;

      const pal = MOODS[mood];
      ctx.fillStyle = pal.bg;
      ctx.fillRect(0, 0, w, h);

      // Subtle atmospheric center glow
      const glow = ctx.createRadialGradient(w / 2, h / 2, 10, w / 2, h / 2, Math.max(w, h) * 0.48);
      glow.addColorStop(0, pal.soft);
      glow.addColorStop(1, 'transparent');
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, w, h);

      // Subtle ambient particles
      for (let s = 0; s < 26; s++) {
        const sx = hash(s * 7 + 1) * w;
        const sy = hash(s * 13 + 3) * h;
        const twinkle = 0.25 + 0.55 * (0.5 + 0.5 * Math.sin(t * 1.6 + s));
        ctx.fillStyle = s % 3 === 0 ? pal.primary : pal.text;
        ctx.globalAlpha = twinkle * 0.45;
        ctx.beginPath();
        ctx.arc(sx, sy, s % 4 === 0 ? 1.8 : 1.1, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      const display = word.trim() || 'sanju';
      const fontSize = Math.min(138, Math.max(52, Math.floor((w * 0.72) / Math.max(3.6, display.length * 0.58))));
      ctx.font = `600 ${fontSize}px "Fraunces", Georgia, serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';

      const totalW = ctx.measureText(display).width;
      const startX = (w - totalW) / 2;
      const cy = h / 2 + 6;
      const anchors = [];

      // Layer 0: Rich procedural motifs around each letterform
      for (let i = 0; i < display.length; i++) {
        const ch = display[i];
        const code = ch.charCodeAt(0) + i * 23;
        const prefixW = ctx.measureText(display.slice(0, i)).width;
        const charW = ctx.measureText(ch).width;
        const lx = startX + prefixW + charW / 2;
        const sway = Math.sin(t + i * 0.85) * 4;
        const aboveY = cy - fontSize * 0.48 - hash(code + 2) * 32 + sway;
        const belowY = cy + fontSize * 0.44 + hash(code + 5) * 24 - sway * 0.6;
        anchors.push({ x: lx, y: aboveY });

        if (mood === 'starlight') {
          ctx.strokeStyle = pal.secondary;
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.ellipse(lx, cy - fontSize * 0.14, 34 + hash(code) * 36, 20 + hash(code + 3) * 26, (hash(code + 7) - 0.5) * 1.2, 0.15, Math.PI * 1.65);
          ctx.stroke();

          if (i % 3 === 0) {
            drawCrescent(lx - 14, aboveY - 4, 15 + hash(code + 4) * 7, -0.35 + sway * 0.02, pal.primary, pal.bg);
          } else if (i % 3 === 1) {
            drawStarburst(lx + 10, aboveY - 6, 13 + hash(code + 6) * 5, pal.primary);
          } else {
            // Ringed planet orb
            ctx.fillStyle = pal.primary;
            ctx.beginPath();
            ctx.arc(lx, aboveY, 12, 0, Math.PI * 2);
            ctx.fill();
            ctx.strokeStyle = pal.secondary;
            ctx.lineWidth = 1.6;
            ctx.beginPath();
            ctx.ellipse(lx, aboveY, 22, 6.5, -0.28, 0, Math.PI * 2);
            ctx.stroke();
          }

          if (i % 2 === 1) {
            drawCrescent(lx + 8, belowY, 11, 0.55, pal.primary, pal.bg);
          }
        } else if (mood === 'sakura') {
          ctx.strokeStyle = pal.secondary;
          ctx.lineWidth = 2.1;
          ctx.beginPath();
          ctx.moveTo(lx - 38, cy + fontSize * 0.22);
          ctx.bezierCurveTo(lx - 18, cy - fontSize * 0.52, lx + 12, cy - fontSize * 0.58 + sway, lx + 42, cy - fontSize * 0.34 + sway);
          ctx.stroke();

          drawSakuraBlossom(lx - 8, aboveY + 4, 13 + hash(code + 1) * 5, t * 0.25 + i, pal.primary, pal.secondary);
          drawSakuraBlossom(lx + 24, aboveY + 18, 9, -t * 0.2 + i, pal.primary, pal.text);

          if (i % 2 === 0) {
            // Chochin paper lantern hanging below
            const lanY = belowY + 2;
            ctx.strokeStyle = pal.secondary;
            ctx.lineWidth = 1.2;
            ctx.beginPath();
            ctx.moveTo(lx, cy + fontSize * 0.22);
            ctx.lineTo(lx + sway * 0.4, lanY - 11);
            ctx.stroke();
            ctx.fillStyle = pal.secondary;
            ctx.beginPath();
            ctx.ellipse(lx + sway * 0.4, lanY, 9, 12, 0, 0, Math.PI * 2);
            ctx.fill();
            ctx.strokeStyle = pal.bg;
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(lx + sway * 0.4 - 8, lanY - 4);
            ctx.lineTo(lx + sway * 0.4 + 8, lanY - 4);
            ctx.moveTo(lx + sway * 0.4 - 8, lanY + 4);
            ctx.lineTo(lx + sway * 0.4 + 8, lanY + 4);
            ctx.stroke();
          }
        } else {
          // Moonlit Tide Hokusai arcs & crests
          for (let k = 0; k < 4; k++) {
            const rad = 24 + k * 12;
            ctx.strokeStyle = k % 2 === 0 ? pal.primary : pal.secondary;
            ctx.lineWidth = k === 0 ? 2.1 : 1.3;
            ctx.beginPath();
            ctx.arc(lx, cy + fontSize * 0.34, rad, Math.PI * (1.05 + k * 0.04), Math.PI * (1.95 - k * 0.03));
            ctx.stroke();
          }
          // Upper curling wave spray
          ctx.strokeStyle = pal.primary;
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          ctx.arc(lx, aboveY + 14, 16 + hash(code) * 10, Math.PI * 0.9, Math.PI * 2.1);
          ctx.stroke();
          ctx.fillStyle = pal.text;
          ctx.beginPath();
          ctx.arc(lx + 14, aboveY + 4 + sway * 0.4, 2.5, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // Constellation connecting lines for Starlight
      if (mood === 'starlight' && anchors.length > 1) {
        ctx.strokeStyle = 'rgba(122,162,255,0.42)';
        ctx.lineWidth = 1;
        ctx.setLineDash([3, 4]);
        ctx.beginPath();
        anchors.forEach((pt, idx) => (idx === 0 ? ctx.moveTo(pt.x, pt.y) : ctx.lineTo(pt.x, pt.y)));
        ctx.stroke();
        ctx.setLineDash([]);
      }

      // Layer 1: Woodcut keyline + crisp lettering
      ctx.lineWidth = Math.max(6, fontSize * 0.09);
      ctx.lineJoin = 'round';
      ctx.strokeStyle = pal.bg;
      ctx.strokeText(display, w / 2, cy);
      ctx.fillStyle = pal.text;
      ctx.fillText(display, w / 2, cy);
    };

    requestAnimationFrame(draw);
  }

  /* --- Chapter III: Orbis Rover 2D Yaw Stabilization Reaction-Wheel Simulator --- */
  initOrbisGyroSimulator() {
    const canvas = document.getElementById('orbisGyroCanvas');
    const kpSlider = document.getElementById('orbisKp');
    const kdSlider = document.getElementById('orbisKd');
    const kpVal = document.getElementById('orbisKpVal');
    const kdVal = document.getElementById('orbisKdVal');
    const kickBtn = document.getElementById('orbisKickBtn');
    const telemetry = document.getElementById('orbisTelemetry');
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    let theta = 0.55; // rad
    let omega = 0;
    let wheelAngle = 0;
    let wheelSpin = 0;
    let visible = true;

    const getKp = () => parseFloat(kpSlider?.value || '18');
    const getKd = () => parseFloat(kdSlider?.value || '6.5');

    const syncLabels = () => {
      if (kpVal) kpVal.textContent = getKp().toFixed(1);
      if (kdVal) kdVal.textContent = getKd().toFixed(1);
    };
    kpSlider?.addEventListener('input', syncLabels);
    kdSlider?.addEventListener('input', syncLabels);
    syncLabels();

    kickBtn?.addEventListener('click', () => {
      theta = (Math.random() > 0.5 ? 1 : -1) * 0.78;
      omega = (Math.random() - 0.5) * 1.4;
      this.audio.playTick(680);
    });

    const obs = new IntersectionObserver((entries) => {
      visible = entries[0]?.isIntersecting ?? true;
    });
    obs.observe(canvas);

    const step = () => {
      requestAnimationFrame(step);
      if (!visible) return;
      const dt = 1 / 60;
      const kp = getKp();
      const kd = getKd();
      const effort = Math.max(-18, Math.min(18, -kp * theta - kd * omega));
      omega += effort * dt;
      omega *= 0.992;
      theta += omega * dt;
      wheelSpin += -effort * 0.35 * dt;
      wheelSpin *= 0.96;
      wheelAngle += wheelSpin * dt * 12;

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = canvas.clientWidth || 520;
      const h = canvas.clientHeight || 280;
      if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
        canvas.width = Math.round(w * dpr);
        canvas.height = Math.round(h * dpr);
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.fillStyle = '#10131c';
      ctx.fillRect(0, 0, w, h);

      const cx = w / 2;
      const cy = h / 2 - 6;
      const R = 88;

      // Compass radial tick ring
      ctx.strokeStyle = 'rgba(250,248,245,0.14)';
      ctx.lineWidth = 1;
      for (let deg = 0; deg < 360; deg += 15) {
        const a = (deg * Math.PI) / 180;
        const inner = deg % 45 === 0 ? R + 4 : R + 8;
        ctx.beginPath();
        ctx.moveTo(cx + Math.cos(a) * inner, cy + Math.sin(a) * inner);
        ctx.lineTo(cx + Math.cos(a) * (R + 13), cy + Math.sin(a) * (R + 13));
        ctx.stroke();
      }
      ctx.fillStyle = 'rgba(182,177,167,0.65)';
      ctx.font = '10px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      ctx.fillText('0°', cx, cy - R - 18);

      // Yaw error arc
      if (Math.abs(theta) > 0.01) {
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.arc(cx, cy, R - 2, -Math.PI / 2, -Math.PI / 2 + theta, theta < 0);
        ctx.closePath();
        ctx.fillStyle = 'rgba(122,162,255,0.12)';
        ctx.fill();
      }

      // Target 0 deg axis
      ctx.strokeStyle = 'rgba(250,248,245,0.16)';
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      ctx.moveTo(cx, cy - R - 12);
      ctx.lineTo(cx, cy + R + 12);
      ctx.stroke();
      ctx.setLineDash([]);

      // 220mm outer shell
      ctx.strokeStyle = 'rgba(250,248,245,0.5)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(cx, cy, R, 0, Math.PI * 2);
      ctx.stroke();

      // Rotating chassis + heading pointer
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(theta);
      ctx.fillStyle = 'rgba(122,162,255,0.08)';
      ctx.fillRect(-54, -20, 108, 40);
      ctx.strokeStyle = '#7aa2ff';
      ctx.lineWidth = 2;
      ctx.strokeRect(-54, -20, 108, 40);
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(0, -R + 6);
      ctx.stroke();
      ctx.fillStyle = '#7aa2ff';
      ctx.beginPath();
      ctx.arc(0, -R + 6, 4.5, 0, Math.PI * 2);
      ctx.fill();

      // Coaxial 65mm reaction flywheel spinning counter to yaw error
      ctx.rotate(wheelAngle);
      ctx.strokeStyle = '#e5a93c';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.arc(0, 0, 29, 0, Math.PI * 2);
      ctx.stroke();
      for (let s = 0; s < 4; s++) {
        const a = (s * Math.PI) / 2;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(Math.cos(a) * 29, Math.sin(a) * 29);
        ctx.stroke();
      }
      ctx.restore();

      // Bottom torque bar gauge
      const barW = Math.min(200, w - 48);
      const bx = (w - barW) / 2;
      const by = h - 18;
      ctx.fillStyle = 'rgba(250,248,245,0.1)';
      ctx.fillRect(bx, by, barW, 4);
      const norm = Math.max(-1, Math.min(1, effort / 18));
      ctx.fillStyle = '#e5a93c';
      ctx.fillRect(cx, by, norm * (barW / 2), 4);

      if (telemetry) {
        telemetry.textContent = `yaw ${(theta * 57.3).toFixed(1)}° · rate ${(omega * 57.3).toFixed(1)}°/s · torque ${effort.toFixed(1)}`;
      }
    };

    requestAnimationFrame(step);
  }

  initOrbisSubsystems() {
    const tabs = Array.from(document.querySelectorAll('.sub-chip'));
    const titleEl = document.getElementById('orbisSubTitle');
    const bodyEl = document.getElementById('orbisSubBody');
    const specEl = document.getElementById('orbisSubSpec');
    if (!tabs.length || !titleEl) return;

    const select = (idx) => {
      const data = ORBIS_SUBSYSTEMS[idx] || ORBIS_SUBSYSTEMS[0];
      tabs.forEach((b, i) => b.setAttribute('aria-selected', String(i === idx)));
      titleEl.textContent = data.title;
      bodyEl.textContent = data.body;
      specEl.textContent = data.spec;
      this.audio.playTick(720);
    };

    tabs.forEach((b, i) => b.addEventListener('click', () => select(i)));
  }

  /* --- Notebook Motion Curve Sandbox --- */
  initMotionSandbox() {
    const puck = document.getElementById('motionPuck');
    const btns = Array.from(document.querySelectorAll('[data-curve]'));
    const label = document.getElementById('motionCurveLabel');
    if (!puck || !btns.length) return;

    const CURVES = {
      snappy: { css: 'cubic-bezier(0.2, 0.9, 0.3, 1)', dur: 320, desc: 'Snappy UI · 320ms · cubic-bezier(0.2, 0.9, 0.3, 1)' },
      editorial: { css: 'cubic-bezier(0.22, 1, 0.36, 1)', dur: 680, desc: 'Editorial Glide · 680ms · cubic-bezier(0.22, 1, 0.36, 1)' },
      detent: { css: 'cubic-bezier(0.34, 1.45, 0.64, 1)', dur: 520, desc: 'Spring Detent · 520ms · cubic-bezier(0.34, 1.45, 0.64, 1)' }
    };

    let atEnd = false;
    btns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const key = btn.dataset.curve;
        const cfg = CURVES[key] || CURVES.snappy;
        btns.forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
        atEnd = !atEnd;
        const track = puck.parentElement;
        const travel = Math.max(80, (track?.clientWidth || 360) - 82);
        puck.style.transition = this.prefersReduced ? 'none' : `transform ${cfg.dur}ms ${cfg.css}`;
        puck.style.transform = `translateX(${atEnd ? travel : 0}px)`;
        if (label) label.textContent = cfg.desc;
        this.audio.playTick(atEnd ? 800 : 620);
      });
    });
  }

  /* --- Contact Page Zero-Backend Draft Composer --- */
  initContactForm() {
    const form = document.getElementById('contactForm');
    if (!form) return;
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const fd = new FormData(form);
      const name = String(fd.get('name') || '').trim();
      const email = String(fd.get('email') || '').trim();
      const subject = String(fd.get('subject') || 'Hello Sanju').trim();
      const message = String(fd.get('message') || '').trim();
      const body = `From: ${name} (${email})\n\n${message}`;
      try {
        await navigator.clipboard.writeText(`Subject: ${subject}\n\n${body}`);
      } catch (_) {}
      this.showToast('Draft copied — opening your mail app');
      const mailto = `mailto:drpsanju2007@gmail.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
      window.location.href = mailto;
    });
  }
}

document.addEventListener('DOMContentLoaded', () => {
  window.sanjuStudio = new StudioEngine();
});
