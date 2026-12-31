import { Boton } from './Boton.js';
import { asegurarEstilos, aCss, definirComponente } from '../utilidades/dom.js';
import { aplicarEstilo } from '../utilidades/estilos.js';

const estilosGrupo = /*css*/`
.cb-grupo-botones {
  display: inline-flex;
  align-items: stretch;
  box-sizing: border-box;
}
.cb-grupo-botones.cb-gb-expandir {
  display: flex;
  width: 100%;
}
.cb-grupo-botones.cb-gb-expandir > .cb-boton {
  flex: 1 1 0;
}
.cb-grupo-botones.cb-gb-unidos > .cb-boton:not(:first-child) {
  margin-left: calc(-1 * var(--cb-gb-borde-w, 2px));
}
.cb-grupo-botones.cb-gb-vertical {
  flex-direction: column;
}
.cb-grupo-botones.cb-gb-vertical.cb-gb-unidos > .cb-boton:not(:first-child) {
  margin-left: 0;
  margin-top: calc(-1 * var(--cb-gb-borde-w, 2px));
}
`;

export const GrupoBotones = definirComponente('GrupoBotones', (
  contenedor,
  {
    botones = [],
    direccion = 'fila',      // 'fila' | 'columna'
    unidos = false,
    expandir = false,
    gap = 8,
    seleccion = 'ninguna',   // 'ninguna' | 'unica' | 'multiple'
    valorInicial = null,
    estiloBoton = {},
    fondoActivo = '#1e293b',
    colorTextoActivo = '#ffffff',
    fondoInactivo = '#ffffff',
    colorTextoInactivo = '#1e293b',
    borde = '#1e293b',
    anchoBorde = '2px',
    formatearTexto = null,
    alCambiar = null,
    clase = '',
    ...estilosExtra
  } = {}
) => {
  asegurarEstilos('grupo-botones', estilosGrupo);

  const wrap = document.createElement('div');
  wrap.className = `cb-grupo-botones ${unidos ? 'cb-gb-unidos' : ''} ${expandir ? 'cb-gb-expandir' : ''} ${direccion === 'columna' ? 'cb-gb-vertical' : ''} ${clase}`.trim();
  wrap.style.setProperty('--cb-gb-borde-w', aCss(anchoBorde));
  if (!unidos) wrap.style.gap = aCss(gap);

  aplicarEstilo(wrap, estilosExtra);

  const seleccionados = new Set(
    Array.isArray(valorInicial) ? valorInicial : (valorInicial !== null && valorInicial !== undefined ? [valorInicial] : [])
  );

  const apis = [];

  const notificar = () => {
    if (typeof alCambiar !== 'function') return;
    if (seleccion === 'unica') alCambiar(Array.from(seleccionados)[0] ?? null);
    else if (seleccion === 'multiple') alCambiar(Array.from(seleccionados));
  };

  botones.forEach((cfg, idx) => {
    const valor = cfg.valor ?? cfg.texto ?? idx;
    const estaSel = seleccionados.has(valor);

    const btnApi = Boton(wrap, {
      fondo: fondoInactivo,
      colorTexto: colorTextoInactivo,
      borde,
      anchoBorde,
      formatearTexto,
      ...estiloBoton,
      ...cfg,
      seleccionado: estaSel,
      estados: {
        seleccionado: { fondo: fondoActivo, color: colorTextoActivo },
        ...(estiloBoton.estados || {}),
        ...(cfg.estados || {}),
      },
      accion: (ev, api) => {
        if (seleccion === 'unica') {
          seleccionados.clear();
          seleccionados.add(valor);
          apis.forEach((item) => item.api.seleccionar(item.valor === valor));
          notificar();
        } else if (seleccion === 'multiple') {
          if (seleccionados.has(valor)) seleccionados.delete(valor);
          else seleccionados.add(valor);
          api.seleccionar(seleccionados.has(valor));
          notificar();
        }
        if (typeof cfg.accion === 'function') cfg.accion(ev, api);
      },
    });

    apis.push({ valor, api: btnApi });
  });

  contenedor.appendChild(wrap);

  return {
    elemento: wrap,
    botones: apis.map((a) => a.api),
    obtenerValor: () => (seleccion === 'multiple' ? Array.from(seleccionados) : (Array.from(seleccionados)[0] ?? null)),
    establecerValor: (nuevoValor) => {
      seleccionados.clear();
      const lista = Array.isArray(nuevoValor) ? nuevoValor : (nuevoValor != null ? [nuevoValor] : []);
      lista.forEach((v) => seleccionados.add(v));
      apis.forEach((item) => item.api.seleccionar(seleccionados.has(item.valor)));
    },
  };
});