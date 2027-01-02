/**
 * utilidades/fuentes.js — Manejo tipográfico.
 */

const PROVEEDORES = {
  google: (nombre, pesos = [300, 400, 500, 600, 700]) =>
    `https://fonts.googleapis.com/css2?family=${encodeURIComponent(nombre).replace(/%20/g, '+')}:wght@${pesos.join(';')}&display=swap`,
  fontshare: (nombre, pesos = [300, 400, 500, 600, 700]) =>
    `https://api.fontshare.com/v2/css?f[]=${encodeURIComponent(nombre.toLowerCase().replace(/\s+/g, '-'))}@${pesos.join(',')}&display=swap`,
  bunny: (nombre, pesos = [300, 400, 500, 600, 700]) =>
    `https://fonts.bunny.net/css?family=${encodeURIComponent(nombre.toLowerCase()).replace(/%20/g, '-')}:${pesos.join(',')}&display=swap`,
};

const FUENTES_SISTEMA = new Set([
  'serif', 'sans-serif', 'monospace', 'cursive', 'fantasy',
  'system-ui', 'ui-sans-serif', 'ui-serif', 'ui-monospace',
  'inherit', 'initial', 'unset',
  'arial', 'helvetica', 'georgia', 'times new roman', 'courier new',
  'verdana', 'tahoma', 'trebuchet ms', 'segoe ui',
]);

const ESTILOS_ALIAS = {
  normal: 'normal', cursiva: 'italic', italic: 'italic',
  oblicua: 'oblique', oblique: 'oblique',
};

const PESOS_ALIAS = {
  fino: '300', normal: '400', medio: '500',
  seminegrita: '600', negrita: '700', extranegrita: '800',
  bold: 'bold', bolder: 'bolder',
};

const fuentesCargadas = new Set();

function normalizarPx(v) {
  if (v === undefined || v === null || v === '') return '';
  if (typeof v === 'number') return `${v}px`;
  const s = String(v).trim();
  return /^\d+(\.\d+)?$/.test(s) ? `${s}px` : s;
}

function esSistema(nombre) {
  const limpio = String(nombre || '').trim().toLowerCase().replace(/['"]/g, '');
  if (!limpio) return true;
  if (limpio.includes(',')) return true;
  return FUENTES_SISTEMA.has(limpio);
}

function construirFamily(nombre, respaldo = 'sans-serif') {
  const limpio = String(nombre || '').trim();
  if (!limpio) return '';
  if (esSistema(limpio)) return limpio.replace(/"/g, "'");
  return `'${limpio.replace(/['"]/g, '')}', ${respaldo}`;
}

export function cargarFuente(nombreFuente, proveedor = 'google', pesos = [300, 400, 500, 600, 700]) {
  if (!nombreFuente || typeof document === 'undefined') return;
  const prov = String(proveedor || 'google').toLowerCase().trim();
  if (prov === 'sistema' || prov === 'local' || prov === 'none') return;
  if (esSistema(nombreFuente)) return;

  const nombreLimpio = String(nombreFuente).trim().replace(/['"]/g, '');
  const generarUrl = PROVEEDORES[prov];
  if (!generarUrl) return;

  const clave = `${prov}:${nombreLimpio.toLowerCase()}`;
  if (fuentesCargadas.has(clave) || document.querySelector(`link[data-cb-font-link="${clave}"]`)) {
    fuentesCargadas.add(clave);
    return;
  }

  const linkEl = document.createElement('link');
  linkEl.rel = 'stylesheet';
  linkEl.href = generarUrl(nombreLimpio, pesos);
  linkEl.setAttribute('data-cb-font-link', clave);
  document.head.appendChild(linkEl);
  fuentesCargadas.add(clave);
}

export function aplicarFontGlobal(nombreFuente, proveedor = 'google', respaldo = 'sans-serif', pesos) {
  if (!nombreFuente || typeof document === 'undefined') return;
  cargarFuente(nombreFuente, proveedor, pesos);

  const family = construirFamily(nombreFuente, respaldo);
  let styleEl = document.querySelector('style[data-cb-font-global]');
  if (!styleEl) {
    styleEl = document.createElement('style');
    styleEl.setAttribute('data-cb-font-global', 'true');
    document.head.appendChild(styleEl);
  }
  styleEl.textContent = `body { font-family: ${family}; }`;
}

export function font(arg1, arg2 = undefined, arg3 = undefined) {
  let base = {};

  if (arg1 && typeof arg1 === 'object') {
    if (arg1._cbFont) return arg1;
    base = { ...arg1 };
  } else if (typeof arg1 === 'number') {
    base.tamanio = arg1;
    if (typeof arg2 === 'string') base.fuente = arg2;
    else if (arg2 && typeof arg2 === 'object') base = { ...base, ...arg2 };
    if (typeof arg3 === 'string') base.proveedor = arg3;
    else if (arg3 && typeof arg3 === 'object') base = { ...base, ...arg3 };
  } else if (typeof arg1 === 'string') {
    base.fuente = arg1;
    if (typeof arg2 === 'string') {
      if (PROVEEDORES[arg2.toLowerCase()] || arg2 === 'sistema' || arg2 === 'local') {
        base.proveedor = arg2;
      } else {
        base.respaldo = arg2;
      }
    } else if (arg2 && typeof arg2 === 'object') {
      base = { ...base, ...arg2 };
    }
    if (typeof arg3 === 'string') base.respaldo = arg3;
    else if (arg3 && typeof arg3 === 'object') base = { ...base, ...arg3 };
  }

  const proveedor = base.proveedor || 'google';
  const respaldo = base.respaldo || 'sans-serif';
  const nombreFuente = base.fuente || base.nombre || '';

  if (nombreFuente) {
    cargarFuente(nombreFuente, proveedor, base.pesos);
    if (base.global) aplicarFontGlobal(nombreFuente, proveedor, respaldo, base.pesos);
  }

  const cfg = { _cbFont: true };
  if (nombreFuente) {
    cfg.nombre = String(nombreFuente).trim();
    cfg.proveedor = proveedor;
    cfg.respaldo = respaldo;
    cfg.fuente = construirFamily(nombreFuente, respaldo);
  }
  if (base.tamanio !== undefined && base.tamanio !== null && base.tamanio !== '') cfg.tamanio = normalizarPx(base.tamanio);
  if (base.estilo !== undefined && base.estilo !== '') {
    const e = String(base.estilo).trim().toLowerCase();
    cfg.estilo = ESTILOS_ALIAS[e] || base.estilo;
  }
  if (base.peso !== undefined && base.peso !== '') {
    const p = String(base.peso).trim().toLowerCase();
    cfg.peso = PESOS_ALIAS[p] || String(base.peso);
  }
  if (base.interlineado !== undefined && base.interlineado !== '') cfg.interlineado = String(base.interlineado);
  if (base.espaciado !== undefined && base.espaciado !== '') cfg.espaciado = normalizarPx(base.espaciado);
  if (base.color) cfg.color = String(base.color).trim();
  if (base.decoracion) cfg.decoracion = String(base.decoracion).trim();
  if (base.transformar) cfg.transformar = String(base.transformar).trim();

  return cfg;
}

font.global = (nombreFuente, proveedor = 'google', respaldo = 'sans-serif', opciones = {}) => {
  aplicarFontGlobal(nombreFuente, proveedor, respaldo, opciones.pesos);
  return font(nombreFuente, proveedor, { ...opciones, respaldo });
};

font.cargar = cargarFuente;
font.proveedores = PROVEEDORES;

export function construirEstiloFont(cfg) {
  if (!cfg || typeof cfg !== 'object') return '';
  const f = cfg._cbFont ? cfg : font(cfg);
  const r = [];
  if (f.tamanio) r.push(`font-size: ${f.tamanio}`);
  if (f.fuente) r.push(`font-family: ${String(f.fuente).replace(/"/g, "'")}`);
  if (f.estilo) r.push(`font-style: ${f.estilo}`);
  if (f.peso) r.push(`font-weight: ${f.peso}`);
  if (f.interlineado) r.push(`line-height: ${f.interlineado}`);
  if (f.espaciado) r.push(`letter-spacing: ${f.espaciado}`);
  if (f.color) r.push(`color: ${f.color}`);
  if (f.decoracion) r.push(`text-decoration: ${f.decoracion}`);
  if (f.transformar) r.push(`text-transform: ${f.transformar}`);
  return r.join('; ');
}

export function aplicarFontElemento(el, cfg) {
  if (!el || !cfg) return;
  const f = cfg._cbFont ? cfg : font(cfg);
  if (f.tamanio) el.style.fontSize = f.tamanio;
  if (f.fuente) el.style.fontFamily = f.fuente;
  if (f.estilo) el.style.fontStyle = f.estilo;
  if (f.peso) el.style.fontWeight = f.peso;
  if (f.interlineado) el.style.lineHeight = f.interlineado;
  if (f.espaciado) el.style.letterSpacing = f.espaciado;
  if (f.color) el.style.color = f.color;
  if (f.decoracion) el.style.textDecoration = f.decoracion;
  if (f.transformar) el.style.textTransform = f.transformar;
}

export { PROVEEDORES, FUENTES_SISTEMA };