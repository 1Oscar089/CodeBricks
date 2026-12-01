import '../styles/badge.css';

/**
 * Crea una etiqueta (badge) en formato HTML con colores personalizados.
 * 
 * @param {string} text - El texto que se mostrará dentro de la etiqueta.
 * @param {string} [bgcolor='blue'] - Color de fondo en CSS (ej. 'black', '#ff0000'). Por defecto es 'blue'.
 * @param {string} [tcolor='white'] - Color del texto en CSS. Por defecto es 'white'.
 * @returns {string} El código HTML del <span> generado, o una cadena vacía si no hay texto.
 */
export function createBadge(text, bgcolor = 'blue', tcolor = 'white') {
  if (!text) return '';
  return `<span class="mi-badge" style="background-color: ${bgcolor}; color: ${tcolor};">${text}</span>`;
}
