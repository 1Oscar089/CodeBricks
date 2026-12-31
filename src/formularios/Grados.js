import { Label } from './Label.js';
import { asegurarEstilos, crearFmt, aCss, definirComponente, resolverValor } from '../utilidades/dom.js';
import { aplicarEstilo } from '../utilidades/estilos.js';

const estilosSelect = /*css*/`
.cb-select-grupo { display: flex; flex-direction: column; gap: 6px; width: 100%; box-sizing: border-box; }
.cb-select-campo { width: 100%; box-sizing: border-box; font-family: inherit; font-size: 14px; border-radius: 0; outline: none; cursor: pointer; }
.cb-select-campo[data-estado="error"] { border-color: #dc2626 !important; box-shadow: 2px 2px 0 #dc2626; }
.cb-select-mensaje { font-size: 12px; font-weight: bold; color: #dc2626; display: none; }
`;

let contadorGrados = 0;

export const Grados = definirComponente('Grados', (
  contenedor,
  {
    id = '',
    nombre = 'grado',
    etiqueta = 'Grado',
    opciones = [],
    placeholder = 'Selecciona un grado...',
    valor = '',
    requerido = false,
    deshabilitado = false,
    alto = 40,
    relleno = '0 10px',
    fondo = '#ffffff',
    color = '#0f172a',
    borde = '#1e293b',
    anchoBorde = '2px',
    formatearTexto = null,
    alCambiar = null,
    ...estilosExtra
  } = {}
) => {
  asegurarEstilos('grados-select', estilosSelect);
  const fmt = crearFmt(formatearTexto);

  const grupo = document.createElement('div');
  grupo.className = 'cb-select-grupo';
  grupo.dataset.cbCampo = 'true';

  const idFinal = id || `cb-grados-${++contadorGrados}`;
  if (etiqueta) {
    Label(grupo, fmt(etiqueta), { forId: idFinal, requerido, color, tamanio: 13, formatearTexto });
  }

  const select = document.createElement('select');
  select.id = idFinal;
  select.name = nombre;
  select.required = Boolean(requerido);
  select.disabled = Boolean(deshabilitado);
  select.className = 'cb-select-campo';

  Object.assign(select.style, {
    height: aCss(alto),
    padding: relleno,
    backgroundColor: fondo,
    color,
    border: `${aCss(anchoBorde)} solid ${borde}`,
  });
  aplicarEstilo(select, estilosExtra);

  const mensajeEl = document.createElement('div');
  mensajeEl.className = 'cb-select-mensaje';

  const poblarOpciones = (lista) => {
    const valorPrevio = select.value;
    select.innerHTML = '';

    if (placeholder) {
      const optPh = document.createElement('option');
      optPh.value = '';
      optPh.textContent = fmt(placeholder);
      select.appendChild(optPh);
    }

    if (Array.isArray(lista)) {
      lista.forEach((op) => {
        const opt = document.createElement('option');
        if (typeof op === 'string') { opt.value = op; opt.textContent = fmt(op); }
        else { opt.value = op.valor; opt.textContent = fmt(op.texto ?? op.valor); }
        select.appendChild(opt);
      });
    }

    if (valorPrevio) select.value = valorPrevio;
  };

  resolverValor(opciones, (lista) => {
    poblarOpciones(lista);
    if (valor !== undefined && valor !== null && valor !== '') {
      resolverValor(valor, (v) => { select.value = v ?? ''; });
    }
  });

  const api = {
    id: idFinal,
    nombre,
    etiqueta,
    requerido: Boolean(requerido),
    elemento: grupo,
    control: select,
    obtenerValor: () => select.value,
    establecerValor: (v) => resolverValor(v, (res) => { select.value = res ?? ''; }),
    establecerOpciones: (nuevas) => resolverValor(nuevas, poblarOpciones),
    establecerEstado: (estado = 'normal', msg = '') => {
      select.setAttribute('data-estado', estado);
      mensajeEl.textContent = msg ? fmt(msg) : '';
      mensajeEl.style.display = msg ? 'block' : 'none';
    },
  };

  grupo._cbCampo = api;

  select.addEventListener('change', (ev) => {
    api.establecerEstado('normal', '');
    if (typeof alCambiar === 'function') alCambiar(select.value, ev);
  });

  grupo.append(select, mensajeEl);
  contenedor.appendChild(grupo);
  return api;
});