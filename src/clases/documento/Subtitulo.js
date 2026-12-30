let totalLlamadas = 0;

// 6 niveles: 1 (más grande) al 6 (más pequeño)
const tamanios = [28, 25, 22, 20, 18, 16];

function asegurarEstilosSubtitulo() {
  if (typeof document === 'undefined') return;
  if (document.querySelector('style[data-cb-subtitulo]')) return;

  const styleBase = document.createElement('style');
  styleBase.setAttribute('data-cb-subtitulo', 'true');
  styleBase.textContent = /*css*/`
    .subtitulo {
      box-sizing: border-box;
      width: 100%;
      font-weight: bold;
    }
  `;
  document.head.appendChild(styleBase);
}

/**
 * Crea un subtítulo con 6 tamaños disponibles.
 * @param {HTMLElement} contenedor
 * @param {Object} [opciones]
 * @param {1|2|3|4|5|6} [opciones.tamanio=1] - Escala del 1 (28px) al 6 (16px).
 * @param {string} [opciones.texto='subtitulo'] - Texto del subtítulo (acepta HTML y formatearTexto).
 * @param {string} [opciones.color='oklch(0.5 0.25 271)'] - Color del texto.
 */
export function Subtitulo(
  contenedor,
  { tamanio = 1, texto = 'subtitulo', color = 'oklch(0.5 0.25 271)' } = {}
) {
  if (!contenedor) return totalLlamadas;

  asegurarEstilosSubtitulo();
  totalLlamadas++;

  const nivel = Math.max(1, Math.min(6, Number(tamanio) || 1));

  const div = document.createElement('div');
  div.className = 'subtitulo';
  div.style.color = color;
  div.style.fontSize = `${tamanios[nivel - 1]}px`;
  div.innerHTML = texto;

  contenedor.appendChild(div);
  return totalLlamadas;
}