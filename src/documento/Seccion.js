import { asegurarEstilos, definirComponente, montarHijos } from '../utilidades/dom.js';
import { aplicarEstilo } from '../utilidades/estilos.js';

const estilosSeccion = /*css*/`
.seccion {
  min-height: 15px;
  box-sizing: border-box;
}
@media (max-width: 768px) {
  .seccion {
    flex: 0 0 100% !important;
  }
}
`;

export const Seccion = definirComponente('Seccion', (
  contenedor,
  internas = 2,
  visibles = internas,
  estilos = {},
  ...medidas
) => {
  if (internas < visibles || visibles < 1 || internas < 1) return [];

  asegurarEstilos('seccion', estilosSeccion);

  if (typeof Element !== 'undefined' && contenedor instanceof Element) {
    const gapDetectado = getComputedStyle(contenedor).columnGap;
    const gapValido = gapDetectado && gapDetectado !== 'normal' ? gapDetectado : '0px';
    contenedor.style.setProperty('--gap', gapValido);
  }

  const unidadesPorCaja = [];
  let unidadesUsadas = 0;

  for (let i = 0; i < visibles - 1; i++) {
    const medidaRaw = medidas[i];
    const medida = typeof medidaRaw === 'number' && medidaRaw > 0 ? medidaRaw : 1;
    unidadesPorCaja.push(medida);
    unidadesUsadas += medida;
  }

  const sobrante = internas - unidadesUsadas;
  if (sobrante < 1) {
    console.warn('Las medidas indicadas superan o agotan las columnas internas.');
    return [];
  }
  unidadesPorCaja.push(sobrante);

  const esListaEstilos = Array.isArray(estilos);
  const fragmento = document.createDocumentFragment();
  const resultado = [];

  for (let index = 0; index < unidadesPorCaja.length; index++) {
    const unidades = unidadesPorCaja[index];
    const seccion = document.createElement('div');
    seccion.className = 'seccion';

    const porcentaje = (unidades / internas) * 100;
    const factorGap = (internas - unidades) / internas;
    seccion.style.flex = `0 0 calc(${porcentaje}% - (var(--gap, 0px) * ${factorGap}))`;

    const { contenido, ...estiloActual } = esListaEstilos ? (estilos[index] || {}) : (estilos || {});
    aplicarEstilo(seccion, estiloActual);
    if (contenido) montarHijos(seccion, contenido);

    fragmento.appendChild(seccion);
    resultado.push(seccion);
  }

  contenedor.appendChild(fragmento);
  return resultado;
});