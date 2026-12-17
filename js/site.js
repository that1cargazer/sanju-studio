/**
 * SANJU STUDIO — MINIMAL SITE INTERACTIONS
 * Mobile drawer, adaptive dark/light header, clipboard email copy, and mailto draft form.
 */

document.addEventListener('DOMContentLoaded', () => {
  const header = document.getElementById('siteHeader');
  const menuBtn = document.querySelector('.mobile-menu-btn');
  const nav = document.getElementById('primaryNav');

  /* --- Mobile Drawer --- */
  if (menuBtn && nav) {
    const label = menuBtn.querySelector('span');
    const closeMenu = () => {
      nav.classList.remove('is-open');
      header?.classList.remove('is-menu-open');
      menuBtn.setAttribute('aria-expanded', 'false');
      if (label) label.textContent = 'Menu';
      document.body.style.overflow = '';
    };

    menuBtn.addEventListener('click', () => {
      const opening = !nav.classList.contains('is-open');
      nav.classList.toggle('is-open', opening);
      header?.classList.toggle('is-menu-open', opening);
      menuBtn.setAttribute('aria-expanded', String(opening));
      if (label) label.textContent = opening ? 'Close' : 'Menu';
      document.body.style.overflow = opening ? 'hidden' : '';
    });

    nav.querySelectorAll('a').forEach((link) => link.addEventListener('click', closeMenu));
    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && nav.classList.contains('is-open')) {
        closeMenu();
        menuBtn.focus();
      }
    });
    window.addEventListener('resize', () => {
      if (window.innerWidth > 900 && nav.classList.contains('is-open')) closeMenu();
    });
  }

  /* --- Chapter-Adaptive Sticky Header --- */
  if (header) {
    const sections = Array.from(document.querySelectorAll('section[data-theme]'));
    let ticking = false;
    const updateHeader = () => {
      ticking = false;
      header.classList.toggle('is-scrolled', window.scrollY > 16);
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
        requestAnimationFrame(updateHeader);
      }
    };
    updateHeader();
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule, { passive: true });
  }

  /* --- Toast helper --- */
  let toastTimer = null;
  const showToast = (msg) => {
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
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('is-visible'), 2200);
  };

  /* --- Copy Email --- */
  document.querySelectorAll('[data-action="copy-email"]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const email = btn.dataset.email || 'drpsanju2007@gmail.com';
      try {
        await navigator.clipboard.writeText(email);
        showToast(`Copied ${email}`);
      } catch (_) {
        showToast(email);
      }
    });
  });

  /* --- Contact Mailto Draft Form --- */
  const form = document.getElementById('contactForm');
  if (form) {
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
      showToast('Draft copied — opening your mail app');
      window.location.href = `mailto:drpsanju2007@gmail.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    });
  }
});
