import { Parrafo } from '../documento/Parrafo.js';
import { Subtitulo } from '../documento/Subtitulo.js';
import { asegurarEstilos, crearFmt, aCss, esContenedor, validarContenedor } from '../utilidades/dom.js';
import { aplicarEstilo } from '../utilidades/estilos.js';

const estilosNotificacion = /*css*/`
.cb-toast-zona {
  position: fixed; z-index: 10050; display: flex; flex-direction: column;
  gap: 10px; padding: 18px; box-sizing: border-box; pointer-events: none; max-width: 100vw;
}
.cb-toast-superior-izquierda { top: 0; left: 0; align-items: flex-start; }
.cb-toast-superior-centro    { top: 0; left: 50%; transform: translateX(-50%); align-items: center; }
.cb-toast-superior-derecha   { top: 0; right: 0; align-items: flex-end; }
.cb-toast-medio-izquierda    { top: 50%; left: 0; transform: translateY(-50%); align-items: flex-start; }
.cb-toast-medio-centro       { top: 50%; left: 50%; transform: translate(-50%, -50%); align-items: center; }
.cb-toast-medio-derecha      { top: 50%; right: 0; transform: translateY(-50%); align-items: flex-end; }
.cb-toast-inferior-izquierda { bottom: 0; left: 0; align-items: flex-start; }
.cb-toast-inferior-centro    { bottom: 0; left: 50%; transform: translateX(-50%); align-items: center; }
.cb-toast-inferior-derecha   { bottom: 0; right: 0; align-items: flex-end; }
.cb-toast-item {
  pointer-events: auto; box-sizing: border-box; opacity: 0; transform: translateY(-6px);
  transition: opacity 0.18s ease, transform 0.18s ease; cursor: pointer;
  display: flex; flex-direction: column; justify-content: center; gap: 4px;
}
.cb-toast-item.visible { opacity: 1; transform: translateY(0); }
.cb-toast-item p, .cb-toast-item .cb-parrafo,
.cb-toast-item h2, .cb-toast-item h3, .cb-toast-item .cb-subtitulo { margin: 0 !important; padding: 0 !important; }
`;

const POSICIONES_VALIDAS = new Set([
  'superior-izquierda', 'superior-centro', 'superior-derecha',
  'medio-izquierda', 'medio-centro', 'medio-derecha',
  'inferior-izquierda', 'inferior-centro', 'inferior-derecha',
]);

function obtenerZona(contenedor, posicion) {
  const claseZona = `cb-toast-${posicion}`;
  let zona = contenedor.querySelector(`.cb-toast-zona.${claseZona}`);
  if (!zona) {
    zona = document.createElement('div');
    zona.className = `cb-toast-zona ${claseZona}`;
    contenedor.appendChild(zona);
  }
  return zona;
}

export function notificacionPush(contenedorOCfg, opcionesArg) {
  const esCont = esContenedor(contenedorOCfg);
  const contenedor = esCont ? contenedorOCfg : (typeof document !== 'undefined' ? document.body : null);
  const {
    texto = '',
    subtitulo = '',
    fondo,
    color = '#1e293b',
    colorTexto = '#ffffff',
    borde = '#0f172a',
    anchoBorde = '3px',
    estiloBorde = 'solid',
    radio = '0px',
    sombra = true,
    ancho = 'auto',
    anchoMinimo = '220px',
    anchoMaximo = '360px',
    alto = 'auto',
    relleno = '12px 16px',
    posicion = 'superior-derecha',
    duracion = 3500,
    tipoTexto = 'parrafo',
    renderTexto = null,
    renderSubtitulo = null,
    formatearTexto = null,
    ...estilosExtra
  } = (esCont ? opcionesArg : contenedorOCfg) || {};

  if (!validarContenedor(contenedor, 'notificacionPush')) return null;

  asegurarEstilos('toast', estilosNotificacion);
  const fmt = crearFmt(formatearTexto);
  const posFinal = POSICIONES_VALIDAS.has(posicion) ? posicion : 'superior-derecha';
  const zona = obtenerZona(contenedor, posFinal);

  const item = document.createElement('div');
  item.className = 'cb-toast-item';
  item.setAttribute('role', 'status');
  item.setAttribute('aria-live', 'polite');

  item.style.minWidth = aCss(anchoMinimo);
  item.style.maxWidth = aCss(anchoMaximo);

  aplicarEstilo(item, {
    fondo: fondo ?? color,
    color: colorTexto,
    borde,
    anchoBorde,
    estiloBorde,
    radio,
    sombra,
    ancho,
    alto,
    relleno,
    ...estilosExtra,
  });

  if (subtitulo) {
    if (typeof renderSubtitulo === 'function') {
      renderSubtitulo(item, subtitulo, fmt);
    } else {
      Subtitulo(item, { texto: subtitulo, color: colorTexto, tamanio: 6, formatearTexto });
    }
  }

  if (typeof texto === 'function' && !texto._cbComponente) {
    texto(item, fmt);
  } else if (typeof renderTexto === 'function') {
    renderTexto(item, texto, fmt);
  } else if (tipoTexto === 'subtitulo') {
    Subtitulo(item, { texto, color: colorTexto, tamanio: 6, formatearTexto });
  } else {
    Parrafo(item, texto, {
      tamanio: 13,
      color: colorTexto,
      fondo: 'transparent',
      anchoBorde: '0px',
      relleno: '0px',
      formatearTexto,
    });
  }

  zona.appendChild(item);
  requestAnimationFrame(() => item.classList.add('visible'));

  let cerrado = false;
  const cerrar = () => {
    if (cerrado) return;
    cerrado = true;
    item.classList.remove('visible');
    setTimeout(() => item.remove(), 200);
  };

  item.addEventListener('click', cerrar);
  if (duracion > 0) setTimeout(cerrar, duracion);

  return { elemento: item, cerrar };
}

export const Toast = notificacionPush;