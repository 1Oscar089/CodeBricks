const estilosParrafo = /*css*/`
.cb-parrafo {
  width: 100%;
  box-sizing: border-box;
  margin: 0;
  line-height: 1.5;
  color: #1f2937;
  font-size: 14px;
  text-align: left;
}
`;

const posiciones = ['left', 'right', 'center', 'justify'];
const tamaniosPermitidos = [11, 12, 13, 14, 15, 16, 17, 18];

function asegurarEstilosParrafo() {
  if (typeof document === 'undefined') return;
  if (document.querySelector('style[data-cb-parrafo]')) return;

  const style = document.createElement('style');
  style.setAttribute('data-cb-parrafo', 'true');
  style.textContent = estilosParrafo;
  document.head.appendChild(style);
}

/**
 * Crea un bloque de párrafo retro/cuadrado y personalizable.
 * @param {HTMLElement} contenedor - Elemento donde se inyecta el párrafo.
 * @param {string} [texto=''] - Texto del párrafo (acepta HTML y formatearTexto).
 * @param {Object} [opciones]
 * @param {string} [opciones.color='#1f2937'] - Color base del texto.
 * @param {11|12|13|14|15|16|17|18} [opciones.tamanio=14] - Tamaño de fuente en px (11 al 18).
 * @param {string} [opciones.posicion='left'] - Alineación ('left', 'right', 'center', 'justify').
 * @param {string} [opciones.fondo=''] - Color de fondo opcional.
 * @param {string} [opciones.borde=''] - Color de borde opcional (cuadrado retro).
 * @param {string} [opciones.anchoBorde='2px'] - Grosor del borde si se define `borde`.
 * @param {string} [opciones.relleno=''] - Padding interno opcional (ej. '8px 12px').
 * @param {string|number} [opciones.interlineado='1.5'] - Line-height.
 * @returns {HTMLParagraphElement|undefined}
 */
export function Parrafo(
  contenedor,
  texto = '',
  {
    color = '#1f2937',
    tamanio = 14,
    posicion = 'left',
    fondo = '',
    borde = '',
    anchoBorde = '2px',
    relleno = '',
    interlineado = '1.5',
  } = {}
) {
  if (!contenedor) return;

  asegurarEstilosParrafo();

  const pos = posiciones.includes(posicion) ? posicion : 'left';
  const numeroTamanio = Number(tamanio);
  const tamanioFinal = tamaniosPermitidos.includes(numeroTamanio)
    ? numeroTamanio
    : Math.max(11, Math.min(18, Math.round(numeroTamanio || 14)));

  const p = document.createElement('p');
  p.className = 'cb-parrafo';
  p.style.color = color;
  p.style.fontSize = `${tamanioFinal}px`;
  p.style.textAlign = pos;
  p.style.lineHeight = String(interlineado);

  if (fondo) {
    p.style.backgroundColor = fondo;
  }
  if (borde) {
    p.style.border = `${anchoBorde} solid ${borde}`;
  }
  if (relleno) {
    p.style.padding = relleno;
  }

  p.innerHTML = texto;
  contenedor.appendChild(p);

  return p;
}