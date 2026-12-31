import { asegurarEstilos, aCss, definirComponente, montarHijos } from '../utilidades/dom.js';
import { aplicarEstilo } from '../utilidades/estilos.js';

const estilosContent = /*css*/`
.cb-content {
  display: flex;
  flex-direction: column;
  flex: 1;
  min-width: 0;
  min-height: 0;
  width: 100%;
  box-sizing: border-box;
  overflow-y: auto;
}
.cb-content-inner {
  display: flex;
  flex-direction: column;
  width: 100%;
  box-sizing: border-box;
}
`;

export const Content = definirComponente('Content', (
  contenedor,
  {
    relleno = '24px',
    gap = 16,
    anchoMaximo = '',
    centrado = false,
    contenido = null,
    clase = '',
    ...estilosExtra
  } = {}
) => {
  asegurarEstilos('content', estilosContent);

  const main = document.createElement('main');
  main.className = `cb-content ${clase}`.trim();
  aplicarEstilo(main, { relleno, ...estilosExtra });

  let destino = main;
  if (anchoMaximo) {
    const inner = document.createElement('div');
    inner.className = 'cb-content-inner';
    inner.style.maxWidth = aCss(anchoMaximo);
    inner.style.gap = aCss(gap);
    if (centrado) inner.style.margin = '0 auto';
    main.appendChild(inner);
    destino = inner;
  } else {
    main.style.gap = aCss(gap);
  }

  if (contenido) montarHijos(destino, contenido);
  contenedor.appendChild(main);

  return {
    elemento: main,
    agregar: (...nodos) => montarHijos(destino, nodos),
    limpiar: () => { destino.innerHTML = ''; },
  };
});