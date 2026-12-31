export function crearEntradaConsola(consola, {
  prompt = '$',
  placeholder = 'Escribe un comando...',
  colorPrompt = '#38bdf8',
  fondo = 'transparent',
  colorTexto = '',
  colorPlaceholder = '',
  colorCursor = '',
  bordeSuperior = '#1e293b',
  anchoBordeSuperior = '2px',
  relleno = '',
  css = null,
  alEnviar = null,
  alLimpiar = null,
} = {}) {
  const raiz = consola?.elemento || consola;
  if (!raiz) return null;

  const fila = document.createElement('div');
  fila.className = 'cb-consola-input-fila';
  Object.assign(fila.style, {
    backgroundColor: fondo,
    borderTop: bordeSuperior === 'none' || bordeSuperior === false
      ? 'none'
      : `${anchoBordeSuperior} solid ${bordeSuperior}`,
  });
  if (relleno) fila.style.padding = relleno;
  if (css && typeof css === 'object') Object.assign(fila.style, css);

  if (colorPlaceholder) raiz.style.setProperty('--cb-con-placeholder', colorPlaceholder);
  if (colorCursor) raiz.style.setProperty('--cb-con-cursor', colorCursor);

  const spanPrompt = document.createElement('span');
  spanPrompt.className = 'cb-consola-prompt';
  spanPrompt.style.color = colorPrompt;
  spanPrompt.textContent = prompt;

  const input = document.createElement('input');
  input.type = 'text';
  input.className = 'cb-consola-input';
  input.placeholder = placeholder;
  input.autocomplete = 'off';
  input.spellcheck = false;
  if (colorTexto) input.style.color = colorTexto;

  fila.append(spanPrompt, input);
  raiz.appendChild(fila);

  const historial = [];
  let indiceHistorial = -1;

  input.addEventListener('keydown', (ev) => {
    if (ev.key === 'Enter') {
      const comando = input.value.trim();
      input.value = '';
      indiceHistorial = -1;
      if (comando) {
        historial.push(comando);
        if (typeof alEnviar === 'function') alEnviar(comando);
      }
      return;
    }
    if (ev.key === 'ArrowUp') {
      if (historial.length === 0) return;
      ev.preventDefault();
      indiceHistorial = indiceHistorial === -1 ? historial.length - 1 : Math.max(0, indiceHistorial - 1);
      input.value = historial[indiceHistorial];
      return;
    }
    if (ev.key === 'ArrowDown') {
      if (indiceHistorial === -1) return;
      ev.preventDefault();
      if (indiceHistorial < historial.length - 1) {
        indiceHistorial += 1;
        input.value = historial[indiceHistorial];
      } else {
        indiceHistorial = -1;
        input.value = '';
      }
      return;
    }
    if (ev.ctrlKey && ev.key.toLowerCase() === 'l') {
      ev.preventDefault();
      if (typeof alLimpiar === 'function') alLimpiar();
    }
  });

  raiz.addEventListener('click', (ev) => {
    if (ev.target.closest('.cb-nano-overlay')) return;
    if (window.getSelection?.().toString()) return;
    input.focus();
  });

  return {
    elemento: fila,
    input,
    enfocar: () => input.focus(),
    establecerPrompt: (nuevoPrompt) => { spanPrompt.textContent = nuevoPrompt; },
    obtenerHistorial: () => [...historial],
  };
}