import { asegurarEstilos, aCss, combinarFont, definirComponente, renderizarTexto } from '../utilidades/dom.js';
import { aplicarFontElemento } from '../utils/index.js';
import { aplicarEstilo } from '../utilidades/estilos.js';
import {
  prepararVolteo3D,
  establecerEstadoVolteo,
  cambiarAnimacionVolteo,
} from '../animaciones/volteo3d.js';

const MAX_PROFUNDIDAD = 24;

const TEMAS_FLASHCARD = {
  retro: {
    fondoFrente: '#fffdf7',
    textoFrente: '#1e293b',
    fondoAtras: '#fef3c7',
    textoAtras: '#1e293b',
    subtitulo: '#475569',
    borde: '#1e293b',
    sombra: '#1e293b',
  },
  oscuro: {
    fondoFrente: '#1e293b',
    textoFrente: '#f8fafc',
    fondoAtras: '#0f172a',
    textoAtras: '#38bdf8',
    subtitulo: '#cbd5e1',
    borde: '#38bdf8',
    sombra: '#020617',
  },
  azul: {
    fondoFrente: '#ffffff',
    textoFrente: '#0f172a',
    fondoAtras: '#dbeafe',
    textoAtras: '#1e3a8a',
    subtitulo: '#334155',
    borde: '#1e3a8a',
    sombra: '#1e3a8a',
  },
  menta: {
    fondoFrente: '#f0fdf4',
    textoFrente: '#064e3b',
    fondoAtras: '#d1fae5',
    textoAtras: '#065f46',
    subtitulo: '#047857',
    borde: '#065f46',
    sombra: '#065f46',
  },
  burdeos: {
    fondoFrente: '#fff1f2',
    textoFrente: '#881337',
    fondoAtras: '#ffe4e6',
    textoAtras: '#4c0519',
    subtitulo: '#9f1239',
    borde: '#881337',
    sombra: '#881337',
  },
  minimal: {
    fondoFrente: '#ffffff',
    textoFrente: '#18181b',
    fondoAtras: '#f4f4f5',
    textoAtras: '#18181b',
    subtitulo: '#52525b',
    borde: '#d4d4d8',
    sombra: 'rgba(24,24,27,0.12)',
  },
};

const estilosFlashcard = /*css*/`
.cb-flashcard-wrap {
  display: inline-block;
  width: var(--cb-fc-ancho, 260px);
  height: var(--cb-fc-alto, 220px);
  max-width: 100%;
  cursor: pointer;
  user-select: none;
  box-sizing: border-box;
  outline: none;
  background: transparent;
  border: none;
  box-shadow: none;
  padding: 0;
}
.cb-flashcard-wrap[data-posicion="center"] {
  display: block;
  margin-left: auto;
  margin-right: auto;
}
.cb-flashcard-wrap[data-posicion="right"] {
  display: block;
  margin-left: auto;
  margin-right: 0;
}
.cb-flashcard-wrap[data-posicion="left"] {
  display: block;
  margin-left: 0;
  margin-right: auto;
}

.cb-flashcard-cara {
  width: 100%;
  height: 100%;
  box-sizing: border-box;
  padding: var(--cb-fc-pad, 18px);
  border: var(--cb-fc-borde-ancho, 2px) solid var(--cb-fc-borde-color, #1e293b);
  border-radius: var(--cb-fc-radio, 0);
  box-shadow: var(--cb-fc-sombra, 4px 4px 0 #1e293b);
  display: flex;
  flex-direction: column;
  justify-content: center;
  justify-content: safe center;
  gap: 8px;
  overflow-x: hidden;
  overflow-y: auto;
}
.cb-flashcard-wrap:hover .cb-flashcard-cara {
  box-shadow: var(--cb-fc-sombra-hover, 6px 6px 0 #1e293b);
}
.cb-flashcard-frente {
  background-color: var(--cb-fc-bg-frente, #fffdf7);
  color: var(--cb-fc-fg-frente, #1e293b);
  align-items: var(--cb-fc-frente-items, center);
  text-align: var(--cb-fc-frente-align, center);
}
.cb-flashcard-atras {
  background-color: var(--cb-fc-bg-atras, #fef3c7);
  color: var(--cb-fc-fg-atras, #1e293b);
  align-items: var(--cb-fc-atras-items, center);
  text-align: var(--cb-fc-atras-align, center);
}

.cb-flashcard-media {
  display: flex;
  align-items: center;
  justify-content: center;
  line-height: 1;
  max-width: 100%;
}
.cb-flashcard-emoji {
  font-size: var(--cb-fc-media-size, 52px);
  line-height: 1;
}
.cb-flashcard-img {
  display: block;
  width: var(--cb-fc-img-ancho, 88px);
  height: var(--cb-fc-img-alto, 88px);
  max-width: 100%;
  object-fit: cover;
  border-radius: var(--cb-fc-img-radio, 0);
}

.cb-flashcard-texto {
  font-size: var(--cb-fc-texto-size, 20px);
  font-weight: 700;
  line-height: 1.25;
  margin: 0;
  width: 100%;
  box-sizing: border-box;
}
.cb-flashcard-subtitulo {
  font-size: var(--cb-fc-sub-size, 13px);
  color: var(--cb-fc-sub-color, #475569);
  line-height: 1.35;
  margin: 0;
  width: 100%;
  box-sizing: border-box;
}
`;

const MAP_ALIGN = {
  left: 'left',
  izquierda: 'left',
  center: 'center',
  centro: 'center',
  right: 'right',
  derecha: 'right',
};

const MAP_ITEMS = {
  left: 'flex-start',
  izquierda: 'flex-start',
  center: 'center',
  centro: 'center',
  right: 'flex-end',
  derecha: 'flex-end',
};

function tieneValor(v) {
  return v !== undefined && v !== null && v !== '';
}

function esNodoDom(val) {
  return typeof Node !== 'undefined' && val instanceof Node;
}

function sanitizarUrlMedia(url) {
  const limpio = String(url || '').trim();
  const compacto = limpio.replace(/[\u0000-\u001F\u007F\s]+/g, '').toLowerCase();
  if (!compacto || compacto.startsWith('javascript:') || compacto.startsWith('vbscript:')) return '';
  return limpio;
}

function esUrlImagen(str) {
  if (typeof str !== 'string') return false;
  const t = str.trim();
  if (!t || /\s/.test(t)) return false;
  return /^(https?:\/\/|\.\/|\.\.\/|\/|data:image\/)/i.test(t)
    || /\.(png|jpe?g|gif|webp|avif|svg)([?#].*)?$/i.test(t);
}

function esObjetoConfigCara(val) {
  return Boolean(
    val &&
    typeof val === 'object' &&
    !Array.isArray(val) &&
    !esNodoDom(val) &&
    !esNodoDom(val.elemento) &&
    typeof val.then !== 'function'
  );
}

function crearImagen(src, cfg = {}) {
  const urlSegura = sanitizarUrlMedia(src);
  if (!urlSegura) return null;
  const img = document.createElement('img');
  img.className = 'cb-flashcard-img';
  img.src = urlSegura;
  img.alt = cfg.alt || '';
  if (tieneValor(cfg.ancho ?? cfg.anchoImagen)) img.style.width = aCss(cfg.ancho ?? cfg.anchoImagen);
  if (tieneValor(cfg.alto ?? cfg.altoImagen)) img.style.height = aCss(cfg.alto ?? cfg.altoImagen);
  if (tieneValor(cfg.radio ?? cfg.radioImagen)) img.style.borderRadius = aCss(cfg.radio ?? cfg.radioImagen);
  if (tieneValor(cfg.ajuste || cfg.objectFit)) img.style.objectFit = cfg.ajuste || cfg.objectFit;
  if (cfg.css && typeof cfg.css === 'object') Object.assign(img.style, cfg.css);
  return img;
}

function montarMedia(contenedor, cfg = {}, opts = {}, profundidad = 0) {
  const media = cfg.imagen ?? cfg.src ?? cfg.url ?? cfg.icono ?? cfg.emoji;
  if (!tieneValor(media)) return;

  const box = document.createElement('div');
  box.className = 'cb-flashcard-media';

  if (esNodoDom(media)) {
    box.appendChild(media);
  } else if (typeof media === 'object' && esNodoDom(media.elemento)) {
    box.appendChild(media.elemento);
  } else if (typeof media === 'function' || Array.isArray(media) || typeof media?.then === 'function') {
    montarContenidoRecursivo(box, media, opts, profundidad + 1);
  } else if (typeof media === 'object' && tieneValor(media.src || media.imagen)) {
    const img = crearImagen(media.src || media.imagen, media);
    if (img) box.appendChild(img);
  } else if (tieneValor(cfg.imagen) || tieneValor(cfg.src) || tieneValor(cfg.url) || esUrlImagen(media)) {
    const img = crearImagen(String(media), cfg);
    if (img) box.appendChild(img);
  } else {
    const span = document.createElement('span');
    span.className = 'cb-flashcard-emoji';
    if (tieneValor(cfg.tamanioIcono)) span.style.fontSize = aCss(cfg.tamanioIcono);
    span.textContent = String(media);
    box.appendChild(span);
  }

  if (box.childNodes.length > 0) contenedor.appendChild(box);
}

function montarContenidoRecursivo(destino, entrada, opts = {}, profundidad = 0) {
  if (!destino || entrada === null || entrada === undefined || entrada === false || entrada === '') return;
  if (profundidad >= MAX_PROFUNDIDAD) {
    console.warn('Flashcard(): se alcanzó el límite máximo de recursividad al montar contenido.');
    return;
  }

  const { formatearTexto = null, claseTexto = 'cb-flashcard-texto', envolverTexto = false } = opts;

  if (typeof entrada === 'object' && typeof entrada.then === 'function') {
    const marcador = document.createElement('span');
    marcador.style.display = 'contents';
    destino.appendChild(marcador);
    entrada
      .then((resuelto) => {
        if (!marcador.parentNode) return;
        const frag = document.createDocumentFragment();
        montarContenidoRecursivo(frag, resuelto, opts, profundidad + 1);
        marcador.replaceWith(frag);
      })
      .catch((err) => {
        console.error('Flashcard(): error al resolver promesa de contenido', err);
        marcador.remove();
      });
    return;
  }

  if (esNodoDom(entrada)) {
    if (!destino.contains(entrada)) destino.appendChild(entrada);
    return;
  }

  if (typeof entrada === 'object' && esNodoDom(entrada.elemento)) {
    if (!destino.contains(entrada.elemento)) destino.appendChild(entrada.elemento);
    return;
  }

  if (typeof entrada === 'function') {
    const res = entrada(destino);
    if (entrada._cbComponente) {
      if (esNodoDom(res) && !res.parentNode) destino.appendChild(res);
      else if (esNodoDom(res?.elemento) && !res.elemento.parentNode) destino.appendChild(res.elemento);
      return;
    }
    if (res === undefined || res === null || res === false) return;
    if (esNodoDom(res)) {
      if (!destino.contains(res)) destino.appendChild(res);
      return;
    }
    if (typeof res === 'object' && esNodoDom(res.elemento)) {
      if (!destino.contains(res.elemento)) destino.appendChild(res.elemento);
      return;
    }
    montarContenidoRecursivo(destino, res, opts, profundidad + 1);
    return;
  }

  if (Array.isArray(entrada)) {
    entrada.forEach((item) => montarContenidoRecursivo(destino, item, opts, profundidad + 1));
    return;
  }

  if (esObjetoConfigCara(entrada)) {
    montarMedia(destino, entrada, { formatearTexto }, profundidad + 1);

    const palabra = entrada.texto ?? entrada.palabra ?? entrada.titulo;
    if (tieneValor(palabra)) {
      const boxTexto = document.createElement('div');
      boxTexto.className = 'cb-flashcard-texto';
      montarContenidoRecursivo(boxTexto, palabra, { formatearTexto, envolverTexto: false }, profundidad + 1);
      destino.appendChild(boxTexto);
    }

    if (tieneValor(entrada.contenido)) {
      montarContenidoRecursivo(destino, entrada.contenido, { formatearTexto, envolverTexto: false }, profundidad + 1);
    }

    if (tieneValor(entrada.subtitulo)) {
      const boxSub = document.createElement('div');
      boxSub.className = 'cb-flashcard-subtitulo';
      montarContenidoRecursivo(boxSub, entrada.subtitulo, { formatearTexto, envolverTexto: false }, profundidad + 1);
      destino.appendChild(boxSub);
    }
    return;
  }

  if (typeof entrada === 'string' && esUrlImagen(entrada)) {
    const box = document.createElement('div');
    box.className = 'cb-flashcard-media';
    const img = crearImagen(entrada);
    if (img) {
      box.appendChild(img);
      destino.appendChild(box);
      return;
    }
  }

  if (envolverTexto) {
    const el = document.createElement('div');
    el.className = claseTexto;
    renderizarTexto(el, String(entrada), { formatearTexto });
    destino.appendChild(el);
  } else {
    const span = document.createElement('span');
    renderizarTexto(span, String(entrada), { formatearTexto });
    destino.appendChild(span);
  }
}

export const Flashcard = definirComponente('Flashcard', (
  contenedor,
  cfgInicial = {}
) => {
  if (contenedor._cbInlineContext) {
    console.warn('Flashcard(): es un componente solo de bloque y no puede usarse inline.');
    return null;
  }

  asegurarEstilos('flashcard', estilosFlashcard);

  let cfgActual = { ...(cfgInicial || {}) };
  let volteada = Boolean(cfgActual.volteada);

  const wrap = document.createElement('div');
  wrap.className = `cb-flashcard-wrap ${cfgActual.clase || ''}`.trim();
  wrap.tabIndex = 0;
  wrap.setAttribute('role', 'button');
  wrap.setAttribute('aria-pressed', String(volteada));

  // Excluir propiedades visuales para que NO se pinten en el wrapper estático
  const {
    borde: _b,
    colorBorde: _cb,
    anchoBorde: _ab,
    estiloBorde: _eb,
    radio: _r,
    sombra: _s,
    anchoSombra: _as,
    tamanioSombra: _ts,
    colorSombra: _cs,
    fondo: _f,
    color: _c,
    padding: _p,
    relleno: _rel,
    ...estiloWrap
  } = cfgActual;
  aplicarEstilo(wrap, estiloWrap);

  const cuerpo = document.createElement('div');
  cuerpo.className = 'cb-anim-volteo-cuerpo';

  const caraFrente = document.createElement('div');
  caraFrente.className = 'cb-anim-volteo-cara cb-anim-volteo-frente cb-flashcard-cara cb-flashcard-frente';

  const caraAtras = document.createElement('div');
  caraAtras.className = 'cb-anim-volteo-cara cb-anim-volteo-reverso cb-flashcard-cara cb-flashcard-atras';

  cuerpo.appendChild(caraFrente);
  cuerpo.appendChild(caraAtras);
  wrap.appendChild(cuerpo);

  const renderizar = (cfg) => {
    cfgActual = { ...cfg };

    const {
      ancho = 260,
      alto = 220,
      posicion = '',
      centrar = false,

      tema = 'retro',
      animacion = 'flip-y',   // 'flip-y' | 'flip-x' | 'flip-diag' | 'fade'
      duracion = 550,
      perspectiva = 1100,

      fondoFrente = '',
      colorFrente = '',
      fondoAtras = '',
      colorAtras = '',
      colorSubtitulo = '',
      colorBorde = '',
      anchoBorde = 2,
      radio = 0,
      sombra = 4,
      padding = 18,

      // Contenido frente
      frente = undefined,
      icono = undefined,
      emoji = undefined,
      imagen = undefined,
      url = undefined,
      textoFrente = undefined,
      subtituloFrente = undefined,
      alineacion = 'center',
      alineacionFrente = undefined,

      // Contenido atrás
      atras = undefined,
      iconoAtras = undefined,
      emojiAtras = undefined,
      imagenAtras = undefined,
      urlAtras = undefined,
      textoAtras = undefined,
      subtituloAtras = undefined,
      alineacionAtras = 'center',

      // Tipografía
      font = null,
      tamanio = undefined,
      fuente = undefined,
      peso = undefined,
      formatearTexto = null,
    } = cfgActual;

    const paleta = TEMAS_FLASHCARD[tema] || TEMAS_FLASHCARD.retro;
    const bordeColor = colorBorde || paleta.borde;
    const sombraPx = typeof sombra === 'number' ? sombra : 4;
    const sombraCss = sombra === false || sombra === 0
      ? 'none'
      : (typeof sombra === 'number' ? `${sombraPx}px ${sombraPx}px 0 ${bordeColor}` : sombra);
    const sombraHoverCss = sombra === false || sombra === 0
      ? 'none'
      : (typeof sombra === 'number' ? `${sombraPx + 2}px ${sombraPx + 2}px 0 ${bordeColor}` : sombra);

    wrap.style.setProperty('--cb-fc-ancho', aCss(ancho));
    wrap.style.setProperty('--cb-fc-alto', aCss(alto));
    wrap.style.setProperty('--cb-fc-pad', typeof padding === 'number' ? `${padding}px` : padding);
    wrap.style.setProperty('--cb-fc-borde-ancho', aCss(anchoBorde));
    wrap.style.setProperty('--cb-fc-borde-color', bordeColor);
    wrap.style.setProperty('--cb-fc-radio', aCss(radio));
    wrap.style.setProperty('--cb-fc-sombra', sombraCss);
    wrap.style.setProperty('--cb-fc-sombra-hover', sombraHoverCss);
    wrap.style.setProperty('--cb-fc-bg-frente', fondoFrente || paleta.fondoFrente);
    wrap.style.setProperty('--cb-fc-fg-frente', colorFrente || paleta.textoFrente);
    wrap.style.setProperty('--cb-fc-bg-atras', fondoAtras || paleta.fondoAtras);
    wrap.style.setProperty('--cb-fc-fg-atras', colorAtras || paleta.textoAtras);
    wrap.style.setProperty('--cb-fc-sub-color', colorSubtitulo || paleta.subtitulo);

    const posFinal = centrar ? 'center' : (MAP_ALIGN[posicion] || '');
    if (posFinal) wrap.dataset.posicion = posFinal;
    else delete wrap.dataset.posicion;

    const alignF = alineacionFrente ?? (esObjetoConfigCara(frente) ? frente.alineacion : undefined) ?? alineacion;
    const alignA = (esObjetoConfigCara(atras) ? atras.alineacion : undefined) ?? alineacionAtras;
    wrap.style.setProperty('--cb-fc-frente-align', MAP_ALIGN[alignF] || 'center');
    wrap.style.setProperty('--cb-fc-frente-items', MAP_ITEMS[alignF] || 'center');
    wrap.style.setProperty('--cb-fc-atras-align', MAP_ALIGN[alignA] || 'center');
    wrap.style.setProperty('--cb-fc-atras-items', MAP_ITEMS[alignA] || 'center');

    const fontFinal = combinarFont(font, { tamanio, fuente, peso }, { tamanio: 16 });
    aplicarFontElemento(wrap, fontFinal);

    prepararVolteo3D(wrap, { animacion, duracion, perspectiva });
    establecerEstadoVolteo(wrap, volteada);

    // Renderizar frente (soporta config, texto, imagen, emoji, array, promesa o función recursiva)
    caraFrente.innerHTML = '';
    const frenteNormalizado = esObjetoConfigCara(frente) || frente === undefined
      ? {
          icono,
          emoji,
          imagen,
          url,
          texto: textoFrente,
          subtitulo: subtituloFrente,
          ...(esObjetoConfigCara(frente) ? frente : {}),
        }
      : frente;

    montarContenidoRecursivo(caraFrente, frenteNormalizado, {
      formatearTexto,
      envolverTexto: true,
      claseTexto: 'cb-flashcard-texto',
    });

    // Renderizar atrás (simétrico con frente, incluyendo media y recursividad)
    caraAtras.innerHTML = '';
    const atrasNormalizado = esObjetoConfigCara(atras) || atras === undefined
      ? {
          icono: iconoAtras,
          emoji: emojiAtras,
          imagen: imagenAtras,
          url: urlAtras,
          texto: textoAtras,
          subtitulo: subtituloAtras,
          ...(esObjetoConfigCara(atras) ? atras : {}),
        }
      : atras;

    montarContenidoRecursivo(caraAtras, atrasNormalizado, {
      formatearTexto,
      envolverTexto: true,
      claseTexto: 'cb-flashcard-texto',
    });
  };

  const voltear = (forzarEstado = undefined) => {
    volteada = forzarEstado !== undefined ? Boolean(forzarEstado) : !volteada;
    establecerEstadoVolteo(wrap, volteada);
    wrap.setAttribute('aria-pressed', String(volteada));
    if (typeof cfgActual.alVoltear === 'function') cfgActual.alVoltear(volteada);
  };

  wrap.addEventListener('click', (e) => {
    const interactivo = e.target?.closest?.('button, a, input, select, textarea, label, [data-cb-no-flip], .cb-flashcard-wrap');
    if (interactivo && interactivo !== wrap) return;
    voltear();
  });

  wrap.addEventListener('keydown', (e) => {
    if (e.target !== wrap) return;
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      voltear();
    }
  });

  contenedor.appendChild(wrap);
  renderizar(cfgActual);

  return {
    elemento: wrap,
    voltear,
    estaVolteada: () => volteada,
    cambiarAnimacion: (nuevaAnimacion) => {
      cfgActual.animacion = nuevaAnimacion;
      cambiarAnimacionVolteo(wrap, nuevaAnimacion);
    },
    cambiarTema: (nuevoTema) => renderizar({ ...cfgActual, tema: nuevoTema }),
    reconstruir: (nuevaCfg = {}) => {
      if ('volteada' in nuevaCfg) {
        volteada = Boolean(nuevaCfg.volteada);
        wrap.setAttribute('aria-pressed', String(volteada));
      }
      renderizar({ ...cfgActual, ...nuevaCfg });
    },
    destruir: () => wrap.remove(),
  };
});