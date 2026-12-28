/**
 * @param {HTMLElement} contenedor - Elemento donde se inyecta el titulo.
 * @param {string} [texto='Titulo'] - Texto del titulo.
 * @param {string} [posicion='center'] - Alineacion del texto.
 * @param {string} [color='blue'] - Color del texto.
 */

const estilos = `
.titulo{
  width: 100%;
  font-size: 25px;
  font-weight: bolder;
  text-align: var(--posicion-titulo, center);
  color: var(--color-titulo, blue);
  line-height: 0.9;
}
`;
export function Titulo(contenedor, texto = 'Titulo', {posicion = 'center',color = 'blue'}={}){
  const style = document.querySelector('.estilos');
  style.textContent += estilos;
  //Creador de titulo
  const titulo = document.createElement('div');
  titulo.textContent = texto;
  titulo.className = 'titulo';
  titulo.style.setProperty('--color-titulo', color);
  titulo.style.setProperty('--posicion-titulo', posicion);
  contenedor.appendChild(titulo);
}
