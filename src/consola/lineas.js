/**
 * Agrega una línea a la salida de la consola.
 * tipos: 'normal' | 'ok' | 'error' | 'aviso' | 'info'
 */
export function escribirLinea(consola, texto = '', {
  tipo = 'normal',
  prefijo = '',
  color = '',
  html = false,
  autoScroll = true,
} = {}) {
  const salida = consola?.salida || consola;
  if (!salida) return null;

  const linea = document.createElement('div');
  linea.className = `cb-consola-linea ${tipo !== 'normal' ? tipo : ''}`.trim();
  if (color) linea.style.color = color;

  if (prefijo) {
    const spanPrefijo = document.createElement('span');
    spanPrefijo.className = 'cb-consola-prompt';
    spanPrefijo.textContent = prefijo;
    linea.appendChild(spanPrefijo);
  }

  const contenido = document.createElement('span');
  if (html) contenido.innerHTML = String(texto);
  else contenido.textContent = String(texto);
  linea.appendChild(contenido);

  salida.appendChild(linea);

  if (autoScroll) {
    salida.scrollTop = salida.scrollHeight;
  }

  return linea;
}

/**
 * Limpia todas las líneas de la consola.
 */
export function limpiarConsola(consola) {
  const salida = consola?.salida || consola;
  if (!salida) return;
  salida.innerHTML = '';
}