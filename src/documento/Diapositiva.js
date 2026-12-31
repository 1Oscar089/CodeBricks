import { asegurarEstilos, aCss, combinarFont, definirComponente, renderizarTexto } from '../utilidades/dom.js';
import { aplicarFontElemento } from '../utils/index.js';
import { aplicarEstilo } from '../utilidades/estilos.js';

const PAUSA_MARKER = Object.freeze({ _cbDiapositivaPausa: true });

const TEMAS_DIAPOSITIVA = {
  retro: {
    primario: '#1e293b',
    primarioTexto: '#ffffff',
    secundario: '#0369a1',
    fondoDiapositiva: '#fffdf7',
    texto: '#1e293b',
    borde: '#1e293b',
  },
  oscuro: {
    primario: '#0f172a',
    primarioTexto: '#38bdf8',
    secundario: '#0284c7',
    fondoDiapositiva: '#1e293b',
    texto: '#f8fafc',
    borde: '#38bdf8',
  },
  azul: {
    primario: '#1d4ed8',
    primarioTexto: '#ffffff',
    secundario: '#1e3a8a',
    fondoDiapositiva: '#ffffff',
    texto: '#0f172a',
    borde: '#1e3a8a',
  },
  menta: {
    primario: '#047857',
    primarioTexto: '#ffffff',
    secundario: '#065f46',
    fondoDiapositiva: '#f0fdf4',
    texto: '#064e3b',
    borde: '#065f46',
  },
  burdeos: {
    primario: '#881337',
    primarioTexto: '#ffffff',
    secundario: '#9f1239',
    fondoDiapositiva: '#fff1f2',
    texto: '#1f2937',
    borde: '#881337',
  },
  minimal: {
    primario: '#27272a',
    primarioTexto: '#fafafa',
    secundario: '#ea580c',
    fondoDiapositiva: '#fafafa',
    texto: '#18181b',
    borde: '#27272a',
  },
};

const MAPA_ALINEACION_V = {
  top: 'flex-start',
  arriba: 'flex-start',
  center: 'center',
  centro: 'center',
  bottom: 'flex-end',
  abajo: 'flex-end',
};

const MAPA_ALINEACION_H = {
  stretch: 'stretch',
  left: 'flex-start',
  izquierda: 'flex-start',
  center: 'center',
  centro: 'center',
  right: 'flex-end',
  derecha: 'flex-end',
};

const estilosDiapositiva = /*css*/`
.cb-diapositiva {
  width: 100%;
  max-width: 100%;
  box-sizing: border-box;
  border: 2px solid var(--cb-dp-borde, var(--cb-borde, #1e293b));
  border-radius: 0;
  background-color: var(--cb-dp-fondo, #fffdf7);
  color: var(--cb-dp-texto, #1e293b);
  box-shadow: 4px 4px 0 var(--cb-dp-borde, var(--cb-borde, #1e293b));
  display: flex;
  flex-direction: column;
  overflow: hidden;
  outline: none;
  position: relative;
}
.cb-diapositiva:fullscreen {
  width: 100vw !important;
  max-width: none !important;
  height: 100vh !important;
  max-height: none !important;
  margin: 0 !important;
  border: none;
  box-shadow: none;
}
.cb-diapositiva-escenario-wrap {
  flex: 0 0 auto;
  width: 100%;
  min-width: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
  background-color: var(--cb-dp-fondo, #fffdf7);
}
.cb-diapositiva[data-alto-fijo="true"] .cb-diapositiva-escenario-wrap,
.cb-diapositiva:fullscreen .cb-diapositiva-escenario-wrap {
  flex: 1 1 0%;
  min-height: 0;
}
.cb-diapositiva-escenario {
  position: relative;
  width: 100%;
  aspect-ratio: var(--cb-dp-ratio, 16 / 9);
  background-color: var(--cb-dp-fondo, #fffdf7);
  display: flex;
  flex-direction: column;
  overflow: hidden;
  box-sizing: border-box;
}
.cb-diapositiva[data-ratio="auto"]:not([data-alto-fijo="true"]) .cb-diapositiva-escenario {
  aspect-ratio: auto;
  min-height: 360px;
}
.cb-diapositiva[data-alto-fijo="true"][data-mantener-relacion="false"] .cb-diapositiva-escenario {
  width: 100%;
  height: 100%;
  aspect-ratio: auto;
  min-height: 0;
}
.cb-diapositiva[data-alto-fijo="true"][data-mantener-relacion="true"] .cb-diapositiva-escenario {
  min-height: 0;
}
.cb-diapositiva:fullscreen .cb-diapositiva-escenario {
  width: 100% !important;
  height: 100% !important;
  aspect-ratio: auto !important;
  min-height: 0;
}
.cb-diapositiva-navtop {
  display: none;
  flex-wrap: wrap;
  align-items: center;
  gap: 14px;
  padding: 6px 16px;
  font-size: 11px;
  font-weight: 700;
  background-color: #111827;
  color: rgba(255, 255, 255, 0.72);
  border-bottom: 2px solid var(--cb-dp-borde, #1e293b);
  flex-shrink: 0;
}
.cb-diapositiva[data-navtop="true"] .cb-diapositiva-navtop {
  display: flex;
}
.cb-diapositiva-navtop-item {
  background: transparent;
  border: none;
  color: inherit;
  font: inherit;
  padding: 0;
  cursor: pointer;
}
.cb-diapositiva-navtop-item:hover {
  color: #ffffff;
}
.cb-diapositiva-navtop-item.activa {
  color: #ffffff;
  text-decoration: underline;
  text-underline-offset: 3px;
}
.cb-diapositiva-slides-wrap {
  position: relative;
  flex: 1;
  display: flex;
  flex-direction: column;
  min-height: 0;
}
.cb-diapositiva-slide {
  display: none;
  flex-direction: column;
  width: 100%;
  height: 100%;
  box-sizing: border-box;
  overflow: hidden;
}
.cb-diapositiva-slide.activa {
  display: flex;
}
.cb-diapositiva[data-transicion="fade"] .cb-diapositiva-slide.activa {
  animation: cbDpFade 0.18s ease;
}
.cb-diapositiva[data-transicion="deslizar"] .cb-diapositiva-slide.activa {
  animation: cbDpSlide 0.2s ease;
}
@keyframes cbDpFade {
  from { opacity: 0; }
  to { opacity: 1; }
}
@keyframes cbDpSlide {
  from { opacity: 0; transform: translateX(18px); }
  to { opacity: 1; transform: translateX(0); }
}
.cb-diapositiva-cabecera {
  padding: 12px 22px;
  background-color: var(--cb-dp-primario, #1e293b);
  color: var(--cb-dp-primario-txt, #ffffff);
  border-bottom: 2px solid var(--cb-dp-borde, #1e293b);
  flex-shrink: 0;
}
.cb-diapositiva-titulo {
  margin: 0;
  font-size: 1.35em;
  font-weight: 700;
  line-height: 1.2;
}
.cb-diapositiva-subtitulo {
  margin: 3px 0 0;
  font-size: 0.9em;
  opacity: 0.88;
}
.cb-diapositiva-cuerpo {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: var(--cb-dp-gap, 14px);
  padding: var(--cb-dp-padding, 20px 26px);
  overflow-y: auto;
  box-sizing: border-box;
  min-height: 0;
}
.cb-diapositiva-slide.portada .cb-diapositiva-cuerpo {
  align-items: center;
  justify-content: center;
  text-align: center;
}
.cb-diapositiva-paso {
  display: flex;
  flex-direction: column;
  gap: var(--cb-dp-gap, 14px);
  width: 100%;
  box-sizing: border-box;
}
.cb-diapositiva-paso-oculto {
  opacity: 0;
  visibility: hidden;
  pointer-events: none;
  transition: opacity 0.18s ease;
}
.cb-diapositiva-paso-visible {
  opacity: 1;
  visibility: visible;
  pointer-events: auto;
  transition: opacity 0.18s ease;
}
.cb-diapositiva-texto {
  margin: 0;
  line-height: 1.55;
}
.cb-diapositiva-columnas {
  display: flex;
  flex-wrap: wrap;
  gap: var(--cb-dp-col-gap, 16px);
  align-items: flex-start;
  width: 100%;
  box-sizing: border-box;
}
.cb-diapositiva-col {
  flex: 1 1 200px;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: var(--cb-dp-gap, 12px);
  box-sizing: border-box;
}
.cb-diapositiva-vacia {
  margin: auto;
  padding: 24px;
  text-align: center;
  opacity: 0.65;
  font-weight: 600;
}
.cb-diapositiva-notas {
  padding: 10px 16px;
  font-size: 13px;
  line-height: 1.45;
  background-color: #fef9c3;
  color: #1e293b;
  border-top: 2px dashed var(--cb-dp-borde, #1e293b);
  flex-shrink: 0;
}
.cb-diapositiva-notas strong {
  display: inline-block;
  margin-right: 6px;
}
.cb-diapositiva-indice-panel {
  position: absolute;
  inset: 0;
  z-index: 10;
  background-color: rgba(15, 23, 42, 0.72);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 20px;
  box-sizing: border-box;
}
.cb-diapositiva-indice-caja {
  width: min(100%, 560px);
  max-height: 85%;
  display: flex;
  flex-direction: column;
  background-color: var(--cb-dp-fondo, #fffdf7);
  color: var(--cb-dp-texto, #1e293b);
  border: 2px solid var(--cb-dp-borde, #1e293b);
  box-shadow: 6px 6px 0 var(--cb-dp-borde, #1e293b);
  overflow: hidden;
}
.cb-diapositiva-indice-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 10px 14px;
  background-color: var(--cb-dp-primario, #1e293b);
  color: var(--cb-dp-primario-txt, #ffffff);
  border-bottom: 2px solid var(--cb-dp-borde, #1e293b);
  font-weight: 700;
  font-size: 13px;
}
.cb-diapositiva-indice-lista {
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding: 12px;
  overflow-y: auto;
}
.cb-diapositiva-indice-item {
  width: 100%;
  text-align: left;
  padding: 8px 12px;
  border: 2px solid var(--cb-dp-borde, #1e293b);
  background-color: transparent;
  color: inherit;
  font: inherit;
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
  display: flex;
  justify-content: space-between;
  gap: 10px;
}
.cb-diapositiva-indice-item:hover {
  background-color: rgba(15, 23, 42, 0.08);
}
.cb-diapositiva-indice-item.activa {
  background-color: var(--cb-dp-secundario, #0369a1);
  color: #ffffff;
}
.cb-diapositiva-infoline {
  display: grid;
  grid-template-columns: 1fr auto 1fr;
  align-items: center;
  gap: 8px;
  padding: 5px 14px;
  font-size: 11px;
  font-weight: 600;
  background-color: var(--cb-dp-secundario, #0369a1);
  color: #ffffff;
  border-top: 2px solid var(--cb-dp-borde, #1e293b);
  flex-shrink: 0;
}
.cb-diapositiva-infoline-izq { text-align: left; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.cb-diapositiva-infoline-cen { text-align: center; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.cb-diapositiva-infoline-der { text-align: right; white-space: nowrap; }
.cb-diapositiva-progreso {
  width: 100%;
  height: 4px;
  background-color: rgba(15, 23, 42, 0.15);
  flex-shrink: 0;
}
.cb-diapositiva-progreso-barra {
  height: 100%;
  width: 0%;
  background-color: var(--cb-dp-secundario, #0369a1);
  transition: width 0.2s ease;
}
.cb-diapositiva-controles {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  padding: 8px 12px;
  background-color: var(--cb-dp-primario, #1e293b);
  color: var(--cb-dp-primario-txt, #ffffff);
  border-top: 2px solid var(--cb-dp-borde, #1e293b);
  user-select: none;
  flex-shrink: 0;
}
.cb-diapositiva-nav {
  display: flex;
  align-items: center;
  gap: 8px;
}
.cb-diapositiva-btn {
  padding: 4px 10px;
  border: 1.5px solid currentColor;
  background: transparent;
  color: inherit;
  font: inherit;
  font-size: 12px;
  font-weight: 700;
  cursor: pointer;
}
.cb-diapositiva-btn:hover:not(:disabled) {
  opacity: 0.82;
}
.cb-diapositiva-btn:disabled {
  opacity: 0.4;
  cursor: not-allowed;
}
.cb-diapositiva-contador {
  font-size: 12px;
  font-weight: 700;
  min-width: 56px;
  text-align: center;
}
`;

function tieneValor(v) {
  return v !== undefined && v !== null && v !== '';
}

function parsearRelacion(relacion) {
  if (relacion === 'auto' || relacion === null || relacion === false || relacion === '') {
    return { esAuto: true, css: 'auto', ratio: null };
  }
  if (typeof relacion === 'number' && Number.isFinite(relacion) && relacion > 0) {
    return { esAuto: false, css: String(relacion), ratio: relacion };
  }
  const texto = String(relacion).trim();
  const m = texto.match(/^([\d.]+)\s*[:/]\s*([\d.]+)$/);
  if (m) {
    const w = Number(m[1]);
    const h = Number(m[2]);
    if (Number.isFinite(w) && Number.isFinite(h) && w > 0 && h > 0) {
      return { esAuto: false, css: `${w} / ${h}`, ratio: w / h };
    }
  }
  const num = Number(texto);
  if (Number.isFinite(num) && num > 0) {
    return { esAuto: false, css: String(num), ratio: num };
  }
  return { esAuto: false, css: '16 / 9', ratio: 16 / 9 };
}

function esNodoDOM(valor) {
  return typeof Node !== 'undefined' && valor instanceof Node;
}

function esItemDOMOComponente(item) {
  return (
    typeof item === 'function' ||
    esNodoDOM(item) ||
    Boolean(item && typeof item === 'object' && esNodoDOM(item.elemento))
  );
}

function esObjetoColumnas(item) {
  return Boolean(
    item &&
    typeof item === 'object' &&
    !Array.isArray(item) &&
    !esItemDOMOComponente(item) &&
    Array.isArray(item.columnas)
  );
}

function montarElemento(destino, item, { formatearTexto = null, disposers = null } = {}) {
  if (item === null || item === undefined || item === false) return;

  if (typeof item === 'function') {
    const res = item(destino);
    if (res && esNodoDOM(res) && !res.isConnected) {
      destino.appendChild(res);
    } else if (res?.elemento && esNodoDOM(res.elemento) && !res.elemento.isConnected) {
      destino.appendChild(res.elemento);
    }
    if (disposers && res && typeof res.destruir === 'function') {
      disposers.push(() => {
        try { res.destruir(); } catch (_) {}
      });
    }
    return;
  }

  if (esNodoDOM(item)) {
    destino.appendChild(item);
    return;
  }

  if (item && typeof item === 'object' && esNodoDOM(item.elemento)) {
    destino.appendChild(item.elemento);
    return;
  }

  if (Array.isArray(item)) {
    item.forEach((sub) => montarElemento(destino, sub, { formatearTexto, disposers }));
    return;
  }

  if (esObjetoColumnas(item)) {
    const compCols = Diapositiva.columnas(item.columnas, {
      gap: item.gap,
      proporciones: item.proporciones,
      alineacion: item.alineacion,
      formatearTexto,
    });
    const inst = compCols(destino);
    if (disposers && inst && typeof inst.destruir === 'function') {
      disposers.push(() => {
        try { inst.destruir(); } catch (_) {}
      });
    }
    return;
  }

  const p = document.createElement('p');
  p.className = 'cb-diapositiva-texto';
  renderizarTexto(p, String(item), { formatearTexto });
  destino.appendChild(p);
}

function crearMetaBase(elementos, seccionIndex) {
  return {
    titulo: '',
    subtitulo: '',
    seccionIndex,
    portada: false,
    mostrarCabecera: false,
    elementos,
    gap: undefined,
    padding: undefined,
    alineacion: '',
    alineacionHorizontal: '',
    fondo: '',
    color: '',
    nota: '',
    clase: '',
    css: null,
  };
}

function normalizarDiapositiva(entrada, listaSecciones, ultimaSeccionIndex = -1) {
  if (entrada === null || entrada === undefined || entrada === false) return null;

  if (Array.isArray(entrada)) {
    return crearMetaBase(entrada, ultimaSeccionIndex);
  }

  if (esItemDOMOComponente(entrada) || typeof entrada === 'string') {
    return crearMetaBase([entrada], ultimaSeccionIndex);
  }

  if (typeof entrada === 'object') {
    let seccionIndex = ultimaSeccionIndex;
    if (entrada.seccion) {
      const nombreSec = String(entrada.seccion).trim();
      if (nombreSec) {
        const idx = listaSecciones.indexOf(nombreSec);
        if (idx >= 0) {
          seccionIndex = idx;
        } else {
          listaSecciones.push(nombreSec);
          seccionIndex = listaSecciones.length - 1;
        }
      }
    }

    let elementos = [];
    const fuente = entrada.contenido ?? entrada.componentes ?? entrada.items ?? [];
    if (Array.isArray(fuente)) elementos = [...fuente];
    else if (fuente !== null && fuente !== undefined && fuente !== false && fuente !== '') elementos = [fuente];

    if (Array.isArray(entrada.columnas) && entrada.columnas.length > 0) {
      elementos.push({
        columnas: entrada.columnas,
        gap: entrada.gapColumnas ?? entrada.gap,
        proporciones: entrada.proporciones,
        alineacion: entrada.alineacionColumnas,
      });
    }

    return {
      titulo: entrada.titulo ?? '',
      subtitulo: entrada.subtitulo ?? '',
      seccionIndex,
      portada: Boolean(entrada.portada),
      mostrarCabecera: entrada.mostrarCabecera,
      elementos,
      gap: entrada.gap,
      padding: entrada.padding ?? entrada.relleno,
      alineacion: entrada.alineacion || '',
      alineacionHorizontal: entrada.alineacionHorizontal || '',
      fondo: entrada.fondo || '',
      color: entrada.color || '',
      nota: entrada.nota || entrada.notas || '',
      clase: entrada.clase || '',
      css: entrada.css || null,
    };
  }

  return null;
}

function agruparEnPasos(elementos) {
  const grupos = [[]];
  elementos.forEach((item) => {
    if (item === PAUSA_MARKER || item?._cbDiapositivaPausa === true) {
      grupos.push([]);
      return;
    }
    if (item !== null && item !== undefined && item !== false) {
      grupos[grupos.length - 1].push(item);
    }
  });
  const filtrados = grupos.filter((g) => g.length > 0);
  return filtrados.length > 0 ? filtrados : [[]];
}

function ejecutarDisposers(lista) {
  if (!Array.isArray(lista)) return;
  lista.forEach((fn) => {
    try { fn(); } catch (_) {}
  });
}

export const Diapositiva = definirComponente('Diapositiva', (
  contenedor,
  diapositivasOCfg = {},
  opcionesArg = {}
) => {
  if (contenedor._cbInlineContext) {
    console.warn('Diapositiva(): es un componente solo de bloque y no puede usarse inline.');
    return null;
  }

  asegurarEstilos('diapositiva', estilosDiapositiva);

  const esLista = Array.isArray(diapositivasOCfg);
  const cfg = esLista ? { diapositivas: diapositivasOCfg, ...opcionesArg } : (diapositivasOCfg || {});

  const {
    diapositivas = [],
    slides = [],

    // Metadatos opcionales para el pie (infoline)
    titulo = '',
    autor = '',
    instituto = '',
    fecha = '',

    // Diseño y dimensiones
    tema = 'retro',                 // 'retro' | 'oscuro' | 'azul' | 'menta' | 'burdeos' | 'minimal'
    relacion = '16:9',              // '16:9' | '4:3' | '16:10' | '1:1' | '16 / 9' | número | 'auto'
    mantenerRelacion = undefined,   // undefined (inteligente) | true | false
    ancho = undefined,              // opcional: sobrescribe el ancho (número px o string CSS)
    alto = undefined,               // opcional: sobrescribe el alto (número px o string CSS)
    anchoMin = undefined,
    anchoMax = undefined,
    altoMin = undefined,
    altoMax = undefined,
    centrar = undefined,            // undefined (centra solo al encoger por alto del padre) | true | false
    transicion = 'ninguna',         // 'ninguna' | 'fade' | 'deslizar'
    gap = 14,
    padding = '20px 26px',
    diapositivaInicial = 0,

    // Barras y controles
    mostrarCabecera = true,
    mostrarBarraSecciones = 'auto', // 'auto' | true | false
    mostrarPie = true,
    mostrarProgreso = true,
    mostrarControles = true,
    mostrarIndice = true,
    mostrarNotas = true,
    permitirTeclado = true,

    // Overrides de paleta
    colorPrimario = '',
    colorPrimarioTexto = '',
    colorSecundario = '',
    fondoDiapositiva = '',
    colorTexto = '',

    // Tipografía
    font = null,
    fontTitulo = null,
    tamanio = undefined,
    fuente = undefined,
    peso = undefined,
    estiloFuente = undefined,
    interlineado = undefined,

    formatearTexto = null,
    clase = '',
    alCambiar = null,
    ...estilosExtra
  } = cfg;

  const caja = document.createElement('div');
  caja.className = `cb-diapositiva ${clase}`.trim();
  caja.tabIndex = 0;
  caja.setAttribute('role', 'region');
  caja.setAttribute('aria-label', titulo ? `Presentación: ${titulo}` : 'Presentación de diapositivas');
  caja.dataset.transicion = transicion;

  caja.style.setProperty('--cb-dp-gap', aCss(gap));
  caja.style.setProperty('--cb-dp-padding', aCss(padding));

  aplicarEstilo(caja, estilosExtra);

  // Guardamos valores inline que hayan venido desde css/estilosExtra para no pisarlos
  const inlineInicial = {
    width: caja.style.width,
    height: caja.style.height,
    minWidth: caja.style.minWidth,
    maxWidth: caja.style.maxWidth,
    minHeight: caja.style.minHeight,
    maxHeight: caja.style.maxHeight,
    marginInline: caja.style.marginInline,
  };

  const fontFinal = combinarFont(
    font,
    { tamanio, fuente, peso, estilo: estiloFuente, interlineado },
    { tamanio: 15 }
  );
  const fontTituloFinal = fontTitulo ? combinarFont(fontTitulo) : null;
  aplicarFontElemento(caja, fontFinal);

  const escenarioWrap = document.createElement('div');
  escenarioWrap.className = 'cb-diapositiva-escenario-wrap';

  const escenario = document.createElement('div');
  escenario.className = 'cb-diapositiva-escenario';

  const navTop = document.createElement('div');
  navTop.className = 'cb-diapositiva-navtop';
  escenario.appendChild(navTop);

  const slidesWrap = document.createElement('div');
  slidesWrap.className = 'cb-diapositiva-slides-wrap';
  escenario.appendChild(slidesWrap);

  // Panel desplegable de índice
  const indiceOverlay = document.createElement('div');
  indiceOverlay.className = 'cb-diapositiva-indice-panel';
  indiceOverlay.style.display = 'none';

  const indiceCaja = document.createElement('div');
  indiceCaja.className = 'cb-diapositiva-indice-caja';

  const indiceHead = document.createElement('div');
  indiceHead.className = 'cb-diapositiva-indice-head';
  const indiceTitulo = document.createElement('span');
  indiceTitulo.textContent = 'Índice de diapositivas';
  const btnCerrarIndice = document.createElement('button');
  btnCerrarIndice.type = 'button';
  btnCerrarIndice.className = 'cb-diapositiva-btn';
  btnCerrarIndice.textContent = '✕ Cerrar';
  indiceHead.append(indiceTitulo, btnCerrarIndice);

  const indiceLista = document.createElement('div');
  indiceLista.className = 'cb-diapositiva-indice-lista';
  indiceCaja.append(indiceHead, indiceLista);
  indiceOverlay.appendChild(indiceCaja);
  escenario.appendChild(indiceOverlay);

  escenarioWrap.appendChild(escenario);
  caja.appendChild(escenarioWrap);

  // Panel opcional de notas del orador
  const notasPanel = document.createElement('div');
  notasPanel.className = 'cb-diapositiva-notas';
  notasPanel.style.display = 'none';
  caja.appendChild(notasPanel);

  // Pie de página (infoline)
  const infoline = document.createElement('div');
  infoline.className = 'cb-diapositiva-infoline';
  const infoIzq = document.createElement('span');
  infoIzq.className = 'cb-diapositiva-infoline-izq';
  infoIzq.textContent = [autor, instituto].filter(Boolean).join(' — ');
  const infoCen = document.createElement('span');
  infoCen.className = 'cb-diapositiva-infoline-cen';
  infoCen.textContent = [titulo, fecha].filter(Boolean).join(' · ');
  const infoDer = document.createElement('span');
  infoDer.className = 'cb-diapositiva-infoline-der';
  infoline.append(infoIzq, infoCen, infoDer);
  if (mostrarPie) caja.appendChild(infoline);

  // Barra de progreso
  const progresoWrap = document.createElement('div');
  progresoWrap.className = 'cb-diapositiva-progreso';
  const progresoBarra = document.createElement('div');
  progresoBarra.className = 'cb-diapositiva-progreso-barra';
  progresoWrap.appendChild(progresoBarra);
  if (mostrarProgreso) caja.appendChild(progresoWrap);

  // Controles de navegación
  const controles = document.createElement('div');
  controles.className = 'cb-diapositiva-controles';

  const navIzq = document.createElement('div');
  navIzq.className = 'cb-diapositiva-nav';

  const btnAnterior = document.createElement('button');
  btnAnterior.type = 'button';
  btnAnterior.className = 'cb-diapositiva-btn';
  btnAnterior.textContent = '← Anterior';

  const contador = document.createElement('span');
  contador.className = 'cb-diapositiva-contador';

  const btnSiguiente = document.createElement('button');
  btnSiguiente.type = 'button';
  btnSiguiente.className = 'cb-diapositiva-btn';
  btnSiguiente.textContent = 'Siguiente →';

  navIzq.append(btnAnterior, contador, btnSiguiente);

  const navDer = document.createElement('div');
  navDer.className = 'cb-diapositiva-nav';

  const btnIndice = document.createElement('button');
  btnIndice.type = 'button';
  btnIndice.className = 'cb-diapositiva-btn';
  btnIndice.textContent = '☰ Índice';
  if (mostrarIndice) navDer.appendChild(btnIndice);

  const btnNotas = document.createElement('button');
  btnNotas.type = 'button';
  btnNotas.className = 'cb-diapositiva-btn';
  btnNotas.textContent = 'Notas';
  btnNotas.style.display = 'none';
  if (mostrarNotas) navDer.appendChild(btnNotas);

  const btnFull = document.createElement('button');
  btnFull.type = 'button';
  btnFull.className = 'cb-diapositiva-btn';
  btnFull.textContent = '⛶ Pantalla completa';
  navDer.appendChild(btnFull);

  controles.append(navIzq, navDer);
  if (mostrarControles) caja.appendChild(controles);

  const estado = {
    temaActual: tema,
    secciones: [],
    slidesMeta: [],
    slidesDom: [],
    pasosPorSlide: [],
    disposersPorSlide: [],
    indice: 0,
    paso: 0,
    notasAbiertas: false,
    indiceAbierto: false,
    dim: {
      ancho,
      alto,
      anchoMin,
      anchoMax,
      altoMin,
      altoMax,
      relacion,
      mantenerRelacion,
      centrar,
    },
  };

  let rafAjuste = 0;
  let ajustando = false;

  const bordeColorSimple = typeof estilosExtra.borde === 'string'
    && !estilosExtra.borde.includes(' ')
    && estilosExtra.borde !== 'none'
    ? estilosExtra.borde
    : '';

  const calcularAlturaChrome = () => {
    let h = 0;
    if (notasPanel.style.display !== 'none') h += notasPanel.offsetHeight;
    if (mostrarPie && infoline.isConnected) h += infoline.offsetHeight;
    if (mostrarProgreso && progresoWrap.isConnected) h += progresoWrap.offsetHeight;
    if (mostrarControles && controles.isConnected) h += controles.offsetHeight;
    return h;
  };

  const ajustarEscenarioEnWrap = (ratio) => {
    if (!ratio || document.fullscreenElement === caja) {
      escenario.style.width = '';
      escenario.style.height = '';
      return;
    }
    const wrapW = escenarioWrap.clientWidth;
    const wrapH = escenarioWrap.clientHeight;
    if (wrapW <= 0 || wrapH <= 0) return;

    let w = wrapW;
    let h = w / ratio;
    if (h > wrapH) {
      h = wrapH;
      w = h * ratio;
    }
    escenario.style.width = `${Math.floor(w)}px`;
    escenario.style.height = `${Math.floor(h)}px`;
  };

  const medirLimitePadre = (parent) => {
    if (!parent || parent === document.body || parent === document.documentElement) {
      return null;
    }
    const csPadre = getComputedStyle(parent);
    const padY = (parseFloat(csPadre.paddingTop) || 0) + (parseFloat(csPadre.paddingBottom) || 0);
    const padX = (parseFloat(csPadre.paddingLeft) || 0) + (parseFloat(csPadre.paddingRight) || 0);
    const borderPadreY = (parseFloat(csPadre.borderTopWidth) || 0) + (parseFloat(csPadre.borderBottomWidth) || 0);

    const prevH = caja.style.height;
    const prevW = caja.style.width;
    const prevAltoFijo = caja.dataset.altoFijo;
    const prevEscW = escenario.style.width;
    const prevEscH = escenario.style.height;

    let baseAltoPadre = 0;
    let baseAltoCaja = 0;
    let altoPadrePrueba = 0;

    try {
      caja.style.width = inlineInicial.width;
      caja.style.height = inlineInicial.height;
      delete caja.dataset.altoFijo;
      escenario.style.width = '';
      escenario.style.height = '';

      baseAltoPadre = parent.clientHeight;
      baseAltoCaja = caja.getBoundingClientRect().height;

      caja.style.height = `${Math.ceil(baseAltoCaja) + 4}px`;
      altoPadrePrueba = parent.clientHeight;
    } finally {
      caja.style.height = prevH;
      caja.style.width = prevW;
      if (prevAltoFijo !== undefined) caja.dataset.altoFijo = prevAltoFijo;
      else delete caja.dataset.altoFijo;
      escenario.style.width = prevEscW;
      escenario.style.height = prevEscH;
    }

    const padreTieneMaxH = csPadre.maxHeight !== 'none' && /px$/.test(csPadre.maxHeight);
    if (baseAltoPadre <= 0 && !padreTieneMaxH) {
      return null;
    }

    const maxHContenido = padreTieneMaxH
      ? (csPadre.boxSizing === 'border-box' ? parseFloat(csPadre.maxHeight) - padY - borderPadreY : parseFloat(csPadre.maxHeight))
      : Infinity;

    const padreCreceConCaja = altoPadrePrueba > baseAltoPadre + 1;
    if (padreCreceConCaja && !padreTieneMaxH) {
      return null;
    }

    let availH = Math.min(baseAltoPadre - padY, maxHContenido);
    const availW = parent.clientWidth - padX;

    // Descontar hermanos visibles cuando el contenedor está apilado verticalmente
    const esFlexCol = csPadre.display.includes('flex') && csPadre.flexDirection.startsWith('column');
    const esBloqueCerrado = !csPadre.display.includes('flex') && csPadre.overflowY !== 'auto' && csPadre.overflowY !== 'scroll';
    if ((esFlexCol || esBloqueCerrado) && parent.children.length > 1) {
      const rowGap = esFlexCol ? (parseFloat(csPadre.rowGap) || 0) : 0;
      let hermanosH = 0;
      let visibles = 0;
      Array.from(parent.children).forEach((hijo) => {
        const csH = getComputedStyle(hijo);
        if (csH.display === 'none' || csH.position === 'absolute' || csH.position === 'fixed') return;
        visibles += 1;
        if (hijo !== caja) {
          hermanosH += hijo.getBoundingClientRect().height
            + (parseFloat(csH.marginTop) || 0)
            + (parseFloat(csH.marginBottom) || 0);
        }
      });
      if (visibles > 1) {
        const restante = availH - hermanosH - rowGap * (visibles - 1);
        if (restante >= 120) availH = restante;
      }
    }

    const csCaja = getComputedStyle(caja);
    const marX = (parseFloat(csCaja.marginLeft) || 0) + (parseFloat(csCaja.marginRight) || 0);
    const marY = (parseFloat(csCaja.marginTop) || 0) + (parseFloat(csCaja.marginBottom) || 0);

    if (padreCreceConCaja && padreTieneMaxH && baseAltoCaja <= availH - marY) {
      return null;
    }

    return {
      availW: Math.max(120, availW - marX),
      availH: Math.max(120, availH - marY),
    };
  };

  const aplicarDimensiones = () => {
    if (ajustando) return;
    ajustando = true;

    try {
      const dim = estado.dim;
      const relInfo = parsearRelacion(dim.relacion);

      if (relInfo.esAuto) {
        caja.dataset.ratio = 'auto';
      } else {
        delete caja.dataset.ratio;
        caja.style.setProperty('--cb-dp-ratio', relInfo.css);
      }

      if (document.fullscreenElement === caja) {
        escenario.style.width = '';
        escenario.style.height = '';
        return;
      }

      const tieneAnchoArg = tieneValor(dim.ancho) && dim.ancho !== 'auto';
      const tieneAltoArg = tieneValor(dim.alto) && dim.alto !== 'auto';
      const tieneAnchoCss = tieneValor(inlineInicial.width) && inlineInicial.width !== 'auto';
      const tieneAltoCss = tieneValor(inlineInicial.height) && inlineInicial.height !== 'auto';
      const tieneAnchoFijo = tieneAnchoArg || tieneAnchoCss;
      const tieneAltoFijo = tieneAltoArg || tieneAltoCss;

      // Por defecto mantiene la relación de aspecto; si se pasan ambos (ancho y alto) se respetan exactos
      const debeMantenerRelacion = relInfo.esAuto
        ? false
        : (dim.mantenerRelacion !== undefined
            ? Boolean(dim.mantenerRelacion)
            : !(tieneAnchoFijo && tieneAltoFijo));

      caja.dataset.mantenerRelacion = String(debeMantenerRelacion);

      // Reset base a los estilos iniciales antes de aplicar límites nuevos
      caja.style.width = tieneAnchoArg ? aCss(dim.ancho) : inlineInicial.width;
      caja.style.height = tieneAltoArg ? aCss(dim.alto) : inlineInicial.height;
      caja.style.minWidth = tieneValor(dim.anchoMin) ? aCss(dim.anchoMin) : inlineInicial.minWidth;
      caja.style.maxWidth = tieneValor(dim.anchoMax)
        ? aCss(dim.anchoMax)
        : (inlineInicial.maxWidth || '100%');
      caja.style.minHeight = tieneValor(dim.altoMin) ? aCss(dim.altoMin) : inlineInicial.minHeight;
      caja.style.maxHeight = tieneValor(dim.altoMax) ? aCss(dim.altoMax) : inlineInicial.maxHeight;
      caja.style.marginInline = dim.centrar === true ? 'auto' : inlineInicial.marginInline;

      escenario.style.width = '';
      escenario.style.height = '';
      delete caja.dataset.altoFijo;

      if (!caja.isConnected) return;

      const parent = caja.parentElement;
      if (parent && parent.clientWidth <= 0) return;

      const csCaja = getComputedStyle(caja);
      const borderX = (parseFloat(csCaja.borderLeftWidth) || 0) + (parseFloat(csCaja.borderRightWidth) || 0);
      const borderY = (parseFloat(csCaja.borderTopWidth) || 0) + (parseFloat(csCaja.borderBottomWidth) || 0);

      // Caso 1: Se especificaron ambos (ancho y alto)
      if (tieneAnchoFijo && tieneAltoFijo) {
        caja.dataset.altoFijo = 'true';
        if (debeMantenerRelacion && relInfo.ratio) {
          ajustarEscenarioEnWrap(relInfo.ratio);
        }
        return;
      }

      // Caso 2: Solo se especificó ancho (la altura sigue la relación de aspecto)
      if (tieneAnchoFijo && !tieneAltoFijo) {
        if (tieneValor(dim.altoMax) || tieneValor(dim.altoMin)) {
          const csAltoMax = csCaja.maxHeight !== 'none' && /px$/.test(csCaja.maxHeight) ? parseFloat(csCaja.maxHeight) : Infinity;
          const altoActual = caja.getBoundingClientRect().height;
          if (altoActual >= csAltoMax - 1) {
            caja.dataset.altoFijo = 'true';
            if (debeMantenerRelacion && relInfo.ratio) ajustarEscenarioEnWrap(relInfo.ratio);
          }
        }
        return;
      }

      // Caso 3: Solo se especificó alto (el ancho se calcula para mantener relación de aspecto)
      if (!tieneAnchoFijo && tieneAltoFijo) {
        caja.dataset.altoFijo = 'true';
        if (debeMantenerRelacion && relInfo.ratio) {
          const totalH = caja.getBoundingClientRect().height;
          let chromeH = calcularAlturaChrome();
          let stageH = Math.max(80, totalH - chromeH - borderY);
          let targetW = Math.round(stageH * relInfo.ratio + borderX);
          caja.style.width = `${targetW}px`;

          // Segunda pasada si los controles hicieron wrap al angostar
          const chromeH2 = calcularAlturaChrome();
          if (chromeH2 !== chromeH) {
            chromeH = chromeH2;
            stageH = Math.max(80, totalH - chromeH - borderY);
            targetW = Math.round(stageH * relInfo.ratio + borderX);
            caja.style.width = `${targetW}px`;
          }
          ajustarEscenarioEnWrap(relInfo.ratio);
        }
        return;
      }

      // Caso 4 (por defecto): se adapta al ancho y alto del contenedor manteniendo la relación
      const limite = medirLimitePadre(parent);
      if (!limite) {
        return;
      }

      if (debeMantenerRelacion && relInfo.ratio) {
        const ajustarDentro = (chromeH) => {
          const maxStageW = Math.max(120, limite.availW - borderX);
          const maxStageH = Math.max(80, limite.availH - chromeH - borderY);
          let stageW = maxStageW;
          let stageH = stageW / relInfo.ratio;
          if (stageH > maxStageH) {
            stageH = maxStageH;
            stageW = stageH * relInfo.ratio;
          }
          return {
            w: Math.floor(stageW + borderX),
            h: Math.floor(stageH + chromeH + borderY),
          };
        };

        caja.dataset.altoFijo = 'true';
        let chromeH = calcularAlturaChrome();
        let medida = ajustarDentro(chromeH);
        caja.style.width = `${medida.w}px`;
        caja.style.height = `${medida.h}px`;

        const chromeH2 = calcularAlturaChrome();
        if (chromeH2 !== chromeH) {
          medida = ajustarDentro(chromeH2);
          caja.style.width = `${medida.w}px`;
          caja.style.height = `${medida.h}px`;
        }

        if (dim.centrar !== false && medida.w < limite.availW - 2) {
          caja.style.marginInline = 'auto';
        }
        ajustarEscenarioEnWrap(relInfo.ratio);
      } else {
        caja.dataset.altoFijo = 'true';
        caja.style.width = `${Math.floor(limite.availW)}px`;
        caja.style.height = `${Math.floor(limite.availH)}px`;
      }
    } finally {
      ajustando = false;
    }
  };

  const programarAjuste = () => {
    if (rafAjuste) cancelAnimationFrame(rafAjuste);
    rafAjuste = requestAnimationFrame(() => {
      rafAjuste = 0;
      aplicarDimensiones();
    });
  };

  const aplicarPaleta = (claveTema = estado.temaActual) => {
    estado.temaActual = claveTema;
    const paleta = TEMAS_DIAPOSITIVA[claveTema] || TEMAS_DIAPOSITIVA.retro;
    caja.style.setProperty('--cb-dp-primario', colorPrimario || paleta.primario);
    caja.style.setProperty('--cb-dp-primario-txt', colorPrimarioTexto || paleta.primarioTexto);
    caja.style.setProperty('--cb-dp-secundario', colorSecundario || paleta.secundario);
    caja.style.setProperty('--cb-dp-fondo', fondoDiapositiva || paleta.fondoDiapositiva);
    caja.style.setProperty('--cb-dp-texto', colorTexto || paleta.texto);
    caja.style.setProperty('--cb-dp-borde', bordeColorSimple || paleta.borde);
  };

  const actualizarBarraSecciones = () => {
    const mostrar = mostrarBarraSecciones === true || (mostrarBarraSecciones === 'auto' && estado.secciones.length > 0);
    caja.dataset.navtop = String(mostrar);
    navTop.innerHTML = '';

    estado.secciones.forEach((sec, idxSec) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'cb-diapositiva-navtop-item';
      btn.textContent = sec;
      btn.addEventListener('click', () => {
        const primerSlide = estado.slidesMeta.findIndex((m) => m.seccionIndex === idxSec);
        if (primerSlide >= 0) irA(primerSlide, 0);
      });
      navTop.appendChild(btn);
    });
  };

  const construirElementoSlide = (meta) => {
    const disposers = [];
    const slide = document.createElement('section');
    slide.className = `cb-diapositiva-slide ${meta.portada ? 'portada' : ''} ${meta.clase}`.trim();
    if (meta.fondo) slide.style.backgroundColor = meta.fondo;
    if (meta.color) slide.style.color = meta.color;
    if (meta.css && typeof meta.css === 'object') Object.assign(slide.style, meta.css);

    const debeMostrarCabecera = meta.mostrarCabecera !== undefined
      ? Boolean(meta.mostrarCabecera)
      : (mostrarCabecera && !meta.portada && Boolean(meta.titulo || meta.subtitulo));

    if (debeMostrarCabecera && (meta.titulo || meta.subtitulo)) {
      const cab = document.createElement('header');
      cab.className = 'cb-diapositiva-cabecera';

      if (meta.titulo) {
        if (typeof meta.titulo === 'string') {
          const h = document.createElement('h3');
          h.className = 'cb-diapositiva-titulo';
          renderizarTexto(h, meta.titulo, { formatearTexto });
          if (fontTituloFinal) aplicarFontElemento(h, fontTituloFinal);
          cab.appendChild(h);
        } else {
          montarElemento(cab, meta.titulo, { formatearTexto, disposers });
        }
      }

      if (meta.subtitulo) {
        if (typeof meta.subtitulo === 'string') {
          const sub = document.createElement('p');
          sub.className = 'cb-diapositiva-subtitulo';
          renderizarTexto(sub, meta.subtitulo, { formatearTexto });
          cab.appendChild(sub);
        } else {
          montarElemento(cab, meta.subtitulo, { formatearTexto, disposers });
        }
      }

      slide.appendChild(cab);
    }

    const cuerpo = document.createElement('div');
    cuerpo.className = 'cb-diapositiva-cuerpo';
    if (meta.gap !== undefined) cuerpo.style.setProperty('--cb-dp-gap', aCss(meta.gap));
    if (meta.padding !== undefined) cuerpo.style.setProperty('--cb-dp-padding', aCss(meta.padding));

    if (meta.alineacion && MAPA_ALINEACION_V[meta.alineacion]) {
      cuerpo.style.justifyContent = MAPA_ALINEACION_V[meta.alineacion];
    }
    if (meta.alineacionHorizontal && MAPA_ALINEACION_H[meta.alineacionHorizontal]) {
      cuerpo.style.alignItems = MAPA_ALINEACION_H[meta.alineacionHorizontal];
    }

    const grupos = agruparEnPasos(meta.elementos);
    grupos.forEach((grupo, idxPaso) => {
      const wrapPaso = document.createElement('div');
      wrapPaso.className = 'cb-diapositiva-paso';
      wrapPaso.setAttribute('data-cb-dp-paso', String(idxPaso));
      if (meta.alineacionHorizontal && MAPA_ALINEACION_H[meta.alineacionHorizontal]) {
        wrapPaso.style.alignItems = MAPA_ALINEACION_H[meta.alineacionHorizontal];
      }
      grupo.forEach((item) => montarElemento(wrapPaso, item, { formatearTexto, disposers }));
      cuerpo.appendChild(wrapPaso);
    });

    slide.appendChild(cuerpo);
    return { slide, totalPasos: grupos.length, disposers };
  };

  const renderizarIndice = () => {
    indiceLista.innerHTML = '';
    estado.slidesMeta.forEach((meta, i) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `cb-diapositiva-indice-item ${i === estado.indice ? 'activa' : ''}`.trim();

      const labelTitulo = typeof meta.titulo === 'string' && meta.titulo
        ? meta.titulo
        : (meta.portada ? 'Portada' : `Diapositiva ${i + 1}`);
      const labelSec = meta.seccionIndex >= 0 ? estado.secciones[meta.seccionIndex] : '';

      const izq = document.createElement('span');
      izq.textContent = `${i + 1}. ${labelTitulo}`;
      const der = document.createElement('span');
      der.style.opacity = '0.7';
      der.style.fontSize = '11px';
      der.textContent = labelSec;

      btn.append(izq, der);
      btn.addEventListener('click', () => {
        alternarIndice(false);
        irA(i, 0);
      });
      indiceLista.appendChild(btn);
    });
  };

  const alternarIndice = (forzar = undefined) => {
    estado.indiceAbierto = forzar !== undefined ? Boolean(forzar) : !estado.indiceAbierto;
    if (estado.indiceAbierto) renderizarIndice();
    indiceOverlay.style.display = estado.indiceAbierto ? 'flex' : 'none';
  };

  const sincronizarNotas = () => {
    const hayAlgunaNota = estado.slidesMeta.some((m) => Boolean(m.nota));
    if (mostrarNotas) btnNotas.style.display = hayAlgunaNota ? '' : 'none';

    const notaActual = estado.slidesMeta[estado.indice]?.nota || '';
    const prevDisplay = notasPanel.style.display;
    if (estado.notasAbiertas && notaActual) {
      notasPanel.textContent = '';
      const label = document.createElement('strong');
      label.textContent = 'Notas:';
      notasPanel.appendChild(label);
      const span = document.createElement('span');
      renderizarTexto(span, notaActual, { formatearTexto });
      notasPanel.appendChild(span);
      notasPanel.style.display = 'block';
    } else {
      notasPanel.style.display = 'none';
    }
    if (prevDisplay !== notasPanel.style.display && caja.isConnected) {
      programarAjuste();
    }
  };

  const sincronizarVista = () => {
    const total = estado.slidesDom.length;

    if (total === 0) {
      contador.textContent = '0 / 0';
      infoDer.textContent = '0 / 0';
      progresoBarra.style.width = '0%';
      btnAnterior.disabled = true;
      btnSiguiente.disabled = true;
      slidesWrap.innerHTML = '<div class="cb-diapositiva-vacia">No hay diapositivas agregadas.</div>';
      sincronizarNotas();
      if (estado.indiceAbierto) renderizarIndice();
      return;
    }

    const msgVacio = slidesWrap.querySelector('.cb-diapositiva-vacia');
    if (msgVacio) msgVacio.remove();

    estado.slidesDom.forEach((slideEl, i) => {
      const activa = i === estado.indice;
      slideEl.classList.toggle('activa', activa);
      if (activa) {
        slideEl.querySelectorAll('[data-cb-dp-paso]').forEach((seg) => {
          const p = Number(seg.getAttribute('data-cb-dp-paso'));
          const visible = p <= estado.paso;
          seg.classList.toggle('cb-diapositiva-paso-oculto', !visible);
          seg.classList.toggle('cb-diapositiva-paso-visible', visible);
        });
      }
    });

    const secActiva = estado.slidesMeta[estado.indice]?.seccionIndex ?? -1;
    navTop.querySelectorAll('.cb-diapositiva-navtop-item').forEach((item, i) => {
      item.classList.toggle('activa', i === secActiva);
    });

    const num = `${estado.indice + 1} / ${total}`;
    contador.textContent = num;
    infoDer.textContent = num;
    progresoBarra.style.width = `${((estado.indice + 1) / total) * 100}%`;

    const enInicio = estado.indice === 0 && estado.paso === 0;
    const ultimoPaso = (estado.pasosPorSlide[estado.indice] || 1) - 1;
    const enFinal = estado.indice === total - 1 && estado.paso >= ultimoPaso;

    btnAnterior.disabled = enInicio;
    btnSiguiente.disabled = enFinal;

    sincronizarNotas();
    if (estado.indiceAbierto) renderizarIndice();

    if (typeof alCambiar === 'function') {
      alCambiar({
        indice: estado.indice,
        paso: estado.paso,
        total,
        diapositiva: estado.slidesMeta[estado.indice],
      });
    }
  };

  const irA = (indice, paso = 0) => {
    const total = estado.slidesDom.length;
    if (total === 0) return;
    estado.indice = Math.max(0, Math.min(total - 1, Number(indice) || 0));
    const maxPaso = (estado.pasosPorSlide[estado.indice] || 1) - 1;
    estado.paso = Math.max(0, Math.min(maxPaso, Number(paso) || 0));
    sincronizarVista();
  };

  const siguiente = () => {
    const total = estado.slidesDom.length;
    if (total === 0) return;
    const maxPaso = (estado.pasosPorSlide[estado.indice] || 1) - 1;
    if (estado.paso < maxPaso) {
      estado.paso += 1;
      sincronizarVista();
    } else if (estado.indice < total - 1) {
      estado.indice += 1;
      estado.paso = 0;
      sincronizarVista();
    }
  };

  const anterior = () => {
    if (estado.slidesDom.length === 0) return;
    if (estado.paso > 0) {
      estado.paso -= 1;
      sincronizarVista();
    } else if (estado.indice > 0) {
      estado.indice -= 1;
      estado.paso = (estado.pasosPorSlide[estado.indice] || 1) - 1;
      sincronizarVista();
    }
  };

  const pantallaCompleta = () => {
    if (document.fullscreenElement === caja) document.exitFullscreen?.();
    else caja.requestFullscreen?.();
  };

  const alCambiarFullscreen = () => {
    btnFull.textContent = document.fullscreenElement === caja ? '✕ Salir de pantalla completa' : '⛶ Pantalla completa';
    programarAjuste();
  };
  document.addEventListener('fullscreenchange', alCambiarFullscreen);

  btnAnterior.addEventListener('click', anterior);
  btnSiguiente.addEventListener('click', siguiente);
  btnIndice.addEventListener('click', () => alternarIndice());
  btnCerrarIndice.addEventListener('click', () => alternarIndice(false));
  indiceOverlay.addEventListener('click', (ev) => {
    if (ev.target === indiceOverlay) alternarIndice(false);
  });
  btnNotas.addEventListener('click', () => {
    estado.notasAbiertas = !estado.notasAbiertas;
    sincronizarNotas();
  });
  btnFull.addEventListener('click', pantallaCompleta);

  if (permitirTeclado) {
    caja.addEventListener('keydown', (ev) => {
      if (ev.key === 'Escape' && estado.indiceAbierto) {
        ev.preventDefault();
        alternarIndice(false);
        return;
      }

      const tag = ev.target?.tagName?.toLowerCase();
      if (tag === 'input' || tag === 'textarea' || tag === 'select' || ev.target?.isContentEditable) return;
      if (ev.key === ' ' && (tag === 'button' || tag === 'a' || ev.target?.closest?.('button, a, [role="button"]'))) {
        return;
      }

      if (ev.key === 'ArrowRight' || ev.key === ' ' || ev.key === 'PageDown') {
        ev.preventDefault();
        siguiente();
      } else if (ev.key === 'ArrowLeft' || ev.key === 'PageUp') {
        ev.preventDefault();
        anterior();
      } else if (ev.key === 'Home') {
        ev.preventDefault();
        irA(0, 0);
      } else if (ev.key === 'End') {
        ev.preventDefault();
        irA(estado.slidesDom.length - 1, 0);
      }
    });
  }

  const establecerDiapositivas = (lista = [], idxInicial = 0) => {
    estado.disposersPorSlide.forEach(ejecutarDisposers);
    estado.secciones = [];
    estado.slidesMeta = [];
    estado.slidesDom = [];
    estado.pasosPorSlide = [];
    estado.disposersPorSlide = [];
    slidesWrap.innerHTML = '';

    let ultimaSec = -1;
    (Array.isArray(lista) ? lista : []).forEach((entrada) => {
      const meta = normalizarDiapositiva(entrada, estado.secciones, ultimaSec);
      if (!meta) return;
      ultimaSec = meta.seccionIndex;
      const { slide, totalPasos, disposers } = construirElementoSlide(meta);
      slidesWrap.appendChild(slide);
      estado.slidesMeta.push(meta);
      estado.slidesDom.push(slide);
      estado.pasosPorSlide.push(totalPasos);
      estado.disposersPorSlide.push(disposers);
    });

    actualizarBarraSecciones();
    if (estado.slidesDom.length > 0) irA(idxInicial, 0);
    else {
      estado.indice = 0;
      estado.paso = 0;
      sincronizarVista();
    }
    programarAjuste();
  };

  const agregarDiapositiva = (entrada, indice = undefined) => {
    const prevSecs = estado.secciones.length;
    const pos = indice === undefined
      ? estado.slidesDom.length
      : Math.max(0, Math.min(estado.slidesDom.length, Number(indice) || 0));
    const secPrevia = pos > 0 ? (estado.slidesMeta[pos - 1]?.seccionIndex ?? -1) : -1;
    const meta = normalizarDiapositiva(entrada, estado.secciones, secPrevia);
    if (!meta) return -1;

    const { slide, totalPasos, disposers } = construirElementoSlide(meta);

    if (pos >= estado.slidesDom.length) slidesWrap.appendChild(slide);
    else slidesWrap.insertBefore(slide, estado.slidesDom[pos]);

    estado.slidesMeta.splice(pos, 0, meta);
    estado.slidesDom.splice(pos, 0, slide);
    estado.pasosPorSlide.splice(pos, 0, totalPasos);
    estado.disposersPorSlide.splice(pos, 0, disposers);

    if (estado.secciones.length !== prevSecs) actualizarBarraSecciones();
    if (estado.slidesDom.length === 1) {
      estado.indice = 0;
      estado.paso = 0;
    } else if (pos <= estado.indice && indice !== undefined) {
      estado.indice += 1;
    }

    sincronizarVista();
    programarAjuste();
    return pos;
  };

  const eliminarDiapositiva = (indice) => {
    const pos = Number(indice);
    if (!Number.isInteger(pos) || pos < 0 || pos >= estado.slidesDom.length) return false;

    ejecutarDisposers(estado.disposersPorSlide[pos]);
    estado.slidesDom[pos].remove();
    estado.slidesDom.splice(pos, 1);
    estado.slidesMeta.splice(pos, 1);
    estado.pasosPorSlide.splice(pos, 1);
    estado.disposersPorSlide.splice(pos, 1);

    if (estado.slidesDom.length === 0) {
      estado.indice = 0;
      estado.paso = 0;
    } else if (pos < estado.indice) {
      estado.indice -= 1;
    } else if (pos === estado.indice) {
      estado.indice = Math.min(estado.indice, estado.slidesDom.length - 1);
      estado.paso = 0;
    }

    sincronizarVista();
    programarAjuste();
    return true;
  };

  const reemplazarDiapositiva = (indice, nuevaEntrada) => {
    const pos = Number(indice);
    if (!Number.isInteger(pos) || pos < 0 || pos >= estado.slidesDom.length) return false;
    const prevSecs = estado.secciones.length;
    const meta = normalizarDiapositiva(nuevaEntrada, estado.secciones, estado.slidesMeta[pos].seccionIndex);
    if (!meta) return false;

    ejecutarDisposers(estado.disposersPorSlide[pos]);
    const { slide, totalPasos, disposers } = construirElementoSlide(meta);
    estado.slidesDom[pos].replaceWith(slide);
    estado.slidesDom[pos] = slide;
    estado.slidesMeta[pos] = meta;
    estado.pasosPorSlide[pos] = totalPasos;
    estado.disposersPorSlide[pos] = disposers;

    if (estado.secciones.length !== prevSecs) actualizarBarraSecciones();
    if (pos === estado.indice) estado.paso = Math.min(estado.paso, totalPasos - 1);
    sincronizarVista();
    programarAjuste();
    return true;
  };

  const establecerTamano = (nuevos = {}) => {
    if ('ancho' in nuevos) estado.dim.ancho = nuevos.ancho;
    if ('alto' in nuevos) estado.dim.alto = nuevos.alto;
    if ('anchoMin' in nuevos) estado.dim.anchoMin = nuevos.anchoMin;
    if ('anchoMax' in nuevos) estado.dim.anchoMax = nuevos.anchoMax;
    if ('altoMin' in nuevos) estado.dim.altoMin = nuevos.altoMin;
    if ('altoMax' in nuevos) estado.dim.altoMax = nuevos.altoMax;
    if ('relacion' in nuevos) estado.dim.relacion = nuevos.relacion;
    if ('mantenerRelacion' in nuevos) estado.dim.mantenerRelacion = nuevos.mantenerRelacion;
    if ('centrar' in nuevos) estado.dim.centrar = nuevos.centrar;
    aplicarDimensiones();
  };

  aplicarPaleta(tema);
  contenedor.appendChild(caja);

  const listaInicial = [
    ...(Array.isArray(diapositivas) ? diapositivas : []),
    ...(Array.isArray(slides) ? slides : []),
  ];
  establecerDiapositivas(listaInicial, diapositivaInicial);
  aplicarDimensiones();

  let observer = null;
  if (typeof ResizeObserver !== 'undefined') {
    observer = new ResizeObserver(() => programarAjuste());
    if (caja.parentElement) observer.observe(caja.parentElement);
  } else {
    window.addEventListener('resize', programarAjuste);
  }

  return {
    elemento: caja,
    irA,
    siguiente,
    anterior,
    pantallaCompleta,
    agregarDiapositiva,
    eliminarDiapositiva,
    reemplazarDiapositiva,
    establecerDiapositivas,
    establecerTamano,
    ajustarTamano: aplicarDimensiones,
    cambiarTema: (nuevoTema) => aplicarPaleta(nuevoTema),
    obtenerIndice: () => estado.indice,
    obtenerPaso: () => estado.paso,
    totalDiapositivas: () => estado.slidesDom.length,
    destruir: () => {
      if (rafAjuste) cancelAnimationFrame(rafAjuste);
      if (observer) observer.disconnect();
      else window.removeEventListener('resize', programarAjuste);
      document.removeEventListener('fullscreenchange', alCambiarFullscreen);
      estado.disposersPorSlide.forEach(ejecutarDisposers);
      estado.disposersPorSlide = [];
      caja.remove();
    },
  };
});

// Helpers de composición pura en JS
Diapositiva.pausa = PAUSA_MARKER;

Diapositiva.slide = (cfg = {}) => cfg;

Diapositiva.columnas = definirComponente('Diapositiva.columnas', (
  contenedor,
  columnas = [],
  { gap = 16, proporciones = [], alineacion = 'flex-start', formatearTexto = null } = {}
) => {
  const disposers = [];
  const wrap = document.createElement('div');
  wrap.className = 'cb-diapositiva-columnas';
  wrap.style.setProperty('--cb-dp-col-gap', aCss(gap));
  wrap.style.alignItems = alineacion;

  (Array.isArray(columnas) ? columnas : []).forEach((colItems, idx) => {
    const col = document.createElement('div');
    col.className = 'cb-diapositiva-col';
    if (proporciones[idx] !== undefined) {
      const p = proporciones[idx];
      col.style.flex = typeof p === 'number' ? `${p} 1 0%` : `0 1 ${p}`;
    }
    const items = Array.isArray(colItems) ? colItems : [colItems];
    items.forEach((item) => montarElemento(col, item, { formatearTexto, disposers }));
    wrap.appendChild(col);
  });

  contenedor.appendChild(wrap);
  return {
    elemento: wrap,
    destruir: () => {
      ejecutarDisposers(disposers);
      wrap.remove();
    },
  };
});