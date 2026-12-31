import { Label } from './Label.js';
import { Icono } from '../iconos/index.js';
import { asegurarEstilos, crearFmt, aCss, combinarFont, definirComponente, resolverValor, renderizarTexto } from '../utilidades/dom.js';
import { aplicarFontElemento } from '../utils/index.js';
import { aplicarEstilo, resolverSombra } from '../utilidades/estilos.js';

const estilosInput = /*css*/`
.cb-input-grupo { display: flex; flex-direction: column; gap: 6px; width: 100%; box-sizing: border-box; }
.cb-input-control-wrap { position: relative; display: flex; align-items: center; width: 100%; box-sizing: border-box; }
.cb-input-campo {
  width: 100%; box-sizing: border-box; font-family: inherit; outline: none; border-radius: 0;
  background-color: var(--cb-inp-bg, #ffffff);
  color: var(--cb-inp-color, #0f172a);
  border-color: var(--cb-inp-borde, #1e293b);
  box-shadow: var(--cb-inp-sombra, none);
  transition: background-color 0.12s ease, color 0.12s ease, border-color 0.12s ease, box-shadow 0.12s ease;
}
.cb-input-campo:hover:not(:disabled):not(:read-only) {
  border-color: var(--cb-hover-borde, var(--cb-inp-borde, #334155));
}
.cb-input-campo:focus:not(:disabled):not(:read-only) {
  border-color: var(--cb-focus-borde, var(--cb-inp-borde, #0f172a));
  box-shadow: var(--cb-focus-sombra, var(--cb-inp-sombra, 3px 3px 0 var(--cb-inp-borde, #0f172a)));
}
.cb-input-campo:disabled {
  background-color: var(--cb-disabled-bg, #e2e8f0);
  color: var(--cb-disabled-color, #64748b);
  border-color: var(--cb-disabled-borde, #94a3b8);
  opacity: 0.85; cursor: not-allowed;
}
.cb-input-campo:read-only:not(:disabled) {
  background-color: #f8fafc; color: #334155; border-color: #64748b; cursor: default;
}
.cb-input-campo[data-estado="error"] { border-color: var(--cb-error-borde, #dc2626); box-shadow: var(--cb-error-sombra, 2px 2px 0 #dc2626); }
.cb-input-campo[data-estado="ok"]    { border-color: var(--cb-ok-borde, #15803d); box-shadow: var(--cb-ok-sombra, 2px 2px 0 #15803d); }
.cb-input-campo[data-estado="aviso"] { border-color: var(--cb-aviso-borde, #d97706); box-shadow: var(--cb-aviso-sombra, 2px 2px 0 #d97706); }
.cb-input-campo.con-ojito { padding-right: 40px; }
.cb-input-ojito {
  position: absolute; right: 6px; top: 50%; transform: translateY(-50%);
  width: 28px; height: 28px; display: inline-flex; align-items: center; justify-content: center;
  background: transparent; border: none; cursor: pointer; padding: 0; color: inherit;
}
.cb-input-ojito:disabled { cursor: not-allowed; opacity: 0.5; }
.cb-input-mensaje { min-height: 16px; line-height: 1.2; }
`;

const COLOR_MENSAJE = { error: '#dc2626', ok: '#15803d', aviso: '#b45309' };
let contadorInput = 0;

export const Input = definirComponente('Input', (
  contenedor,
  {
    id = '',
    nombre = '',
    etiqueta = '',
    tipo = 'text',
    valor = '',
    placeholder = '',
    requerido = false,
    deshabilitado = false,
    soloLectura = false,
    estado = 'normal',
    mensaje = '',
    mostrarOjito = false,
    ancho = '100%',
    alto = 40,
    relleno = '0 12px',
    tamanio = undefined,
    fuente = undefined,
    peso = undefined,
    estiloFuente = undefined,
    font = null,
    fondo = '#ffffff',
    color = '#0f172a',
    borde = '#1e293b',
    anchoBorde = '2px',
    estiloBorde = 'solid',
    radio = '0px',
    sombra = undefined,
    anchoSombra = undefined,
    tamanioSombra = undefined,
    colorSombra = undefined,
    clase = '',
    estados = {},
    css = null,
    formatearTexto = null,
    renderIcono = null,
    alCambiar = null,
    alFocus = null,
    alBlur = null,
  } = {}
) => {
  asegurarEstilos('input', estilosInput);
  const fmt = crearFmt(formatearTexto);
  const crearIcono = typeof renderIcono === 'function' ? renderIcono : Icono;

  const idFinal = id || `cb-input-${++contadorInput}`;
  const grupo = document.createElement('div');
  grupo.className = `cb-input-grupo ${clase}`.trim();
  grupo.dataset.cbCampo = 'true';
  grupo.style.width = aCss(ancho);

  if (etiqueta) {
    Label(grupo, etiqueta, { forId: idFinal, requerido, color, fuente, formatearTexto });
  }

  const wrap = document.createElement('div');
  wrap.className = 'cb-input-control-wrap';

  const control = document.createElement('input');
  control.id = idFinal;
  control.type = tipo;
  if (nombre) control.name = nombre;
  if (placeholder) control.placeholder = fmt(placeholder);
  control.required = Boolean(requerido);
  control.disabled = Boolean(deshabilitado);
  control.readOnly = Boolean(soloLectura);
  control.className = 'cb-input-campo';

  control.style.setProperty('--cb-inp-bg', fondo);
  control.style.setProperty('--cb-inp-color', color);
  control.style.setProperty('--cb-inp-borde', borde);

  const sombraResuelta = resolverSombra(sombra, {
    anchoDefecto: 3,
    colorDefecto: borde,
    anchoExtra: anchoSombra ?? tamanioSombra,
    colorExtra: colorSombra,
  });
  if (sombraResuelta !== null) {
    control.style.setProperty('--cb-inp-sombra', sombraResuelta);
  }

  Object.assign(control.style, {
    height: aCss(alto),
    padding: relleno,
    borderWidth: aCss(anchoBorde),
    borderStyle: estiloBorde,
    borderRadius: aCss(radio),
  });

  const fontControl = combinarFont(font, { tamanio, fuente, peso, estilo: estiloFuente }, { tamanio: 14 });
  aplicarFontElemento(control, fontControl);
  aplicarEstilo(control, { estados, css });
  wrap.appendChild(control);

  let btnOjito = null;
  let visible = false;
  if (mostrarOjito && tipo === 'password') {
    control.classList.add('con-ojito');
    btnOjito = document.createElement('button');
    btnOjito.type = 'button';
    btnOjito.className = 'cb-input-ojito';
    btnOjito.setAttribute('aria-label', 'Mostrar u ocultar contraseña');
    const actualizarOjito = () => {
      control.type = visible ? 'text' : 'password';
      btnOjito.innerHTML = crearIcono(visible ? 'ojoCerrado' : 'ojoAbierto', { tamano: 18, color });
    };
    btnOjito.addEventListener('click', () => {
      if (control.disabled) return;
      visible = !visible;
      actualizarOjito();
    });
    actualizarOjito();
    wrap.appendChild(btnOjito);
  }

  grupo.appendChild(wrap);

  const mensajeEl = document.createElement('div');
  mensajeEl.className = 'cb-input-mensaje';
  mensajeEl.style.display = 'none';
  grupo.appendChild(mensajeEl);

  let estadoSemantico = estado;

  const sincronizarEstado = () => {
    if (btnOjito) btnOjito.disabled = control.disabled;
    control.setAttribute('data-estado', estadoSemantico);
    control.setAttribute('aria-invalid', estadoSemantico === 'error' ? 'true' : 'false');
  };

  const establecerMensaje = (texto = '', tipoMsg = estadoSemantico) => {
    if (!texto) {
      mensajeEl.textContent = '';
      mensajeEl.style.display = 'none';
      return;
    }
    renderizarTexto(mensajeEl, texto, {
      formatearTexto,
      fuente,
      defaultsFont: { tamanio: 12, peso: 'bold' },
    });
    mensajeEl.style.color = COLOR_MENSAJE[tipoMsg] || color;
    mensajeEl.style.display = 'block';
  };

  const aplicarValor = (v) => {
    if (tipo === 'checkbox') control.checked = Boolean(v);
    else control.value = v ?? '';
  };

  const api = {
    id: idFinal,
    nombre,
    etiqueta,
    tipo,
    requerido: Boolean(requerido),
    elemento: grupo,
    control,
    obtenerValor: () => (tipo === 'checkbox' ? control.checked : control.value.trim()),
    establecerValor: (nuevoValor) => resolverValor(nuevoValor, aplicarValor),
    deshabilitar: (valorBool = true) => { control.disabled = Boolean(valorBool); sincronizarEstado(); },
    habilitar: () => { control.disabled = false; sincronizarEstado(); },
    soloLectura: (valorBool = true) => { control.readOnly = Boolean(valorBool); sincronizarEstado(); },
    establecerEstado: (nuevoEstado = 'normal', nuevoMensaje = undefined) => {
      estadoSemantico = nuevoEstado;
      if (nuevoMensaje !== undefined) establecerMensaje(nuevoMensaje, nuevoEstado);
      sincronizarEstado();
    },
    establecerMensaje,
    enfocar: () => control.focus(),
  };

  grupo._cbCampo = api;

  control.addEventListener('focus', (ev) => { if (typeof alFocus === 'function') alFocus(ev, api); });
  control.addEventListener('blur', (ev) => { if (typeof alBlur === 'function') alBlur(ev, api); });
  control.addEventListener('input', (ev) => {
    if (estadoSemantico === 'error') api.establecerEstado('normal', '');
    if (typeof alCambiar === 'function') alCambiar(api.obtenerValor(), ev, api);
  });

  if (valor !== undefined && valor !== null) resolverValor(valor, aplicarValor);
  if (mensaje) establecerMensaje(mensaje, estadoSemantico);
  sincronizarEstado();
  contenedor.appendChild(grupo);

  return api;
});