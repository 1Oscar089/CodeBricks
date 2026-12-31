import { Parrafo } from '../documento/Parrafo.js';
import { asegurarEstilos, crearFmt, definirComponente } from '../utilidades/dom.js';
import { aplicarEstilo } from '../utilidades/estilos.js';
import {renderizarTexto} from '../utilidades/dom.js';

const estilosLabel = /*css*/`
.cb-label {
  display: inline-flex; align-items: center; gap: 4px; cursor: pointer;
  user-select: none; margin: 0; padding: 0; box-sizing: border-box; width: 100%;
}
.cb-label p, .cb-label .cb-parrafo { margin: 0 !important; padding: 0 !important; }
.cb-label-req { color: #dc2626; font-weight: bold; flex-shrink: 0; }
`;

export const Label = definirComponente('Label', (
  contenedor,
  texto = '',
  {
    forId = '',
    requerido = false,
    color = '#1e293b',
    tamanio = 13,
    negrita = true,
    alineacion = 'left',
    formatearTexto = null,
    ...estilosExtra
  } = {}
) => {
  asegurarEstilos('label', estilosLabel);
  const fmt = crearFmt(formatearTexto);

  const labelEl = document.createElement('label');
  labelEl.className = 'cb-label';
  if (forId) labelEl.htmlFor = forId;

  const mapAlineacion = { left: 'flex-start', center: 'center', right: 'flex-end' };
  labelEl.style.justifyContent = mapAlineacion[alineacion] || 'flex-start';
  aplicarEstilo(labelEl, estilosExtra);

  Parrafo(labelEl, texto, {
    tamanio,
    color,
    fondo: 'transparent',
    anchoBorde: '0px',
    relleno: '0px',
    formatearTexto,
    css: { fontWeight: negrita ? 'bold' : 'normal' },
  });

  if (requerido) {
    const req = document.createElement('span');
    req.className = 'cb-label-req';
    req.textContent = '*';
    req.setAttribute('aria-hidden', 'true');
    labelEl.appendChild(req);
  }

  contenedor.appendChild(labelEl);

  return {
    elemento: labelEl,
    conectarCon: (id) => { if (id) labelEl.htmlFor = id; },
    establecerTexto: (nuevoTexto) => {
      const p = labelEl.querySelector('p, .cb-parrafo');
      if (p) renderizarTexto(p, nuevoTexto, { formatearTexto });
    },
  };
});