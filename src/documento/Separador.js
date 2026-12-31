import { aCss, definirComponente } from '../utilidades/dom.js';
import { aplicarEstilo } from '../utilidades/estilos.js';

export const Separador = definirComponente('Separador', (
  contenedor,
  {
    color = '#1e293b',
    grosor = 2,
    estilo = 'solid',
    margen = '8px 0',
    ancho = '100%',
    ...estilosExtra
  } = {}
) => {
  const hr = document.createElement('hr');
  hr.className = 'cb-separador';
  Object.assign(hr.style, {
    width: aCss(ancho),
    border: 'none',
    borderTop: `${aCss(grosor)} ${estilo} ${color}`,
    margin: aCss(margen),
    boxSizing: 'border-box',
  });
  aplicarEstilo(hr, estilosExtra);
  contenedor.appendChild(hr);
  return hr;
});