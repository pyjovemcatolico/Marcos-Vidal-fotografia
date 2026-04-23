/**
 * MARCOS VIDAL FOTOGRAFIA — script.js
 * Funcionalidades: Navbar, Slideshow, Galeria, Lightbox,
 * Slider de Depoimentos, Animações, Lazy Loading, Contador
 */

'use strict';

/* ══════════════════════════════════════════
   UTILITÁRIOS
══════════════════════════════════════════ */

/**
 * Seleciona um único elemento.
 * @param {string} sel — seletor CSS
 * @param {Element} [ctx=document]
 */
const $  = (sel, ctx = document) => ctx.querySelector(sel);
/**
 * Seleciona múltiplos elementos.
 * @param {string} sel — seletor CSS
 * @param {Element} [ctx=document]
 */
const $$ = (sel, ctx = document) => [...ctx.querySelectorAll(sel)];


/* ══════════════════════════════════════════
   NAVBAR — scroll + mobile menu
══════════════════════════════════════════ */
(function initNavbar() {
  const navbar     = $('#navbar');
  const hamburger  = $('#hamburger');
  const mobileMenu = $('#mobileMenu');
  const mobileLinks = $$('.mobile-link');
  let menuOpen = false;

  // Muda aparência ao rolar
  const onScroll = () => {
    const scrolled = window.scrollY > 60;
    navbar.classList.toggle('scrolled', scrolled);
    $('#backToTop').classList.toggle('visible', window.scrollY > 400);
  };

  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll(); // estado inicial

  // Hamburger toggle
  function toggleMenu(force) {
    menuOpen = force !== undefined ? force : !menuOpen;
    hamburger.classList.toggle('open', menuOpen);
    mobileMenu.classList.toggle('open', menuOpen);
    hamburger.setAttribute('aria-expanded', menuOpen);
    mobileMenu.setAttribute('aria-hidden', !menuOpen);
    document.body.style.overflow = menuOpen ? 'hidden' : '';
  }

  hamburger.addEventListener('click', () => toggleMenu());

  // Fecha ao clicar nos links
  mobileLinks.forEach(link => {
    link.addEventListener('click', () => toggleMenu(false));
  });

  // Fecha ao pressionar ESC
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && menuOpen) toggleMenu(false);
  });

  // Destaca link ativo conforme seção visível
  const sections  = $$('section[id], header[id]');
  const navLinks  = $$('.nav-link');

  const activateLink = () => {
    let current = '';
    sections.forEach(sec => {
      const top = sec.getBoundingClientRect().top;
      if (top <= 120) current = sec.id;
    });
    navLinks.forEach(link => {
      const href = link.getAttribute('href')?.replace('#', '');
      link.classList.toggle('active', href === current);
    });
  };

  window.addEventListener('scroll', activateLink, { passive: true });
})();


/* ══════════════════════════════════════════
   HERO SLIDESHOW
══════════════════════════════════════════ */
(function initHeroSlideshow() {
  const slides    = $$('.hero-slide');
  const dots      = $$('.slide-dot');
  let current     = 0;
  let timer       = null;
  const INTERVAL  = 5500;

  function goTo(index) {
    slides[current].classList.remove('active');
    dots[current].classList.remove('active');
    current = (index + slides.length) % slides.length;
    slides[current].classList.add('active');
    dots[current].classList.add('active');
  }

  function startAuto() {
    clearInterval(timer);
    timer = setInterval(() => goTo(current + 1), INTERVAL);
  }

  dots.forEach((dot, i) => {
    dot.addEventListener('click', () => {
      goTo(i);
      startAuto(); // reinicia contagem
    });
  });

  startAuto();
})();


/* ══════════════════════════════════════════
   SCROLL REVEAL (Intersection Observer)
══════════════════════════════════════════ */
(function initReveal() {
  const revealEls = $$('.reveal-up, .reveal-left, .reveal-right');

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target); // só anima uma vez
      }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

  revealEls.forEach(el => observer.observe(el));
})();


/* ══════════════════════════════════════════
   CONTADOR ANIMADO (stats)
══════════════════════════════════════════ */
(function initCounters() {
  const counters = $$('.stat-num[data-count]');
  let started    = false;

  function animateCounter(el) {
    const target   = parseInt(el.dataset.count, 10);
    const duration = 1800;
    const step     = 16;
    const increment = target / (duration / step);
    let current = 0;

    const tick = () => {
      current += increment;
      if (current < target) {
        el.textContent = Math.floor(current);
        requestAnimationFrame(tick);
      } else {
        el.textContent = target;
      }
    };
    requestAnimationFrame(tick);
  }

  const observer = new IntersectionObserver(entries => {
    if (entries.some(e => e.isIntersecting) && !started) {
      started = true;
      counters.forEach(c => animateCounter(c));
    }
  }, { threshold: 0.4 });

  const statsBar = $('.stats-bar');
  if (statsBar) observer.observe(statsBar);
})();


/* ══════════════════════════════════════════
   PORTFÓLIO — FILTRO DE CATEGORIAS
══════════════════════════════════════════ */
(function initPortfolioFilter() {
  const filterBtns = $$('.filter-btn');
  const items      = $$('.gallery-item');

  filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      const filter = btn.dataset.filter;

      // Atualiza botões ativos
      filterBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');

      // Mostra/oculta itens com transição
      items.forEach(item => {
        const cat = item.dataset.category;
        const show = filter === 'all' || cat === filter;

        if (show) {
          item.classList.remove('hidden');
          item.style.animation = 'fadeInItem 0.4s ease forwards';
        } else {
          item.classList.add('hidden');
        }
      });
    });
  });
})();

// Animação CSS injetada dinamicamente para os itens do grid
(function injectFilterAnimation() {
  const style = document.createElement('style');
  style.textContent = `
    @keyframes fadeInItem {
      from { opacity: 0; transform: scale(0.96); }
      to   { opacity: 1; transform: scale(1); }
    }
  `;
  document.head.appendChild(style);
})();


/* ══════════════════════════════════════════
   LIGHTBOX
══════════════════════════════════════════ */
(function initLightbox() {
  const lightbox = $('#lightbox');
  const lbImg    = $('#lightboxImg');
  const lbCap    = $('#lightboxCaption');
  const lbClose  = $('#lightboxClose');
  const lbPrev   = $('#lightboxPrev');
  const lbNext   = $('#lightboxNext');

  let images = [];     // [{src, alt, caption}]
  let currentIdx = 0;

  function openLightbox(idx) {
    currentIdx = idx;
    const { src, alt, caption } = images[idx];
    lbImg.src = src;
    lbImg.alt = alt;
    lbCap.textContent = caption || '';
    lightbox.removeAttribute('hidden');
    document.body.style.overflow = 'hidden';
    lbClose.focus();
  }

  function closeLightbox() {
    lightbox.setAttribute('hidden', '');
    document.body.style.overflow = '';
    lbImg.src = '';
  }

  function navigate(dir) {
    currentIdx = (currentIdx + dir + images.length) % images.length;
    // Pequena animação ao trocar
    lbImg.style.opacity = '0';
    setTimeout(() => {
      lbImg.src = images[currentIdx].src;
      lbImg.alt = images[currentIdx].alt;
      lbCap.textContent = images[currentIdx].caption || '';
      lbImg.style.opacity = '1';
    }, 150);
  }

  lbImg.style.transition = 'opacity 0.15s ease';

  // Monta lista de imagens da galeria
  function buildImagesList() {
    images = $$('.gallery-item:not(.hidden) img').map(img => ({
      src:     img.dataset.src || img.src,
      alt:     img.alt,
      caption: img.closest('.gallery-item').querySelector('.gallery-cat')?.textContent || ''
    }));
  }

  // Botões de zoom
  document.addEventListener('click', e => {
    const zoomBtn = e.target.closest('.gallery-zoom');
    if (!zoomBtn) return;

    buildImagesList();
    const item    = zoomBtn.closest('.gallery-item');
    const allItems = $$('.gallery-item:not(.hidden)');
    const idx     = allItems.indexOf(item);
    openLightbox(idx);
  });

  // Fechar
  lbClose.addEventListener('click', closeLightbox);
  lightbox.addEventListener('click', e => {
    if (e.target === lightbox) closeLightbox();
  });

  // Navegação
  lbPrev.addEventListener('click', () => navigate(-1));
  lbNext.addEventListener('click', () => navigate(1));

  // Teclado
  document.addEventListener('keydown', e => {
    if (lightbox.hasAttribute('hidden')) return;
    if (e.key === 'Escape')       closeLightbox();
    if (e.key === 'ArrowLeft')    navigate(-1);
    if (e.key === 'ArrowRight')   navigate(1);
  });

  // Swipe no mobile
  let touchStartX = 0;
  lightbox.addEventListener('touchstart', e => {
    touchStartX = e.changedTouches[0].clientX;
  }, { passive: true });
  lightbox.addEventListener('touchend', e => {
    const dx = e.changedTouches[0].clientX - touchStartX;
    if (Math.abs(dx) > 50) navigate(dx < 0 ? 1 : -1);
  });
})();


/* ══════════════════════════════════════════
   SLIDER DE DEPOIMENTOS
══════════════════════════════════════════ */
(function initTestimonialsSlider() {
  const track  = $('#sliderTrack');
  const prev   = $('#sliderPrev');
  const next   = $('#sliderNext');
  const dotsEl = $('#sliderDots');

  if (!track) return;

  const cards    = $$('.depo-card', track);
  const total    = cards.length;
  let current    = 0;
  let autoTimer  = null;

  // Calcula quantos cartões aparecem por vez
  function visibleCount() {
    return window.innerWidth <= 768 ? 1 : 2;
  }

  function maxIndex() {
    return Math.max(0, total - visibleCount());
  }

  // Cria dots
  function buildDots() {
    dotsEl.innerHTML = '';
    const count = maxIndex() + 1;
    for (let i = 0; i < count; i++) {
      const btn = document.createElement('button');
      btn.className = 'slider-dot-inner' + (i === 0 ? ' active' : '');
      btn.setAttribute('aria-label', `Depoimento ${i + 1}`);
      btn.addEventListener('click', () => goTo(i));
      dotsEl.appendChild(btn);
    }
  }

  function updateDots() {
    $$('.slider-dot-inner', dotsEl).forEach((d, i) => {
      d.classList.toggle('active', i === current);
    });
  }

  function goTo(index) {
    current = Math.max(0, Math.min(index, maxIndex()));
    const cardW  = cards[0].offsetWidth;
    const gap    = 24; // 1.5rem
    const offset = current * (cardW + gap);
    track.style.transform = `translateX(-${offset}px)`;
    updateDots();
  }

  function startAuto() {
    clearInterval(autoTimer);
    autoTimer = setInterval(() => goTo(current + 1 > maxIndex() ? 0 : current + 1), 5000);
  }

  prev.addEventListener('click', () => { goTo(current - 1); startAuto(); });
  next.addEventListener('click', () => { goTo(current + 1); startAuto(); });

  // Swipe no mobile
  let touchX = 0;
  track.addEventListener('touchstart', e => touchX = e.changedTouches[0].clientX, { passive: true });
  track.addEventListener('touchend', e => {
    const dx = e.changedTouches[0].clientX - touchX;
    if (Math.abs(dx) > 40) goTo(dx < 0 ? current + 1 : current - 1);
    startAuto();
  });

  // Re-inicializa ao redimensionar
  let resizeTimer;
  window.addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => { buildDots(); goTo(0); }, 200);
  });

  buildDots();
  goTo(0);
  startAuto();
})();


/* ══════════════════════════════════════════
   LAZY LOADING DE IMAGENS
══════════════════════════════════════════ */
(function initLazyLoad() {
  const lazyImages = $$('img.lazy');

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;

      const img = entry.target;
      const src = img.dataset.src;
      if (!src) return;

      img.src = src;
      img.addEventListener('load', () => img.classList.add('loaded'), { once: true });
      observer.unobserve(img);
    });
  }, { rootMargin: '200px' });

  lazyImages.forEach(img => observer.observe(img));
})();


/* ══════════════════════════════════════════
   FORMULÁRIO DE CONTATO
══════════════════════════════════════════ */
(function initContactForm() {
  const form      = $('#contactForm');
  const successEl = $('#formSuccess');
  const submitBtn = $('#submitBtn');

  if (!form) return;

  form.addEventListener('submit', async (e) => {
    e.preventDefault();

    // Validação básica
    const nome     = $('#nome').value.trim();
    const email    = $('#email').value.trim();
    const mensagem = $('#mensagem').value.trim();

    if (!nome || !email || !mensagem) {
      shakeForm();
      return;
    }

    if (!isValidEmail(email)) {
      $('#email').focus();
      $('#email').style.borderColor = 'var(--accent-red)';
      return;
    }

    // Simula envio
    submitBtn.disabled = true;
    submitBtn.querySelector('span').textContent = 'Enviando...';

    await delay(1400);

    form.hidden = true;
    successEl.hidden = false;
  });

  // Remove erro de email ao digitar
  $('#email').addEventListener('input', () => {
    $('#email').style.borderColor = '';
  });

  function isValidEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  }

  function shakeForm() {
    form.style.animation = 'shake 0.4s ease';
    form.addEventListener('animationend', () => form.style.animation = '', { once: true });
  }

  // Injeta animação de shake
  const shakeStyle = document.createElement('style');
  shakeStyle.textContent = `
    @keyframes shake {
      0%, 100% { transform: translateX(0); }
      20%       { transform: translateX(-8px); }
      40%       { transform: translateX(8px); }
      60%       { transform: translateX(-6px); }
      80%       { transform: translateX(6px); }
    }
  `;
  document.head.appendChild(shakeStyle);
})();


/* ══════════════════════════════════════════
   BACK TO TOP
══════════════════════════════════════════ */
(function initBackToTop() {
  const btn = $('#backToTop');
  if (!btn) return;

  btn.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
})();


/* ══════════════════════════════════════════
   SCROLL SUAVE PARA LINKS ÂNCORA
══════════════════════════════════════════ */
(function initSmoothScroll() {
  document.addEventListener('click', e => {
    const link = e.target.closest('a[href^="#"]');
    if (!link) return;

    const target = $(link.getAttribute('href'));
    if (!target) return;

    e.preventDefault();
    const navH = $('#navbar')?.offsetHeight || 80;
    const top  = target.getBoundingClientRect().top + window.scrollY - navH;
    window.scrollTo({ top, behavior: 'smooth' });
  });
})();


/* ══════════════════════════════════════════
   UTILITÁRIO: delay
══════════════════════════════════════════ */
function delay(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}
