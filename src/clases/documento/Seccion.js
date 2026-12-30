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

function asegurarEstilosSeccion() {
  if (typeof document === 'undefined') return;
  if (document.querySelector('style[data-cb-seccion]')) return;

  const styleBase = document.createElement('style');
  styleBase.setAttribute('data-cb-seccion', 'true');
  styleBase.textContent = estilosSeccion;
  document.head.appendChild(styleBase);
}

/**
 * Crea una fila de secciones y permite personalizar fondo y borde por fila o por columna.
 */
export function Seccion(contenedor, internas = 2, visibles = internas, estilos = {}, ...medidas) {
  if (!contenedor || internas < visibles || visibles < 1 || internas < 1) {
    return [];
  }

  asegurarEstilosSeccion();

  const gapDetectado = getComputedStyle(contenedor).columnGap;
  const gapValido = gapDetectado && gapDetectado !== 'normal' ? gapDetectado : '0px';
  contenedor.style.setProperty('--gap', gapValido);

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

    const estiloActual = esListaEstilos ? (estilos[index] || {}) : (estilos || {});

    if (estiloActual.fondo) {
      seccion.style.backgroundColor = estiloActual.fondo;
    }
    if (estiloActual.borde) {
      seccion.style.borderWidth = estiloActual.anchoBorde || '1px';
      seccion.style.borderStyle = estiloActual.estiloBorde || 'solid';
      seccion.style.borderColor = estiloActual.borde;
    }
    if (estiloActual.radio) {
      seccion.style.borderRadius = estiloActual.radio;
    }
    if (estiloActual.relleno) {
      seccion.style.padding = estiloActual.relleno;
    }

    fragmento.appendChild(seccion);
    resultado.push(seccion);
  }

  contenedor.appendChild(fragmento);
  return resultado;
}