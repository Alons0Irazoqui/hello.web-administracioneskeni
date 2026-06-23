/* ============================================================
   K'ENI — Administraciones Integrales
   main.js — Vanilla JS Premium Animations
   Sin librerías externas
   ============================================================ */

'use strict';

/* ================================================================
   EASE FUNCTIONS
   ================================================================ */
const E = {
  outQuart:  t => 1 - Math.pow(1 - t, 4),
  outCubic:  t => 1 - Math.pow(1 - t, 3),
  outExpo:   t => t === 1 ? 1 : 1 - Math.pow(2, -10 * t),
  inOutSine: t => -(Math.cos(Math.PI * t) - 1) / 2,
  spring:    t => { const c4 = (2 * Math.PI) / 2.5; return t === 0 ? 0 : t === 1 ? 1 : Math.pow(2, -10 * t) * Math.sin((t * 10 - 0.75) * c4) + 1; },
  smooth:    t => t * t * (3 - 2 * t),
};

const lerp = (a, b, t) => a + (b - a) * t;
const clamp = (v, lo, hi) => Math.min(Math.max(v, lo), hi);

function css(el, props) { if (el) Object.assign(el.style, props); }

function tween({ duration = 600, delay = 0, ease = E.outCubic, from = 0, to = 1, onUpdate, onDone }) {
  let start = null, raf;
  const step = ts => {
    if (!start) start = ts;
    const p = Math.min((ts - start) / duration, 1);
    onUpdate(from + (to - from) * ease(p), p);
    if (p < 1) raf = requestAnimationFrame(step);
    else onDone && onDone();
  };
  const id = setTimeout(() => { raf = requestAnimationFrame(step); }, delay);
  return () => { clearTimeout(id); cancelAnimationFrame(raf); };
}

/* ================================================================
   PAGE LOADER
   ================================================================ */
(function loader() {
  const el = document.getElementById('page-loader');
  if (!el) return;

  document.documentElement.style.overflow = 'hidden';

  const wins = el.querySelectorAll('.ld-win');
  wins.forEach((w, i) => {
    setTimeout(() => { w.style.opacity = '1'; }, 600 + i * 80);
  });

  setTimeout(() => {
    el.classList.add('hidden');
    document.documentElement.style.overflow = '';

    setTimeout(() => {
      const nav = document.getElementById('navbar');
      if (nav) {
        nav.classList.add('visible');
        nav.classList.add('at-top');
      }
      const wa = document.querySelector('.whatsapp-float');
      if (wa) wa.classList.add('show');

      // Animar marca de agua al aparecer — fade-in lento y elegante
      const wm = document.querySelector('.wm-svg');
      if (wm) {
        setTimeout(() => {
          css(wm, {
            transition: 'opacity 3s cubic-bezier(0.4,0,0.2,1)',
            opacity:    '1',
          });
        }, 200);
      }

      // La imagen de fondo escala ligeramente al revelar (efecto Ken Burns)
      const heroImg = document.querySelector('.hero-bg-light');
      if (heroImg) {
        css(heroImg, {
          transition: 'transform 2s cubic-bezier(0.4,0,0.2,1)',
          transform:  'scale(1.04)',
        });
      }
    }, 280);

    setTimeout(heroEntrance, 400);
  }, 2300);
})();

/* ================================================================
   PARTICLE SYSTEM — Canvas premium (teal suave sobre blanco)
   ================================================================ */
(function particles() {
  const canvas = document.getElementById('hero-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');

  let W, H, pts = [], mx = -9999, my = -9999;
  const COUNT = window.innerWidth < 768 ? 30 : 65;

  class Pt {
    constructor() { this.reset(true); }
    reset(init = false) {
      this.x    = Math.random() * W;
      this.y    = init ? Math.random() * H : H + 8;
      this.vx   = (Math.random() - 0.5) * 0.3;
      this.vy   = -(Math.random() * 0.45 + 0.1);
      this.r    = Math.random() * 1.8 + 0.4;
      this.a    = Math.random() * 0.4 + 0.08;
      this.hue  = 165 + Math.random() * 20; // rango teal
      this.life = 0;
      this.max  = Math.random() * 500 + 220;
    }
    update() {
      const dx = this.x - mx, dy = this.y - my;
      const d  = Math.sqrt(dx * dx + dy * dy);
      if (d < 100 && d > 0) { const f = (100 - d) / 100 * 0.4; this.vx += dx / d * f; this.vy += dy / d * f; }
      this.vx *= 0.982; this.vy *= 0.982;
      this.x  += this.vx; this.y += this.vy; this.life++;
      const p = this.life / this.max;
      this.ca = p < 0.12 ? this.a * (p / 0.12) : p > 0.78 ? this.a * ((1 - p) / 0.22) : this.a;
      if (this.life >= this.max || this.y < -10 || this.x < -10 || this.x > W + 10) this.reset();
    }
    draw() {
      ctx.save();
      ctx.globalAlpha = Math.max(0, this.ca);
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.r, 0, Math.PI * 2);
      ctx.fillStyle = `hsl(${this.hue}, 75%, 55%)`;
      ctx.fill();
      ctx.restore();
    }
  }

  function drawLinks() {
    const D = 90;
    for (let i = 0; i < pts.length; i++) {
      for (let j = i + 1; j < pts.length; j++) {
        const dx = pts[i].x - pts[j].x, dy = pts[i].y - pts[j].y;
        const d  = Math.sqrt(dx * dx + dy * dy);
        if (d < D) {
          ctx.globalAlpha = (1 - d / D) * 0.1;
          ctx.strokeStyle = 'rgba(43,191,160,1)';
          ctx.lineWidth   = 0.6;
          ctx.beginPath();
          ctx.moveTo(pts[i].x, pts[i].y);
          ctx.lineTo(pts[j].x, pts[j].y);
          ctx.stroke();
        }
      }
    }
    ctx.globalAlpha = 1;
  }

  function resize() {
    W = canvas.width  = canvas.offsetWidth;
    H = canvas.height = canvas.offsetHeight;
  }

  function frame() {
    ctx.clearRect(0, 0, W, H);
    drawLinks();
    pts.forEach(p => { p.update(); p.draw(); });
    requestAnimationFrame(frame);
  }

  const hero = document.querySelector('.hero-section');
  if (hero) {
    hero.addEventListener('mousemove', e => {
      const r = canvas.getBoundingClientRect();
      mx = e.clientX - r.left; my = e.clientY - r.top;
    }, { passive: true });
    hero.addEventListener('mouseleave', () => { mx = -9999; my = -9999; });
  }

  resize();
  pts = Array.from({ length: COUNT }, () => new Pt());
  frame();
  new ResizeObserver(resize).observe(canvas);
})();

/* ================================================================
   HERO ENTRANCE — Sequential (centrado, light)
   ================================================================ */
function heroEntrance() {

  function reveal(el, { delay = 0, fromY = 0, fromX = 0, fromScale = 1, dur = 700 } = {}) {
    if (!el) return;
    css(el, { opacity: '0', transform: `translate(${fromX}px,${fromY}px) scale(${fromScale})`, transition: 'none' });
    setTimeout(() => {
      css(el, {
        transition: `opacity ${dur}ms cubic-bezier(0.16,1,0.3,1), transform ${dur}ms cubic-bezier(0.16,1,0.3,1)`,
        opacity: '1',
        transform: 'translate(0,0) scale(1)',
      });
    }, delay + 16);
  }

  // Word-by-word title reveal
  function revealWords(titleEl, baseDelay = 0) {
    if (!titleEl) return;
    const lines = titleEl.innerHTML.split(/<br\s*\/?>/i);
    titleEl.innerHTML = lines.map(line => {
      if (line.includes('<span')) return `<span class="word">${line.trim()}</span>`;
      return line.trim().split(/\s+/).map(w => `<span class="word">${w}</span>`).join(' ');
    }).join('<br/>');
    css(titleEl, { opacity: '1' });
    titleEl.querySelectorAll('.word').forEach((w, i) => {
      css(w, { display: 'inline-block', opacity: '0', transform: 'translateY(24px)', transition: 'none' });
      setTimeout(() => {
        css(w, {
          transition: 'opacity 0.65s cubic-bezier(0.16,1,0.3,1), transform 0.65s cubic-bezier(0.16,1,0.3,1)',
          opacity: '1',
          transform: 'translateY(0)',
        });
      }, baseDelay + i * 80 + 16);
    });
  }

  const els = {
    topBlock: document.getElementById('hero-logo-top'),   // contiene el badge
    badge:    document.getElementById('hero-badge'),
    title:    document.getElementById('hero-title'),
    sub:      document.getElementById('hero-sub'),         // nuevo subtítulo
    ctas:     document.getElementById('hero-ctas'),
    trust:    document.getElementById('hero-trust'),
    metrics:  document.getElementById('hero-metrics'),
    scroll:   document.getElementById('scroll-ind'),
  };

  // Secuencia — badge → título → subtítulo → CTAs → trust → métricas
  reveal(els.topBlock, { delay: 80,   fromY: 16, dur: 650 });
  revealWords(els.title, 280);

  // Subtítulo (hero-subtitle, no hero-sub)
  const heroSubtitle = document.querySelector('.hero-subtitle');
  if (heroSubtitle) reveal(heroSubtitle, { delay: 820, fromY: 18, dur: 700 });

  reveal(els.ctas,  { delay: 980,  fromY: 20, dur: 700 });
  reveal(els.trust, { delay: 1120, fromY: 14, dur: 600 });

  // Panel métricas con spring
  setTimeout(() => {
    const metrics = document.getElementById('hero-metrics');
    if (metrics) {
      css(metrics, { transition: 'none', opacity: '0', transform: 'translateY(28px) scale(0.97)' });
      setTimeout(() => {
        css(metrics, {
          transition: 'opacity 0.9s cubic-bezier(0.16,1,0.3,1), transform 0.9s cubic-bezier(0.16,1,0.3,1)',
          opacity: '1', transform: 'translateY(0) scale(1)',
        });
        animateMetricValues();
      }, 16);
    }
  }, 1280);

  // Scroll indicator
  setTimeout(() => { if (els.scroll) els.scroll.classList.add('show'); }, 2100);
}

/* Anima los valores numéricos de las métricas del hero (nueva estructura) */
function animateMetricValues() {
  const vals = document.querySelectorAll('.hm-val, [data-count]');
  vals.forEach((el, i) => {
    const text = el.textContent.trim();
    // Solo animar los que son puramente numéricos o con prefijo/sufijo simple
    const match = text.match(/^([+\-<]?)(\d+)([%h+]?)$/);
    if (!match) return;
    const prefix = match[1], target = parseInt(match[2]), suffix = match[3];
    let start = null;
    const dur = 1400;
    setTimeout(() => {
      const step = ts => {
        if (!start) start = ts;
        const p = Math.min((ts - start) / dur, 1);
        el.textContent = `${prefix}${Math.round(E.outExpo(p) * target)}${suffix}`;
        if (p < 1) requestAnimationFrame(step);
        else el.textContent = text;
      };
      requestAnimationFrame(step);
    }, i * 120);
  });
}

/* ================================================================
   MOUSE PARALLAX — Hero light (orbs + watermark + badge)
   ================================================================ */
(function parallax() {
  const hero = document.querySelector('.hero-section');
  if (!hero) return;

  let tx = 0, ty = 0, cx = 0, cy = 0;

  const orb1    = document.getElementById('orb-g1');
  const orb2    = document.getElementById('orb-g2');
  const orb3    = document.getElementById('orb-g3');
  const wm      = document.querySelector('.wm-svg');
  const badge   = document.getElementById('hero-badge');
  const metrics = document.getElementById('hero-metrics') || document.querySelector('.hero-metrics-block');

  hero.addEventListener('mousemove', e => {
    const r = hero.getBoundingClientRect();
    tx = (e.clientX - r.left - r.width  / 2) / (r.width  / 2);
    ty = (e.clientY - r.top  - r.height / 2) / (r.height / 2);
  }, { passive: true });

  hero.addEventListener('mouseleave', () => { tx = 0; ty = 0; });

  function loop() {
    if (window.scrollY < window.innerHeight) {
      cx = lerp(cx, tx, 0.04);
      cy = lerp(cy, ty, 0.04);

      // Orbs se mueven lentamente en dirección opuesta al mouse
      if (orb1) css(orb1, { transform: `translate(${cx * -22}px, ${cy * -15}px)` });
      if (orb2) css(orb2, { transform: `translate(${cx * 16}px, ${cy * 12}px)` });
      if (orb3) css(orb3, { transform: `translate(${cx * -10}px, ${cy * -16}px)` });

      // Marca de agua hace parallax suave
      if (wm) {
        const baseRot   = (Date.now() / 90000) * 360; // rotación lenta continua
        const extraRotX = cy * 2;
        const extraRotY = cx * 2;
        wm.style.transform = `rotate(${baseRot}deg) rotateX(${extraRotX}deg) rotateY(${extraRotY}deg)`;
      }

      // Badge y métricas tienen micro movimiento de profundidad
      if (badge)   css(badge,   { transform: `translate(${cx * 4}px, ${cy * 2}px)` });
      if (metrics) css(metrics, { transform: `translateY(0) scale(1) translate(${cx * 2}px, ${cy * 1}px)` });
    }
    requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);
})();

/* ================================================================
   NAVBAR — Light version
   ================================================================ */
(function navbar() {
  const nav   = document.getElementById('navbar');
  const sects = document.querySelectorAll('section[id]');
  const links = document.querySelectorAll('.nav-link');

  window.addEventListener('scroll', () => {
    if (window.scrollY > 60) {
      nav.classList.add('scrolled');
      nav.classList.remove('at-top');
    } else {
      nav.classList.remove('scrolled');
      nav.classList.add('at-top');
    }

    let cur = '';
    sects.forEach(s => { if (window.scrollY >= s.offsetTop - 130) cur = s.id; });
    links.forEach(l => {
      l.style.color = l.getAttribute('href') === `#${cur}` ? '#1F9B82' : '';
    });
  }, { passive: true });

  const btn  = document.getElementById('menu-btn');
  const mob  = document.getElementById('mobile-menu');
  const h1   = document.getElementById('ham1');
  const h2   = document.getElementById('ham2');
  const h3   = document.getElementById('ham3');
  let open   = false;

  if (btn && mob) {
    btn.addEventListener('click', () => {
      open = !open;
      mob.classList.toggle('hidden', !open);
      if (h1 && h2 && h3) {
        if (open) { h1.style.transform = 'rotate(45deg) translate(4px,4px)'; h2.style.opacity = '0'; h3.style.transform = 'rotate(-45deg) translate(4px,-4px)'; }
        else      { h1.style.transform = ''; h2.style.opacity = '1'; h3.style.transform = ''; }
      }
    });
    mob.querySelectorAll('.mob-link').forEach(l => {
      l.addEventListener('click', () => {
        open = false;
        mob.classList.add('hidden');
        if (h1) { h1.style.transform = ''; h2.style.opacity = '1'; h3.style.transform = ''; }
      });
    });
  }
})();

/* ================================================================
   SMOOTH SCROLL
   ================================================================ */
document.querySelectorAll('a[href^="#"]').forEach(a => {
  a.addEventListener('click', function (e) {
    const target = document.querySelector(this.getAttribute('href'));
    if (!target) return;
    e.preventDefault();
    const startY = window.scrollY;
    const dest   = target.getBoundingClientRect().top + startY - 82;
    const dist   = dest - startY;
    const dur    = clamp(Math.abs(dist) * 0.5, 400, 900);
    let start    = null;
    const step   = ts => {
      if (!start) start = ts;
      const p = Math.min((ts - start) / dur, 1);
      window.scrollTo(0, startY + dist * E.outCubic(p));
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  });
});

/* ================================================================
   SCROLL INDICATOR — click
   ================================================================ */
document.getElementById('scroll-ind')?.addEventListener('click', () => {
  document.getElementById('nosotros')?.scrollIntoView({ behavior: 'smooth' });
});

/* ================================================================
   SCROLL REVEAL — IntersectionObserver
   ================================================================ */
(function scrollReveal() {

  // Generic elements
  const gen = document.querySelectorAll('[data-scroll-reveal]');
  const obs = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const d = parseInt(entry.target.dataset.revealDelay || 0);
        setTimeout(() => entry.target.classList.add('revealed'), d);
        obs.unobserve(entry.target);
      }
    });
  }, { threshold: 0.1, rootMargin: '0px 0px -30px 0px' });

  gen.forEach((el, i) => { el.dataset.revealDelay = i * 70; obs.observe(el); });

  // Stagger helpers
  function staggerReveal(parentSel, childSel, threshold = 0.08) {
    const parent = document.querySelector(parentSel);
    if (!parent) return;
    const children = parent.querySelectorAll(childSel);
    const o = new IntersectionObserver(entries => {
      if (entries[0].isIntersecting) {
        children.forEach((el, i) => setTimeout(() => el.classList.add('revealed'), i * 95));
        o.disconnect();
      }
    }, { threshold });
    o.observe(parent);
  }

  staggerReveal('#services-grid', '.svc-card');
  staggerReveal('#filosofia-grid', '.filo-card');
  staggerReveal('#kpi-grid', '.kpi-card');
  staggerReveal('#method-steps', '.m-step');
  staggerReveal('#diff-grid', '.diff-card');

  // Benefits panels
  document.querySelectorAll('.benefit-panel').forEach(el => obs.observe(el));

  // Caso cards
  document.querySelectorAll('.caso-card, .ind-card, .recurso-card').forEach((el, i) => {
    const lo = new IntersectionObserver(entries => {
      if (entries[0].isIntersecting) {
        setTimeout(() => el.classList.add('revealed'), i * 90);
        lo.unobserve(el);
      }
    }, { threshold: 0.1 });
    lo.observe(el);
  });

  // KPI counters
  const kpiGrid = document.getElementById('kpi-grid');
  if (kpiGrid) {
    const ko = new IntersectionObserver(entries => {
      if (entries[0].isIntersecting) {
        animateCounters();
        ko.disconnect();
      }
    }, { threshold: 0.2 });
    ko.observe(kpiGrid);
  }
})();

/* ================================================================
   ANIMATED COUNTERS
   ================================================================ */
function animateCounters() {
  document.querySelectorAll('[data-count]').forEach((el, i) => {
    const target = parseInt(el.getAttribute('data-count'), 10);
    let start = null;
    const dur = 1800;
    setTimeout(() => {
      const step = ts => {
        if (!start) start = ts;
        const p = Math.min((ts - start) / dur, 1);
        el.textContent = Math.round(E.outExpo(p) * target);
        if (p < 1) requestAnimationFrame(step);
        else el.textContent = target;
      };
      requestAnimationFrame(step);
    }, i * 160);
  });
}

/* ================================================================
   3D CARD TILT — service + KPI + case cards
   ================================================================ */
function initTilt() {
  document.querySelectorAll('.svc-card, .kpi-card, .filo-card').forEach(card => {
    card.addEventListener('mouseenter', () => {
      card.style.transition = 'transform 0.15s ease-out, box-shadow 0.4s, border-color 0.3s';
    });
    card.addEventListener('mousemove', e => {
      const r  = card.getBoundingClientRect();
      const dx = (e.clientX - r.left - r.width  / 2) / (r.width  / 2);
      const dy = (e.clientY - r.top  - r.height / 2) / (r.height / 2);
      card.style.transform = `translateY(-5px) rotateX(${-dy * 5}deg) rotateY(${dx * 5}deg)`;
    });
    card.addEventListener('mouseleave', () => {
      card.style.transition = 'transform 0.5s cubic-bezier(0.16,1,0.3,1), box-shadow 0.4s, border-color 0.3s';
      card.style.transform  = '';
    });
  });
}

/* ================================================================
   BUTTON RIPPLE
   ================================================================ */
document.querySelectorAll('.btn-hero-primary, .btn-hero-secondary, .btn-nav-cta, .btn-primary').forEach(btn => {
  btn.addEventListener('click', function (e) {
    const rect   = this.getBoundingClientRect();
    const ripple = document.createElement('span');
    Object.assign(ripple.style, {
      position: 'absolute', borderRadius: '50%', background: 'rgba(255,255,255,0.28)',
      width: '0', height: '0', transform: 'translate(-50%,-50%)',
      left: `${e.clientX - rect.left}px`, top: `${e.clientY - rect.top}px`, pointerEvents: 'none',
    });
    this.style.position = 'relative';
    this.style.overflow = 'hidden';
    this.appendChild(ripple);
    tween({
      duration: 580, ease: E.outQuart,
      onUpdate: v => { ripple.style.width = `${v * 320}px`; ripple.style.height = `${v * 320}px`; ripple.style.opacity = `${1 - v}`; },
      onDone: () => ripple.remove(),
    });
  });
});

/* ================================================================
   FLOAT CARD HOVER — pause CSS animation
   ================================================================ */
document.querySelectorAll('.f-card').forEach(c => {
  c.addEventListener('mouseenter', () => { c.style.animationPlayState = 'paused'; });
  c.addEventListener('mouseleave', () => { c.style.animationPlayState = 'running'; });
});

/* ================================================================
   CONTACT FORM
   ================================================================ */
(function form() {
  const f = document.getElementById('contact-form');
  if (!f) return;

  f.querySelectorAll('.finput').forEach(input => {
    const lbl = input.previousElementSibling;
    input.addEventListener('focus',  () => { if (lbl) { lbl.style.color = '#4CAF7D'; lbl.style.transition = 'color 0.25s'; } });
    input.addEventListener('blur',   () => { if (lbl) lbl.style.color = ''; });
  });

  f.addEventListener('submit', e => {
    e.preventDefault();
    const btn = f.querySelector('.btn-form-submit');

    const inputs = f.querySelectorAll('.finput');
    const vals = {};
    inputs.forEach(inp => {
      const label = inp.previousElementSibling?.textContent?.replace('*','').trim() || inp.placeholder || inp.type;
      vals[label] = inp.value.trim();
    });

    let msg = '🏢 *Nueva solicitud — K\'eni*\n\n';
    Object.entries(vals).forEach(([k, v]) => { if (v) msg += `*${k}:* ${v}\n`; });

    const url = `https://wa.me/5215614299587?text=${encodeURIComponent(msg)}`;
    window.open(url, '_blank');

    const orig = btn.innerHTML;
    btn.innerHTML = '✓ &nbsp;Solicitud enviada con éxito';
    btn.style.background = 'linear-gradient(135deg, #1B5E3B 0%, #2E8B57 100%)';
    tween({
      duration: 400, ease: E.spring,
      onUpdate: v => { btn.style.transform = `scale(${1 + v * 0.03 - v * v * 0.02})`; },
      onDone: () => { btn.style.transform = ''; },
    });
    setTimeout(() => { btn.innerHTML = orig; btn.style.background = ''; f.reset(); }, 4500);
  });
})();

/* ================================================================
   SECTION ENTRY GLOW — añade un halo teal al entrar en secciones oscuras
   ================================================================ */
(function sectionGlow() {
  const darkSections = document.querySelectorAll('.section-dark');
  darkSections.forEach(section => {
    const obs = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        section.style.setProperty('--section-visible', '1');
      }
    }, { threshold: 0.1 });
    obs.observe(section);
  });
})();

/* ================================================================
   ENHANCED CARD HOVER — añade partícula de glow en hover
   ================================================================ */
(function cardGlow() {
  const cards = document.querySelectorAll('.kpi-card, .diff-card, .caso-card, .recurso-card');
  cards.forEach(card => {
    card.addEventListener('mousemove', e => {
      const r = card.getBoundingClientRect();
      const x = ((e.clientX - r.left) / r.width  * 100).toFixed(1);
      const y = ((e.clientY - r.top)  / r.height * 100).toFixed(1);
      card.style.setProperty('--mx', `${x}%`);
      card.style.setProperty('--my', `${y}%`);
    });
  });
})();

/* ================================================================
   STAGGER NUMBERS — anima contadores al entrar en viewport
   ================================================================ */
(function staggerNumbers() {
  const numberEls = document.querySelectorAll('.hm-val');
  if (!numberEls.length) return;
  const obs = new IntersectionObserver(([entry]) => {
    if (entry.isIntersecting) {
      animateMetricValues();
      obs.disconnect();
    }
  }, { threshold: 0.3 });
  const metricsPanel = document.getElementById('hero-metrics');
  if (metricsPanel) obs.observe(metricsPanel);
})();

/* ================================================================
   INIT
   ================================================================ */
document.addEventListener('DOMContentLoaded', () => {
  setTimeout(() => {
    initTilt();
  }, 2500);

  // Añade clases de transición suave a las secciones al primer scroll
  let firstScroll = true;
  window.addEventListener('scroll', () => {
    if (firstScroll) {
      firstScroll = false;
      document.body.classList.add('scrolled-once');
    }
  }, { passive: true, once: true });
});
