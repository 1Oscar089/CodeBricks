import { asegurarEstilos, definirComponente, renderizarTexto } from '../utilidades/dom.js';
import { aplicarEstilo } from '../utilidades/estilos.js';
import { obtenerLienzo } from './Lienzo.js';

const estilosEncabezado = /*css*/`
.cb-encabezado {
  display: flex; justify-content: flex-end; align-items: center; position: sticky; top: 0;
  z-index: 1000; width: calc(100% + 20px); margin: -10px -10px 0 -10px; padding: 6px 10px;
  color: white; font-weight: bold; font-size: 15px; box-sizing: border-box;
}
@media (min-width: 1024px) {
  .cb-encabezado { width: calc(100% + 40px); margin: -10px -20px 0 -20px; padding: 6px 20px; }
}
`;

const tamanios = [18, 16, 15, 14, 13, 12];
const formatearPuntaje = (v) => (Number.isFinite(Number(v)) ? Number(v).toFixed(2) : '0.00');

function detectarTipoLienzo(contenedor) {
  if (!contenedor) return 'clase';
  const lienzo = contenedor.closest?.('.lienzo') || contenedor;
  return lienzo?.dataset?.lienzoTipo || 'clase';
}

export function obtenerReglasTipo(contenedor) {
  const tipo = detectarTipoLienzo(contenedor);
  if (tipo === 'examen') return { tipo: 'examen', intentosMaximos: 1, mostrarFeedback: false, mostrarPuntaje: false };
  if (tipo === 'tarea') return { tipo: 'tarea', intentosMaximos: 1, mostrarFeedback: true, mostrarPuntaje: true };
  return { tipo: 'clase', intentosMaximos: 2, mostrarFeedback: true, mostrarPuntaje: true };
}

export const Encabezado = definirComponente('Encabezado', (
  contenedor,
  arg1 = undefined,
  colorArg = 'blue',
  etiquetaArg = 'Tu puntaje = ',
  tamanioArg = 3,
  etiquetaExamenArg = 'Examen en curso'
) => {
  asegurarEstilos('encabezado', estilosEncabezado);

  const esObjeto = arg1 && typeof arg1 === 'object';
  const {
    puntaje = esObjeto ? undefined : arg1,
    fondo = esObjeto ? 'blue' : colorArg,
    color = '#ffffff',
    etiqueta = etiquetaArg,
    tamanio = tamanioArg,
    etiquetaExamen = etiquetaExamenArg,
    formatearTexto = null,
    ...estilosExtra
  } = esObjeto ? arg1 : {};

  const reglas = obtenerReglasTipo(contenedor);
  const lienzo = obtenerLienzo(contenedor);
  const nivel = Math.max(1, Math.min(6, Number(tamanio) || 3));

  const pintar = (el, valorPuntaje) => {
    const contenido = reglas.mostrarPuntaje
      ? (Array.isArray(etiqueta) ? [...etiqueta, formatearPuntaje(valorPuntaje)] : `${etiqueta}${formatearPuntaje(valorPuntaje)}`)
      : etiquetaExamen;
    renderizarTexto(el, contenido, { formatearTexto });
  };

  let div = contenedor.querySelector?.(':scope > .cb-encabezado') || null;
  if (!div) {
    div = document.createElement('div');
    div.className = 'cb-encabezado';
    contenedor.prepend(div);
  } else if (typeof div._cbEncabezadoDesuscribir === 'function') {
    div._cbEncabezadoDesuscribir();
  }

  div.style.fontSize = `${tamanios[nivel - 1]}px`;
  aplicarEstilo(div, { fondo, color, ...estilosExtra });

  const puntajeInicial = (puntaje !== undefined && puntaje !== null)
    ? puntaje
    : (lienzo?.obtenerPuntaje() ?? 0);
  pintar(div, puntajeInicial);

  const desuscribir = lienzo ? lienzo.onPuntajeChange((_fmt, valorNum) => pintar(div, valorNum)) : () => {};
  div._cbEncabezadoDesuscribir = desuscribir;

  return {
    elemento: div,
    tipo: reglas.tipo,
    actualizarPuntaje: (nuevoPuntaje) => pintar(div, nuevoPuntaje),
    actualizarColor: (nuevoFondo) => { div.style.backgroundColor = nuevoFondo; },
    actualizarTamanio: (nuevoTamanio) => {
      const n = Math.max(1, Math.min(6, Number(nuevoTamanio) || 3));
      div.style.fontSize = `${tamanios[n - 1]}px`;
    },
    destruir: () => {
      desuscribir();
      div._cbEncabezadoDesuscribir = null;
      div.remove();
    },
  };
});