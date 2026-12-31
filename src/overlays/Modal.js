import { Boton } from '../ui/Boton.js';
import { asegurarEstilos, crearFmt, aCss, esContenedor, validarContenedor, montarHijos } from '../utilidades/dom.js';
import { aplicarEstilo } from '../utilidades/estilos.js';

const estilosModal = /*css*/`
.cb-modal-backdrop {
  position: fixed; inset: 0; z-index: 10040; display: flex; align-items: center;
  justify-content: center; padding: 20px; box-sizing: border-box;
  background-color: rgba(15, 23, 42, 0.55); overflow-y: auto;
}
.cb-modal-backdrop.oculto { display: none; }
.cb-modal-caja { position: relative; display: flex; flex-direction: column; box-sizing: border-box; max-width: 100%; max-height: calc(100vh - 40px); margin: auto; }
.cb-modal-contenido { width: 100%; height: 100%; overflow-y: auto; box-sizing: border-box; display: flex; flex-direction: column; gap: 12px; }
.cb-modal-cerrar-wrap { position: absolute; z-index: 5; }
.cb-modal-cerrar-wrap.superior-derecha   { top: var(--cb-m-off, 10px); right: var(--cb-m-off, 10px); }
.cb-modal-cerrar-wrap.superior-izquierda { top: var(--cb-m-off, 10px); left: var(--cb-m-off, 10px); }
.cb-modal-cerrar-wrap.inferior-derecha   { bottom: var(--cb-m-off, 10px); right: var(--cb-m-off, 10px); }
.cb-modal-cerrar-wrap.inferior-izquierda { bottom: var(--cb-m-off, 10px); left: var(--cb-m-off, 10px); }
@media (max-width: 480px) {
  .cb-modal-backdrop { padding: 12px; }
  .cb-modal-caja { width: 100% !important; padding: 18px !important; }
}
`;

const ESQUINAS_VALIDAS = new Set([
  'superior-derecha', 'superior-izquierda', 'inferior-derecha', 'inferior-izquierda',
]);

export function Modal(contenedorOCfg, opcionesArg) {
  const esCont = esContenedor(contenedorOCfg);
  const contenedor = esCont ? contenedorOCfg : (typeof document !== 'undefined' ? document.body : null);
  const {
    ancho = '480px',
    alto = 'auto',
    fondo,
    color = '#fffdf7',
    borde = '#1e293b',
    anchoBorde = '3px',
    estiloBorde = 'solid',
    radio = '0px',
    relleno = '24px',
    gap = 12,
    sombra = true,
    fondoBackdrop = 'rgba(15, 23, 42, 0.55)',
    mostrarCerrar = true,
    posicionCerrar = 'superior-derecha',
    cerrarFuera = false,
    offsetCerrar = null,
    cerrarAlFondo = true,
    cerrarConEscape = true,
    destruirAlCerrar = false,
    abierto = true,
    estilosBotonCerrar = {},
    renderBoton = null,
    contenido = null,
    renderContenido = null,
    formatearTexto = null,
    alAbrir = null,
    alCerrar = null,
    ...estilosExtra
  } = (esCont ? opcionesArg : contenedorOCfg) || {};

  if (!validarContenedor(contenedor, 'Modal')) return null;

  asegurarEstilos('modal', estilosModal);
  const fmt = crearFmt(formatearTexto);
  const crearBoton = typeof renderBoton === 'function' ? renderBoton : Boton;

  const backdrop = document.createElement('div');
  backdrop.className = 'cb-modal-backdrop';
  backdrop.style.backgroundColor = fondoBackdrop;
  backdrop.setAttribute('role', 'dialog');
  backdrop.setAttribute('aria-modal', 'true');

  const caja = document.createElement('div');
  caja.className = 'cb-modal-caja';

  aplicarEstilo(caja, {
    ancho,
    alto,
    fondo: fondo ?? color,
    borde,
    anchoBorde,
    estiloBorde,
    radio,
    relleno,
    sombra: sombra === true ? `6px 6px 0 ${borde}` : sombra,
    ...estilosExtra,
  });

  const contenidoEl = document.createElement('div');
  contenidoEl.className = 'cb-modal-contenido';
  contenidoEl.style.gap = aCss(gap);
  caja.appendChild(contenidoEl);

  let estaAbierto = Boolean(abierto);
  let destruido = false;

  const onKeyDown = (ev) => {
    if (estaAbierto && cerrarConEscape && ev.key === 'Escape') api.cerrar();
  };

  const api = {
    elemento: backdrop,
    caja,
    contenido: contenidoEl,
    abrir: () => {
      if (destruido) return;
      estaAbierto = true;
      backdrop.classList.remove('oculto');
      if (!backdrop.isConnected) contenedor.appendChild(backdrop);
      if (cerrarConEscape) document.addEventListener('keydown', onKeyDown);
      if (typeof alAbrir === 'function') alAbrir(api);
    },
    cerrar: () => {
      if (destruido || !estaAbierto) return;
      estaAbierto = false;
      document.removeEventListener('keydown', onKeyDown);
      if (destruirAlCerrar) api.destruir();
      else backdrop.classList.add('oculto');
      if (typeof alCerrar === 'function') alCerrar(api);
    },
    destruir: () => {
      if (destruido) return;
      destruido = true;
      estaAbierto = false;
      document.removeEventListener('keydown', onKeyDown);
      backdrop.remove();
    },
    estaAbierto: () => estaAbierto,
  };

  if (mostrarCerrar) {
    const esquina = ESQUINAS_VALIDAS.has(posicionCerrar) ? posicionCerrar : 'superior-derecha';
    const wrapCerrar = document.createElement('div');
    wrapCerrar.className = `cb-modal-cerrar-wrap ${esquina}`;
    wrapCerrar.style.setProperty('--cb-m-off', aCss(offsetCerrar ?? (cerrarFuera ? '-14px' : '10px')));

    crearBoton(wrapCerrar, {
      texto: 'X',
      ancho: 30,
      alto: 30,
      relleno: '0',
      tamanio: 13,
      fondo: '#ef4444',
      colorTexto: '#ffffff',
      borde,
      anchoBorde: '2px',
      ariaLabel: 'Cerrar modal',
      formatearTexto,
      estados: { hover: { fondo: '#dc2626' } },
      ...estilosBotonCerrar,
      accion: () => api.cerrar(),
    });
    caja.appendChild(wrapCerrar);
  }

  backdrop.addEventListener('click', (ev) => {
    if (cerrarAlFondo && ev.target === backdrop) api.cerrar();
  });

  backdrop.appendChild(caja);
  contenedor.appendChild(backdrop);

  if (typeof contenido === 'function') contenido(contenidoEl, api, fmt);
  else if (contenido) montarHijos(contenidoEl, contenido);
  if (typeof renderContenido === 'function') renderContenido(contenidoEl, api, fmt);

  if (estaAbierto && cerrarConEscape) document.addEventListener('keydown', onKeyDown);
  else if (!estaAbierto) backdrop.classList.add('oculto');

  return api;
}