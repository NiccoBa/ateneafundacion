(() => {
  const lista = document.getElementById('eventos-lista');
  if (!lista || typeof EVENTOS === 'undefined') return;
  const etiqueta = { internacional: 'Internacional', nacional: 'Nacional', seminario: 'Seminario / Libro' };

  // Construido con nodos (textContent) para no interpretar HTML de los datos.
  const crear = (tag, clase, texto) => {
    const el = document.createElement(tag);
    if (clase) el.className = clase;
    if (texto) el.textContent = texto;
    return el;
  };

  EVENTOS.forEach((evento, i) => {
    const item = crear('li');
    item.dataset.tipo = evento.tipo;
    if (evento.img) {
      const flyer = crear('button', 'flyer');
      flyer.type = 'button';
      flyer.dataset.indice = i;
      flyer.setAttribute('aria-label', `Ampliar flyer: ${evento.titulo}`);
      const img = crear('img');
      Object.assign(img, { src: `assets/img/eventos/${evento.img}`, alt: '', width: 800, height: 1000, loading: 'lazy', decoding: 'async' });
      flyer.append(img);
      item.append(flyer);
    } else {
      const placa = crear('div', 'flyer placa');
      placa.setAttribute('aria-hidden', 'true');
      placa.append(crear('span', 'meta', 'Atenea I+D'), crear('p', '', evento.titulo));
      item.append(placa);
    }
    item.append(
      crear('p', 'meta evento-meta', `${evento.fecha} · ${etiqueta[evento.tipo]}`),
      crear('h3', '', evento.titulo),
      crear('p', '', evento.expositores),
    );
    lista.append(item);
  });

  // --- Filtros con contador ---
  const items = [...lista.children];
  const botones = [...document.querySelectorAll('[data-filtro]')];
  for (const boton of botones) {
    const filtro = boton.dataset.filtro;
    boton.append(crear('sup', '', String(items.filter(li => filtro === 'todos' || li.dataset.tipo === filtro).length)));
    boton.addEventListener('click', () => {
      for (const otro of botones) otro.setAttribute('aria-pressed', String(otro === boton));
      for (const li of items) li.hidden = filtro !== 'todos' && li.dataset.tipo !== filtro;
      lista.scrollTo({ left: 0 });
    });
  }

  for (const b of document.querySelectorAll('[data-carril]')) {
    b.addEventListener('click', () => lista.scrollBy({ left: Number(b.dataset.carril) * lista.clientWidth * 0.8, behavior: 'smooth' }));
  }

  // --- Visor ---
  const dialogo = document.getElementById('dialogo-evento');
  let origen = null;
  lista.addEventListener('click', e => {
    const flyer = e.target.closest('.flyer[data-indice]');
    if (!flyer) return;
    const evento = EVENTOS[flyer.dataset.indice];
    origen = flyer;
    Object.assign(document.getElementById('dialogo-img'), { src: `assets/img/eventos/${evento.img}`, alt: `Flyer: ${evento.titulo}` });
    document.getElementById('dialogo-meta').textContent = `${evento.fecha} · ${etiqueta[evento.tipo]}`;
    document.getElementById('dialogo-titulo').textContent = evento.titulo;
    document.getElementById('dialogo-expositores').textContent = evento.expositores;
    dialogo.showModal();
  });
  dialogo.querySelector('[data-cerrar]').addEventListener('click', () => dialogo.close());
  dialogo.addEventListener('click', e => { if (e.target === dialogo) dialogo.close(); });
  dialogo.addEventListener('close', () => origen?.focus());
})();
