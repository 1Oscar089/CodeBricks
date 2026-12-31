import { Icono } from '../iconos/index.js';
import { asegurarEstilos, aCss, definirComponente, resolverValor, renderizarTexto } from '../utilidades/dom.js';
import { aplicarEstilo, resolverSombra } from '../utilidades/estilos.js';

const estilosBotonBase = /*css*/`
.cb-boton {
  display: inline-flex; align-items: center; justify-content: center;
  font-family: inherit; cursor: pointer; border-radius: 0; box-sizing: border-box; user-select: none;
  background-color: var(--cb-btn-bg, var(--cb-primario, #1e293b));
  color: var(--cb-btn-color, var(--cb-primarioTexto, #ffffff));
  border-color: var(--cb-btn-borde, #0f172a);
  box-shadow: var(--cb-btn-sombra, none);
  transition: background-color 0.14s ease, color 0.14s ease, border-color 0.14s ease,
              box-shadow 0.14s ease, opacity 0.14s ease, transform 0.1s ease;
}
.cb-boton:hover:not(:disabled) {
  background-color: var(--cb-hover-bg, var(--cb-btn-bg));
  color: var(--cb-hover-color, var(--cb-btn-color));
  border-color: var(--cb-hover-borde, var(--cb-btn-borde));
  box-shadow: var(--cb-hover-sombra, var(--cb-btn-sombra, 0 2px 6px rgba(15, 23, 42, 0.22)));
  opacity: var(--cb-hover-opacidad, 0.88);
  transform: var(--cb-hover-transform, translateY(-1px));
}
.cb-boton:active:not(:disabled) {
  background-color: var(--cb-activo-bg, var(--cb-hover-bg, var(--cb-btn-bg)));
  opacity: 1; transform: var(--cb-activo-transform, translateY(0));
}
.cb-boton:focus-visible { outline: 2px solid var(--cb-focus-borde, #0f172a); outline-offset: 2px; }
.cb-boton.cb-boton-seleccionado:not(:disabled) {
  background-color: var(--cb-seleccionado-bg, var(--cb-btn-bg));
  color: var(--cb-seleccionado-color, var(--cb-btn-color));
  border-color: var(--cb-seleccionado-borde, var(--cb-btn-borde));
}
.cb-boton:disabled {
  cursor: not-allowed; background-color: var(--cb-disabled-bg, var(--cb-btn-bg));
  color: var(--cb-disabled-color, var(--cb-btn-color)); opacity: var(--cb-disabled-opacidad, 0.65);
}
.cb-boton-icono, .cb-boton-texto { pointer-events: none; }
.cb-boton-icono { display: inline-flex; align-items: center; justify-content: center; flex-shrink: 0; line-height: 0; }
.cb-boton-texto { display: inline-block; line-height: 1.2; }
.cb-boton.cb-boton-inline {
  display: inline; padding: 0; margin: 0; width: auto; height: auto; border: none;
  background: transparent; box-shadow: none; font-size: inherit; font-family: inherit;
  font-weight: inherit; line-height: inherit; color: inherit; text-decoration: underline;
  vertical-align: baseline;
}
`;

export const Boton = definirComponente('Boton', (
  contenedor,
  {
    id = '',
    texto = '',
    tipo = 'button',
    inline = undefined,
    icono = null,
    posicionIcono = 'izquierda',
    tamanoIcono = 18,
    colorIcono = '',
    gap = 8,
    ancho = 'auto',
    alto = 40,
    relleno = '0 16px',
    alineacion = 'center',
    tamanio = undefined,
    peso = undefined,
    fuente = undefined,
    estiloFuente = undefined,
    font = null,
    formatos = [],
    fondo,
    color = '#1e293b',
    colorTexto = '#ffffff',
    borde = '#0f172a',
    anchoBorde = '2px',
    estiloBorde = 'solid',
    radio = '0px',
    sombra = undefined,
    anchoSombra = undefined,
    tamanioSombra = undefined,
    colorSombra = undefined,
    clase = '',
    seleccionado = false,
    deshabilitado = false,
    estados = {},
    css = null,
    formatearTexto = null,
    renderIcono = null,
    accion = null,
    title = '',
    ariaLabel = '',
  } = {}
) => {
  asegurarEstilos('boton', estilosBotonBase);
  const crearIcono = typeof renderIcono === 'function' ? renderIcono : Icono;
  const bgBase = fondo ?? color;
  const esInline = inline !== undefined ? Boolean(inline) : Boolean(contenedor._cbInlineContext);

  const btn = document.createElement('button');
  btn.type = tipo;
  if (id) btn.id = id;
  if (title) btn.title = title;
  if (ariaLabel) btn.setAttribute('aria-label', ariaLabel);
  btn.className = `cb-boton ${esInline ? 'cb-boton-inline' : ''} ${clase}`.trim();

  const mapAlineacion = { left: 'flex-start', center: 'center', right: 'flex-end', between: 'space-between' };

  if (!esInline) {
    btn.style.setProperty('--cb-btn-bg', bgBase);
    btn.style.setProperty('--cb-btn-color', colorTexto);
    btn.style.setProperty('--cb-btn-borde', borde);

    const sombraResuelta = resolverSombra(sombra, {
      anchoDefecto: 3,
      colorDefecto: borde,
      anchoExtra: anchoSombra ?? tamanioSombra,
      colorExtra: colorSombra,
    });
    if (sombraResuelta !== null) {
      btn.style.setProperty('--cb-btn-sombra', sombraResuelta);
      if (sombraResuelta === 'none') {
        btn.style.setProperty('--cb-hover-sombra', 'none');
      }
    }

    Object.assign(btn.style, {
      width: aCss(ancho),
      height: aCss(alto),
      padding: relleno,
      borderWidth: aCss(anchoBorde),
      borderStyle: estiloBorde,
      borderRadius: aCss(radio),
      justifyContent: mapAlineacion[alineacion] || 'center',
      gap: aCss(gap),
    });
  }

  aplicarEstilo(btn, { estados, css });

  const iconoWrap = document.createElement('span');
  iconoWrap.className = 'cb-boton-icono';
  const textoWrap = document.createElement('span');
  textoWrap.className = 'cb-boton-texto';

  let textoBase = '';
  let iconoBase = icono;
  let posicionIconoBase = posicionIcono;
  let tamanoIconoBase = tamanoIcono;
  let colorIconoBase = colorIcono;
  let estaSeleccionado = Boolean(seleccionado);
  let cache = {};

  const optsTexto = {
    formatearTexto,
    font,
    tamanio,
    fuente,
    peso,
    estiloFuente,
    formatos,
    defaultsFont: esInline ? {} : { tamanio: 14, peso: 'bold' },
  };

  const renderizarContenido = () => {
    const cfgEstado = btn.disabled
      ? estados.disabled
      : (estaSeleccionado ? estados.seleccionado : estados.normal);

    const txt = cfgEstado?.texto !== undefined ? cfgEstado.texto : textoBase;
    const ico = cfgEstado?.icono !== undefined ? cfgEstado.icono : iconoBase;
    const posIco = cfgEstado?.posicionIcono ?? posicionIconoBase;
    const tamIco = cfgEstado?.tamanoIcono ?? tamanoIconoBase;
    const colIco = cfgEstado?.colorIcono || colorIconoBase || colorTexto;

    const tieneTexto = txt !== null && txt !== undefined && txt !== '';
    const tieneIcono = !esInline && ico !== null && ico !== undefined && ico !== '';

    if (tieneIcono && (cache.ico !== ico || cache.tamIco !== tamIco || cache.colIco !== colIco)) {
      iconoWrap.innerHTML = '';
      iconoWrap.style.width = aCss(tamIco);
      iconoWrap.style.height = aCss(tamIco);
      if (ico instanceof HTMLElement) iconoWrap.appendChild(ico);
      else if (typeof ico === 'string' && ico.trim().startsWith('<svg')) iconoWrap.innerHTML = ico;
      else iconoWrap.innerHTML = crearIcono(String(ico), { tamano: tamIco, color: colIco });
    }

    if (tieneTexto && cache.txt !== txt) {
      renderizarTexto(textoWrap, txt, optsTexto);
    }

    const cambioOrden = cache.posIco !== posIco || (tieneIcono !== iconoWrap.isConnected) || (tieneTexto !== textoWrap.isConnected);
    if (cambioOrden) {
      if (!esInline) btn.style.flexDirection = (posIco === 'arriba' || posIco === 'abajo') ? 'column' : 'row';
      const iconoPrimero = posIco === 'izquierda' || posIco === 'arriba';
      if (iconoPrimero) {
        if (tieneIcono) btn.appendChild(iconoWrap); else iconoWrap.remove();
        if (tieneTexto) btn.appendChild(textoWrap); else textoWrap.remove();
      } else {
        if (tieneTexto) btn.appendChild(textoWrap); else textoWrap.remove();
        if (tieneIcono) btn.appendChild(iconoWrap); else iconoWrap.remove();
      }
    }

    cache = { txt, ico, posIco, tamIco, colIco };
  };

  const sincronizarEstado = () => {
    btn.classList.toggle('cb-boton-seleccionado', estaSeleccionado);
    btn.setAttribute('aria-pressed', String(estaSeleccionado));
    btn.setAttribute('data-estado', btn.disabled ? 'disabled' : (estaSeleccionado ? 'seleccionado' : 'normal'));
    renderizarContenido();
  };

  const api = {
    elemento: btn,
    establecerTexto: (nuevoTexto) => {
      resolverValor(nuevoTexto, (res) => { textoBase = res ?? ''; sincronizarEstado(); });
    },
    establecerIcono: (nuevoIcono, opcionesIcono = {}) => {
      iconoBase = nuevoIcono;
      if (opcionesIcono.posicionIcono !== undefined) posicionIconoBase = opcionesIcono.posicionIcono;
      if (opcionesIcono.tamanoIcono !== undefined) tamanoIconoBase = opcionesIcono.tamanoIcono;
      if (opcionesIcono.colorIcono !== undefined) colorIconoBase = opcionesIcono.colorIcono;
      sincronizarEstado();
    },
    seleccionar: (valor = true) => { estaSeleccionado = Boolean(valor); sincronizarEstado(); },
    estaSeleccionado: () => estaSeleccionado,
    deshabilitar: () => { btn.disabled = true; sincronizarEstado(); },
    habilitar: () => { btn.disabled = false; sincronizarEstado(); },
  };

  btn.addEventListener('click', (ev) => {
    if (!btn.disabled && typeof accion === 'function') accion(ev, api);
  });

  if (deshabilitado) btn.disabled = true;
  resolverValor(texto, (res) => { textoBase = res ?? ''; sincronizarEstado(); });
  contenedor.appendChild(btn);

  return api;
});