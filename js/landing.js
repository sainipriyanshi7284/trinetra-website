/**
 * TRINETRA — Landing Page Interactions
 */

document.addEventListener('DOMContentLoaded', () => {

  // ── Nav scroll effect ──────────────────────────────────
  const nav = document.getElementById('main-nav');
  window.addEventListener('scroll', () => {
    nav?.classList.toggle('scrolled', window.scrollY > 60);
  });

  // ── Hero particles ─────────────────────────────────────
  spawnParticles();

  // ── Scroll reveal ──────────────────────────────────────
  const revealEls = document.querySelectorAll('.reveal');
  const observer  = new IntersectionObserver(
    (entries) => entries.forEach(e => { if (e.isIntersecting) e.target.classList.add('visible'); }),
    { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
  );
  revealEls.forEach(el => observer.observe(el));

  // ── Counter animation ──────────────────────────────────
  animateCounters();

  // ── Attack flow highlight on hover ─────────────────────
  setupFlowDiagram();

  // ── Typing effect for hero ─────────────────────────────
  setupTypingEffect();

  // ── Contact form ───────────────────────────────────────
  setupContactForm();

  // ── Mobile nav ─────────────────────────────────────────
  setupMobileNav();

  // ── Toast utility ──────────────────────────────────────
  window.showToast = showToast;
});

// ── Particles ─────────────────────────────────────────────
function spawnParticles() {
  const hero = document.querySelector('.hero');
  if (!hero) return;

  for (let i = 0; i < 24; i++) {
    const p = document.createElement('div');
    p.className = 'hero-particle';
    p.style.cssText = `
      left: ${Math.random() * 100}%;
      top: ${20 + Math.random() * 70}%;
      width: ${1 + Math.random() * 3}px;
      height: ${1 + Math.random() * 3}px;
      animation-duration: ${4 + Math.random() * 8}s;
      animation-delay: ${Math.random() * 6}s;
      opacity: 0;
    `;
    hero.appendChild(p);
  }
}

// ── Counter animation ─────────────────────────────────────
function animateCounters() {
  const counters = document.querySelectorAll('[data-count]');
  const obs = new IntersectionObserver((entries) => {
    entries.forEach(e => {
      if (!e.isIntersecting) return;
      const el     = e.target;
      const target = parseInt(el.dataset.count);
      const suffix = el.dataset.suffix || '';
      let start    = 0;
      const dur    = 1800;
      const step   = (timestamp) => {
        if (!start) start = timestamp;
        const progress = Math.min((timestamp - start) / dur, 1);
        const ease     = 1 - Math.pow(1 - progress, 3);
        el.textContent = Math.floor(ease * target).toLocaleString() + suffix;
        if (progress < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
      obs.unobserve(el);
    });
  }, { threshold: 0.5 });
  counters.forEach(c => obs.observe(c));
}

// ── Flow diagram ──────────────────────────────────────────
function setupFlowDiagram() {
  const nodes = document.querySelectorAll('.flow-node');
  nodes.forEach((node, i) => {
    node.addEventListener('mouseenter', () => {
      nodes.forEach(n => n.classList.remove('highlight'));
      // Highlight all nodes up to current
      for (let j = 0; j <= i; j++) nodes[j].classList.add('highlight');
    });
    node.addEventListener('mouseleave', () => {
      nodes.forEach(n => n.classList.remove('highlight'));
    });
  });
}

// ── Typing effect ─────────────────────────────────────────
function setupTypingEffect() {
  const el = document.getElementById('typing-target');
  if (!el) return;
  const texts = [
    'Ransomware Defense.',
    'Cyber Resilience.',
    'Threat Neutralization.',
    'Zero-Trust Recovery.',
  ];
  let textIndex = 0;
  let charIndex = 0;
  let deleting  = false;

  function type() {
    const current = texts[textIndex];
    if (deleting) {
      el.textContent = current.slice(0, --charIndex);
      if (charIndex === 0) {
        deleting = false;
        textIndex = (textIndex + 1) % texts.length;
        setTimeout(type, 400);
        return;
      }
    } else {
      el.textContent = current.slice(0, ++charIndex);
      if (charIndex === current.length) {
        deleting = true;
        setTimeout(type, 2200);
        return;
      }
    }
    setTimeout(type, deleting ? 45 : 85);
  }
  setTimeout(type, 1000);
}

// ── Contact form ──────────────────────────────────────────
function setupContactForm() {
  const form = document.getElementById('contact-form');
  if (!form) return;
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    showToast('Message sent! We\'ll get back to you soon.', 'success');
    form.reset();
  });
}

// ── Mobile nav ────────────────────────────────────────────
function setupMobileNav() {
  const toggle = document.getElementById('nav-toggle');
  const menu   = document.getElementById('mobile-menu');
  if (!toggle || !menu) return;
  toggle.addEventListener('click', () => {
    const open = menu.style.display === 'flex';
    menu.style.display = open ? 'none' : 'flex';
  });
}

// ── Toast ─────────────────────────────────────────────────
function showToast(message, type = 'info') {
  let container = document.getElementById('toast-container');
  if (!container) {
    container = document.createElement('div');
    container.id = 'toast-container';
    document.body.appendChild(container);
  }
  const icons = { success: '✓', error: '✕', info: 'ℹ', warning: '⚠' };
  const toast  = document.createElement('div');
  toast.className = `toast ${type}`;
  toast.innerHTML = `<span>${icons[type] || 'ℹ'}</span>${message}`;
  container.appendChild(toast);
  setTimeout(() => {
    toast.style.opacity = '0';
    toast.style.transform = 'translateX(20px)';
    toast.style.transition = 'all 0.3s';
    setTimeout(() => toast.remove(), 300);
  }, 3500);
}
