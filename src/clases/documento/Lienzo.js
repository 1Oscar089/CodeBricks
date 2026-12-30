const estilos = /*css*/`
/*Lienzo*/
.lienzo{
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  background-color: oklch(0.955 0.025 85);
  margin: 5px 10px;
  padding: 10px 10px;
  position: relative;
  box-sizing: border-box;
}
@media (min-width: 1024px){
  .lienzo{
    margin: 5px 200px;
    padding: 10px 20px;
  }
}

/* Estados del Lienzo */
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

.lienzo.cb-estado-bloqueada > .cb-lienzo-candado {
  display: flex;
}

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

// Registro interno para poder modificar el estado desde cualquier lugar
const instanciasLienzo = new Map();

const SVG_CANDADO = /*html*/`
<svg width="96" height="96" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
  <path d="M7 11V7C7 4.23858 9.23858 2 12 2C14.7614 2 17 4.23858 17 7V11" stroke="#1e293b" stroke-width="2.2" stroke-linecap="square"/>
  <rect x="4" y="11" width="16" height="11" fill="#e2e8f0" stroke="#1e293b" stroke-width="2.2"/>
  <rect x="10.75" y="15" width="2.5" height="3.5" fill="#1e293b"/>
</svg>
`;

function normalizarPuntaje(valor) {
  const num = Number(valor);
  if (!Number.isFinite(num)) return 0;
  return Number(num.toFixed(2));
}

function formatearPuntaje(valor) {
  return normalizarPuntaje(valor).toFixed(2);
}

function leerPuntajeGuardado(clave) {
  if (typeof window === 'undefined' || !window.localStorage) return 0;
  try {
    const guardado = window.localStorage.getItem(clave);
    return guardado !== null ? normalizarPuntaje(guardado) : 0;
  } catch {
    return 0;
  }
}

function guardarPuntaje(clave, valor) {
  if (typeof window === 'undefined' || !window.localStorage) return;
  try {
    window.localStorage.setItem(clave, formatearPuntaje(valor));
  } catch {}
}

function eliminarClaveStorage(clave) {
  if (typeof window === 'undefined' || !window.localStorage) return;
  try {
    window.localStorage.removeItem(clave);
  } catch {}
}

function leerEstadoGuardado(clave, estadoPorDefecto) {
  if (typeof window === 'undefined' || !window.localStorage) return estadoPorDefecto;
  try {
    const guardado = window.localStorage.getItem(clave);
    return ESTADOS_VALIDOS.has(guardado) ? guardado : estadoPorDefecto;
  } catch {
    return estadoPorDefecto;
  }
}

function guardarEstado(clave, estado) {
  if (typeof window === 'undefined' || !window.localStorage) return;
  try {
    window.localStorage.setItem(clave, estado);
  } catch {}
}

function asegurarEstilosLienzo() {
  if (typeof document === 'undefined') return;
  if (document.querySelector('style[data-cb-lienzo]')) return;

  const style = document.createElement('style');
  style.className = 'estilos';
  style.setAttribute('data-cb-lienzo', 'true');
  style.textContent = estilos;
  document.head.appendChild(style);
}

/**
 * Permite cambiar el estado de un Lienzo desde cualquier lugar del documento o función,
 * incluso sin tener la referencia a `lienzoActual`.
 * @param {'activa'|'inactiva'|'bloqueada'} nuevoEstado
 * @param {string|null} [id=null] - ID del lienzo. Si se omite, modifica el primero/activo.
 */
export function cambiarEstadoLienzo(nuevoEstado, id = null) {
  const instancia = id
    ? instanciasLienzo.get(id)
    : instanciasLienzo.values().next().value;

  if (!instancia) return null;
  return instancia.establecerEstado(nuevoEstado);
}

export function Lienzo({
  contenedor = typeof document !== 'undefined' ? document.querySelector('main') : null,
  tipo = 'clase',
  id = null,
  estado = 'activa',
  permitirMultiples = false,
} = {}) {
  if (!contenedor || !TIPOS_VALIDOS.has(tipo)) return;
  if (!permitirMultiples && Lienzo.ejecutado) return;

  Lienzo.ejecutado = true;
  asegurarEstilosLienzo();

  const idFinal = id ?? 'u1-c1-l1';
  const claveStorage = `${PREFIJO_STORAGE}${idFinal}`;
  const claveEstado = `${PREFIJO_ESTADO}${idFinal}`;

  const div = document.createElement('div');
  div.className = 'lienzo';
  div.dataset.lienzoId = idFinal;
  div.dataset.lienzoTipo = tipo;

  // Bloque del candado (solo visible cuando estado === 'bloqueada')
  const divCandado = document.createElement('div');
  divCandado.className = 'cb-lienzo-candado';
  divCandado.innerHTML = `
    ${SVG_CANDADO}
    <div class="cb-lienzo-candado-texto">Documento bloqueado</div>
  `;
  div.appendChild(divCandado);

  contenedor.appendChild(div);

  // Carga el puntaje y estado guardados de ESTE documento
  let puntajeActual = leerPuntajeGuardado(claveStorage);
  const estadoInicialValido = ESTADOS_VALIDOS.has(estado) ? estado : 'activa';
  let estadoActual = leerEstadoGuardado(claveEstado, estadoInicialValido);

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
    const valorFormateado = formatearPuntaje(puntajeActual);
    listenersPuntaje.forEach((fn) => fn(valorFormateado, puntajeActual));
  };

  const notificarEstado = () => {
    listenersEstado.forEach((fn) => fn(estadoActual));
  };

  const instancia = {
    contenedor: div,
    tipo,
    id: idFinal,
    obtenerEstado: () => estadoActual,
    establecerEstado: (nuevoEstado) => {
      if (!ESTADOS_VALIDOS.has(nuevoEstado)) return estadoActual;
      estadoActual = nuevoEstado;
      aplicarEstadoDOM(estadoActual);
      guardarEstado(claveEstado, estadoActual);
      notificarEstado();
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
      guardarPuntaje(claveStorage, puntajeActual);
      notificarPuntaje();
      return puntajeActual;
    },
    establecerPuntaje: (puntos = 0) => {
      puntajeActual = normalizarPuntaje(puntos);
      guardarPuntaje(claveStorage, puntajeActual);
      notificarPuntaje();
      return puntajeActual;
    },
    reiniciarPuntaje: () => {
      puntajeActual = 0;
      eliminarClaveStorage(claveStorage);
      notificarPuntaje();
      return puntajeActual;
    },
    onPuntajeChange: (fn) => {
      if (typeof fn === 'function') listenersPuntaje.add(fn);
      return () => listenersPuntaje.delete(fn);
    },
    destruir: () => {
      listenersPuntaje.clear();
      listenersEstado.clear();
      instanciasLienzo.delete(idFinal);
      div.remove();
      if (!document.querySelector('.lienzo')) {
        Lienzo.ejecutado = false;
      }
    },
  };

  instanciasLienzo.set(idFinal, instancia);
  return instancia;
}