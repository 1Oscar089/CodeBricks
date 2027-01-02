/**
 * utilidades/dom.js — Núcleo DOM de CodeBricks.
 * Recursión máxima: MAX_PROFUNDIDAD = 32 niveles de componentes.
 * Hijos ilimitados por contenedor.
 */

import { formatearTexto } from './formatearTexto.js';
import { aplicarFontElemento, font } from './fuentes.js';

export const MAX_PROFUNDIDAD = 32;

let _pilaNivel = 0;
const nodosInline = new Map();
let contadorInline = 0;
const REGEX_SLOT = /\u0000cb_inline_(cb-in-\d+)\u0000/gi;

// ═══════════════ ESTILOS ═══════════════

export function asegurarEstilos(id, css) {
  if (typeof document === 'undefined') return;
  if (document.querySelector(`style[data-cb-style="${id}"]`)) return;
  const style = document.createElement('style');
  style.setAttribute('data-cb-style', id);
  style.textContent = css;
  document.head.appendChild(style);
}

// ═══════════════ UTILIDADES BÁSICAS ═══════════════

export function aCss(valor) {
  if (valor === undefined || valor === null) return '';
  if (typeof valor === 'number') return `${valor}px`;
  return String(valor);
}

export function esContenedor(valor) {
  if (typeof HTMLElement === 'undefined') return false;
  return valor instanceof HTMLElement || valor instanceof DocumentFragment;
}

export function validarContenedor(contenedor, nombre = 'Componente') {
  if (!esContenedor(contenedor)) {
    console.warn(`${nombre}(): se requiere un contenedor válido (HTMLElement o DocumentFragment).`);
    return false;
  }
  return true;
}

// ═══════════════ SLOTS INLINE ═══════════════

function registrarSlotInline(fn) {
  if (nodosInline.size >= 500) {
    const primera = nodosInline.keys().next().value;
    if (primera !== undefined) nodosInline.delete(primera);
  }
  const id = `cb-in-${++contadorInline}`;
  nodosInline.set(id, fn);
  return `\u0000cb_inline_${id}\u0000`;
}

function crearFragmentoInline(fn) {
  const frag = document.createDocumentFragment();
  frag._cbInlineContext = true;
  try {
    fn(frag);
  } catch (err) {
    console.error('crearFragmentoInline(): error al montar componente inline', err);
  }
  return frag;
}

export function hidratarSlots(nodo) {
  if (!nodo || typeof nodo.querySelectorAll !== 'function') return;
  nodo.querySelectorAll('[data-cb-slot]').forEach((slot) => {
    const id = (slot.getAttribute('data-cb-slot') || '').toLowerCase();
    const fn = nodosInline.get(id);
    if (fn) slot.replaceWith(crearFragmentoInline(fn));
    else slot.remove();
  });
}

// ═══════════════ DEFINIR COMPONENTE ═══════════════

export function definirComponente(nombre, renderFn, opciones = {}) {
  const { bloque = true } = opciones;

  const component = function (...args) {
    const esBloque = esContenedor(args[0]);

    if (esBloque) {
      if (_pilaNivel >= MAX_PROFUNDIDAD) {
        console.warn(`${nombre}(): límite de recursividad (${MAX_PROFUNDIDAD}) alcanzado.`);
        return null;
      }
      _pilaNivel++;
      try {
        return renderFn(args[0], args[1] || {});
      } finally {
        _pilaNivel--;
      }
    }

    const config = args[0] || {};
    const montar = function (contenedor) {
      if (!validarContenedor(contenedor, nombre)) return null;
      return component(contenedor, config);
    };
    montar._cbComponente = true;
    montar._cbInline = true;
    montar._cbNombre = nombre;
    montar._cbBloque = bloque;
    montar.toString = () => registrarSlotInline(montar);
    return montar;
  };

  component._cbNombre = nombre;
  component._cbBloque = bloque;
  return component;
}

// ═══════════════ RESOLVER VALOR (lazy / promesas) ═══════════════

export function resolverValor(fuente, alResolver, alError = null) {
  if (typeof alResolver !== 'function') return;

  if (fuente && (fuente._cbComponente || fuente._cbInline)) {
    alResolver(fuente);
    return;
  }

  try {
    const resultado = typeof fuente === 'function' ? fuente() : fuente;
    if (resultado && typeof resultado.then === 'function') {
      resultado.then((val) => alResolver(val)).catch((err) => {
        if (typeof alError === 'function') alError(err);
        else console.error('resolverValor(): error en promesa', err);
      });
      return;
    }
    alResolver(resultado);
  } catch (err) {
    if (typeof alError === 'function') alError(err);
    else console.error('resolverValor(): error al ejecutar función', err);
  }
}

// ═══════════════ MONTAR HIJOS ═══════════════

export function montarHijos(contenedor, contenido) {
  if (!contenedor || contenido === null || contenido === undefined || contenido === false) return;
  _montarItem(contenedor, contenido);
}

function _montarItem(contenedor, contenido) {
  if (contenido === null || contenido === undefined || contenido === false) return;

  // Promesa → preserva nivel
  if (contenido && typeof contenido.then === 'function') {
    const nivelCapturado = _pilaNivel;
    contenido
      .then((val) => {
        const nivelActual = _pilaNivel;
        _pilaNivel = nivelCapturado;
        try {
          _montarItem(contenedor, val);
        } finally {
          _pilaNivel = nivelActual;
        }
      })
      .catch((err) => console.error('montarHijos(): error en promesa', err));
    return;
  }

  // Array → recursión por cada item
  if (Array.isArray(contenido)) {
    contenido.forEach((item) => _montarItem(contenedor, item));
    return;
  }

  // Función
  if (typeof contenido === 'function') {
    if (contenido._cbComponente) {
      try {
        contenido(contenedor);
      } catch (err) {
        console.error('montarHijos(): error al montar componente', err);
      }
      return;
    }
    // Función lazy
    const nivelCapturado = _pilaNivel;
    resolverValor(
      contenido,
      (val) => {
        const nivelActual = _pilaNivel;
        _pilaNivel = nivelCapturado;
        try {
          _montarItem(contenedor, val);
        } finally {
          _pilaNivel = nivelActual;
        }
      },
      (err) => console.error('montarHijos(): error en función lazy', err)
    );
    return;
  }

  // String → formatear HTML + hidratar slots
  if (typeof contenido === 'string') {
    const html = formatearTexto(contenido);
    const temp = document.createElement('span');
    temp.innerHTML = html;
    hidratarSlots(temp);
    while (temp.firstChild) contenedor.appendChild(temp.firstChild);
    return;
  }

  // Número / booleano
  if (typeof contenido === 'number' || typeof contenido === 'boolean') {
    contenedor.appendChild(document.createTextNode(String(contenido)));
    return;
  }

  // Nodo DOM directo
  if (typeof Node !== 'undefined' && contenido instanceof Node) {
    contenedor.appendChild(contenido);
    return;
  }

  // { elemento: Node }
  if (contenido && contenido.elemento instanceof Node) {
    contenedor.appendChild(contenido.elemento);
    return;
  }

  // { elemento: cualquier cosa }
  if (contenido && contenido.elemento !== undefined) {
    _montarItem(contenedor, contenido.elemento);
    return;
  }

  // { contenido: cualquier cosa }
  if (contenido && contenido.contenido !== undefined) {
    _montarItem(contenedor, contenido.contenido);
    return;
  }
}

// ═══════════════ RENDERIZAR TEXTO ═══════════════

export function renderizarTexto(destino, entrada, opciones = {}) {
  if (!destino) return;
  const { formatos = [] } = opciones;

  if (typeof entrada === 'string' || Array.isArray(entrada)) {
    const partes = Array.isArray(entrada) ? entrada : [entrada];
    const cadena = partes
      .map((p) => {
        if (p === null || p === undefined || p === false) return '';
        if (typeof p === 'function' && p._cbComponente) return registrarSlotInline(p);
        if (typeof p === 'function' && p._cbInline) return p.toString();
        return String(p);
      })
      .join('');

    const html = formatearTexto(cadena, ...formatos);
    destino.innerHTML = html;
    hidratarSlots(destino);
    return;
  }

  montarHijos(destino, entrada);
}

// ═══════════════ CONTENEDORES AUXILIARES ═══════════════

export function crearContenedor(tipo = 'div', opciones = {}) {
  const el = document.createElement(tipo);
  const { clase, id, estilo } = opciones;
  if (clase) el.classList.add(...String(clase).split(/\s+/).filter(Boolean));
  if (id) el.id = id;
  if (estilo && typeof estilo === 'object') Object.assign(el.style, estilo);
  return el;
}

export function crearContenedorInline(opciones = {}) {
  const el = crearContenedor('span', opciones);
  el.style.display = 'inline-block';
  return el;
}

export function esInlineContext(contenedor) {
  return Boolean(contenedor && contenedor._cbInlineContext);
}

// ═══════════════ FONT COMBINADO (compat) ═══════════════

export function combinarFont(cfgFont, overrides = {}, defaults = {}) {
  const base = { ...defaults };
  const fObj =
    typeof cfgFont === 'string'
      ? font(cfgFont)
      : cfgFont && typeof cfgFont === 'object'
        ? cfgFont._cbFont
          ? cfgFont
          : font(cfgFont)
        : null;

  if (fObj) {
    for (const [k, v] of Object.entries(fObj)) {
      if (k !== '_cbFont' && v !== undefined && v !== '') {
        if (k === 'nombre') continue;
        base[k] = v;
      }
    }
    if (fObj.nombre) base.fuente = fObj.nombre;
  }

  for (const [k, v] of Object.entries(overrides)) {
    if (v !== undefined && v !== null && v !== '') base[k] = v;
  }

  return Object.keys(base).length > 0 ? font(base) : null;
}