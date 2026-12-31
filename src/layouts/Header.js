import { asegurarEstilos, aCss, definirComponente, montarHijos } from '../utilidades/dom.js';
import { aplicarEstilo } from '../utilidades/estilos.js';

const estilosHeader = /*css*/`
.cb-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  width: 100%;
  box-sizing: border-box;
  flex-shrink: 0;
  background-color: var(--cb-superficie, #fffdf7);
  color: var(--cb-texto, #1e293b);
  border-bottom: 2px solid var(--cb-borde, #1e293b);
  z-index: 100;
}
.cb-header.cb-header-fijo {
  position: sticky;
  top: 0;
}
`;

export const Header = definirComponente('Header', (
  contenedor,
  {
    alto = 64,
    relleno = '0 20px',
    gap = 12,
    fijo = false,
    alineacion = 'center',
    justificacion = 'space-between',
    fondo,
    color,
    bordeInferior,
    anchoBorde = '2px',
    contenido = null,
    clase = '',
    ...estilosExtra
  } = {}
) => {
  asegurarEstilos('header', estilosHeader);

  const el = document.createElement('header');
  el.className = `cb-header ${fijo ? 'cb-header-fijo' : ''} ${clase}`.trim();

  Object.assign(el.style, {
    minHeight: aCss(alto),
    padding: aCss(relleno),
    gap: aCss(gap),
    alignItems: alineacion,
    justifyContent: justificacion,
  });

  if (bordeInferior !== undefined) {
    el.style.borderBottom = bordeInferior === false || bordeInferior === 'none'
      ? 'none'
      : `${aCss(anchoBorde)} solid ${bordeInferior}`;
  }

  aplicarEstilo(el, { fondo, color, ...estilosExtra });
  if (contenido) montarHijos(el, contenido);

  contenedor.appendChild(el);

  return {
    elemento: el,
    agregar: (...nodos) => montarHijos(el, nodos),
    limpiar: () => { el.innerHTML = ''; },
  };
});