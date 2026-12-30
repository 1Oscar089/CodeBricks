const estilosEncabezado = /*css*/`
.cb-encabezado {
  display: flex;
  justify-content: flex-end;
  align-items: center;
  position: sticky;
  top: 0;
  z-index: 1000;
  width: calc(100% + 20px);
  margin: -10px -10px 0 -10px;
  padding: 6px 10px;
  color: white;
  font-weight: bold;
  font-size: 15px;
  box-sizing: border-box;
}

@media (min-width: 1024px) {
  .cb-encabezado {
    width: calc(100% + 40px);
    margin: -10px -20px 0 -20px;
    padding: 6px 20px;
  }
}
`;

// 6 niveles: 1 (más grande) al 6 (más pequeño)
const tamanios = [18, 16, 15, 14, 13, 12];

function formatearPuntaje(valor) {
  const num = Number(valor);
  if (!Number.isFinite(num)) return '0.00';
  return num.toFixed(2);
}

function detectarTipoLienzo(contenedor) {
  if (!contenedor) return 'clase';
  const lienzo = contenedor.closest('.lienzo') || contenedor;
  return lienzo?.dataset?.lienzoTipo || 'clase';
}

function asegurarEstilosEncabezado() {
  if (typeof document === 'undefined') return;
  if (document.querySelector('style[data-cb-encabezado]')) return;

  const style = document.createElement('style');
  style.setAttribute('data-cb-encabezado', 'true');
  style.textContent = estilosEncabezado;
  document.head.appendChild(style);
}

/**
 * Devuelve las reglas de interacción según el tipo de Lienzo.
 * - clase:  2 intentos, sí indica correcto/incorrecto, sí muestra puntaje.
 * - tarea:  1 intento,  sí indica correcto/incorrecto, sí muestra puntaje.
 * - examen: 1 intento,  NO indica correcto/incorrecto, NO muestra puntaje.
 * @param {HTMLElement} contenedor
 */
export function obtenerReglasTipo(contenedor) {
  const tipo = detectarTipoLienzo(contenedor);
  if (tipo === 'examen') {
    return {
      tipo: 'examen',
      intentosMaximos: 1,
      mostrarFeedback: false,
      mostrarPuntaje: false,
    };
  }
  if (tipo === 'tarea') {
    return {
      tipo: 'tarea',
      intentosMaximos: 1,
      mostrarFeedback: true,
      mostrarPuntaje: true,
    };
  }
  return {
    tipo: 'clase',
    intentosMaximos: 2,
    mostrarFeedback: true,
    mostrarPuntaje: true,
  };
}

export function Encabezado(
  contenedor,
  puntaje = 0,
  color = 'blue',
  etiqueta = 'Tu puntaje = ',
  tamanio = 3,
  etiquetaExamen = 'Examen en curso'
) {
  if (!contenedor) return;

  const reglas = obtenerReglasTipo(contenedor);
  const nivel = Math.max(1, Math.min(6, Number(tamanio) || 3));
  const fontSize = `${tamanios[nivel - 1]}px`;

  const renderizarTexto = (el, valorPuntaje) => {
    if (reglas.mostrarPuntaje) {
      el.innerHTML = `${etiqueta}${formatearPuntaje(valorPuntaje)}`;
    } else {
      el.innerHTML = etiquetaExamen;
    }
  };

  // Solo se permite crear una vez en el documento
  const existente = document.querySelector('.cb-encabezado');
  if (Encabezado.ejecutado && existente) {
    return {
      elemento: existente,
      tipo: reglas.tipo,
      actualizarPuntaje: (nuevoPuntaje) => {
        renderizarTexto(existente, nuevoPuntaje);
      },
      actualizarColor: (nuevoColor) => {
        existente.style.backgroundColor = nuevoColor;
      },
      actualizarTamanio: (nuevoTamanio) => {
        const n = Math.max(1, Math.min(6, Number(nuevoTamanio) || 3));
        existente.style.fontSize = `${tamanios[n - 1]}px`;
      },
    };
  }

  Encabezado.ejecutado = true;
  asegurarEstilosEncabezado();

  const div = document.createElement('div');
  div.className = 'cb-encabezado';
  div.style.backgroundColor = color;
  div.style.fontSize = fontSize;
  renderizarTexto(div, puntaje);

  // Siempre ocupa el primer espacio del documento, sin importar el orden de llamada
  contenedor.prepend(div);

  return {
    elemento: div,
    tipo: reglas.tipo,
    actualizarPuntaje: (nuevoPuntaje) => {
      renderizarTexto(div, nuevoPuntaje);
    },
    actualizarColor: (nuevoColor) => {
      div.style.backgroundColor = nuevoColor;
    },
    actualizarTamanio: (nuevoTamanio) => {
      const n = Math.max(1, Math.min(6, Number(nuevoTamanio) || 3));
      div.style.fontSize = `${tamanios[n - 1]}px`;
    },
  };
}