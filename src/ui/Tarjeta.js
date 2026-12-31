import { asegurarEstilos, aCss, definirComponente, montarHijos } from '../utilidades/dom.js';
import { aplicarEstilo } from '../utilidades/estilos.js';
import { obtenerSesionActual } from '../firebase/sesion.js';

const estilosTarjeta = /*css*/`
.cb-tarjeta {
  display: flex;
  flex-direction: column;
  box-sizing: border-box;
  width: 100%;
  min-width: 0;
  text-decoration: none;
  color: inherit;
  box-shadow: var(--cb-tarjeta-sombra, 4px 4px 0 #1e293b);
  transition: transform 0.12s ease, box-shadow 0.12s ease, background-color 0.12s ease, border-color 0.12s ease;
}
.cb-tarjeta.cb-tarjeta-interactiva {
  cursor: pointer;
}
.cb-tarjeta.cb-tarjeta-animada:hover {
  transform: translate(-2px, -2px);
  box-shadow: var(--cb-tarjeta-sombra-hover, var(--cb-tarjeta-sombra, 6px 6px 0 #1e293b));
}
.cb-tarjeta.cb-tarjeta-animada:active {
  transform: translate(0, 0);
}
.cb-tarjeta-grid { display: grid; width: 100%; box-sizing: border-box; }
@media (max-width: 768px) {
  .cb-tarjeta-grid {
    grid-template-columns: repeat(var(--cb-cols-movil, 1), minmax(0, 1fr)) !important;
  }
}
`;

export const Tarjeta = definirComponente('Tarjeta', (
  contenedor,
  {
    ruta = '',
    nuevaPestana = false,
    interactiva = undefined,
    animarHover = undefined,
    fondo = '#fffdf7',
    color = '#1e293b',
    borde = '#1e293b',
    anchoBorde = '2px',
    estiloBorde = 'solid',
    radio = '0px',
    relleno = '20px',
    gap = 12,
    alineacion = 'flex-start',
    sombra = '4px 4px 0 #1e293b',
    sombraHover = '6px 6px 0 #1e293b',
    clase = '',
    roles = null,
    rolActual = undefined,
    contenido = null,
    renderContenido = null,
    accion = null,
    ...estilosExtra
  } = {}
) => {
  const rolEfectivo = rolActual !== undefined ? rolActual : (obtenerSesionActual()?.rol || '');

  if (roles !== null && roles !== undefined) {
    const permitidos = Array.isArray(roles) ? roles : [roles];
    if (permitidos.length > 0 && !permitidos.includes(rolEfectivo)) return null;
  }

  asegurarEstilos('tarjeta', estilosTarjeta);

  const esEnlace = Boolean(ruta);
  const esInteractiva = interactiva !== undefined ? Boolean(interactiva) : Boolean(esEnlace || accion);
  const tieneAnimacion = animarHover !== undefined ? Boolean(animarHover) : esInteractiva;

  const el = document.createElement(esEnlace ? 'a' : 'div');
  el.className = `cb-tarjeta ${esInteractiva ? 'cb-tarjeta-interactiva' : ''} ${tieneAnimacion ? 'cb-tarjeta-animada' : ''} ${clase}`.trim();

  if (esEnlace) {
    el.href = ruta;
    if (nuevaPestana) { el.target = '_blank'; el.rel = 'noopener noreferrer'; }
  } else if (esInteractiva) {
    el.setAttribute('role', 'button');
    el.tabIndex = 0;
  }

  Object.assign(el.style, {
    backgroundColor: fondo,
    color,
    border: `${aCss(anchoBorde)} ${estiloBorde} ${borde}`,
    borderRadius: aCss(radio),
    padding: relleno,
    gap: aCss(gap),
    alignItems: alineacion,
  });
  el.style.setProperty('--cb-tarjeta-sombra', sombra === false ? 'none' : sombra);
  if (sombraHover && sombraHover !== false) {
    el.style.setProperty('--cb-tarjeta-sombra-hover', sombraHover);
  }
  aplicarEstilo(el, estilosExtra);

  const api = {
    elemento: el,
    agregar: (...nodos) => montarHijos(el, nodos),
    limpiar: () => { el.innerHTML = ''; },
  };

  if (typeof accion === 'function') el.addEventListener('click', (ev) => accion(ev, api));
  if (!esEnlace && esInteractiva) {
    el.addEventListener('keydown', (ev) => {
      if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); el.click(); }
    });
  }

  if (contenido) montarHijos(el, contenido);
  if (typeof renderContenido === 'function') renderContenido(el);

  contenedor.appendChild(el);
  return api;
});

export const GrupoTarjetas = definirComponente('GrupoTarjetas', (
  contenedor,
  {
    columnas = 3,
    columnasMovil = 1,
    gap = 16,
    clase = '',
    contenido = null,
    ...estilosExtra
  } = {}
) => {
  asegurarEstilos('tarjeta', estilosTarjeta);

  const grid = document.createElement('div');
  grid.className = `cb-tarjeta-grid ${clase}`.trim();
  Object.assign(grid.style, {
    gridTemplateColumns: `repeat(${columnas}, minmax(0, 1fr))`,
    gap: aCss(gap),
  });
  grid.style.setProperty('--cb-cols-movil', String(columnasMovil));
  aplicarEstilo(grid, estilosExtra);

  if (contenido) montarHijos(grid, contenido);
  contenedor.appendChild(grid);

  return {
    elemento: grid,
    agregar: (...nodos) => montarHijos(grid, nodos),
    limpiar: () => { grid.innerHTML = ''; },
  };
});