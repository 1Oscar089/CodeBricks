const estilosBoton = /*css*/`
.cb-boton {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  box-sizing: border-box;
  border-radius: 0;
  border-style: solid;
  font-family: inherit;
  font-weight: bold;
  cursor: pointer;
  transition: transform 0.08s ease, opacity 0.15s ease, filter 0.15s ease;
  user-select: none;
}

.cb-boton:hover:not(:disabled) {
  filter: brightness(1.08);
}

.cb-boton:active:not(:disabled) {
  transform: translateY(1px);
}

.cb-boton:disabled {
  opacity: 0.55;
  cursor: not-allowed;
  filter: grayscale(0.3);
}
`;

const PREFIJO_STORAGE = 'cb_boton_';

function asegurarEstilosBoton() {
  if (typeof document === 'undefined') return;
  if (document.querySelector('style[data-cb-boton]')) return;

  const style = document.createElement('style');
  style.setAttribute('data-cb-boton', 'true');
  style.textContent = estilosBoton;
  document.head.appendChild(style);
}

function normalizarMedida(valor, porDefecto) {
  if (valor === undefined || valor === null || valor === '') return porDefecto;
  return typeof valor === 'number' ? `${valor}px` : String(valor);
}

function obtenerClaveStorage(contenedor, id) {
  if (!id) return null;
  const lienzo = contenedor?.closest?.('.lienzo');
  const lienzoId = lienzo?.dataset?.lienzoId || 'global';
  return `${PREFIJO_STORAGE}${lienzoId}_${id}`;
}

function leerEstado(clave) {
  if (!clave || typeof window === 'undefined' || !window.localStorage) return null;
  try {
    const raw = window.localStorage.getItem(clave);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function guardarEstado(clave, estado) {
  if (!clave || typeof window === 'undefined' || !window.localStorage) return;
  try {
    window.localStorage.setItem(clave, JSON.stringify(estado));
  } catch {
    // Evita errores si localStorage está lleno o bloqueado
  }
}

function eliminarEstado(clave) {
  if (!clave || typeof window === 'undefined' || !window.localStorage) return;
  try {
    window.localStorage.removeItem(clave);
  } catch {
    // Sin acción si localStorage no está disponible
  }
}

/**
 * Crea un botón retro/cuadrado reutilizable con soporte opcional de persistencia en localStorage.
 *
 * @param {HTMLElement} contenedor - Elemento donde se insertará el botón.
 * @param {Object} [opciones]
 * @param {string|null} [opciones.id=null] - ID único del botón dentro del Lienzo para guardar su estado en localStorage.
 * @param {string} [opciones.texto='Botón'] - Texto del botón (acepta HTML / formatearTexto).
 * @param {string} [opciones.color='#1e293b'] - Color de fondo del botón.
 * @param {string} [opciones.colorTexto='#ffffff'] - Color del texto.
 * @param {string} [opciones.borde='#0f172a'] - Color del borde.
 * @param {number|string} [opciones.anchoBorde='2px'] - Grosor del borde.
 * @param {number|string} [opciones.ancho='auto'] - Ancho (ej. 140, '100%', 'auto').
 * @param {number|string} [opciones.alto='auto'] - Alto (ej. 38, '42px', 'auto').
 * @param {string} [opciones.relleno='8px 14px'] - Padding interno.
 * @param {number|string} [opciones.tamanioFuente='14px'] - Tamaño de fuente.
 * @param {string} [opciones.tipo='button'] - Atributo type ('button' | 'submit' | 'reset').
 * @param {boolean} [opciones.deshabilitado=false] - Estado inicial disabled.
 * @param {boolean} [opciones.deshabilitarAlCompletar=false] - Si true, se deshabilita y guarda su estado al terminar la acción.
 * @param {(event: MouseEvent, api: Object) => any} [opciones.accion] - Función principal al hacer clic.
 * @param {(resultado: any, event: MouseEvent, api: Object) => void} [opciones.alCompletar] - Se ejecuta al completar `accion`.
 */
export function Boton(
  contenedor,
  {
    id = null,
    texto = 'Botón',
    color = '#1e293b',
    colorTexto = '#ffffff',
    borde = '#0f172a',
    anchoBorde = '2px',
    ancho = 'auto',
    alto = 'auto',
    relleno = '8px 14px',
    tamanioFuente = '14px',
    tipo = 'button',
    deshabilitado = false,
    deshabilitarAlCompletar = false,
    accion = null,
    alCompletar = null,
  } = {}
) {
  if (!contenedor) return;

  asegurarEstilosBoton();

  const claveStorage = obtenerClaveStorage(contenedor, id);
  const estadoGuardado = leerEstado(claveStorage);

  const estado = {
    texto: estadoGuardado?.texto ?? texto,
    color: estadoGuardado?.color ?? color,
    colorTexto: estadoGuardado?.colorTexto ?? colorTexto,
    deshabilitado: estadoGuardado?.deshabilitado ?? Boolean(deshabilitado),
  };

  const persistir = () => {
    if (claveStorage) {
      guardarEstado(claveStorage, estado);
    }
  };

  const btn = document.createElement('button');
  btn.type = tipo;
  btn.className = 'cb-boton';
  btn.innerHTML = estado.texto;
  btn.disabled = estado.deshabilitado;
  if (id) btn.dataset.botonId = id;

  Object.assign(btn.style, {
    backgroundColor: estado.color,
    color: estado.colorTexto,
    borderColor: borde,
    borderWidth: normalizarMedida(anchoBorde, '2px'),
    width: normalizarMedida(ancho, 'auto'),
    height: normalizarMedida(alto, 'auto'),
    padding: relleno,
    fontSize: normalizarMedida(tamanioFuente, '14px'),
  });

  const api = {
    elemento: btn,
    establecerTexto: (nuevoTexto) => {
      estado.texto = nuevoTexto;
      btn.innerHTML = nuevoTexto;
      persistir();
    },
    establecerColor: (nuevoColor, nuevoColorTexto = null) => {
      estado.color = nuevoColor;
      btn.style.backgroundColor = nuevoColor;
      if (nuevoColorTexto) {
        estado.colorTexto = nuevoColorTexto;
        btn.style.color = nuevoColorTexto;
      }
      persistir();
    },
    deshabilitar: () => {
      estado.deshabilitado = true;
      btn.disabled = true;
      persistir();
    },
    habilitar: () => {
      estado.deshabilitado = false;
      btn.disabled = false;
      persistir();
    },
    estaDeshabilitado: () => btn.disabled,
    reiniciarEstado: () => {
      eliminarEstado(claveStorage);
      estado.texto = texto;
      estado.color = color;
      estado.colorTexto = colorTexto;
      estado.deshabilitado = Boolean(deshabilitado);
      btn.innerHTML = estado.texto;
      btn.style.backgroundColor = estado.color;
      btn.style.color = estado.colorTexto;
      btn.disabled = estado.deshabilitado;
    },
    destruir: () => btn.remove(),
  };

  btn.addEventListener('click', async (event) => {
    if (btn.disabled) return;
    if (typeof accion !== 'function') return;

    const resultado = await accion(event, api);

    if (typeof alCompletar === 'function') {
      alCompletar(resultado, event, api);
    }

    if (deshabilitarAlCompletar) {
      estado.deshabilitado = true;
      btn.disabled = true;
      persistir();
    }
  });

  contenedor.appendChild(btn);
  return api;
}