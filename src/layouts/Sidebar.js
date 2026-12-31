import { asegurarEstilos, aCss, definirComponente, montarHijos } from '../utilidades/dom.js';
import { aplicarEstilo } from '../utilidades/estilos.js';

const estilosSidebar = /*css*/`
.cb-sidebar {
  display: flex;
  flex-direction: column;
  flex-shrink: 0;
  box-sizing: border-box;
  overflow-y: auto;
  background-color: var(--cb-superficie, #fffdf7);
  color: var(--cb-texto, #1e293b);
  border-right: 2px solid var(--cb-borde, #1e293b);
  width: var(--cb-sidebar-ancho, 250px);
  padding: var(--cb-sidebar-relleno, 16px);
  transition: width 0.18s ease, padding 0.18s ease, opacity 0.15s ease;
}
.cb-sidebar.cb-sidebar-derecha {
  order: 2;
  border-right: none;
  border-left: 2px solid var(--cb-borde, #1e293b);
}
.cb-sidebar.cb-sidebar-colapsada {
  width: 0 !important;
  min-width: 0 !important;
  max-width: 0 !important;
  padding: 0 !important;
  margin: 0 !important;
  border: 0 !important;
  opacity: 0;
  overflow: hidden;
  pointer-events: none;
}
@media (max-width: 768px) {
  .cb-sidebar {
    width: 100%;
    border-right: none;
    border-left: none;
    border-bottom: 2px solid var(--cb-borde, #1e293b);
  }
  .cb-sidebar.cb-sidebar-colapsada {
    height: 0 !important;
    max-height: 0 !important;
  }
}
`;

export const Sidebar = definirComponente('Sidebar', (
  contenedor,
  {
    ancho = 250,
    relleno = '16px',
    gap = 10,
    posicion = 'izquierda',
    colapsada = false,
    contenido = null,
    clase = '',
    ...estilosExtra
  } = {}
) => {
  asegurarEstilos('sidebar', estilosSidebar);

  const aside = document.createElement('aside');
  aside.className = `cb-sidebar ${posicion === 'derecha' ? 'cb-sidebar-derecha' : ''} ${colapsada ? 'cb-sidebar-colapsada' : ''} ${clase}`.trim();
  aside.style.setProperty('--cb-sidebar-ancho', aCss(ancho));
  aside.style.setProperty('--cb-sidebar-relleno', aCss(relleno));

  aplicarEstilo(aside, { gap, ...estilosExtra });
  if (contenido) montarHijos(aside, contenido);

  contenedor.appendChild(aside);

  return {
    elemento: aside,
    colapsar: (estado = true) => aside.classList.toggle('cb-sidebar-colapsada', Boolean(estado)),
    alternar: () => aside.classList.toggle('cb-sidebar-colapsada'),
    agregar: (...nodos) => montarHijos(aside, nodos),
    limpiar: () => { aside.innerHTML = ''; },
  };
});