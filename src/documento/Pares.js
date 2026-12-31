import { asegurarEstilos, aCss, combinarFont, definirComponente, renderizarTexto } from '../utilidades/dom.js';
import { aplicarFontElemento } from '../utils/index.js';
import { aplicarEstilo } from '../utilidades/estilos.js';

const MAX_PROFUNDIDAD = 24;

const TEMAS_PARES = {
  retro: {
    fondo: '#fffdf7',
    texto: '#1e293b',
    borde: '#1e293b',
    fondoItem: '#ffffff',
    conector: '#0369a1',
    sombra: '#1e293b',
    separador: 'rgba(30, 41, 59, 0.14)',
  },
  oscuro: {
    fondo: '#0f172a',
    texto: '#f8fafc',
    borde: '#38bdf8',
    fondoItem: '#1e293b',
    conector: '#38bdf8',
    sombra: '#020617',
    separador: 'rgba(56, 189, 248, 0.2)',
  },
  azul: {
    fondo: '#eff6ff',
    texto: '#0f172a',
    borde: '#1e3a8a',
    fondoItem: '#ffffff',
    conector: '#1d4ed8',
    sombra: '#1e3a8a',
    separador: 'rgba(30, 58, 138, 0.15)',
  },
  menta: {
    fondo: '#f0fdf4',
    texto: '#064e3b',
    borde: '#065f46',
    fondoItem: '#ffffff',
    conector: '#047857',
    sombra: '#065f46',
    separador: 'rgba(6, 95, 70, 0.15)',
  },
  burdeos: {
    fondo: '#fff1f2',
    texto: '#1f2937',
    borde: '#881337',
    fondoItem: '#ffffff',
    conector: '#9f1239',
    sombra: '#881337',
    separador: 'rgba(136, 19, 55, 0.15)',
  },
  minimal: {
    fondo: '#fafafa',
    texto: '#18181b',
    borde: '#d4d4d8',
    fondoItem: '#ffffff',
    conector: '#52525b',
    sombra: 'transparent',
    separador: '#e4e4e7',
  },
  transparente: {
    fondo: 'transparent',
    texto: 'inherit',
    borde: 'transparent',
    fondoItem: 'transparent',
    conector: '#475569',
    sombra: 'transparent',
    separador: 'transparent',
  },
};

const CONECTORES = {
  flecha: '→',
  'flecha-der': '→',
  'flecha-izq': '←',
  'flecha-doble': '↔',
  'flecha-gruesa': '➜',
  'flecha-larga': '⟶',
  guion: '—',
  'guion-corto': '-',
  'dos-puntos': ':',
  igual: '=',
  mas: '+',
  punto: '·',
  tilde: '~',
  barra: '/',
  ninguno: '',
  none: '',
};

const estilosPares = /*css*/`
.cb-pares-wrap {
  width: 100%;
  max-width: 100%;
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  gap: var(--cb-pr-gap, 10px);
  color: var(--cb-pr-texto, #1e293b);
}

/* MODO UNICO: todas las parejas en un solo cuadro */
.cb-pares-wrap[data-modo="unico"] {
  background-color: var(--cb-pr-fondo, #fffdf7);
  border: var(--cb-pr-borde-ancho, 2px) var(--cb-pr-borde-estilo, solid) var(--cb-pr-borde-color, #1e293b);
  box-shadow: var(--cb-pr-sombra, 4px 4px 0 #1e293b);
  border-radius: var(--cb-pr-radio, 0);
  padding: var(--cb-pr-pad, 14px 18px);
}
.cb-pares-wrap[data-modo="unico"][data-borde="false"] {
  border: none;
  box-shadow: none;
}

/* MODO INDIVIDUAL: cada pareja es un cuadro independiente */
.cb-pares-wrap[data-modo="individual"] {
  background-color: transparent;
  border: none;
  box-shadow: none;
  padding: 0;
}

/* MODO NINGUNO: sin cuadro ni sombra */
.cb-pares-wrap[data-modo="ninguno"] {
  background-color: transparent;
  border: none;
  box-shadow: none;
  padding: var(--cb-pr-pad, 4px 0);
}

/* Lista compartida alineada por la palabra más larga (1 columna) */
.cb-pares-lista {
  display: grid;
  grid-template-columns: var(--cb-pr-grid-cols, minmax(0, 1fr));
  gap: var(--cb-pr-gap, 10px);
  width: 100%;
  height: 100%;
  box-sizing: border-box;
  align-items: var(--cb-pr-align-items, center);
}
.cb-pares-lista[data-alinear-union="true"] {
  display: grid;
  grid-template-columns: var(--cb-pr-par-cols, minmax(0, max-content) auto minmax(0, max-content));
  column-gap: var(--cb-pr-item-gap, 14px);
  row-gap: var(--cb-pr-gap, 10px);
  justify-content: var(--cb-pr-justify, start);
}
.cb-pares-lista[data-alinear-union="true"] > .cb-par-item {
  display: grid;
  grid-column: 1 / -1;
  grid-template-columns: subgrid;
  align-items: var(--cb-pr-item-valign, center);
  width: 100%;
  box-sizing: border-box;
}
.cb-pares-wrap[data-modo="unico"] .cb-pares-lista[data-alinear-union="true"] > .cb-par-item,
.cb-pares-wrap[data-modo="ninguno"] .cb-pares-lista[data-alinear-union="true"] > .cb-par-item {
  padding: 0;
}
.cb-pares-wrap[data-modo="unico"][data-divisores="true"] .cb-pares-lista[data-alinear-union="true"] > .cb-par-item:not(:last-child) > .cb-par-lado,
.cb-pares-wrap[data-modo="unico"][data-divisores="true"] .cb-pares-lista[data-alinear-union="true"] > .cb-par-item:not(:last-child) > .cb-par-conector {
  border-bottom: 1px dashed var(--cb-pr-separador, rgba(30, 41, 59, 0.14));
}
.cb-pares-lista[data-alinear-union="true"] > .cb-par-item > .cb-par-lado,
.cb-pares-lista[data-alinear-union="true"] > .cb-par-item > .cb-par-conector {
  padding-top: var(--cb-pr-row-pad-y, 4px);
  padding-bottom: var(--cb-pr-row-pad-y, 4px);
}

.cb-pares-wrap[data-direccion="envolver"] .cb-pares-lista {
  display: flex;
  flex-wrap: wrap;
  justify-content: var(--cb-pr-justify, flex-start);
}

/* Cada pareja (cuando NO usa eje compartido) */
.cb-par-item {
  display: grid;
  grid-template-columns: var(--cb-pr-par-cols, minmax(0, max-content) auto minmax(0, max-content));
  align-items: var(--cb-pr-item-valign, center);
  gap: var(--cb-pr-item-gap, 12px);
  padding: var(--cb-pr-item-pad, 8px 10px);
  box-sizing: border-box;
  min-width: 0;
  max-width: 100%;
}
.cb-pares-wrap[data-modo="individual"] .cb-par-item {
  background-color: var(--cb-pr-item-fondo, #ffffff);
  border: var(--cb-pr-borde-ancho, 2px) var(--cb-pr-borde-estilo, solid) var(--cb-pr-borde-color, #1e293b);
  box-shadow: var(--cb-pr-sombra, 3px 3px 0 #1e293b);
  border-radius: var(--cb-pr-radio, 0);
}
.cb-pares-wrap[data-modo="individual"][data-borde="false"] .cb-par-item {
  border: none;
  box-shadow: none;
}

.cb-par-lado {
  min-width: 0;
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  gap: 4px;
}
.cb-par-lado.inline {
  display: block;
  line-height: 1.45;
}
.cb-par-izq {
  text-align: var(--cb-pr-izq-align, left);
  align-items: var(--cb-pr-izq-items, flex-start);
}
.cb-par-der {
  text-align: var(--cb-pr-der-align, left);
  align-items: var(--cb-pr-der-items, flex-start);
}

/* Conector / unión */
.cb-par-conector {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  color: var(--cb-pr-con-color, #0369a1);
  font-size: var(--cb-pr-con-size, 18px);
  font-weight: var(--cb-pr-con-grosor, 700);
  line-height: 1;
  user-select: none;
  min-width: 18px;
}
.cb-par-conector-linea {
  display: inline-block;
  width: var(--cb-pr-linea-ancho, 28px);
  height: 0;
  border-top: var(--cb-pr-linea-grosor, 2px) var(--cb-pr-linea-estilo, solid) var(--cb-pr-con-color, #0369a1);
}
.cb-par-img {
  display: block;
  max-width: 100%;
  height: auto;
  object-fit: cover;
  box-sizing: border-box;
}
.cb-par-emoji {
  font-size: 1.5em;
  line-height: 1.1;
  display: inline-block;
}
.cb-par-texto {
  margin: 0;
  line-height: 1.45;
}
.cb-par-subtitulo {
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

const MAP_FLEX_ALIGN = {
  left: 'flex-start',
  izquierda: 'flex-start',
  start: 'start',
  center: 'center',
  centro: 'center',
  right: 'flex-end',
  derecha: 'flex-end',
  end: 'end',
};

const MAP_GRID_JUSTIFY = {
  left: 'start',
  izquierda: 'start',
  start: 'start',
  center: 'center',
  centro: 'center',
  right: 'end',
  derecha: 'end',
  end: 'end',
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

function esUrlImagenDirecta(str) {
  if (typeof str !== 'string') return false;
  const t = str.trim();
  if (!t || /\s/.test(t)) return false;
  if (/^data:image\//i.test(t)) return true;
  return /^(https?:\/\/|\.\/|\.\.\/|\/).+\.(png|jpe?g|gif|webp|avif|svg)([?#].*)?$/i.test(t);
}

function esObjetoImagen(val) {
  return Boolean(
    val &&
    typeof val === 'object' &&
    !Array.isArray(val) &&
    !esNodoDom(val) &&
    !esNodoDom(val.elemento) &&
    typeof val.then !== 'function' &&
    (tieneValor(val.imagen) || tieneValor(val.src))
  );
}

function crearElementoImagen(cfg = {}) {
  const urlSegura = sanitizarUrlMedia(cfg.imagen || cfg.src);
  if (!urlSegura) return null;
  const img = document.createElement('img');
  img.className = 'cb-par-img';
  img.src = urlSegura;
  img.alt = cfg.alt || '';
  if (tieneValor(cfg.ancho)) img.style.width = aCss(cfg.ancho);
  if (tieneValor(cfg.alto)) img.style.height = aCss(cfg.alto);
  if (tieneValor(cfg.ajuste || cfg.objectFit)) img.style.objectFit = cfg.ajuste || cfg.objectFit;
  if (tieneValor(cfg.radio)) img.style.borderRadius = aCss(cfg.radio);
  if (tieneValor(cfg.borde)) img.style.border = cfg.borde;
  if (cfg.css && typeof cfg.css === 'object') Object.assign(img.style, cfg.css);
  return img;
}

function esConfigLado(val) {
  return Boolean(
    val &&
    typeof val === 'object' &&
    !Array.isArray(val) &&
    !esNodoDom(val) &&
    !esNodoDom(val.elemento) &&
    typeof val.then !== 'function' &&
    !esObjetoImagen(val) &&
    ('contenido' in val || 'texto' in val || 'inline' in val || 'ancho' in val || 'alto' in val || 'fondo' in val || 'color' in val || 'alineacion' in val)
  );
}

function montarContenido(destino, item, opts = {}, profundidad = 0) {
  if (!destino || item === null || item === undefined || item === false || item === '') return;
  if (profundidad >= MAX_PROFUNDIDAD) {
    console.warn('Pares(): se alcanzó el límite máximo de recursividad al montar contenido.');
    return;
  }

  const { formatearTexto = null, inline = false } = opts;

  if (typeof item === 'object' && typeof item.then === 'function') {
    const marcador = document.createElement('span');
    marcador.style.display = 'contents';
    destino.appendChild(marcador);
    item
      .then((resuelto) => {
        if (!marcador.parentNode) return;
        const frag = document.createDocumentFragment();
        montarContenido(frag, resuelto, opts, profundidad + 1);
        marcador.replaceWith(frag);
      })
      .catch((err) => {
        console.error('Pares(): error al resolver promesa de contenido', err);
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
    montarContenido(destino, res, opts, profundidad + 1);
    return;
  }

  if (Array.isArray(item)) {
    item.forEach((sub) => montarContenido(destino, sub, opts, profundidad + 1));
    return;
  }

  if (typeof item === 'object') {
    if (esObjetoImagen(item)) {
      const mediaVal = item.imagen ?? item.src;
      if (typeof mediaVal === 'string') {
        const img = crearElementoImagen(item);
        if (img) destino.appendChild(img);
      } else {
        montarContenido(destino, mediaVal, opts, profundidad + 1);
      }
    }

    const mediaIcono = item.emoji ?? item.icono;
    if (tieneValor(mediaIcono)) {
      if (typeof mediaIcono === 'string' && !esUrlImagenDirecta(mediaIcono)) {
        const spanEmoji = document.createElement('span');
        spanEmoji.className = 'cb-par-emoji';
        if (tieneValor(item.tamanioIcono)) spanEmoji.style.fontSize = aCss(item.tamanioIcono);
        spanEmoji.textContent = mediaIcono;
        destino.appendChild(spanEmoji);
      } else {
        montarContenido(destino, mediaIcono, opts, profundidad + 1);
      }
    }

    const contenidoExtra = item.contenido ?? item.texto ?? item.titulo;
    if (tieneValor(contenidoExtra)) {
      montarContenido(destino, contenidoExtra, opts, profundidad + 1);
    }

    if (tieneValor(item.subtitulo)) {
      const sub = document.createElement('span');
      sub.className = 'cb-par-subtitulo';
      montarContenido(sub, item.subtitulo, opts, profundidad + 1);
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
  if (!inline) nodoTexto.className = 'cb-par-texto';
  renderizarTexto(nodoTexto, String(item), { formatearTexto });
  destino.appendChild(nodoTexto);
}

function montarLado(el, valor, { formatearTexto = null, inlineDefecto = false } = {}) {
  el.innerHTML = '';
  el.classList.remove('inline');
  delete el._cbInlineContext;

  let contenido = valor;
  let inline = inlineDefecto;

  if (esConfigLado(valor)) {
    contenido = valor.contenido ?? valor.texto;
    inline = valor.inline !== undefined ? Boolean(valor.inline) : inlineDefecto;
    if (tieneValor(valor.ancho)) el.style.width = aCss(valor.ancho);
    if (tieneValor(valor.alto)) el.style.height = aCss(valor.alto);
    if (tieneValor(valor.fondo)) el.style.backgroundColor = valor.fondo;
    if (tieneValor(valor.color)) el.style.color = valor.color;
    if (tieneValor(valor.padding ?? valor.relleno)) {
      const p = valor.padding ?? valor.relleno;
      el.style.padding = typeof p === 'number' ? `${p}px` : p;
    }
    if (tieneValor(valor.alineacion)) {
      el.style.textAlign = valor.alineacion;
      el.style.alignItems = MAP_FLEX_ALIGN[valor.alineacion] || 'flex-start';
    }
    if (valor.css && typeof valor.css === 'object') Object.assign(el.style, valor.css);

    // Si además incluye emoji/icono junto con configuración de estilo
    if (tieneValor(valor.emoji ?? valor.icono)) {
      montarContenido(el, { emoji: valor.emoji, icono: valor.icono, tamanioIcono: valor.tamanioIcono }, { formatearTexto, inline });
    }
  }

  if (contenido === null || contenido === undefined || contenido === false || contenido === '') {
    return;
  }

  if ((typeof contenido === 'string' || typeof contenido === 'number') && !esUrlImagenDirecta(String(contenido))) {
    el.classList.add('inline');
    renderizarTexto(el, String(contenido), { formatearTexto });
    return;
  }

  if (inline) {
    el.classList.add('inline');
    el._cbInlineContext = true;
  }

  montarContenido(el, contenido, { formatearTexto, inline });
}

function crearConector(conectorCfg, {
  colorConector,
  tamanioConector,
  grosorConector,
  grosorLinea,
  anchoConector,
  tipoConector = 'simbolo',
  estiloLinea = 'solid',
  formatearTexto = null,
} = {}) {
  const span = document.createElement('span');
  span.className = 'cb-par-conector';
  if (tieneValor(colorConector)) span.style.color = colorConector;
  if (tieneValor(tamanioConector)) span.style.fontSize = aCss(tamanioConector);
  if (tieneValor(grosorConector)) span.style.fontWeight = String(grosorConector);
  if (tieneValor(anchoConector)) span.style.minWidth = aCss(anchoConector);

  if (
    tipoConector === 'linea' ||
    conectorCfg === 'linea' ||
    conectorCfg === 'linea-punteada' ||
    conectorCfg === 'linea-guionada'
  ) {
    const linea = document.createElement('span');
    linea.className = 'cb-par-conector-linea';
    const est = conectorCfg === 'linea-punteada'
      ? 'dotted'
      : (conectorCfg === 'linea-guionada' ? 'dashed' : estiloLinea);

    const grosorSeguro = grosorLinea !== undefined
      ? grosorLinea
      : (typeof grosorConector === 'number' && grosorConector < 40 ? grosorConector : 2);

    linea.style.setProperty('--cb-pr-linea-estilo', est);
    linea.style.setProperty('--cb-pr-linea-ancho', aCss(anchoConector ?? 28));
    linea.style.setProperty('--cb-pr-linea-grosor', aCss(grosorSeguro));
    if (tieneValor(colorConector)) linea.style.setProperty('--cb-pr-con-color', colorConector);
    span.appendChild(linea);
    return span;
  }

  if (
    typeof conectorCfg === 'function' ||
    Array.isArray(conectorCfg) ||
    esNodoDom(conectorCfg) ||
    (conectorCfg && typeof conectorCfg === 'object')
  ) {
    montarContenido(span, conectorCfg, { formatearTexto, inline: true });
    if (span.childNodes.length === 0) span.style.display = 'none';
    return span;
  }

  if (typeof conectorCfg === 'string' && esUrlImagenDirecta(conectorCfg)) {
    const img = crearElementoImagen({ imagen: conectorCfg, ancho: anchoConector ?? 24 });
    if (img) span.appendChild(img);
    return span;
  }

  const clave = typeof conectorCfg === 'string' ? conectorCfg.trim().toLowerCase() : '';
  const texto = clave in CONECTORES ? CONECTORES[clave] : String(conectorCfg ?? '→');
  if (!texto) {
    span.style.display = 'none';
    return span;
  }
  span.textContent = texto;
  return span;
}

export const Pares = definirComponente('Pares', (
  contenedor,
  cfgInicial = {}
) => {
  if (contenedor._cbInlineContext) {
    console.warn('Pares(): es un componente solo de bloque y no puede usarse inline.');
    return null;
  }

  asegurarEstilos('pares', estilosPares);

  const cfgBase = Array.isArray(cfgInicial) ? { items: cfgInicial } : (cfgInicial || {});

  const wrap = document.createElement('div');
  wrap.className = `cb-pares-wrap ${cfgBase.clase || ''}`.trim();

  // Excluir propiedades visuales gestionadas por variables CSS según el modo (unico / individual / ninguno)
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
    relleno: _rel,
    padding: _pad,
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

  let cfgActual = { ...cfgBase };

  const aplicarPosicionYDimensiones = (dim = cfgActual) => {
    wrap.style.width = tieneValor(dim.ancho) ? aCss(dim.ancho) : inlineInicial.width;
    wrap.style.height = tieneValor(dim.alto) ? aCss(dim.alto) : inlineInicial.height;
    wrap.style.minWidth = tieneValor(dim.anchoMin) ? aCss(dim.anchoMin) : inlineInicial.minWidth;
    wrap.style.maxWidth = tieneValor(dim.anchoMax) ? aCss(dim.anchoMax) : (inlineInicial.maxWidth || '100%');
    wrap.style.minHeight = tieneValor(dim.altoMin) ? aCss(dim.altoMin) : inlineInicial.minHeight;
    wrap.style.maxHeight = tieneValor(dim.altoMax) ? aCss(dim.altoMax) : inlineInicial.maxHeight;

    const pos = dim.centrar === true
      ? 'center'
      : MAP_POSICION[dim.posicion ?? dim.alineacionContenedor];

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

  const renderizar = (cfg) => {
    cfgActual = { ...cfg };

    const {
      items = [],
      pares = undefined,

      // Modo de cuadro: 'unico' | 'individual' | 'ninguno'
      modo = 'unico',
      divisores = true,

      // Disposición: 'fila' (grid) | 'envolver' (flex wrap)
      direccion = 'fila',
      columnas = 1,
      alinearUnion = true,
      gap = 8,
      gapItem = 14,
      anchoItem = '',
      altoItem = '',
      padding = undefined,
      relleno = undefined,
      paddingItem = undefined,
      alineacion = 'left',
      alineacionBloque = undefined,
      alineacionVertical = 'center',
      proporcion = 'auto',

      // Conector / unión
      conector = 'flecha',
      tipoConector = 'simbolo',
      colorConector = '',
      tamanioConector = 18,
      grosorConector = 700,
      grosorLinea = undefined,
      anchoConector = undefined,
      estiloLinea = 'solid',

      // Estilos de cuadro
      tema = 'retro',
      bordes = true,
      borde = undefined,
      colorBorde = '',
      anchoBorde = 2,
      estiloBorde = 'solid',
      radio = 0,
      sombra = undefined,
      fondo = '',
      fondoItem = '',
      color = '',
      colorSeparador = '',

      // Alineación de lados
      alineacionIzq = 'left',
      alineacionDer = 'left',
      inline = false,

      // Tipografía
      font = null,
      tamanio = undefined,
      fuente = undefined,
      peso = undefined,
      estiloFuente = undefined,
      interlineado = undefined,

      // Formateador de dom.js
      formatearTexto = null,
    } = cfgActual;

    const listaItems = Array.isArray(pares) ? pares : (Array.isArray(items) ? items : []);
    const paleta = TEMAS_PARES[tema] || TEMAS_PARES.retro;
    const modoFinal = ['unico', 'individual', 'ninguno'].includes(modo) ? modo : 'unico';
    const dirFinal = direccion === 'envolver' || direccion === 'wrap' ? 'envolver' : 'fila';
    const usarEjeCompartido = Boolean(alinearUnion) && dirFinal === 'fila' && Number(columnas) === 1;

    const mostrarBordes = borde === false || borde === 'none' ? false : Boolean(bordes);
    const bordeColorFinal = colorBorde || (typeof borde === 'string' && !borde.includes(' ') && borde !== 'none' ? borde : '') || paleta.borde;
    const sombraVal = sombra !== undefined
      ? (sombra === false || sombra === 0 ? 'none' : (typeof sombra === 'number' ? `${sombra}px ${sombra}px 0 ${bordeColorFinal}` : sombra))
      : (paleta.sombra === 'transparent' ? 'none' : `3px 3px 0 ${paleta.sombra}`);

    wrap.dataset.modo = modoFinal;
    wrap.dataset.direccion = dirFinal;
    wrap.dataset.borde = String(mostrarBordes);
    wrap.dataset.divisores = String(Boolean(divisores));

    const padDefault = modoFinal === 'unico' ? '14px 18px' : (modoFinal === 'ninguno' ? '4px 0' : '0');
    const padItemDefault = modoFinal === 'unico' ? '6px 4px' : (modoFinal === 'ninguno' ? '4px 0' : '10px 14px');
    const padCfg = padding !== undefined ? padding : relleno;

    const gridCols = columnas === 'auto'
      ? 'repeat(auto-fit, minmax(220px, 1fr))'
      : `repeat(${Math.max(1, Number(columnas) || 1)}, minmax(0, 1fr))`;

    const parCols = proporcion === 'iguales'
      ? 'minmax(0, 1fr) auto minmax(0, 1fr)'
      : (proporcion === 'auto' ? 'minmax(0, max-content) auto minmax(0, max-content)' : proporcion);

    const alignBloque = alineacionBloque ?? alineacion;

    wrap.style.setProperty('--cb-pr-grid-cols', gridCols);
    wrap.style.setProperty('--cb-pr-par-cols', parCols);
    wrap.style.setProperty('--cb-pr-gap', aCss(usarEjeCompartido && modoFinal !== 'individual' ? 0 : gap));
    wrap.style.setProperty('--cb-pr-row-pad-y', aCss(Math.max(4, Math.round(Number(gap) / 2) || 6)));
    wrap.style.setProperty('--cb-pr-item-gap', aCss(gapItem));
    wrap.style.setProperty('--cb-pr-pad', padCfg !== undefined ? (typeof padCfg === 'number' ? `${padCfg}px` : padCfg) : padDefault);
    wrap.style.setProperty('--cb-pr-item-pad', paddingItem !== undefined ? (typeof paddingItem === 'number' ? `${paddingItem}px` : paddingItem) : padItemDefault);
    wrap.style.setProperty('--cb-pr-justify', usarEjeCompartido ? (MAP_GRID_JUSTIFY[alignBloque] || 'start') : (MAP_FLEX_ALIGN[alignBloque] || alignBloque || 'flex-start'));
    wrap.style.setProperty('--cb-pr-item-valign', alineacionVertical || 'center');
    wrap.style.setProperty('--cb-pr-fondo', fondo || paleta.fondo);
    wrap.style.setProperty('--cb-pr-texto', color || paleta.texto);
    wrap.style.setProperty('--cb-pr-item-fondo', fondoItem || paleta.fondoItem);
    wrap.style.setProperty('--cb-pr-borde-color', bordeColorFinal);
    wrap.style.setProperty('--cb-pr-borde-ancho', aCss(anchoBorde));
    wrap.style.setProperty('--cb-pr-borde-estilo', estiloBorde);
    wrap.style.setProperty('--cb-pr-radio', aCss(radio));
    wrap.style.setProperty('--cb-pr-sombra', sombraVal);
    wrap.style.setProperty('--cb-pr-separador', colorSeparador || paleta.separador);
    wrap.style.setProperty('--cb-pr-con-color', colorConector || paleta.conector);
    wrap.style.setProperty('--cb-pr-con-size', aCss(tamanioConector));
    wrap.style.setProperty('--cb-pr-con-grosor', grosorConector !== undefined ? String(grosorConector) : '700');
    wrap.style.setProperty('--cb-pr-izq-align', alineacionIzq);
    wrap.style.setProperty('--cb-pr-izq-items', MAP_FLEX_ALIGN[alineacionIzq] || 'flex-start');
    wrap.style.setProperty('--cb-pr-der-align', alineacionDer);
    wrap.style.setProperty('--cb-pr-der-items', MAP_FLEX_ALIGN[alineacionDer] || 'flex-start');

    const fontFinal = combinarFont(
      font,
      { tamanio, fuente, peso, estilo: estiloFuente, interlineado },
      { tamanio: 14 }
    );
    aplicarFontElemento(wrap, fontFinal);
    aplicarPosicionYDimensiones(cfgActual);

    wrap.innerHTML = '';

    const listaEl = document.createElement('div');
    listaEl.className = 'cb-pares-lista';
    if (usarEjeCompartido) listaEl.dataset.alinearUnion = 'true';

    listaItems.forEach((rawItem) => {
      if (!rawItem) return;

      let izqVal = '';
      let derVal = '';
      let itemCfg = {};

      if (Array.isArray(rawItem)) {
        izqVal = rawItem[0];
        derVal = rawItem[1];
        if (rawItem[2] && typeof rawItem[2] === 'object') itemCfg = rawItem[2];
      } else if (typeof rawItem === 'object') {
        izqVal = rawItem.izquierda ?? rawItem.izq ?? rawItem.a ?? '';
        derVal = rawItem.derecha ?? rawItem.der ?? rawItem.b ?? '';
        itemCfg = rawItem;
      } else {
        return;
      }

      const row = document.createElement('div');
      row.className = `cb-par-item ${itemCfg.clase || ''}`.trim();

      if (!usarEjeCompartido || modoFinal === 'individual') {
        if (tieneValor(itemCfg.ancho || anchoItem)) row.style.width = aCss(itemCfg.ancho || anchoItem);
        if (tieneValor(itemCfg.alto || altoItem)) row.style.height = aCss(itemCfg.alto || altoItem);
        if (tieneValor(itemCfg.fondo)) row.style.backgroundColor = itemCfg.fondo;
        if (tieneValor(itemCfg.color)) row.style.color = itemCfg.color;
        if (itemCfg.borde === false || itemCfg.borde === 'none') {
          row.style.border = 'none';
          row.style.boxShadow = 'none';
        } else if (typeof itemCfg.borde === 'string') {
          row.style.border = itemCfg.borde;
        }
        if (itemCfg.css && typeof itemCfg.css === 'object') Object.assign(row.style, itemCfg.css);
      }

      const elIzq = document.createElement('div');
      elIzq.className = 'cb-par-lado cb-par-izq';
      montarLado(elIzq, izqVal, { formatearTexto, inlineDefecto: Boolean(itemCfg.inline ?? inline) });

      const conEl = crearConector(
        itemCfg.conector !== undefined ? itemCfg.conector : conector,
        {
          colorConector: itemCfg.colorConector || colorConector || paleta.conector,
          tamanioConector: itemCfg.tamanioConector || tamanioConector,
          grosorConector: itemCfg.grosorConector ?? grosorConector,
          grosorLinea: itemCfg.grosorLinea ?? grosorLinea,
          anchoConector: itemCfg.anchoConector ?? anchoConector,
          tipoConector: itemCfg.tipoConector || tipoConector,
          estiloLinea: itemCfg.estiloLinea || estiloLinea,
          formatearTexto,
        }
      );

      const elDer = document.createElement('div');
      elDer.className = 'cb-par-lado cb-par-der';
      montarLado(elDer, derVal, { formatearTexto, inlineDefecto: Boolean(itemCfg.inline ?? inline) });

      row.appendChild(elIzq);
      row.appendChild(conEl);
      row.appendChild(elDer);
      listaEl.appendChild(row);
    });

    wrap.appendChild(listaEl);
  };

  contenedor.appendChild(wrap);
  renderizar(cfgBase);

  return {
    elemento: wrap,
    agregarPar: (nuevoPar) => {
      const clave = Array.isArray(cfgActual.pares) ? 'pares' : 'items';
      const lista = Array.isArray(cfgActual[clave]) ? [...cfgActual[clave]] : [];
      lista.push(nuevoPar);
      renderizar({ ...cfgActual, [clave]: lista });
    },
    establecerTamano: (nuevos = {}) => {
      ['ancho', 'alto', 'anchoMin', 'anchoMax', 'altoMin', 'altoMax', 'posicion', 'alineacionContenedor', 'centrar']
        .forEach((k) => { if (k in nuevos) cfgActual[k] = nuevos[k]; });
      aplicarPosicionYDimensiones(cfgActual);
    },
    cambiarAlineacion: (nuevaAlineacion) => renderizar({ ...cfgActual, alineacion: nuevaAlineacion, alineacionBloque: nuevaAlineacion }),
    cambiarModo: (nuevoModo) => renderizar({ ...cfgActual, modo: nuevoModo }),
    cambiarTema: (nuevoTema) => renderizar({ ...cfgActual, tema: nuevoTema }),
    cambiarConector: (nuevoConector) => renderizar({ ...cfgActual, conector: nuevoConector }),
    reconstruir: (nuevaCfg = {}) => renderizar({ ...cfgActual, ...nuevaCfg }),
    destruir: () => wrap.remove(),
  };
});