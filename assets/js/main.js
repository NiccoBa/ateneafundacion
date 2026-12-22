(() => {
  const reducir = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const punteroFino = matchMedia('(hover: hover) and (pointer: fine)').matches;
  document.getElementById('anio').textContent = new Date().getFullYear();

  // --- Menú móvil ---
  const boton = document.querySelector('.menu-boton');
  const menu = document.getElementById('menu-movil');
  const abrir = abierto => {
    menu.hidden = !abierto;
    boton.setAttribute('aria-expanded', String(abierto));
    boton.textContent = abierto ? 'Cerrar' : 'Menú';
    document.body.classList.toggle('menu-abierto', abierto);
  };
  boton.addEventListener('click', () => abrir(menu.hidden));
  menu.addEventListener('click', e => { if (e.target.closest('a')) abrir(false); });
  addEventListener('keydown', e => {
    if (e.key === 'Escape' && !menu.hidden) { abrir(false); boton.focus(); }
  });
  matchMedia('(min-width: 1080px)').addEventListener('change', () => abrir(false));

  // --- Progreso de lectura ---
  const raiz = document.documentElement;
  let cuadro = 0;
  addEventListener('scroll', () => {
    cuadro ||= requestAnimationFrame(() => {
      cuadro = 0;
      raiz.style.setProperty('--p', scrollY / Math.max(1, raiz.scrollHeight - innerHeight));
    });
  }, { passive: true });

  // --- Vista previa de flyers en la lista de cursos ---
  const preview = document.querySelector('.preview');
  if (preview && punteroFino) {
    for (const curso of document.querySelectorAll('.curso[data-preview]')) {
      curso.addEventListener('pointerenter', () => { preview.src = curso.dataset.preview; preview.classList.add('visible'); });
      curso.addEventListener('pointerleave', () => preview.classList.remove('visible'));
      curso.addEventListener('pointermove', e => {
        preview.style.setProperty('--x', e.clientX + 24 + 'px');
        preview.style.setProperty('--y', Math.min(e.clientY - 120, innerHeight - 300) + 'px');
      });
    }
  }

  // --- Flyer ampliado al hacer clic en un curso (sin JS, el enlace abre la imagen) ---
  const dialogoFlyer = document.getElementById('dialogo-flyer');
  if (dialogoFlyer) {
    for (const enlace of document.querySelectorAll('a[data-flyer]')) {
      enlace.addEventListener('click', e => {
        e.preventDefault();
        Object.assign(document.getElementById('flyer-img'), { src: enlace.getAttribute('href'), alt: `Flyer: ${enlace.textContent}` });
        document.getElementById('flyer-titulo').textContent = enlace.textContent;
        preview?.classList.remove('visible');
        dialogoFlyer.showModal();
      });
    }
    dialogoFlyer.querySelector('[data-cerrar]').addEventListener('click', () => dialogoFlyer.close());
    dialogoFlyer.addEventListener('click', e => { if (e.target === dialogoFlyer) dialogoFlyer.close(); });
  }

  // --- Animaciones (sin GSAP o con movimiento reducido, todo queda visible) ---
  const { gsap, ScrollTrigger } = window;
  if (!gsap || !ScrollTrigger || reducir) return;
  gsap.registerPlugin(ScrollTrigger);

  if (document.querySelector('.hero')) {
    gsap.from('.hero-titulo .linea > span', { yPercent: 110, duration: 1.1, stagger: 0.1, ease: 'power4.out', delay: 0.1 });
    gsap.from('.hero-meta, .hero-fila > *', { y: 18, opacity: 0, duration: 0.9, stagger: 0.08, ease: 'power3.out', delay: 0.45, clearProps: 'all' });
    gsap.to('.hero-id', { yPercent: 28, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
  }

  const filetes = gsap.utils.toArray('[data-filete]');
  if (filetes.length) {
    gsap.set(filetes, { scaleX: 0 });
    ScrollTrigger.batch(filetes, {
      start: 'top 92%',
      once: true,
      onEnter: lote => gsap.to(lote, { scaleX: 1, duration: 1.3, ease: 'power3.inOut', stagger: 0.1 }),
    });
  }

  ScrollTrigger.batch('.reveal', {
    start: 'top 94%',
    once: true,
    onEnter: lote => gsap.from(lote, { y: 24, opacity: 0, duration: 0.85, stagger: 0.08, ease: 'power3.out', clearProps: 'transform,opacity' }),
  });

  for (const cifra of document.querySelectorAll('[data-contar]')) {
    const estado = { v: 0 };
    const prefijo = cifra.dataset.prefijo ?? '';
    gsap.to(estado, {
      v: Number(cifra.dataset.contar),
      duration: 1.6,
      delay: 0.7,
      ease: 'power2.out',
      onUpdate: () => { cifra.textContent = prefijo + Math.round(estado.v); },
    });
  }

  addEventListener('load', () => ScrollTrigger.refresh());
})();
