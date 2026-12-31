import { asegurarEstilos, definirComponente, renderizarTexto } from '../utilidades/dom.js';
import { aplicarEstilo } from '../utilidades/estilos.js';

const estilos = /*css*/`
.titulo {
  width: 100%;
  font-size: var(--tamanio-titulo-movil, 36px);
  font-weight: bolder;
  text-align: var(--posicion-titulo, center);
  color: var(--color-titulo, var(--cb-texto, blue));
  line-height: 1.05;
}
@media (min-width: 1024px) {
  .titulo { font-size: var(--tamanio-titulo-desk, 48px); }
}
`;

const posiciones = ['left', 'right', 'center', 'justify'];
const tamaniosMovil = [36, 32, 28, 25, 22, 20];
const tamaniosDesk  = [48, 42, 36, 32, 28, 24];

export const Titulo = definirComponente('Titulo', (
  contenedor,
  texto = 'Titulo',
  { posicion = 'center', color = 'blue', tamanio = 1, formatearTexto = null, ...estilosExtra } = {}
) => {
  asegurarEstilos('titulo', estilos);

  const pos = posiciones.includes(posicion) ? posicion : 'center';
  const nivel = Math.max(1, Math.min(6, Number(tamanio) || 1));

  const titulo = document.createElement('div');
  titulo.className = 'titulo';
  titulo.style.setProperty('--color-titulo', color);
  titulo.style.setProperty('--posicion-titulo', pos);
  titulo.style.setProperty('--tamanio-titulo-movil', `${tamaniosMovil[nivel - 1]}px`);
  titulo.style.setProperty('--tamanio-titulo-desk', `${tamaniosDesk[nivel - 1]}px`);
  aplicarEstilo(titulo, estilosExtra);
  renderizarTexto(titulo, texto, { formatearTexto });
  contenedor.appendChild(titulo);

  return titulo;
});