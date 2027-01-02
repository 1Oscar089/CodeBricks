/**
 * utilidades/estilos.js — Sistema de estilos retro/neobrutalista.
 * Provee: aplicarEstilo, resolverSombra, resolverForma, resolverPosicion,
 * resolverTema + constantes PALETA, TEMAS, FORMAS.
 */

import { aplicarFontElemento, font } from './fuentes.js';

// ═══════════════ PALETA ═══════════════

export const PALETA = {
  crema: '#fffdf7',
  papel: '#fffdf7',
  ambar: '#fef3c7',
  pizarra: '#1e293b',
  pizarraOscuro: '#0f172a',
  pizarraMedio: '#475569',
  pizarraClaro: '#cbd5e1',
  azul: '#0369a1',
  azulClaro: '#0ea5e9',
  azulOscuro: '#075985',
  menta: '#10b981',
  mentaOscuro: '#047857',
  burdeos: '#9f1239',
  burdeosOscuro: '#881337',
  blanco: '#ffffff',
  negro: '#000000',
  rojo: '#dc2626',
  verde: '#16a34a',
  amarillo: '#eab308',
  naranja: '#ea580c',
  morado: '#9333ea',
  rosa: '#db2777',
};

// ═══════════════ TEMAS ═══════════════

export const TEMAS = {
  retro: {
    nombre: 'retro',
    fondo: '#fffdf7',
    fondoAlterno: '#fef3c7',
    texto: '#1e293b',
    textoSuave: '#475569',
    borde: '#0f172a',
    acento: '#0369a1',
    sombra: '#0f172a',
    exito: '#16a34a',
    error: '#dc2626',
    aviso: '#eab308',
  },
  oscuro: {
    nombre: 'oscuro',
    fondo: '#1e293b',
    fondoAlterno: '#0f172a',
    texto: '#fffdf7',
    textoSuave: '#cbd5e1',
    borde: '#fffdf7',
    acento: '#0ea5e9',
    sombra: '#0f172a',
    exito: '#4ade80',
    error: '#f87171',
    aviso: '#facc15',
  },
  azul: {
    nombre: 'azul',
    fondo: '#fffdf7',
    fondoAlterno: '#f0f9ff',
    texto: '#1e293b',
    textoSuave: '#475569',
    borde: '#0369a1',
    acento: '#0369a1',
    sombra: '#0369a1',
    exito: '#16a34a',
    error: '#dc2626',
    aviso: '#eab308',
  },
  menta: {
    nombre: 'menta',
    fondo: '#fffdf7',
    fondoAlterno: '#ecfdf5',
    texto: '#1e293b',
    textoSuave: '#475569',
    borde: '#047857',
    acento: '#10b981',
    sombra: '#047857',
    exito: '#16a34a',
    error: '#dc2626',
    aviso: '#eab308',
  },
  burdeos: {
    nombre: 'burdeos',
    fondo: '#fffdf7',
    fondoAlterno: '#fff1f2',
    texto: '#1e293b',
    textoSuave: '#475569',
    borde: '#881337',
    acento: '#9f1239',
    sombra: '#881337',
    exito: '#16a34a',
    error: '#dc2626',
    aviso: '#eab308',
  },
  minimal: {
    nombre: 'minimal',
    fondo: '#ffffff',
    fondoAlterno: '#f8fafc',
    texto: '#0f172a',
    textoSuave: '#64748b',
    borde: '#e2e8f0',
    acento: '#0369a1',
    sombra: '#e2e8f0',
    exito: '#16a34a',
    error: '#dc2626',
    aviso: '#eab308',
  },
};

// ═══════════════ FORMAS ═══════════════

export const FORMAS = {
  cuadrado: {},
  rectangulo: {},
  circulo: { borderRadius: '50%' },
  ovalo: { borderRadius: '50%' },
  redondeado: { borderRadius: '12px' },
  redondeadoGrande: { borderRadius: '24px' },
  pildora: { borderRadius: '9999px' },
  triangulo: { clipPath: 'polygon(50% 0%, 0% 100%, 100% 100%)' },
  trianguloInvertido: { clipPath: 'polygon(0% 0%, 100% 0%, 50% 100%)' },
  trianguloIzquierda: { clipPath: 'polygon(0% 0%, 100% 50%, 0% 100%)' },
  trianguloDerecha: { clipPath: 'polygon(100% 0%, 100% 100%, 0% 50%)' },
  diamante: { clipPath: 'polygon(50% 0%, 100% 50%, 50% 100%, 0% 50%)' },
  rombo: { clipPath: 'polygon(50% 0%, 100% 50%, 50% 100%, 0% 50%)' },
  hexagono: {
    clipPath: 'polygon(25% 0%, 75% 0%, 100% 50%, 75% 100%, 25% 100%, 0% 50%)',
  },
  pentagono: { clipPath: 'polygon(50% 0%, 100% 38%, 82% 100%, 18% 100%, 0% 38%)' },
  octagono: {
    clipPath:
      'polygon(30% 0%, 70% 0%, 100% 30%, 100% 70%, 70% 100%, 30% 100%, 0% 70%, 0% 30%)',
  },
  estrella: {
    clipPath:
      'polygon(50% 0%, 61% 35%, 98% 35%, 68% 57%, 79% 91%, 50% 70%, 21% 91%, 32% 57%, 2% 35%, 39% 35%)',
  },
  estrella4: {
    clipPath:
      'polygon(50% 0%, 61% 39%, 100% 50%, 61% 61%, 50% 100%, 39% 61%, 0% 50%, 39% 39%)',
  },
  paralelogramo: { clipPath: 'polygon(25% 0%, 100% 0%, 75% 100%, 0% 100%)' },
  trapecio: { clipPath: 'polygon(20% 0%, 80% 0%, 100% 100%, 0% 100%)' },
  escudo: { clipPath: 'polygon(50% 0%, 100% 25%, 100% 75%, 50% 100%, 0% 75%, 0% 25%)' },
  flecha: { clipPath: 'polygon(0% 20%, 60% 20%, 60% 0%, 100% 50%, 60% 100%, 60% 80%, 0% 80%)' },
};

// ═══════════════ POSICIONES 3×3 ═══════════════

const MAPA_POSICIONES = {
  'arriba-izquierda': { justify: 'flex-start', align: 'flex-start' },
  'arriba-centro': { justify: 'center', align: 'flex-start' },
  'arriba-derecha': { justify: 'flex-end', align: 'flex-start' },
  'centro-izquierda': { justify: 'flex-start', align: 'center' },
  centro: { justify: 'center', align: 'center' },
  'centro-derecha': { justify: 'flex-end', align: 'center' },
  'abajo-izquierda': { justify: 'flex-start', align: 'flex-end' },
  'abajo-centro': { justify: 'center', align: 'flex-end' },
  'abajo-derecha': { justify: 'flex-end', align: 'flex-end' },
  // English aliases
  'top-left': 'arriba-izquierda',
  'top-center': 'arriba-centro',
  'top-right': 'arriba-derecha',
  'center-left': 'centro-izquierda',
  center: 'centro',
  'center-right': 'centro-derecha',
  'bottom-left': 'abajo-izquierda',
  'bottom-center': 'abajo-centro',
  'bottom-right': 'abajo-derecha',
};

export const MAPA_ESTADOS = {
  hover: 'hover',
  activo: 'activo',
  active: 'activo',
  focus: 'focus',
  disabled: 'disabled',
  deshabilitado: 'disabled',
  seleccionado: 'seleccionado',
  error: 'error',
  ok: 'ok',
  aviso: 'aviso',
};

export const MAPA_PROPS_ESTADO = {
  fondo: 'bg',
  color: 'color',
  borde: 'borde',
  sombra: 'sombra',
  opacidad: 'opacidad',
  transform: 'transform',
};

// ═══════════════ RESOLVERS ═══════════════

export function resolverPosicion(posicion) {
  if (!posicion) return null;
  const key = MAPA_POSICIONES[posicion];
  if (typeof key === 'string') return MAPA_POSICIONES[key];
  return key || null;
}

export function resolverForma(forma) {
  if (!forma) return null;
  if (typeof forma === 'object') return forma;
  return FORMAS[forma] || null;
}

export function resolverTema(tema) {
  if (!tema) return TEMAS.retro;
  if (typeof tema === 'string') return TEMAS[tema] || TEMAS.retro;
  if (typeof tema === 'object') return { ...TEMAS.retro, ...tema };
  return TEMAS.retro;
}

const aCssLocal = (v) => (typeof v === 'number' ? `${v}px` : String(v));

export function resolverSombra(valor, opciones = {}) {
  const {
    anchoDefecto = 4,
    colorDefecto = PALETA.pizarraOscuro,
    anchoExtra = undefined,
    colorExtra = undefined,
  } = opciones;

  const colorBase = colorExtra || colorDefecto;
  const tieneExtra = anchoExtra !== undefined && anchoExtra !== null && anchoExtra !== '';
  const anchoBase = tieneExtra ? anchoExtra : anchoDefecto;

  if (valor === false || valor === 0 || valor === 'none' || valor === 'ninguna') return 'none';

  if (valor === undefined || valor === null || valor === '') {
    if (!tieneExtra && !colorExtra) return null;
    if (anchoBase === 0 || anchoBase === '0' || anchoBase === '0px') return 'none';
    const tam = aCssLocal(anchoBase);
    return `${tam} ${tam} 0 ${colorBase}`;
  }

  if (valor === true) {
    if (anchoBase === 0 || anchoBase === '0' || anchoBase === '0px') return 'none';
    const tam = aCssLocal(anchoBase);
    return `${tam} ${tam} 0 ${colorBase}`;
  }

  if (typeof valor === 'number') return `${valor}px ${valor}px 0 ${colorBase}`;

  if (typeof valor === 'string') {
    const limpio = valor.trim();
    if (!limpio) return null;
    const lower = limpio.toLowerCase();
    if (lower === 'none' || lower === 'ninguna' || lower === '0' || lower === '0px') return 'none';
    if (/^\d+(\.\d+)?(px|rem|em)?$/i.test(limpio)) {
      const tam = /^\d+(\.\d+)?$/.test(limpio) ? `${limpio}px` : limpio;
      return `${tam} ${tam} 0 ${colorBase}`;
    }
    return limpio;
  }

  if (typeof valor === 'object') {
    const medida = valor.ancho ?? valor.tamanio ?? valor.grosor ?? valor.desplazamiento ?? anchoBase;
    const xVal = valor.x ?? medida;
    const yVal = valor.y ?? medida;
    if ((xVal === 0 || xVal === '0px') && (yVal === 0 || yVal === '0px') && !valor.blur && !valor.spread) {
      return 'none';
    }
    const x = aCssLocal(xVal);
    const y = aCssLocal(yVal);
    const blur = aCssLocal(valor.blur ?? 0);
    const spread = valor.spread !== undefined ? ` ${aCssLocal(valor.spread)}` : '';
    const color = valor.color || colorBase;
    const inset = valor.interna || valor.inset ? 'inset ' : '';
    return `${inset}${x} ${y} ${blur}${spread} ${color}`;
  }

  return null;
}

function aplicarSombraAElemento(el, sombraCSS, forma) {
  if (!el || !sombraCSS) return;
  const formaCfg = resolverForma(forma);
  const usaClipPath = formaCfg && formaCfg.clipPath;

  if (sombraCSS === 'none') {
    el.style.boxShadow = 'none';
    el.style.filter = '';
    return;
  }
  if (usaClipPath) {
    el.style.filter = `drop-shadow(${sombraCSS})`;
  } else {
    el.style.boxShadow = sombraCSS;
  }
}

// ═══════════════ APLICAR ESTILO ═══════════════

export function aplicarEstilo(el, estilos = {}) {
  if (!el || !estilos || typeof estilos !== 'object') return;

  const {
    fondo, color, colorTexto,
    borde, anchoBorde, estiloBorde, radio,
    sombra, anchoSombra, tamanioSombra, colorSombra,
    ancho, alto, anchoMinimo, anchoMaximo, altoMinimo, altoMaximo,
    relleno, padding, margen, gap,
    opacidad, cursor, zIndex,
    clase, id, estados, css,
    forma, posicion, display,
    flexDirection, alignItems, justifyContent, theme,
    font: cfgFont, fuente, tamanio, peso, estiloFuente, interlineado, espaciado,
  } = estilos;

  if (fondo !== undefined && fondo !== '') {
    el.style.backgroundColor = fondo === 'transparent' ? 'transparent' : fondo;
  }
  if (color !== undefined && color !== '') el.style.color = color;
  if (colorTexto !== undefined && colorTexto !== '') el.style.color = colorTexto;

  if (borde !== undefined && borde !== '') {
    if (borde === false || borde === 'none') {
      el.style.border = 'none';
    } else if (String(borde).includes(' ')) {
      el.style.border = String(borde);
    } else {
      el.style.borderColor = String(borde);
      el.style.borderStyle = estiloBorde || 'solid';
      if (anchoBorde !== undefined) el.style.borderWidth = aCssLocal(anchoBorde);
      else if (!el.style.borderWidth) el.style.borderWidth = '2px';
    }
  } else {
    if (anchoBorde !== undefined) el.style.borderWidth = aCssLocal(anchoBorde);
    if (estiloBorde !== undefined) el.style.borderStyle = estiloBorde;
  }

  if (radio !== undefined) el.style.borderRadius = aCssLocal(radio);

  if (forma) {
    const formaCfg = resolverForma(forma);
    if (formaCfg) Object.assign(el.style, formaCfg);
  }

  const sombraResuelta = resolverSombra(sombra, {
    anchoExtra: anchoSombra ?? tamanioSombra,
    colorExtra: colorSombra,
  });
  if (sombraResuelta !== null) aplicarSombraAElemento(el, sombraResuelta, forma);

  if (ancho !== undefined) el.style.width = aCssLocal(ancho);
  if (alto !== undefined) el.style.height = aCssLocal(alto);
  if (anchoMinimo !== undefined) el.style.minWidth = aCssLocal(anchoMinimo);
  if (anchoMaximo !== undefined) el.style.maxWidth = aCssLocal(anchoMaximo);
  if (altoMinimo !== undefined) el.style.minHeight = aCssLocal(altoMinimo);
  if (altoMaximo !== undefined) el.style.maxHeight = aCssLocal(altoMaximo);

  if (relleno !== undefined) el.style.padding = aCssLocal(relleno);
  if (padding !== undefined) el.style.padding = aCssLocal(padding);
  if (margen !== undefined) el.style.margin = aCssLocal(margen);
  if (gap !== undefined) el.style.gap = aCssLocal(gap);

  if (opacidad !== undefined) el.style.opacity = String(opacidad);
  if (cursor !== undefined) el.style.cursor = cursor;
  if (zIndex !== undefined) el.style.zIndex = String(zIndex);

  if (display) el.style.display = display;
  if (flexDirection) el.style.flexDirection = flexDirection;
  if (alignItems) el.style.alignItems = alignItems;
  if (justifyContent) el.style.justifyContent = justifyContent;

  if (posicion) {
    const pos = resolverPosicion(posicion);
    if (pos) {
      if (!el.style.display) el.style.display = 'flex';
      el.style.justifyContent = pos.justify;
      el.style.alignItems = pos.align;
    }
  }

  if (cfgFont || fuente || tamanio || peso || estiloFuente || interlineado || espaciado) {
    const fontCfg = {};
    if (cfgFont && typeof cfgFont === 'object' && cfgFont._cbFont) Object.assign(fontCfg, cfgFont);
    else if (typeof cfgFont === 'string') fontCfg.fuente = cfgFont;
    if (fuente) fontCfg.fuente = fuente;
    if (tamanio) fontCfg.tamanio = tamanio;
    if (peso) fontCfg.peso = peso;
    if (estiloFuente) fontCfg.estilo = estiloFuente;
    if (interlineado) fontCfg.interlineado = interlineado;
    if (espaciado) fontCfg.espaciado = espaciado;
    if (Object.keys(fontCfg).length > 0) aplicarFontElemento(el, font(fontCfg));
  }

  if (clase) el.classList.add(...String(clase).split(/\s+/).filter(Boolean));
  if (id) el.id = id;

  if (estados && typeof estados === 'object') {
    for (const [claveEstado, cfgEstado] of Object.entries(estados)) {
      const prefijo = MAPA_ESTADOS[claveEstado];
      if (!prefijo || !cfgEstado || typeof cfgEstado !== 'object') continue;
      for (const [prop, sufijo] of Object.entries(MAPA_PROPS_ESTADO)) {
        if (cfgEstado[prop] === undefined) continue;
        const val =
          prop === 'sombra'
            ? resolverSombra(cfgEstado[prop], {
                anchoExtra: cfgEstado.anchoSombra ?? cfgEstado.tamanioSombra,
                colorExtra: cfgEstado.colorSombra,
              })
            : cfgEstado[prop];
        if (val !== null) el.style.setProperty(`--cb-${prefijo}-${sufijo}`, String(val));
      }
    }
  }

  if (css && typeof css === 'object') Object.assign(el.style, css);
}