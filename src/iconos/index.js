import { ICONOS_MARCAS } from './marcas.js';
import { ICONOS_SIDEBAR } from './sidebar.js';
import { ICONOS_INTERFAZ } from './interfaz.js';
import { uiIconos } from './ui.js';

export const TODOS_LOS_ICONOS = {
  ...uiIconos,
  ...ICONOS_INTERFAZ,
  ...ICONOS_MARCAS,
  ...ICONOS_SIDEBAR,
};

/**
 * Renderiza cualquier icono por nombre (ui, marcas, sidebar o interfaz).
 */
export function Icono(nombre, { tamano = 18, color = 'currentColor' } = {}) {
  const entrada = TODOS_LOS_ICONOS[nombre];
  if (!entrada) return '';
  const svg = typeof entrada === 'function' ? entrada(color) : entrada;
  return `<span style="display:inline-flex;width:${tamano}px;height:${tamano}px;color:${color};line-height:0;">${svg}</span>`;
}

/**
 * Devuelve el <svg> puro de un icono de sidebar (compatible con Boton).
 */
export function iconosSidebar(nombre = '') {
  if (!nombre) return { ...ICONOS_SIDEBAR };
  return ICONOS_SIDEBAR[nombre] || '';
}

/**
 * Devuelve el <svg> puro de un icono de marca (compatible con Boton).
 */
export function iconosMarcas(nombre = '') {
  if (!nombre) return { ...ICONOS_MARCAS };
  return ICONOS_MARCAS[nombre] || '';
}

export { ICONOS_MARCAS, ICONOS_SIDEBAR, ICONOS_INTERFAZ, uiIconos };