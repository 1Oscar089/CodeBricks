import { asegurarEstilos, aCss, combinarFont, definirComponente, renderizarTexto } from '../utilidades/dom.js';
import { aplicarFontElemento } from '../utils/index.js';
import { aplicarEstilo, resolverSombra } from '../utilidades/estilos.js';

const MAX_PROFUNDIDAD = 24;

const TEMAS_TABLA = {
  retro: {
    fondo: '#fffdf7',
    texto: '#1e293b',
    borde: '#1e293b',
    fondoHead: '#1e293b',
    colorHead: '#ffffff',
    fondoThBody: '#f1efe8',
    fondoPie: '#f1f5f9',
    colorPie: '#1e293b',
    cebra: '#f6f3ea',
    hover: '#e6f2f8',
  },
  oscuro: {
    fondo: '#1e293b',
    texto: '#f8fafc',
    borde: '#38bdf8',
    fondoHead: '#0f172a',
    colorHead: '#38bdf8',
    fondoThBody: '#162235',
    fondoPie: '#0f172a',
    colorPie: '#e2e8f0',
    cebra: '#243247',
    hover: '#23425c',
  },
  azul: {
    fondo: '#ffffff',
    texto: '#0f172a',
    borde: '#1e3a8a',
    fondoHead: '#1d4ed8',
    colorHead: '#ffffff',
    fondoThBody: '#eff6ff',
    fondoPie: '#eff6ff',
    colorPie: '#1e3a8a',
    cebra: '#f8fafc',
    hover: '#dbeafe',
  },
  menta: {
    fondo: '#f0fdf4',
    texto: '#064e3b',
    borde: '#065f46',
    fondoHead: '#047857',
    colorHead: '#ffffff',
    fondoThBody: '#dcfce7',
    fondoPie: '#dcfce7',
    colorPie: '#064e3b',
    cebra: '#e4faec',
    hover: '#d1fae5',
  },
  burdeos: {
    fondo: '#fff1f2',
    texto: '#1f2937',
    borde: '#881337',
    fondoHead: '#881337',
    colorHead: '#ffffff',
    fondoThBody: '#ffe4e6',
    fondoPie: '#ffe4e6',
    colorPie: '#881337',
    cebra: '#ffe9ec',
    hover: '#fecdd3',
  },
  minimal: {
    fondo: '#ffffff',
    texto: '#18181b',
    borde: '#d4d4d8',
    fondoHead: '#f4f4f5',
    colorHead: '#18181b',
    fondoThBody: '#f4f4f5',
    fondoPie: '#fafafa',
    colorPie: '#27272a',
    cebra: '#fafafa',
    hover: '#f4f4f5',
  },
};

const estilosTabla = /*css*/`
.cb-tabla-wrap {
  width: 100%;
  max-width: 100%;
  box-sizing: border-box;
  border: var(--cb-tb-borde-ext-ancho, 2px) var(--cb-tb-borde-estilo, solid) var(--cb-tb-borde-color, #1e293b);
  border-radius: var(--cb-tb-radio, 0);
  background-color: var(--cb-tb-fondo, #fffdf7);
  color: var(--cb-tb-texto, #1e293b);
  box-shadow: var(--cb-tb-sombra, 4px 4px 0 var(--cb-tb-borde-color, #1e293b));
  overflow: auto;
  position: relative;
}
.cb-tabla-wrap[data-borde-externo="false"] {
  border: none;
  box-shadow: none;
}
.cb-tabla {
  width: 100%;
  border-collapse: var(--cb-tb-collapse, collapse);
  border-spacing: var(--cb-tb-spacing, 0);
  table-layout: var(--cb-tb-layout, auto);
  background-color: transparent;
  color: inherit;
  font: inherit;
}
.cb-tabla-caption {
  padding: 10px 14px;
  font-weight: 700;
  text-align: left;
  background-color: var(--cb-tb-head-bg, #1e293b);
  color: var(--cb-tb-head-fg, #ffffff);
  border-bottom: var(--cb-tb-borde-ancho, 1.5px) var(--cb-tb-borde-estilo, solid) var(--cb-tb-borde-color, #1e293b);
}
.cb-tabla-wrap[data-caption-pos="bottom"] .cb-tabla-caption {
  caption-side: bottom;
  border-bottom: none;
  border-top: var(--cb-tb-borde-ancho, 1.5px) var(--cb-tb-borde-estilo, solid) var(--cb-tb-borde-color, #1e293b);
}
.cb-tabla th,
.cb-tabla td {
  padding: var(--cb-tb-cell-pad, 10px 12px);
  text-align: var(--cb-tb-align, left);
  vertical-align: var(--cb-tb-valign, middle);
  box-sizing: border-box;
  border-top: var(--cb-tb-borde-h, 1.5px solid var(--cb-tb-borde-color, #1e293b));
  border-bottom: var(--cb-tb-borde-h, 1.5px solid var(--cb-tb-borde-color, #1e293b));
  border-left: var(--cb-tb-borde-v, 1.5px solid var(--cb-tb-borde-color, #1e293b));
  border-right: var(--cb-tb-borde-v, 1.5px solid var(--cb-tb-borde-color, #1e293b));
  transition: background-color 0.14s ease;
}

/* Evitar doble borde con el contorno del wrapper cuando es collapse */
.cb-tabla-wrap[data-borde-externo="true"][data-collapse="collapse"] .cb-tabla tr:first-child > th,
.cb-tabla-wrap[data-borde-externo="true"][data-collapse="collapse"] .cb-tabla tr:first-child > td {
  border-top-width: 0;
}
.cb-tabla-wrap[data-borde-externo="true"][data-collapse="collapse"] .cb-tabla > thead + tbody tr:first-child > th,
.cb-tabla-wrap[data-borde-externo="true"][data-collapse="collapse"] .cb-tabla > thead + tbody tr:first-child > td,
.cb-tabla-wrap[data-borde-externo="true"][data-collapse="collapse"] .cb-tabla > tbody + tfoot tr:first-child > th,
.cb-tabla-wrap[data-borde-externo="true"][data-collapse="collapse"] .cb-tabla > tbody + tfoot tr:first-child > td {
  border-top: var(--cb-tb-borde-h, 1.5px solid var(--cb-tb-borde-color, #1e293b));
}
.cb-tabla-wrap[data-borde-externo="true"][data-collapse="collapse"] .cb-tabla > :last-child > tr:last-child > th,
.cb-tabla-wrap[data-borde-externo="true"][data-collapse="collapse"] .cb-tabla > :last-child > tr:last-child > td {
  border-bottom-width: 0;
}
.cb-tabla-wrap[data-borde-externo="true"][data-collapse="collapse"] .cb-tabla tr > :first-child {
  border-left-width: 0;
}
.cb-tabla-wrap[data-borde-externo="true"][data-collapse="collapse"] .cb-tabla tr > :last-child {
  border-right-width: 0;
}

/* Modo separate sin duplicar bordes cuando hay filas o columnas fijas */
.cb-tabla-wrap[data-sticky-mode="true"] .cb-tabla th,
.cb-tabla-wrap[data-sticky-mode="true"] .cb-tabla td {
  border-top-width: 0;
  border-left-width: 0;
}
.cb-tabla-wrap[data-sticky-mode="true"][data-borde-externo="false"] .cb-tabla > :first-child > tr:first-child > th,
.cb-tabla-wrap[data-sticky-mode="true"][data-borde-externo="false"] .cb-tabla > :first-child > tr:first-child > td {
  border-top: var(--cb-tb-borde-h, 1.5px solid var(--cb-tb-borde-color, #1e293b));
}
.cb-tabla-wrap[data-sticky-mode="true"][data-borde-externo="false"] .cb-tabla tr > :first-child {
  border-left: var(--cb-tb-borde-v, 1.5px solid var(--cb-tb-borde-color, #1e293b));
}
.cb-tabla-wrap[data-sticky-mode="true"][data-borde-externo="true"] .cb-tabla > :last-child > tr:last-child > th,
.cb-tabla-wrap[data-sticky-mode="true"][data-borde-externo="true"] .cb-tabla > :last-child > tr:last-child > td {
  border-bottom-width: 0;
}
.cb-tabla-wrap[data-sticky-mode="true"][data-borde-externo="true"] .cb-tabla tr > :last-child {
  border-right-width: 0;
}

/* Fondos de secciones */
.cb-tabla thead th,
.cb-tabla thead td {
  background-color: var(--cb-tb-head-bg, #1e293b);
  color: var(--cb-tb-head-fg, #ffffff);
  font-weight: 700;
}
.cb-tabla tbody th {
  background-color: var(--cb-tb-th-body-bg, #f1efe8);
  font-weight: 700;
}
.cb-tabla tbody td {
  background-color: var(--cb-tb-fondo, #fffdf7);
}
.cb-tabla tfoot th,
.cb-tabla tfoot td {
  background-color: var(--cb-tb-foot-bg, #f1f5f9);
  color: var(--cb-tb-foot-fg, #1e293b);
  font-weight: 700;
}

/* Cebra y hover (respetando fondos explícitos de celda) */
.cb-tabla-wrap[data-cebra="true"] .cb-tabla tbody tr:nth-child(even) > td:not([data-cb-fondo]),
.cb-tabla-wrap[data-cebra="true"] .cb-tabla tbody tr:nth-child(even) > th:not([data-cb-fondo]) {
  background-color: var(--cb-tb-cebra, #f6f3ea);
}
.cb-tabla-wrap[data-hover="true"] .cb-tabla tbody tr:hover > td:not([data-cb-fondo]),
.cb-tabla-wrap[data-hover="true"] .cb-tabla tbody tr:hover > th:not([data-cb-fondo]) {
  background-color: var(--cb-tb-hover, #e6f2f8);
}

/* Celdas congeladas (sticky) y jerarquía de capas */
.cb-tabla th.cb-tabla-sticky,
.cb-tabla td.cb-tabla-sticky {
  position: sticky;
  background-clip: padding-box;
}
.cb-tabla .cb-tabla-sticky-col {
  z-index: 2;
}
.cb-tabla .cb-tabla-sticky-row {
  z-index: 3;
}
.cb-tabla .cb-tabla-sticky-esquina {
  z-index: 5;
}
.cb-tabla .cb-tabla-sticky-der {
  border-left: var(--cb-tb-borde-v, 1.5px solid var(--cb-tb-borde-color, #1e293b)) !important;
}
.cb-tabla .cb-tabla-sticky-abajo {
  border-top: var(--cb-tb-borde-h, 1.5px solid var(--cb-tb-borde-color, #1e293b)) !important;
}
.cb-tabla .cb-tabla-sticky-izq-borde {
  box-shadow: 4px 0 6px -3px rgba(15, 23, 42, 0.24);
}
.cb-tabla .cb-tabla-sticky-der-borde {
  box-shadow: -4px 0 6px -3px rgba(15, 23, 42, 0.24);
}
.cb-tabla .cb-tabla-sticky-top-borde {
  box-shadow: 0 4px 6px -3px rgba(15, 23, 42, 0.24);
}
.cb-tabla .cb-tabla-sticky-bottom-borde {
  box-shadow: 0 -4px 6px -3px rgba(15, 23, 42, 0.24);
}

.cb-tabla-celda-contenido {
  display: flex;
  flex-direction: column;
  gap: var(--cb-tb-cell-gap, 8px);
  width: 100%;
  min-width: 0;
  box-sizing: border-box;
}
.cb-tabla-celda-contenido.inline {
  display: block;
  line-height: 1.45;
}
.cb-tabla-celda-texto {
  margin: 0;
  line-height: 1.45;
}
.cb-tabla-img {
  display: block;
  max-width: 100%;
  height: auto;
  object-fit: cover;
  box-sizing: border-box;
}
.cb-tabla-emoji {
  font-size: 1.5em;
  line-height: 1.1;
  display: inline-block;
}
.cb-tabla-subtitulo {
  font-size: 0.88em;
  opacity: 0.82;
  line-height: 1.35;
}
`;

const MAP_POSICION = {
  left: 'left',
  izquierda: 'left',
  center: 'center',
  centro: 'center',
  right: 'right',
  derecha: 'right',
};

const MAP_ALIGN = {
  left: 'left',
  izquierda: 'left',
  center: 'center',
  centro: 'center',
  right: 'right',
  derecha: 'right',
  justify: 'justify',
  justificado: 'justify',
};

const MAP_VALIGN = {
  top: 'top',
  arriba: 'top',
  middle: 'middle',
  center: 'middle',
  centro: 'middle',
  bottom: 'bottom',
  abajo: 'bottom',
};

const CLAVES_CELDA_ESTRUCTURA = [
  'contenido',
  'colspan',
  'rowspan',
  'encabezado',
  'fondo',
  'color',
  'padding',
  'relleno',
  'alineacion',
  'align',
  'alineacionVertical',
  'valign',
  'bordes',
  'bordeArriba',
  'bordeArr',
  'bordeTop',
  'bordeAbajo',
  'bordeAba',
  'bordeBottom',
  'bordeIzquierda',
  'bordeIzq',
  'bordeLeft',
  'bordeDerecha',
  'bordeDer',
  'bordeRight',
  'colorBorde',
  'anchoBorde',
  'estiloBorde',
  'anchoMin',
  'anchoMax',
  'font',
  'tamanio',
  'fuente',
  'peso',
  'estiloFuente',
  'interlineado',
  'clase',
  'atributos',
  'gap',
  'inline',
  'fila',
  'row',
  'r',
  'columna',
  'col',
  'c',
];

function tieneValor(v) {
  return v !== undefined && v !== null && v !== '';
}

function esNodoDom(val) {
  return typeof Node !== 'undefined' && val instanceof Node;
}

function esPromesa(val) {
  return Boolean(val && (typeof val === 'object' || typeof val === 'function') && typeof val.then === 'function');
}

function sanitizarUrlMedia(url) {
  const limpio = String(url || '').trim();
  const compacto = limpio.replace(/[\u0000-\u001F\u007F\s]+/g, '').toLowerCase();
  if (!compacto || compacto.startsWith('javascript:') || compacto.startsWith('vbscript:')) return '';
  return limpio;
}

function esUrlImagenDirecta(str) {
  if (typeof str !== 'string') return false;
  const t = str.trim();
  if (!t || /\s/.test(t)) return false;
  if (/^data:image\//i.test(t)) return true;
  return /^(https?:\/\/|\.\/|\.\.\/|\/).+\.(png|jpe?g|gif|webp|avif|svg)([?#].*)?$/i.test(t);
}

function crearElementoImagen(cfg = {}) {
  const urlSegura = sanitizarUrlMedia(cfg.imagen || cfg.src);
  if (!urlSegura) return null;
  const img = document.createElement('img');
  img.className = 'cb-tabla-img';
  img.src = urlSegura;
  img.alt = cfg.alt || '';
  if (tieneValor(cfg.ancho ?? cfg.anchoImagen)) img.style.width = aCss(cfg.ancho ?? cfg.anchoImagen);
  if (tieneValor(cfg.alto ?? cfg.altoImagen)) img.style.height = aCss(cfg.alto ?? cfg.altoImagen);
  if (tieneValor(cfg.ajuste || cfg.objectFit || cfg.ajusteImagen)) {
    img.style.objectFit = cfg.ajuste || cfg.objectFit || cfg.ajusteImagen;
  }
  if (tieneValor(cfg.radio ?? cfg.radioImagen)) img.style.borderRadius = aCss(cfg.radio ?? cfg.radioImagen);
  if (tieneValor(cfg.borde)) img.style.border = cfg.borde;
  if (cfg.css && typeof cfg.css === 'object') Object.assign(img.style, cfg.css);
  return img;
}

function esItemComponenteODom(item) {
  return (
    typeof item === 'function' ||
    esPromesa(item) ||
    esNodoDom(item) ||
    (item && typeof item === 'object' && esNodoDom(item.elemento))
  );
}

function esObjetoSoloMedia(val) {
  if (!val || typeof val !== 'object' || Array.isArray(val) || esItemComponenteODom(val)) return false;
  const tieneMedia = tieneValor(val.imagen) || tieneValor(val.src) || tieneValor(val.emoji) || tieneValor(val.icono);
  if (!tieneMedia) return false;
  return !CLAVES_CELDA_ESTRUCTURA.some((k) => k in val);
}

function esConfigCelda(val) {
  return Boolean(
    val &&
    typeof val === 'object' &&
    !Array.isArray(val) &&
    !esItemComponenteODom(val) &&
    !esObjetoSoloMedia(val)
  );
}

function resolverFuncionDato(val, profundidad = 0) {
  let actual = val;
  let nivel = profundidad;
  while (typeof actual === 'function' && !actual._cbComponente && nivel < MAX_PROFUNDIDAD) {
    actual = actual();
    nivel += 1;
  }
  return actual;
}

function resolverBordesConfig(bordes, { anchoBorde, estiloBorde, colorBorde }) {
  const ancho = aCss(anchoBorde ?? 1.5);
  const estilo = estiloBorde || 'solid';
  const regla = `${ancho} ${estilo} ${colorBorde}`;

  let externo = true;
  let horizontal = true;
  let vertical = true;

  if (bordes === false || bordes === 'ninguno' || bordes === 'none') {
    externo = false;
    horizontal = false;
    vertical = false;
  } else if (bordes === 'externo') {
    externo = true;
    horizontal = false;
    vertical = false;
  } else if (bordes === 'interno') {
    externo = false;
    horizontal = true;
    vertical = true;
  } else if (bordes === 'horizontal' || bordes === 'filas') {
    externo = true;
    horizontal = true;
    vertical = false;
  } else if (bordes === 'vertical' || bordes === 'columnas') {
    externo = true;
    horizontal = false;
    vertical = true;
  } else if (bordes === 'minimal') {
    externo = false;
    horizontal = true;
    vertical = false;
  } else if (bordes && typeof bordes === 'object') {
    externo = bordes.externo ?? bordes.exterior ?? true;
    horizontal = bordes.horizontal ?? bordes.interno ?? bordes.interior ?? true;
    vertical = bordes.vertical ?? bordes.interno ?? bordes.interior ?? true;
  }

  return {
    externo: Boolean(externo),
    reglaH: horizontal ? regla : 'none',
    reglaV: vertical ? regla : 'none',
    ancho,
    estilo,
  };
}

function resolverValorBordeLado(val, { anchoDefecto, estiloDefecto, colorDefecto }) {
  if (val === undefined) return null;
  if (val === false || val === 'none' || val === 'ninguno') return 'none';
  if (val === true) return `${anchoDefecto} ${estiloDefecto} ${colorDefecto}`;
  if (typeof val === 'number') return `${aCss(val)} ${estiloDefecto} ${colorDefecto}`;
  if (typeof val === 'string') {
    const t = val.trim();
    if (!t || t === 'none' || t === 'ninguno') return 'none';
    return t.includes(' ') ? t : `${anchoDefecto} ${estiloDefecto} ${t}`;
  }
  if (val && typeof val === 'object') {
    const ab = aCss(val.ancho ?? anchoDefecto);
    const eb = val.estilo || estiloDefecto;
    const cb = val.color || colorDefecto;
    return `${ab} ${eb} ${cb}`;
  }
  return null;
}

function montarItemRecursivo(destino, item, opts = {}, profundidad = 0) {
  if (!destino || item === null || item === undefined || item === false || item === '') return;
  if (profundidad >= MAX_PROFUNDIDAD) {
    console.warn('Tabla(): se alcanzó el límite máximo de recursividad al montar contenido.');
    return;
  }

  const { formatearTexto = null, inline = false } = opts;

  if (esPromesa(item)) {
    const marcador = document.createElement('span');
    marcador.style.display = 'contents';
    destino.appendChild(marcador);
    item
      .then((resuelto) => {
        if (!marcador.parentNode) return;
        const frag = document.createDocumentFragment();
        montarItemRecursivo(frag, resuelto, opts, profundidad + 1);
        marcador.replaceWith(frag);
      })
      .catch((err) => {
        console.error('Tabla(): error al resolver promesa de contenido', err);
        marcador.remove();
      });
    return;
  }

  if (esNodoDom(item)) {
    if (!destino.contains(item)) destino.appendChild(item);
    return;
  }

  if (typeof item === 'object' && esNodoDom(item.elemento)) {
    if (!destino.contains(item.elemento)) destino.appendChild(item.elemento);
    return;
  }

  if (typeof item === 'function') {
    const res = item(destino);
    if (item._cbComponente) {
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
    montarItemRecursivo(destino, res, opts, profundidad + 1);
    return;
  }

  if (Array.isArray(item)) {
    item.forEach((sub) => montarItemRecursivo(destino, sub, opts, profundidad + 1));
    return;
  }

  if (typeof item === 'object') {
    const mediaImg = item.imagen ?? item.src;
    if (tieneValor(mediaImg)) {
      if (typeof mediaImg === 'string') {
        const img = crearElementoImagen(item);
        if (img) destino.appendChild(img);
      } else {
        montarItemRecursivo(destino, mediaImg, opts, profundidad + 1);
      }
    }

    const mediaIcono = item.emoji ?? item.icono;
    if (tieneValor(mediaIcono)) {
      if (typeof mediaIcono === 'string' && !esUrlImagenDirecta(mediaIcono)) {
        const spanEmoji = document.createElement('span');
        spanEmoji.className = 'cb-tabla-emoji';
        if (tieneValor(item.tamanioIcono)) spanEmoji.style.fontSize = aCss(item.tamanioIcono);
        spanEmoji.textContent = mediaIcono;
        destino.appendChild(spanEmoji);
      } else {
        montarItemRecursivo(destino, mediaIcono, opts, profundidad + 1);
      }
    }

    const textoVal = item.texto ?? item.titulo;
    if (tieneValor(textoVal)) {
      montarItemRecursivo(destino, textoVal, opts, profundidad + 1);
    }

    if (tieneValor(item.contenido)) {
      montarItemRecursivo(destino, item.contenido, opts, profundidad + 1);
    }

    if (tieneValor(item.subtitulo)) {
      const sub = document.createElement('span');
      sub.className = 'cb-tabla-subtitulo';
      montarItemRecursivo(sub, item.subtitulo, opts, profundidad + 1);
      destino.appendChild(sub);
    }
    return;
  }

  if (typeof item === 'string' && esUrlImagenDirecta(item)) {
    const img = crearElementoImagen({ imagen: item });
    if (img) {
      destino.appendChild(img);
      return;
    }
  }

  const nodoTexto = document.createElement(inline ? 'span' : 'p');
  if (!inline) nodoTexto.className = 'cb-tabla-celda-texto';
  renderizarTexto(nodoTexto, String(item), { formatearTexto });
  destino.appendChild(nodoTexto);
}

function montarContenidoEnCelda(
  celdaEl,
  contenido,
  { formatearTexto = null, gapCelda = undefined, inline = false } = {}
) {
  celdaEl.innerHTML = '';

  if (contenido === null || contenido === undefined || contenido === false || contenido === '') {
    return;
  }

  if ((typeof contenido === 'string' || typeof contenido === 'number') && !esUrlImagenDirecta(String(contenido))) {
    const inner = document.createElement('div');
    inner.className = 'cb-tabla-celda-contenido inline';
    renderizarTexto(inner, String(contenido), { formatearTexto });
    celdaEl.appendChild(inner);
    return;
  }

  const inner = document.createElement('div');
  inner.className = inline ? 'cb-tabla-celda-contenido inline' : 'cb-tabla-celda-contenido';
  if (inline) inner._cbInlineContext = true;
  if (!inline && tieneValor(gapCelda)) inner.style.gap = aCss(gapCelda);

  montarItemRecursivo(inner, contenido, { formatearTexto, inline });
  celdaEl.appendChild(inner);
}

function extraerPayloadCelda(cfg) {
  const tieneExtras = tieneValor(cfg.imagen)
    || tieneValor(cfg.src)
    || tieneValor(cfg.emoji)
    || tieneValor(cfg.icono)
    || tieneValor(cfg.texto)
    || tieneValor(cfg.titulo)
    || tieneValor(cfg.subtitulo);

  if (!tieneExtras) return cfg.contenido;

  return {
    imagen: cfg.imagen,
    src: cfg.src,
    alt: cfg.alt,
    anchoImagen: cfg.anchoImagen,
    altoImagen: cfg.altoImagen,
    radioImagen: cfg.radioImagen,
    ajusteImagen: cfg.ajusteImagen,
    emoji: cfg.emoji,
    icono: cfg.icono,
    tamanioIcono: cfg.tamanioIcono,
    texto: cfg.texto,
    titulo: cfg.titulo,
    contenido: cfg.contenido,
    subtitulo: cfg.subtitulo,
  };
}

function aplicarEstilosCelda(
  celdaEl,
  cfg = {},
  {
    formatearTexto = null,
    colorBordeDefecto = '#1e293b',
    anchoBordeDefecto = '1.5px',
    estiloBordeDefecto = 'solid',
  } = {}
) {
  if (!cfg || typeof cfg !== 'object') return;

  if (tieneValor(cfg.fondo)) {
    celdaEl.style.backgroundColor = cfg.fondo;
    celdaEl.setAttribute('data-cb-fondo', '1');
  }
  if (tieneValor(cfg.color)) celdaEl.style.color = cfg.color;
  if (tieneValor(cfg.ancho)) celdaEl.style.width = aCss(cfg.ancho);
  if (tieneValor(cfg.anchoMin)) celdaEl.style.minWidth = aCss(cfg.anchoMin);
  if (tieneValor(cfg.anchoMax)) celdaEl.style.maxWidth = aCss(cfg.anchoMax);
  if (tieneValor(cfg.alto)) celdaEl.style.height = aCss(cfg.alto);
  if (tieneValor(cfg.padding ?? cfg.relleno)) {
    const p = cfg.padding ?? cfg.relleno;
    celdaEl.style.padding = typeof p === 'number' ? `${p}px` : p;
  }

  const align = MAP_ALIGN[cfg.alineacion ?? cfg.align];
  if (align) celdaEl.style.textAlign = align;

  const valign = MAP_VALIGN[cfg.alineacionVertical ?? cfg.valign];
  if (valign) celdaEl.style.verticalAlign = valign;

  // Contexto de bordes por defecto para esta celda
  const bordeCtx = {
    anchoDefecto: aCss(cfg.anchoBorde ?? anchoBordeDefecto),
    estiloDefecto: cfg.estiloBorde || estiloBordeDefecto,
    colorDefecto: cfg.colorBorde || colorBordeDefecto,
  };

  // 1. Borde general de la celda
  const bordeGeneral = cfg.borde !== undefined ? cfg.borde : cfg.bordes;
  if (bordeGeneral !== undefined && (typeof bordeGeneral !== 'object' || bordeGeneral === null)) {
    const regla = resolverValorBordeLado(bordeGeneral, bordeCtx);
    if (regla !== null) celdaEl.style.border = regla;
  } else if (tieneValor(cfg.colorBorde) || tieneValor(cfg.anchoBorde) || tieneValor(cfg.estiloBorde)) {
    celdaEl.style.border = `${bordeCtx.anchoDefecto} ${bordeCtx.estiloDefecto} ${bordeCtx.colorDefecto}`;
  }

  // 2. Objeto compacto de bordes por lado: bordes: { arr, aba, izq, der, todos }
  const objBordes = (cfg.bordes && typeof cfg.bordes === 'object')
    ? cfg.bordes
    : ((cfg.borde && typeof cfg.borde === 'object') ? cfg.borde : null);

  if (objBordes) {
    if ('todos' in objBordes || 'all' in objBordes) {
      const rTodos = resolverValorBordeLado(objBordes.todos ?? objBordes.all, bordeCtx);
      if (rTodos !== null) celdaEl.style.border = rTodos;
    }
    const mapaObj = [
      [['arr', 'arriba', 'top', 't'], 'borderTop'],
      [['aba', 'abajo', 'bottom', 'b'], 'borderBottom'],
      [['izq', 'izquierda', 'left', 'l'], 'borderLeft'],
      [['der', 'derecha', 'right', 'r'], 'borderRight'],
    ];
    mapaObj.forEach(([claves, cssProp]) => {
      for (const k of claves) {
        if (k in objBordes) {
          const r = resolverValorBordeLado(objBordes[k], bordeCtx);
          if (r !== null) celdaEl.style[cssProp] = r;
          break;
        }
      }
    });
  }

  // 3. Propiedades individuales por lado (tienen máxima prioridad)
  const lados = [
    [['bordeArriba', 'bordeArr', 'bordeTop'], 'borderTop'],
    [['bordeAbajo', 'bordeAba', 'bordeBottom'], 'borderBottom'],
    [['bordeIzquierda', 'bordeIzq', 'bordeLeft'], 'borderLeft'],
    [['bordeDerecha', 'bordeDer', 'bordeRight'], 'borderRight'],
  ];
  lados.forEach(([claves, cssProp]) => {
    for (const prop of claves) {
      if (cfg[prop] !== undefined) {
        const r = resolverValorBordeLado(cfg[prop], bordeCtx);
        if (r !== null) celdaEl.style[cssProp] = r;
        break;
      }
    }
  });

  if (cfg.font || cfg.tamanio !== undefined || cfg.fuente !== undefined || cfg.peso !== undefined || cfg.estiloFuente !== undefined) {
    const f = combinarFont(cfg.font, {
      tamanio: cfg.tamanio,
      fuente: cfg.fuente,
      peso: cfg.peso,
      estilo: cfg.estiloFuente,
      interlineado: cfg.interlineado,
    });
    aplicarFontElemento(celdaEl, f);
  }

  if (cfg.clase) celdaEl.classList.add(...String(cfg.clase).trim().split(/\s+/).filter(Boolean));
  if (cfg.css && typeof cfg.css === 'object') Object.assign(celdaEl.style, cfg.css);
  if (cfg.atributos && typeof cfg.atributos === 'object') {
    Object.entries(cfg.atributos).forEach(([k, v]) => celdaEl.setAttribute(k, String(v)));
  }

  montarContenidoEnCelda(celdaEl, extraerPayloadCelda(cfg), {
    formatearTexto,
    gapCelda: cfg.gap,
    inline: Boolean(cfg.inline),
  });
}

function normalizarListaCeldasCoordenadas(celdas, baseUno = false) {
  const lista = [];
  const offset = baseUno ? 1 : 0;

  if (Array.isArray(celdas)) {
    celdas.forEach((c) => {
      if (!c || typeof c !== 'object') return;
      const fila = Number(c.fila ?? c.row ?? c.r) - offset;
      const columna = Number(c.columna ?? c.col ?? c.c) - offset;
      if (!Number.isInteger(fila) || !Number.isInteger(columna) || fila < 0 || columna < 0) return;
      lista.push({ ...c, fila, columna });
    });
  } else if (celdas && typeof celdas === 'object') {
    Object.entries(celdas).forEach(([clave, valor]) => {
      const m = String(clave).match(/^(\d+)\s*[,:xX-]\s*(\d+)$/);
      if (!m) return;
      const fila = Number(m[1]) - offset;
      const columna = Number(m[2]) - offset;
      if (fila < 0 || columna < 0) return;
      const cfg = esConfigCelda(valor) ? valor : { contenido: valor };
      lista.push({ ...cfg, fila, columna });
    });
  }

  return lista;
}

function inferirDimensionesSeccion(filasMatriz, celdasCoord = [], filasProp = undefined, columnasProp = undefined) {
  let maxFilas = Number.isInteger(filasProp) && filasProp >= 0 ? filasProp : 0;
  let maxCols = Number.isInteger(columnasProp) && columnasProp >= 0 ? columnasProp : 0;

  if (Array.isArray(filasMatriz)) {
    maxFilas = Math.max(maxFilas, filasMatriz.length);
    filasMatriz.forEach((fila, r) => {
      if (!Array.isArray(fila)) return;
      let colSum = 0;
      fila.forEach((celda) => {
        if (esConfigCelda(celda)) {
          const cs = Math.max(1, Number(celda.colspan) || 1);
          const rs = Math.max(1, Number(celda.rowspan) || 1);
          colSum += cs;
          maxFilas = Math.max(maxFilas, r + rs);
        } else {
          colSum += 1;
        }
      });
      maxCols = Math.max(maxCols, colSum);
    });
  }

  celdasCoord.forEach((c) => {
    const cs = Math.max(1, Number(c.colspan) || 1);
    const rs = Math.max(1, Number(c.rowspan) || 1);
    maxFilas = Math.max(maxFilas, c.fila + rs);
    maxCols = Math.max(maxCols, c.columna + cs);
  });

  return { numFilas: maxFilas, numCols: maxCols };
}

function construirMatrizSeccion({
  numFilas,
  numCols,
  matrizDatos = [],
  celdasCoord = [],
  estilosFilas = {},
  estilosColumnas = {},
  altosFilas = [],
  esEncabezado = false,
  formatearTexto = null,
  colorBordeDefecto = '#1e293b',
  anchoBordeDefecto = '1.5px',
  estiloBordeDefecto = 'solid',
}) {
  const fragmento = document.createDocumentFragment();
  const ocupadas = Array.from({ length: numFilas }, () => Array(numCols).fill(false));
  const mapaDom = Array.from({ length: numFilas }, () => Array(numCols).fill(null));
  const filasTr = [];
  const celdasInfo = [];
  const mapaCoord = new Map();

  celdasCoord.forEach((c) => {
    if (c.fila < numFilas && c.columna < numCols) {
      mapaCoord.set(`${c.fila},${c.columna}`, c);
    }
  });

  const normalizarEntradaCelda = (val) => {
    if (val === undefined || val === null) return { contenido: '' };
    if (esConfigCelda(val)) return { ...val };
    return { contenido: val };
  };

  for (let r = 0; r < numFilas; r++) {
    const tr = document.createElement('tr');
    const filaEst = Array.isArray(estilosFilas) ? estilosFilas[r] : estilosFilas?.[r];
    if (filaEst && typeof filaEst === 'object') {
      if (tieneValor(filaEst.fondo)) tr.style.backgroundColor = filaEst.fondo;
      if (tieneValor(filaEst.color)) tr.style.color = filaEst.color;
      if (tieneValor(filaEst.alto)) tr.style.height = aCss(filaEst.alto);
      if (filaEst.clase) tr.classList.add(...String(filaEst.clase).trim().split(/\s+/).filter(Boolean));
      if (filaEst.css && typeof filaEst.css === 'object') Object.assign(tr.style, filaEst.css);
    }
    if (Array.isArray(altosFilas) && tieneValor(altosFilas[r])) {
      tr.style.height = aCss(altosFilas[r]);
    }

    const filaOverrides = {};
    if (filaEst && typeof filaEst === 'object') {
      if (filaEst.fondo !== undefined) filaOverrides.fondo = filaEst.fondo;
      if (filaEst.color !== undefined) filaOverrides.color = filaEst.color;
      if (filaEst.alineacion !== undefined) filaOverrides.alineacion = filaEst.alineacion;
      if (filaEst.alineacionVertical !== undefined) filaOverrides.alineacionVertical = filaEst.alineacionVertical;
    }

    const filaRaw = Array.isArray(matrizDatos?.[r]) ? matrizDatos[r] : [];
    const modoPosicional = filaRaw.length >= numCols;
    let cursorDatos = 0;

    for (let c = 0; c < numCols; c++) {
      if (ocupadas[r][c]) continue;

      let cfgCelda = null;
      const coord = mapaCoord.get(`${r},${c}`);

      if (coord) {
        cfgCelda = { ...coord };
        if (modoPosicional) cursorDatos = c + 1;
      } else if (modoPosicional) {
        cfgCelda = normalizarEntradaCelda(filaRaw[c]);
      } else if (cursorDatos < filaRaw.length) {
        cfgCelda = normalizarEntradaCelda(filaRaw[cursorDatos++]);
      } else {
        cfgCelda = { contenido: '' };
      }

      const colEst = Array.isArray(estilosColumnas) ? estilosColumnas[c] : estilosColumnas?.[c];
      const baseCombinada = {
        ...(colEst && typeof colEst === 'object' ? colEst : {}),
        ...filaOverrides,
        ...cfgCelda,
      };
      if (cfgCelda.fondo === undefined && filaEst?.fondo === undefined && colEst?.fondo === undefined) {
        delete baseCombinada.fondo;
      }

      const colspan = Math.max(1, Math.min(numCols - c, Number(baseCombinada.colspan) || 1));
      const rowspan = Math.max(1, Math.min(numFilas - r, Number(baseCombinada.rowspan) || 1));

      const usarTh = baseCombinada.encabezado !== undefined
        ? Boolean(baseCombinada.encabezado)
        : esEncabezado;

      const td = document.createElement(usarTh ? 'th' : 'td');
      if (colspan > 1) td.colSpan = colspan;
      if (rowspan > 1) td.rowSpan = rowspan;
      td.dataset.cbFila = String(r);
      td.dataset.cbColumna = String(c);

      aplicarEstilosCelda(td, baseCombinada, {
        formatearTexto,
        colorBordeDefecto,
        anchoBordeDefecto,
        estiloBordeDefecto,
      });
      tr.appendChild(td);

      celdasInfo.push({ td, r, c, colspan, rowspan });

      for (let dr = 0; dr < rowspan; dr++) {
        for (let dc = 0; dc < colspan; dc++) {
          ocupadas[r + dr][c + dc] = true;
          mapaDom[r + dr][c + dc] = td;
        }
      }
    }

    filasTr.push(tr);
    fragmento.appendChild(tr);
  }

  return { fragmento, mapaDom, filasTr, celdasInfo };
}

function normalizarMatrizSeccion(entrada) {
  if (!Array.isArray(entrada) || entrada.length === 0) return [];
  return entrada.every((fila) => Array.isArray(fila)) ? entrada : [entrada];
}

export const Tabla = definirComponente('Tabla', (
  contenedor,
  cfgInicial = {}
) => {
  if (contenedor._cbInlineContext) {
    console.warn('Tabla(): es un componente solo de bloque y no puede usarse inline.');
    return null;
  }

  asegurarEstilos('tabla', estilosTabla);

  const cfgBase = Array.isArray(cfgInicial) ? { datos: cfgInicial } : (cfgInicial || {});

  const wrap = document.createElement('div');
  wrap.className = `cb-tabla-wrap ${cfgBase.clase || ''}`.trim();

  // Excluir propiedades visuales controladas por variables CSS para no romper temas ni bordes dinámicos
  const {
    fondo: _f,
    color: _c,
    borde: _b,
    anchoBorde: _ab,
    estiloBorde: _eb,
    radio: _r,
    sombra: _s,
    anchoSombra: _as,
    tamanioSombra: _ts,
    colorSombra: _cs,
    ...estiloWrap
  } = cfgBase;
  aplicarEstilo(wrap, estiloWrap);

  const inlineInicial = {
    width: wrap.style.width,
    height: wrap.style.height,
    minWidth: wrap.style.minWidth,
    maxWidth: wrap.style.maxWidth,
    minHeight: wrap.style.minHeight,
    maxHeight: wrap.style.maxHeight,
    marginLeft: wrap.style.marginLeft,
    marginRight: wrap.style.marginRight,
  };

  let tablaEl = null;
  let mapaCuerpoDom = [];
  let cfgActual = { ...cfgBase };
  let bordeDefectoActual = { color: '#1e293b', ancho: '1.5px', estilo: 'solid' };
  let metaSecciones = { totalCols: 0, head: null, body: null, foot: null };
  let observerTabla = null;
  let rafFijos = 0;
  let tokenRender = 0;

  const aplicarPosicionYDimensiones = (dim = cfgActual) => {
    wrap.style.width = tieneValor(dim.ancho) ? aCss(dim.ancho) : inlineInicial.width;
    wrap.style.height = tieneValor(dim.alto) ? aCss(dim.alto) : inlineInicial.height;
    wrap.style.minWidth = tieneValor(dim.anchoMin) ? aCss(dim.anchoMin) : inlineInicial.minWidth;
    wrap.style.maxWidth = tieneValor(dim.anchoMax) ? aCss(dim.anchoMax) : (inlineInicial.maxWidth || '100%');
    wrap.style.minHeight = tieneValor(dim.altoMin) ? aCss(dim.altoMin) : inlineInicial.minHeight;
    wrap.style.maxHeight = tieneValor(dim.altoMax) ? aCss(dim.altoMax) : inlineInicial.maxHeight;

    const pos = dim.centrar === true
      ? 'center'
      : MAP_POSICION[dim.posicion ?? dim.alineacionTabla];

    if (pos === 'center') {
      wrap.style.marginLeft = 'auto';
      wrap.style.marginRight = 'auto';
    } else if (pos === 'right') {
      wrap.style.marginLeft = 'auto';
      wrap.style.marginRight = '0';
    } else if (pos === 'left') {
      wrap.style.marginLeft = '0';
      wrap.style.marginRight = 'auto';
    } else {
      wrap.style.marginLeft = inlineInicial.marginLeft;
      wrap.style.marginRight = inlineInicial.marginRight;
    }
  };

  const obtenerConfigFijos = (cfg = cfgActual) => {
    const colsIzq = Math.max(0, Number(cfg.columnasFijasIzquierda ?? cfg.columnasFijas ?? 0) || 0);
    const colsDer = Math.max(0, Number(cfg.columnasFijasDerecha ?? 0) || 0);
    const filasFijas = Math.max(0, Number(cfg.filasFijas ?? 0) || 0);
    const encabezadoFijo = Boolean(cfg.encabezadoFijo);
    const pieFijo = Boolean(cfg.pieFijo);
    const hayFijos = encabezadoFijo || pieFijo || filasFijas > 0 || colsIzq > 0 || colsDer > 0;
    return { encabezadoFijo, filasFijas, pieFijo, colsIzq, colsDer, hayFijos };
  };

  const aplicarFijos = () => {
    if (!tablaEl || !tablaEl.isConnected) return;

    const { totalCols, head, body, foot } = metaSecciones;
    const { encabezadoFijo, filasFijas, pieFijo, colsIzq, colsDer, hayFijos } = obtenerConfigFijos(cfgActual);

    const todasLasCeldas = [
      ...(head?.celdasInfo || []),
      ...(body?.celdasInfo || []),
      ...(foot?.celdasInfo || []),
    ];

    todasLasCeldas.forEach(({ td }) => {
      td.classList.remove(
        'cb-tabla-sticky',
        'cb-tabla-sticky-col',
        'cb-tabla-sticky-row',
        'cb-tabla-sticky-esquina',
        'cb-tabla-sticky-der',
        'cb-tabla-sticky-abajo',
        'cb-tabla-sticky-izq-borde',
        'cb-tabla-sticky-der-borde',
        'cb-tabla-sticky-top-borde',
        'cb-tabla-sticky-bottom-borde'
      );
      td.style.top = '';
      td.style.bottom = '';
      td.style.left = '';
      td.style.right = '';
    });

    if (!hayFijos || totalCols <= 0) return;

    const colWidths = Array(totalCols).fill(0);
    todasLasCeldas.forEach(({ td, c, colspan }) => {
      if (colspan === 1 && colWidths[c] === 0) {
        const w = td.getBoundingClientRect().width;
        if (w > 0) colWidths[c] = w;
      }
    });
    if (colWidths.some((w) => w === 0)) {
      todasLasCeldas.forEach(({ td, c, colspan }) => {
        if (colspan > 1) {
          const wTotal = td.getBoundingClientRect().width;
          if (wTotal > 0) {
            const promedio = wTotal / colspan;
            for (let k = 0; k < colspan; k++) {
              if (colWidths[c + k] === 0) colWidths[c + k] = promedio;
            }
          }
        }
      });
    }

    const leftOffsets = Array(totalCols).fill(0);
    for (let c = 1; c < totalCols; c++) {
      leftOffsets[c] = leftOffsets[c - 1] + colWidths[c - 1];
    }

    const rightOffsets = Array(totalCols).fill(0);
    for (let c = totalCols - 2; c >= 0; c--) {
      rightOffsets[c] = rightOffsets[c + 1] + colWidths[c + 1];
    }

    const headHeights = (head?.filasTr || []).map((tr) => tr.getBoundingClientRect().height);
    const bodyHeights = (body?.filasTr || []).map((tr) => tr.getBoundingClientRect().height);
    const footHeights = (foot?.filasTr || []).map((tr) => tr.getBoundingClientRect().height);

    const headTopOffsets = [];
    let accTop = 0;
    headHeights.forEach((h) => {
      headTopOffsets.push(accTop);
      if (encabezadoFijo) accTop += h;
    });

    const bodyTopOffsets = [];
    let accBodyTop = encabezadoFijo ? accTop : 0;
    const filasBodyCongeladas = Math.min(filasFijas, bodyHeights.length);
    for (let r = 0; r < filasBodyCongeladas; r++) {
      bodyTopOffsets.push(accBodyTop);
      accBodyTop += bodyHeights[r];
    }

    const footBottomOffsets = Array(footHeights.length).fill(0);
    let accBottom = 0;
    for (let r = footHeights.length - 1; r >= 0; r--) {
      footBottomOffsets[r] = accBottom;
      accBottom += footHeights[r];
    }

    const colsIzqEfectivas = Math.min(colsIzq, totalCols);
    const colsDerEfectivas = Math.min(colsDer, Math.max(0, totalCols - colsIzqEfectivas));
    const inicioDer = totalCols - colsDerEfectivas;

    const marcarSeccion = (seccionInfo, tipoSeccion) => {
      if (!seccionInfo) return;

      seccionInfo.celdasInfo.forEach(({ td, r, c, colspan, rowspan }) => {
        let esRowSticky = false;
        let esColSticky = false;
        const cFin = c + colspan - 1;
        const rFin = r + rowspan - 1;

        if (tipoSeccion === 'head' && encabezadoFijo) {
          esRowSticky = true;
          td.style.top = `${headTopOffsets[r] || 0}px`;
          if (filasBodyCongeladas === 0 && rFin === headHeights.length - 1) {
            td.classList.add('cb-tabla-sticky-top-borde');
          }
        }

        if (tipoSeccion === 'body' && r < filasBodyCongeladas) {
          esRowSticky = true;
          td.style.top = `${bodyTopOffsets[r] || 0}px`;
          if (rFin >= filasBodyCongeladas - 1) {
            td.classList.add('cb-tabla-sticky-top-borde');
          }
        }

        if (tipoSeccion === 'foot' && pieFijo) {
          esRowSticky = true;
          const bottomPx = footBottomOffsets[Math.min(footBottomOffsets.length - 1, rFin)] || 0;
          td.style.bottom = `${bottomPx}px`;
          td.classList.add('cb-tabla-sticky-abajo');
          if (r === 0) {
            td.classList.add('cb-tabla-sticky-bottom-borde');
          }
        }

        if (colsIzqEfectivas > 0 && c < colsIzqEfectivas && cFin < colsIzqEfectivas) {
          esColSticky = true;
          td.style.left = `${leftOffsets[c] || 0}px`;
          if (cFin === colsIzqEfectivas - 1) {
            td.classList.add('cb-tabla-sticky-izq-borde');
          }
        }

        if (colsDerEfectivas > 0 && c >= inicioDer) {
          esColSticky = true;
          td.style.right = `${rightOffsets[cFin] || 0}px`;
          td.classList.add('cb-tabla-sticky-der');
          if (c === inicioDer) {
            td.classList.add('cb-tabla-sticky-der-borde');
          }
        }

        if (esRowSticky || esColSticky) {
          td.classList.add('cb-tabla-sticky');
          if (esRowSticky && esColSticky) td.classList.add('cb-tabla-sticky-esquina');
          else if (esRowSticky) td.classList.add('cb-tabla-sticky-row');
          else td.classList.add('cb-tabla-sticky-col');
        }
      });
    };

    marcarSeccion(head, 'head');
    marcarSeccion(body, 'body');
    marcarSeccion(foot, 'foot');
  };

  const programarFijos = () => {
    if (rafFijos) cancelAnimationFrame(rafFijos);
    rafFijos = requestAnimationFrame(() => {
      rafFijos = 0;
      aplicarFijos();
    });
  };

  const conectarObserver = () => {
    if (observerTabla) {
      observerTabla.disconnect();
      observerTabla = null;
    }
    if (typeof ResizeObserver !== 'undefined' && tablaEl) {
      observerTabla = new ResizeObserver(() => programarFijos());
      observerTabla.observe(tablaEl);
      observerTabla.observe(wrap);
    }
  };

  const renderizar = (cfg) => {
    const tokenActual = ++tokenRender;
    cfgActual = { ...cfg };

    const {
      filas = undefined,
      columnas = undefined,
      encabezados: encabezadosRaw = [],
      datos: datosRaw = [],
      celdas: celdasRaw = [],
      pie: pieRaw = [],
      baseUno = false,

      titulo = '',
      caption = '',
      posicionTitulo = 'top',

      tema = 'retro',
      bordes = true,
      mostrarBordes = undefined,
      colorBorde = '',
      anchoBorde = 1.5,
      anchoBordeExterno = 2,
      estiloBorde = 'solid',
      radio = 0,
      sombra = undefined,
      anchoSombra = undefined,
      tamanioSombra = undefined,
      colorSombra = undefined,
      borderCollapse = 'collapse',
      espacioCeldas = 0,
      layoutFijo = false,
      anchoTabla = '100%',

      fondo = '',
      color = '',
      fondoEncabezado = '',
      colorEncabezado = '',
      fondoPie = '',
      colorPie = '',
      cebra = false,
      hover = false,

      paddingCelda = '10px 12px',
      gapCelda = 8,
      alineacionCeldas = 'left',
      alineacionVertical = 'middle',
      anchosColumnas = [],
      altosFilas = [],
      estilosFilas = {},
      estilosColumnas = {},

      font = null,
      fontEncabezado = null,
      tamanio = undefined,
      fuente = undefined,
      peso = undefined,
      estiloFuente = undefined,
      interlineado = undefined,

      formatearTexto = null,
    } = cfgActual;

    const encabezadosRes = resolverFuncionDato(encabezadosRaw);
    const datosRes = resolverFuncionDato(datosRaw);
    const celdasRes = resolverFuncionDato(celdasRaw);
    const pieRes = resolverFuncionDato(pieRaw);

    if (esPromesa(encabezadosRes) || esPromesa(datosRes) || esPromesa(celdasRes) || esPromesa(pieRes)) {
      Promise.all([
        Promise.resolve(encabezadosRes),
        Promise.resolve(datosRes),
        Promise.resolve(celdasRes),
        Promise.resolve(pieRes),
      ])
        .then(([encabezados, datos, celdas, pie]) => {
          if (tokenActual !== tokenRender) return;
          renderizar({ ...cfgActual, encabezados, datos, celdas, pie });
        })
        .catch((err) => {
          console.error('Tabla(): error al resolver datos asíncronos', err);
        });
      return;
    }

    const encabezados = encabezadosRes ?? [];
    const datos = datosRes ?? [];
    const celdas = celdasRes ?? [];
    const pie = pieRes ?? [];

    const { hayFijos } = obtenerConfigFijos(cfgActual);
    const collapseFinal = hayFijos ? 'separate' : borderCollapse;
    const spacingFinal = hayFijos ? 0 : espacioCeldas;

    const paleta = TEMAS_TABLA[tema] || TEMAS_TABLA.retro;
    const colorBordeFinal = colorBorde || (typeof cfgActual.borde === 'string' && !cfgActual.borde.includes(' ') && cfgActual.borde !== 'none' ? cfgActual.borde : '') || paleta.borde;
    const bordesFinal = mostrarBordes !== undefined ? mostrarBordes : bordes;
    const infoBordes = resolverBordesConfig(bordesFinal, {
      anchoBorde,
      estiloBorde,
      colorBorde: colorBordeFinal,
    });

    const sombraResuelta = resolverSombra(sombra, {
      anchoDefecto: 4,
      colorDefecto: colorBordeFinal,
      anchoExtra: anchoSombra ?? tamanioSombra,
      colorExtra: colorSombra,
    });

    bordeDefectoActual = {
      color: colorBordeFinal,
      ancho: infoBordes.ancho,
      estilo: infoBordes.estilo,
    };

    wrap.dataset.bordeExterno = String(infoBordes.externo);
    wrap.dataset.collapse = collapseFinal;
    wrap.dataset.stickyMode = String(hayFijos);
    wrap.dataset.cebra = String(Boolean(cebra));
    wrap.dataset.hover = String(Boolean(hover));
    wrap.dataset.captionPos = posicionTitulo === 'bottom' || posicionTitulo === 'abajo' ? 'bottom' : 'top';

    wrap.style.setProperty('--cb-tb-fondo', fondo || paleta.fondo);
    wrap.style.setProperty('--cb-tb-texto', color || paleta.texto);
    wrap.style.setProperty('--cb-tb-borde-color', colorBordeFinal);
    wrap.style.setProperty('--cb-tb-borde-ancho', infoBordes.ancho);
    wrap.style.setProperty('--cb-tb-borde-ext-ancho', aCss(anchoBordeExterno));
    wrap.style.setProperty('--cb-tb-borde-estilo', infoBordes.estilo);
    wrap.style.setProperty('--cb-tb-borde-h', infoBordes.reglaH);
    wrap.style.setProperty('--cb-tb-borde-v', infoBordes.reglaV);
    wrap.style.setProperty('--cb-tb-radio', aCss(radio));
    wrap.style.setProperty('--cb-tb-sombra', sombraResuelta !== null ? sombraResuelta : `4px 4px 0 ${colorBordeFinal}`);
    wrap.style.setProperty('--cb-tb-head-bg', fondoEncabezado || paleta.fondoHead);
    wrap.style.setProperty('--cb-tb-head-fg', colorEncabezado || paleta.colorHead);
    wrap.style.setProperty('--cb-tb-th-body-bg', paleta.fondoThBody);
    wrap.style.setProperty('--cb-tb-foot-bg', fondoPie || paleta.fondoPie);
    wrap.style.setProperty('--cb-tb-foot-fg', colorPie || paleta.colorPie);
    wrap.style.setProperty('--cb-tb-cebra', typeof cebra === 'string' ? cebra : paleta.cebra);
    wrap.style.setProperty('--cb-tb-hover', typeof hover === 'string' ? hover : paleta.hover);
    wrap.style.setProperty('--cb-tb-collapse', collapseFinal);
    wrap.style.setProperty('--cb-tb-spacing', aCss(spacingFinal));
    wrap.style.setProperty('--cb-tb-layout', layoutFijo ? 'fixed' : 'auto');
    wrap.style.setProperty('--cb-tb-cell-pad', typeof paddingCelda === 'number' ? `${paddingCelda}px` : paddingCelda);
    wrap.style.setProperty('--cb-tb-cell-gap', aCss(gapCelda));
    wrap.style.setProperty('--cb-tb-align', MAP_ALIGN[alineacionCeldas] || 'left');
    wrap.style.setProperty('--cb-tb-valign', MAP_VALIGN[alineacionVertical] || 'middle');

    const fontFinal = combinarFont(
      font,
      { tamanio, fuente, peso, estilo: estiloFuente, interlineado },
      { tamanio: 14 }
    );
    aplicarFontElemento(wrap, fontFinal);
    aplicarPosicionYDimensiones(cfgActual);

    const matrizHead = normalizarMatrizSeccion(encabezados);
    const matrizPie = normalizarMatrizSeccion(pie);
    const celdasCoord = normalizarListaCeldasCoordenadas(celdas, baseUno);

    const dimCuerpo = inferirDimensionesSeccion(datos, celdasCoord, filas, columnas);
    const dimHead = inferirDimensionesSeccion(matrizHead, [], matrizHead.length, 0);
    const dimPie = inferirDimensionesSeccion(matrizPie, [], matrizPie.length, 0);

    const totalCols = Math.max(
      Number.isInteger(columnas) ? columnas : 0,
      dimCuerpo.numCols,
      dimHead.numCols,
      dimPie.numCols,
      Array.isArray(anchosColumnas) ? anchosColumnas.length : 0
    );
    const totalFilasCuerpo = Number.isInteger(filas) ? filas : dimCuerpo.numFilas;

    wrap.innerHTML = '';
    tablaEl = document.createElement('table');
    tablaEl.className = 'cb-tabla';
    if (tieneValor(anchoTabla)) tablaEl.style.width = aCss(anchoTabla);

    const textoCaption = tieneValor(titulo) ? titulo : caption;
    if (tieneValor(textoCaption)) {
      const cap = document.createElement('caption');
      cap.className = 'cb-tabla-caption';
      montarContenidoEnCelda(cap, textoCaption, { formatearTexto, inline: true });
      tablaEl.appendChild(cap);
    }

    if (Array.isArray(anchosColumnas) && anchosColumnas.length > 0 && totalCols > 0) {
      const colgroup = document.createElement('colgroup');
      for (let c = 0; c < totalCols; c++) {
        const col = document.createElement('col');
        if (tieneValor(anchosColumnas[c])) col.style.width = aCss(anchosColumnas[c]);
        colgroup.appendChild(col);
      }
      tablaEl.appendChild(colgroup);
    }

    let headInfo = null;
    if (matrizHead.length > 0 && totalCols > 0) {
      const thead = document.createElement('thead');
      if (fontEncabezado) aplicarFontElemento(thead, combinarFont(fontEncabezado));
      headInfo = construirMatrizSeccion({
        numFilas: matrizHead.length,
        numCols: totalCols,
        matrizDatos: matrizHead,
        esEncabezado: true,
        formatearTexto,
        colorBordeDefecto: bordeDefectoActual.color,
        anchoBordeDefecto: bordeDefectoActual.ancho,
        estiloBordeDefecto: bordeDefectoActual.estilo,
      });
      thead.appendChild(headInfo.fragmento);
      tablaEl.appendChild(thead);
    }

    let bodyInfo = null;
    const tbody = document.createElement('tbody');
    if (totalFilasCuerpo > 0 && totalCols > 0) {
      bodyInfo = construirMatrizSeccion({
        numFilas: totalFilasCuerpo,
        numCols: totalCols,
        matrizDatos: datos,
        celdasCoord,
        estilosFilas,
        estilosColumnas,
        altosFilas,
        esEncabezado: false,
        formatearTexto,
        colorBordeDefecto: bordeDefectoActual.color,
        anchoBordeDefecto: bordeDefectoActual.ancho,
        estiloBordeDefecto: bordeDefectoActual.estilo,
      });
      tbody.appendChild(bodyInfo.fragmento);
      mapaCuerpoDom = bodyInfo.mapaDom;
    } else {
      mapaCuerpoDom = [];
    }
    tablaEl.appendChild(tbody);

    let footInfo = null;
    if (matrizPie.length > 0 && totalCols > 0) {
      const tfoot = document.createElement('tfoot');
      footInfo = construirMatrizSeccion({
        numFilas: matrizPie.length,
        numCols: totalCols,
        matrizDatos: matrizPie,
        esEncabezado: false,
        formatearTexto,
        colorBordeDefecto: bordeDefectoActual.color,
        anchoBordeDefecto: bordeDefectoActual.ancho,
        estiloBordeDefecto: bordeDefectoActual.estilo,
      });
      tfoot.appendChild(footInfo.fragmento);
      tablaEl.appendChild(tfoot);
    }

    metaSecciones = { totalCols, head: headInfo, body: bodyInfo, foot: footInfo };
    wrap.appendChild(tablaEl);
    conectarObserver();
    aplicarFijos();
    programarFijos();
  };

  contenedor.appendChild(wrap);
  renderizar(cfgBase);

  return {
    elemento: wrap,
    obtenerTabla: () => tablaEl,
    obtenerCelda: (fila, columna) => {
      const off = cfgActual.baseUno ? 1 : 0;
      return mapaCuerpoDom[fila - off]?.[columna - off] || null;
    },
    actualizarCelda: (fila, columna, nuevoValorOCfg) => {
      const off = cfgActual.baseUno ? 1 : 0;
      const td = mapaCuerpoDom[fila - off]?.[columna - off];
      if (!td) return false;
      const cfgCelda = esConfigCelda(nuevoValorOCfg) ? nuevoValorOCfg : { contenido: nuevoValorOCfg };
      aplicarEstilosCelda(td, cfgCelda, {
        formatearTexto: cfgActual.formatearTexto || null,
        colorBordeDefecto: bordeDefectoActual.color,
        anchoBordeDefecto: bordeDefectoActual.ancho,
        estiloBordeDefecto: bordeDefectoActual.estilo,
      });
      programarFijos();
      return true;
    },
    establecerTamano: (nuevos = {}) => {
      ['ancho', 'alto', 'anchoMin', 'anchoMax', 'altoMin', 'altoMax', 'posicion', 'alineacionTabla', 'centrar']
        .forEach((k) => { if (k in nuevos) cfgActual[k] = nuevos[k]; });
      aplicarPosicionYDimensiones(cfgActual);
      programarFijos();
    },
    establecerFijos: (nuevos = {}) => {
      const claves = ['encabezadoFijo', 'filasFijas', 'pieFijo', 'columnasFijas', 'columnasFijasIzquierda', 'columnasFijasDerecha'];
      const siguienteCfg = { ...cfgActual };
      claves.forEach((k) => { if (k in nuevos) siguienteCfg[k] = nuevos[k]; });
      renderizar(siguienteCfg);
    },
    recalcularFijos: aplicarFijos,
    cambiarTema: (nuevoTema) => renderizar({ ...cfgActual, tema: nuevoTema }),
    cambiarBordes: (nuevoBorde) => renderizar({ ...cfgActual, bordes: nuevoBorde, mostrarBordes: undefined }),
    reconstruir: (nuevaCfg = {}) => renderizar({ ...cfgActual, ...nuevaCfg }),
    destruir: () => {
      tokenRender++;
      if (rafFijos) cancelAnimationFrame(rafFijos);
      if (observerTabla) observerTabla.disconnect();
      wrap.remove();
    },
  };
});