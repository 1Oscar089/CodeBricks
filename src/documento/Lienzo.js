import { asegurarEstilos, crearFmt, montarHijos } from '../utilidades/dom.js';
import { aplicarEstilo } from '../utilidades/estilos.js';

const estilos = /*css*/`
.lienzo {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  background-color: var(--cb-fondo, oklch(0.955 0.025 85));
  margin: 5px 10px;
  padding: 10px 10px;
  position: relative;
  box-sizing: border-box;
}
@media (min-width: 1024px) {
  .lienzo {
    margin: 5px 200px;
    padding: 10px 20px;
  }
}
.lienzo.cb-estado-inactiva {
  pointer-events: none;
  user-select: none;
  opacity: 0.72;
  filter: grayscale(0.25);
}
.lienzo.cb-estado-bloqueada {
  justify-content: center;
  align-items: center;
  min-height: 260px;
}
.lienzo.cb-estado-bloqueada > *:not(.cb-lienzo-candado) {
  display: none !important;
}
.cb-lienzo-candado {
  display: none;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 12px;
  width: 100%;
  padding: 36px 20px;
  box-sizing: border-box;
  color: #1e293b;
  text-align: center;
  user-select: none;
}
.lienzo.cb-estado-bloqueada > .cb-lienzo-candado { display: flex; }
.cb-lienzo-candado-texto {
  font-size: 16px;
  font-weight: bold;
  letter-spacing: 0.5px;
  text-transform: uppercase;
}
`;

const TIPOS_VALIDOS = new Set(['clase', 'tarea', 'examen']);
const ESTADOS_VALIDOS = new Set(['activa', 'inactiva', 'bloqueada']);
const PREFIJO_STORAGE = 'cb_puntaje_';
const PREFIJO_ESTADO = 'cb_estado_';

const instanciasLienzo = new Map();
const lienzoPorNodo = new WeakMap();

const SVG_CANDADO = /*html*/`
<svg width="96" height="96" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
  <path d="M7 11V7C7 4.23858 9.23858 2 12 2C14.7614 2 17 4.23858 17 7V11" stroke="#1e293b" stroke-width="2.2" stroke-linecap="square"/>
  <rect x="4" y="11" width="16" height="11" fill="#e2e8f0" stroke="#1e293b" stroke-width="2.2"/>
  <rect x="10.75" y="15" width="2.5" height="3.5" fill="#1e293b"/>
</svg>
`;

const normalizarPuntaje = (v) => (Number.isFinite(Number(v)) ? Number(Number(v).toFixed(2)) : 0);
const formatearPuntaje = (v) => normalizarPuntaje(v).toFixed(2);

function leerStorage(clave, fallback) {
  if (typeof window === 'undefined' || !window.localStorage) return fallback;
  try {
    const val = window.localStorage.getItem(clave);
    return val !== null ? val : fallback;
  } catch { return fallback; }
}

function guardarStorage(clave, valor) {
  if (typeof window === 'undefined' || !window.localStorage) return;
  try { window.localStorage.setItem(clave, String(valor)); } catch { /* ignorar */ }
}

export function obtenerLienzo(nodo) {
  if (!nodo?.closest) return null;
  const el = nodo.closest('.lienzo');
  return el ? lienzoPorNodo.get(el) || null : null;
}

export function cambiarEstadoLienzo(nuevoEstado, id = null) {
  const instancia = id ? instanciasLienzo.get(id) : instanciasLienzo.values().next().value;
  return instancia ? instancia.establecerEstado(nuevoEstado) : null;
}

export function Lienzo({
  contenedor = typeof document !== 'undefined' ? (document.querySelector('main') || document.body) : null,
  tipo = 'clase',
  id = null,
  estado = 'activa',
  textoBloqueado = 'Documento bloqueado',
  formatearTexto = null,
  permitirMultiples = false,
  contenido = null,
  ...estilosExtra
} = {}) {
  if (!contenedor || !TIPOS_VALIDOS.has(tipo)) return null;
  const idFinal = id ?? 'u1-c1-l1';
  if (!permitirMultiples && instanciasLienzo.has(idFinal)) return instanciasLienzo.get(idFinal);

  asegurarEstilos('lienzo', estilos);
  const fmt = crearFmt(formatearTexto);

  const claveStorage = `${PREFIJO_STORAGE}${idFinal}`;
  const claveEstado = `${PREFIJO_ESTADO}${idFinal}`;

  const div = document.createElement('div');
  div.className = 'lienzo';
  div.dataset.lienzoId = idFinal;
  div.dataset.lienzoTipo = tipo;
  aplicarEstilo(div, estilosExtra);

  const divCandado = document.createElement('div');
  divCandado.className = 'cb-lienzo-candado';
  divCandado.innerHTML = `${SVG_CANDADO}<div class="cb-lienzo-candado-texto">${fmt(textoBloqueado)}</div>`;
  div.appendChild(divCandado);

  contenedor.appendChild(div);

  let puntajeActual = normalizarPuntaje(leerStorage(claveStorage, 0));
  const estadoInicial = ESTADOS_VALIDOS.has(estado) ? estado : 'activa';
  const estadoGuardado = leerStorage(claveEstado, estadoInicial);
  let estadoActual = ESTADOS_VALIDOS.has(estadoGuardado) ? estadoGuardado : estadoInicial;

  const listenersPuntaje = new Set();
  const listenersEstado = new Set();

  const aplicarEstadoDOM = (valorEstado) => {
    div.classList.remove('cb-estado-activa', 'cb-estado-inactiva', 'cb-estado-bloqueada');
    div.classList.add(`cb-estado-${valorEstado}`);
    div.dataset.lienzoEstado = valorEstado;
    div.setAttribute('aria-disabled', valorEstado === 'inactiva' ? 'true' : 'false');
  };

  aplicarEstadoDOM(estadoActual);

  const notificarPuntaje = () => {
    const fmtScore = formatearPuntaje(puntajeActual);
    listenersPuntaje.forEach((fn) => fn(fmtScore, puntajeActual));
  };

  const instancia = {
    elemento: div,
    contenedor: div,
    tipo,
    id: idFinal,
    obtenerEstado: () => estadoActual,
    establecerEstado: (nuevoEstado) => {
      if (!ESTADOS_VALIDOS.has(nuevoEstado)) return estadoActual;
      estadoActual = nuevoEstado;
      aplicarEstadoDOM(estadoActual);
      guardarStorage(claveEstado, estadoActual);
      listenersEstado.forEach((fn) => fn(estadoActual));
      return estadoActual;
    },
    onEstadoChange: (fn) => {
      if (typeof fn === 'function') listenersEstado.add(fn);
      return () => listenersEstado.delete(fn);
    },
    obtenerPuntaje: () => normalizarPuntaje(puntajeActual),
    obtenerPuntajeFormateado: () => formatearPuntaje(puntajeActual),
    sumarPuntaje: (puntos = 5) => {
      puntajeActual = normalizarPuntaje(puntajeActual + (Number(puntos) || 0));
      guardarStorage(claveStorage, formatearPuntaje(puntajeActual));
      notificarPuntaje();
      return puntajeActual;
    },
    establecerPuntaje: (puntos = 0) => {
      puntajeActual = normalizarPuntaje(puntos);
      guardarStorage(claveStorage, formatearPuntaje(puntajeActual));
      notificarPuntaje();
      return puntajeActual;
    },
    reiniciarPuntaje: () => {
      puntajeActual = 0;
      try { window.localStorage.removeItem(claveStorage); } catch { /* ignorar */ }
      notificarPuntaje();
      return puntajeActual;
    },
    onPuntajeChange: (fn) => {
      if (typeof fn === 'function') listenersPuntaje.add(fn);
      return () => listenersPuntaje.delete(fn);
    },
    agregar: (...nodos) => montarHijos(div, nodos),
    destruir: () => {
      listenersPuntaje.clear();
      listenersEstado.clear();
      instanciasLienzo.delete(idFinal);
      lienzoPorNodo.delete(div);
      div.remove();
    },
  };

  instanciasLienzo.set(idFinal, instancia);
  lienzoPorNodo.set(div, instancia);

  if (contenido) montarHijos(div, contenido);
  return instancia;
}