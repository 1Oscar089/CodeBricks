import { asegurarEstilos, aCss, definirComponente, montarHijos } from '../utilidades/dom.js';
import { aplicarEstilo } from '../utilidades/estilos.js';

const estilosCaja = /*css*/`
.cb-caja {
  display: flex;
  box-sizing: border-box;
  min-width: 0;
}
`;

export const Caja = definirComponente('Caja', (
  contenedor,
  {
    direccion = 'fila',      // 'fila' | 'columna'
    wrap = false,
    gap = 10,
    alineacion = 'center',   // align-items
    justificacion = 'flex-start', // justify-content
    encoger = true,
    contenido = null,
    ...estilos
  } = {}
) => {
  asegurarEstilos('caja', estilosCaja);

  const el = document.createElement('div');
  el.className = 'cb-caja';
  Object.assign(el.style, {
    flexDirection: direccion === 'columna' ? 'column' : 'row',
    flexWrap: wrap ? 'wrap' : 'nowrap',
    gap: aCss(gap),
    alignItems: alineacion,
    justifyContent: justificacion,
    flexShrink: encoger ? '1' : '0',
  });

  aplicarEstilo(el, estilos);
  if (contenido) montarHijos(el, contenido);

  contenedor.appendChild(el);

  return {
    elemento: el,
    agregar: (...nodos) => montarHijos(el, nodos),
    limpiar: () => { el.innerHTML = ''; },
  };
});