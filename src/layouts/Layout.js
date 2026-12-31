import { asegurarEstilos, esContenedor, validarContenedor, montarHijos } from '../utilidades/dom.js';
import { aplicarEstilo } from '../utilidades/estilos.js';

const estilosLayout = /*css*/`
.cb-layout {
  display: flex;
  flex-direction: column;
  width: 100%;
  min-height: 100dvh;
  box-sizing: border-box;
  background-color: var(--cb-fondo, oklch(0.955 0.025 85));
  color: var(--cb-texto, #1e293b);
}
.cb-layout.cb-layout-fila {
  flex-direction: row;
}
.cb-layout-cuerpo {
  display: flex;
  flex: 1;
  min-height: 0;
  min-width: 0;
  width: 100%;
  box-sizing: border-box;
}
@media (max-width: 768px) {
  .cb-layout-cuerpo {
    flex-direction: column;
  }
}
`;

export function Layout(contenedorOCfg, opcionesArg) {
  const esCont = esContenedor(contenedorOCfg);
  const contenedor = esCont ? contenedorOCfg : (typeof document !== 'undefined' ? document.body : null);
  const {
    direccion = 'columna',
    alto = '100dvh',
    ancho = '100%',
    partes = null,
    contenido = null,
    clase = '',
    ...estilosExtra
  } = (esCont ? opcionesArg : contenedorOCfg) || {};

  if (!validarContenedor(contenedor, 'Layout')) return null;
  asegurarEstilos('layout', estilosLayout);

  const raiz = document.createElement('div');
  raiz.className = `cb-layout ${direccion === 'fila' ? 'cb-layout-fila' : ''} ${clase}`.trim();
  aplicarEstilo(raiz, { ancho, alto, ...estilosExtra });

  const hijos = partes ?? contenido;
  if (hijos) {
    const temp = document.createDocumentFragment();
    montarHijos(temp, hijos);

    const nodos = Array.from(temp.children);
    const tieneSidebar = nodos.some((n) => n.classList.contains('cb-sidebar'));

    if (tieneSidebar && direccion === 'columna') {
      const cuerpo = document.createElement('div');
      cuerpo.className = 'cb-layout-cuerpo';
      nodos.forEach((n) => {
        if (n.classList.contains('cb-header')) raiz.appendChild(n);
        else cuerpo.appendChild(n);
      });
      raiz.appendChild(cuerpo);
    } else {
      nodos.forEach((n) => raiz.appendChild(n));
    }
  }

  contenedor.appendChild(raiz);

  return {
    elemento: raiz,
    agregar: (...nodos) => montarHijos(raiz, nodos),
    limpiar: () => { raiz.innerHTML = ''; },
    destruir: () => raiz.remove(),
  };
}