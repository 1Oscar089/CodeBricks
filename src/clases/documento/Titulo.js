/**
 * @param {HTMLElement} contenedor - Elemento donde se inyecta el titulo.
 * @param {string} [texto='Titulo'] - Texto del titulo (acepta HTML / formatearTexto).
 * @param {Object} [opciones]
 * @param {string} [opciones.posicion='center'] - Alineacion del texto.
 * @param {string} [opciones.color='blue'] - Color del texto.
 * @param {1|2|3|4|5|6} [opciones.tamanio=1] - Escala del 1 (más grande) al 6.
 */
const estilos = /*css*/`
/*Titulo*/
.titulo{
  width: 100%;
  font-size: var(--tamanio-titulo-movil, 36px);
  font-weight: bolder;
  text-align: var(--posicion-titulo, center);
  color: var(--color-titulo, blue);
  line-height: 1.05;
}
@media (min-width: 1024px){
  .titulo{
    font-size: var(--tamanio-titulo-desk, 48px);
  }
}
`;

const posiciones = ['left', 'right', 'center', 'justify'];
// 6 niveles: 1 (más grande) al 6 (más pequeño)
const tamaniosMovil = [36, 32, 28, 25, 22, 20];
const tamaniosDesk  = [48, 42, 36, 32, 28, 24];

function asegurarEstilosTitulo() {
  if (typeof document === 'undefined') return;
  if (document.querySelector('style[data-cb-titulo]')) return;

  const style = document.createElement('style');
  style.className = 'estilos';
  style.setAttribute('data-cb-titulo', 'true');
  style.textContent = estilos;
  document.head.appendChild(style);
}

export function Titulo(
  contenedor,
  texto = 'Titulo',
  { posicion = 'center', color = 'blue', tamanio = 1 } = {}
) {
  if (!contenedor) return;
  if (Titulo.ejecutado && contenedor.querySelector('.titulo')) return;

  Titulo.ejecutado = true;
  asegurarEstilosTitulo();

  const pos = posiciones.includes(posicion) ? posicion : 'center';
  const nivel = Math.max(1, Math.min(6, Number(tamanio) || 1));

  const titulo = document.createElement('div');
  titulo.className = 'titulo';
  titulo.style.setProperty('--color-titulo', color);
  titulo.style.setProperty('--posicion-titulo', pos);
  titulo.style.setProperty('--tamanio-titulo-movil', `${tamaniosMovil[nivel - 1]}px`);
  titulo.style.setProperty('--tamanio-titulo-desk', `${tamaniosDesk[nivel - 1]}px`);
  titulo.innerHTML = texto;
  contenedor.appendChild(titulo);

  return titulo;
}