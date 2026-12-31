import { formatearTexto as formateadorPorDefecto, font, aplicarFontElemento } from '../utils/index.js';

const KATEX_CSS = 'https://cdn.jsdelivr.net/npm/katex@0.16.11/dist/katex.min.css';
const KATEX_JS = 'https://cdn.jsdelivr.net/npm/katex@0.16.11/dist/katex.min.js';

let formateadorGlobal = formateadorPorDefecto;
const nodosInline = new Map();
let contadorInline = 0;
let promesaKaTeX = null;
const REGEX_SLOT = /\u0000cb_inline_(cb-in-\d+)\u0000/gi;

export function configurarFormateador(fn) {
  formateadorGlobal = typeof fn === 'function' ? fn : null;
}

export function asegurarEstilos(id, css) {
  if (typeof document === 'undefined') return;
  if (document.querySelector(`style[data-cb-style="${id}"]`)) return;

  const style = document.createElement('style');
  style.setAttribute('data-cb-style', id);
  style.textContent = css;
  document.head.appendChild(style);
}

export function cargarKaTeX() {
  if (typeof window === 'undefined') return Promise.resolve(null);
  if (window.katex) return Promise.resolve(window.katex);
  if (promesaKaTeX) return promesaKaTeX;

  promesaKaTeX = new Promise((resolve, reject) => {
    if (!document.querySelector('link[data-cb-katex-css]')) {
      const link = document.createElement('link');
      link.rel = 'stylesheet';
      link.href = KATEX_CSS;
      link.setAttribute('data-cb-katex-css', '1');
      document.head.appendChild(link);
    }

    const scriptExistente = document.querySelector('script[data-cb-katex-js]');
    if (scriptExistente) {
      scriptExistente.addEventListener('load', () => resolve(window.katex), { once: true });
      scriptExistente.addEventListener('error', (err) => {
        promesaKaTeX = null;
        reject(err);
      }, { once: true });
      return;
    }

    const script = document.createElement('script');
    script.src = KATEX_JS;
    script.async = true;
    script.setAttribute('data-cb-katex-js', '1');
    script.onload = () => resolve(window.katex);
    script.onerror = (err) => {
      promesaKaTeX = null;
      reject(err);
    };
    document.head.appendChild(script);
  });

  return promesaKaTeX;
}

export function crearFmt(formatearTexto) {
  if (formatearTexto === false) return (texto) => texto;
  const fn = typeof formatearTexto === 'function' ? formatearTexto : formateadorGlobal;
  return (texto, ...formatos) => (typeof fn === 'function' ? fn(texto, ...formatos) : texto);
}

export function aCss(valor) {
  return typeof valor === 'number' ? `${valor}px` : valor;
}

export function esContenedor(valor) {
  return Boolean(valor && (valor instanceof HTMLElement || valor instanceof DocumentFragment));
}

export function validarContenedor(contenedor, nombreComponente) {
  if (!esContenedor(contenedor)) {
    console.warn(`${nombreComponente}(): se requiere un contenedor válido.`);
    return false;
  }
  return true;
}

function registrarSlotInline(fn) {
  if (nodosInline.size >= 300) {
    const primeraClave = nodosInline.keys().next().value;
    if (primeraClave !== undefined) nodosInline.delete(primeraClave);
  }
  const id = `cb-in-${++contadorInline}`;
  nodosInline.set(id, fn);
  return `\u0000cb_inline_${id}\u0000`;
}

export function definirComponente(nombre, renderFn) {
  return function (...args) {
    if (esContenedor(args[0])) {
      return renderFn(args[0], ...args.slice(1));
    }
    const montar = (contenedor) => {
      if (!validarContenedor(contenedor, nombre)) return null;
      return renderFn(contenedor, ...args);
    };
    montar._cbComponente = true;
    montar._cbInline = true;
    montar.toString = () => registrarSlotInline(montar);
    return montar;
  };
}

export function resolverValor(fuente, alResolver, alError = null) {
  if (typeof alResolver !== 'function') return;
  if (fuente?._cbComponente || fuente?._cbInline) {
    alResolver(fuente);
    return;
  }

  try {
    const resultado = typeof fuente === 'function' ? fuente() : fuente;
    if (resultado && typeof resultado.then === 'function') {
      resultado
        .then((val) => alResolver(val))
        .catch((err) => {
          if (typeof alError === 'function') alError(err);
          else console.error('resolverValor(): error al resolver promesa', err);
        });
      return;
    }
    alResolver(resultado);
  } catch (err) {
    if (typeof alError === 'function') alError(err);
    else console.error('resolverValor(): error al ejecutar función', err);
  }
}

export function montarHijos(contenedor, contenido) {
  if (!contenedor || contenido === null || contenido === undefined || contenido === false) return;
  if (typeof contenido === 'function') {
    contenido(contenedor);
    return;
  }
  const lista = Array.isArray(contenido) ? contenido : [contenido];
  lista.forEach((item) => {
    if (item === null || item === undefined || item === false) return;
    if (typeof item === 'function') item(contenedor);
    else if (typeof Node !== 'undefined' && item.elemento instanceof Node) contenedor.appendChild(item.elemento);
    else if (typeof Node !== 'undefined' && item instanceof Node) contenedor.appendChild(item);
  });
}

function crearFragmentoInline(fn) {
  const frag = document.createDocumentFragment();
  frag._cbInlineContext = true;
  fn(frag);
  return frag;
}

function hidratarSlots(nodo) {
  nodo.querySelectorAll('[data-cb-slot]').forEach((slot) => {
    const id = slot.getAttribute('data-cb-slot')?.toLowerCase();
    const fn = nodosInline.get(id);
    if (fn) {
      slot.replaceWith(crearFragmentoInline(fn));
    } else {
      slot.remove();
    }
  });
}

function aplicarFormatosHtml(el, listaFormatos) {
  if (!el || !Array.isArray(listaFormatos) || listaFormatos.length === 0) return;
  for (const f of listaFormatos) {
    if (f && typeof f === 'object' && f._cbFont) {
      aplicarFontElemento(el, f);
      continue;
    }
    if (typeof f !== 'string') continue;
    if (f === 'negrita') el.style.fontWeight = 'bold';
    else if (f === 'cursiva') el.style.fontStyle = 'italic';
    else if (f === 'subrayado') el.style.textDecoration = 'underline';
    else if (f === 'tachado') el.style.textDecoration = 'line-through';
    else if (f === 'mayuscula') el.style.textTransform = 'uppercase';
    else if (f === 'minuscula') el.style.textTransform = 'lowercase';
    else if (f === 'capitalizar') el.style.textTransform = 'capitalize';
    else if (f.startsWith('color:')) el.style.color = f.slice(6).trim();
    else if (f.startsWith('tamanio:') || f.startsWith('size:')) {
      aplicarFontElemento(el, font({ tamanio: f.slice(f.indexOf(':') + 1).trim() }));
    } else if (/^\d+(\.\d+)?px$/i.test(f.trim())) {
      el.style.fontSize = f.trim();
    } else if (f.startsWith('fuente:') || f.startsWith('font:')) {
      aplicarFontElemento(el, font(f.slice(f.indexOf(':') + 1).trim()));
    } else if (f.startsWith('estilo:')) {
      aplicarFontElemento(el, font({ estilo: f.slice(7).trim() }));
    } else if (f.startsWith('peso:')) {
      aplicarFontElemento(el, font({ peso: f.slice(5).trim() }));
    }
  }
}

export function combinarFont(cfgFont, overrides = {}, defaults = {}) {
  const base = { ...defaults };
  const fObj = typeof cfgFont === 'string'
    ? font(cfgFont)
    : (cfgFont && typeof cfgFont === 'object' ? (cfgFont._cbFont ? cfgFont : font(cfgFont)) : null);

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

export function renderizarTexto(
  destino,
  entrada,
  {
    formatearTexto = null,
    permitirHtml = false,
    font: cfgFont = null,
    tamanio = undefined,
    fuente = undefined,
    proveedor = undefined,
    respaldo = undefined,
    peso = undefined,
    estiloFuente = undefined,
    interlineado = undefined,
    espaciado = undefined,
    defaultsFont = {},
    formatos = [],
  } = {}
) {
  if (!destino) return;
  destino.textContent = '';

  const fmt = crearFmt(formatearTexto);
  const usarHtml = permitirHtml || formatearTexto !== false;

  const fontFinal = combinarFont(
    cfgFont,
    { tamanio, fuente, proveedor, respaldo, peso, estilo: estiloFuente, interlineado, espaciado },
    defaultsFont
  );

  const formatosNorm = (Array.isArray(formatos) ? formatos : [formatos]).filter(Boolean);
  const listaFormatos = [
    ...formatosNorm,
    ...(fontFinal ? [fontFinal] : []),
  ];

  const partes = Array.isArray(entrada) ? entrada : [entrada];
  const esNodo = (v) => typeof Node !== 'undefined' && v instanceof Node;
  const tieneNodosDom = partes.some((p) => esNodo(p) || esNodo(p?.elemento));

  if (!tieneNodosDom) {
    const cadena = partes
      .map((p) => {
        if (p === null || p === undefined || p === false) return '';
        if (typeof p === 'function') return registrarSlotInline(p);
        return String(p);
      })
      .join('');

    if (!usarHtml) {
      if (fontFinal) aplicarFontElemento(destino, fontFinal);
      let ultimo = 0;
      REGEX_SLOT.lastIndex = 0;
      let m;
      while ((m = REGEX_SLOT.exec(cadena)) !== null) {
        if (m.index > ultimo) destino.appendChild(document.createTextNode(cadena.slice(ultimo, m.index)));
        const fn = nodosInline.get(m[1].toLowerCase());
        if (fn) destino.appendChild(crearFragmentoInline(fn));
        ultimo = REGEX_SLOT.lastIndex;
      }
      if (ultimo < cadena.length) destino.appendChild(document.createTextNode(cadena.slice(ultimo)));
      return;
    }

    if (permitirHtml) {
      if (fontFinal) aplicarFontElemento(destino, fontFinal);
      if (formatosNorm.length > 0) aplicarFormatosHtml(destino, formatosNorm);
      const html = cadena.replace(
        REGEX_SLOT,
        (_, id) => `<span data-cb-slot="${id.toLowerCase()}"></span>`
      );
      const temp = document.createElement('span');
      temp.innerHTML = html;
      hidratarSlots(temp);
      while (temp.firstChild) destino.appendChild(temp.firstChild);
      return;
    }

    const html = fmt(cadena, ...listaFormatos).replace(
      REGEX_SLOT,
      (_, id) => `<span data-cb-slot="${id.toLowerCase()}"></span>`
    );
    const temp = document.createElement('span');
    temp.innerHTML = html;
    hidratarSlots(temp);
    while (temp.firstChild) destino.appendChild(temp.firstChild);
    return;
  }

  if (fontFinal) aplicarFontElemento(destino, fontFinal);
  if (permitirHtml && formatosNorm.length > 0) aplicarFormatosHtml(destino, formatosNorm);
  partes.forEach((parte) => {
    if (parte === null || parte === undefined || parte === false) return;
    if (typeof parte === 'function') destino.appendChild(crearFragmentoInline(parte));
    else if (esNodo(parte)) destino.appendChild(parte);
    else if (esNodo(parte?.elemento)) destino.appendChild(parte.elemento);
    else {
      const span = document.createElement('span');
      renderizarTexto(span, String(parte), { formatearTexto, permitirHtml, formatos: formatosNorm });
      while (span.firstChild) destino.appendChild(span.firstChild);
    }
  });
}