import { aCss, asegurarEstilos, definirComponente, renderizarTexto } from '../utilidades/dom.js';
import { aplicarEstilo } from '../utilidades/estilos.js';

const estilosParrafo = /*css*/`
.cb-parrafo {
  width: 100%;
  box-sizing: border-box;
  margin: 0;
  line-height: 1.5;
  color: #1f2937;
  font-size: 14px;
  text-align: left;
}
`;

const posiciones = ['left', 'right', 'center', 'justify'];
const tamaniosPermitidos = [11, 12, 13, 14, 15, 16, 17, 18];

export const Parrafo = definirComponente('Parrafo', (
  contenedor,
  texto = '',
  {
    color = '#1f2937',
    tamanio = 14,
    posicion = 'left',
    fondo = '',
    borde = '',
    anchoBorde = '2px',
    relleno = '',
    interlineado = '1.5',
    formatearTexto = null,
    ...estilosExtra
  } = {}
) => {
  asegurarEstilos('parrafo', estilosParrafo);

  const pos = posiciones.includes(posicion) ? posicion : 'left';
  const numeroTamanio = Number(tamanio);
  const tamanioFinal = tamaniosPermitidos.includes(numeroTamanio)
    ? numeroTamanio
    : Math.max(11, Math.min(18, Math.round(numeroTamanio || 14)));

  const p = document.createElement('p');
  p.className = 'cb-parrafo';
  Object.assign(p.style, {
    color,
    fontSize: `${tamanioFinal}px`,
    textAlign: pos,
    lineHeight: String(interlineado),
  });
  if (fondo) p.style.backgroundColor = fondo;
  if (borde === false || borde === 'none') {
    p.style.border = 'none';
  } else if (borde) {
    const strBorde = String(borde).trim();
    p.style.border = strBorde.includes(' ') ? strBorde : `${aCss(anchoBorde)} solid ${strBorde}`;
  }
  if (relleno !== '' && relleno !== undefined && relleno !== null) p.style.padding = aCss(relleno);
  aplicarEstilo(p, estilosExtra);

  renderizarTexto(p, texto, { formatearTexto });
  contenedor.appendChild(p);
  return p;
});