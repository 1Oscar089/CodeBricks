import { asegurarEstilos, aCss, definirComponente } from '../utilidades/dom.js';
import { aplicarEstilo } from '../utilidades/estilos.js';

const estilosConsola = /*css*/`
.cb-consola {
  position: relative;
  display: flex;
  flex-direction: column;
  width: 100%;
  box-sizing: border-box;
  overflow: hidden;
  font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
  font-size: 14px;
  line-height: 1.5;
  background-color: #0f172a;
  color: #e2e8f0;
  border: 2px solid #1e293b;
}
.cb-consola-barra {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 8px 12px;
  font-size: 12px;
  font-weight: bold;
  user-select: none;
  flex-shrink: 0;
  background-color: var(--cb-con-barra-bg, #1e293b);
  color: var(--cb-con-barra-color, #94a3b8);
  border-bottom: 2px solid var(--cb-con-barra-borde, #334155);
}
.cb-consola-salida {
  flex: 1;
  overflow-y: auto;
  padding: 12px;
  display: flex;
  flex-direction: column;
  gap: 4px;
  box-sizing: border-box;
  scrollbar-color: var(--cb-con-scroll-thumb, #334155) transparent;
}
.cb-consola-salida::-webkit-scrollbar { width: 8px; }
.cb-consola-salida::-webkit-scrollbar-thumb {
  background-color: var(--cb-con-scroll-thumb, #334155);
}
.cb-consola-linea {
  white-space: pre-wrap;
  word-break: break-word;
  margin: 0;
}
.cb-consola-input-fila {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 10px 12px;
  flex-shrink: 0;
  box-sizing: border-box;
}
.cb-consola-prompt {
  font-weight: bold;
  user-select: none;
  flex-shrink: 0;
}
.cb-consola-input {
  flex: 1;
  min-width: 0;
  background: transparent;
  border: none;
  outline: none;
  color: inherit;
  font-family: inherit;
  font-size: inherit;
  caret-color: var(--cb-con-cursor, currentColor);
}
.cb-consola-input::placeholder {
  color: var(--cb-con-placeholder, #64748b);
  opacity: 1;
}

/* Editor Nano integrado */
.cb-nano-overlay {
  position: absolute;
  inset: 0;
  z-index: 20;
  display: flex;
  flex-direction: column;
  background-color: var(--cb-nano-fondo, #0f172a);
  color: var(--cb-nano-texto, #e2e8f0);
  font-family: inherit;
  font-size: inherit;
}
.cb-nano-header {
  display: flex;
  justify-content: space-between;
  padding: 6px 12px;
  font-weight: bold;
  background-color: var(--cb-nano-header-fondo, #e2e8f0);
  color: var(--cb-nano-header-texto, #0f172a);
}
.cb-nano-editor {
  flex: 1;
  width: 100%;
  resize: none;
  border: none;
  outline: none;
  padding: 10px 12px;
  box-sizing: border-box;
  background: transparent;
  color: inherit;
  font-family: inherit;
  font-size: inherit;
  line-height: 1.5;
}
.cb-nano-estado {
  padding: 6px 12px;
  font-size: 12px;
  background-color: var(--cb-nano-estado-fondo, #1e293b);
  color: var(--cb-nano-estado-texto, #e2e8f0);
}
.cb-nano-estado.ok { color: #4ade80; }
.cb-nano-estado.error { color: #f87171; }
.cb-nano-estado.aviso { color: #fbbf24; }
.cb-nano-atajos {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  padding: 6px 12px;
  font-size: 12px;
  background-color: var(--cb-nano-atajos-fondo, #020617);
  color: var(--cb-nano-atajos-texto, #cbd5e1);
}
.cb-nano-tecla {
  display: inline-block;
  padding: 1px 5px;
  margin-right: 4px;
  font-weight: bold;
  background-color: var(--cb-nano-tecla-fondo, #e2e8f0);
  color: var(--cb-nano-tecla-texto, #0f172a);
}
`;

export const crearConsola = definirComponente('crearConsola', (
  contenedor,
  {
    titulo = 'consola@codebricks:/',
    mostrarBarra = true,
    ancho = '100%',
    alto = '420px',
    fondo = '#0f172a',
    color = '#e2e8f0',
    colorTexto,
    borde = '#1e293b',
    anchoBorde = '2px',
    estiloBorde = 'solid',
    radio = '0px',
    sombra = '4px 4px 0 #1e293b',
    fuente = 'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace',
    tamanio = 14,
    rellenoSalida = '12px',
    colorScroll = '',
    barra = {},
    colores = {},
    clase = '',
    css = null,
    ...estilosExtra
  } = {}
) => {
  asegurarEstilos('consola', estilosConsola);

  const raiz = document.createElement('div');
  raiz.className = `cb-consola ${clase}`.trim();

  aplicarEstilo(raiz, {
    ancho,
    alto,
    fondo,
    color: colorTexto ?? color,
    borde,
    anchoBorde,
    estiloBorde,
    radio,
    sombra,
    fuente,
    tamanio,
    css,
    ...estilosExtra,
  });

  if (barra.fondo) raiz.style.setProperty('--cb-con-barra-bg', barra.fondo);
  if (barra.color) raiz.style.setProperty('--cb-con-barra-color', barra.color);
  if (barra.borde) raiz.style.setProperty('--cb-con-barra-borde', barra.borde);
  if (colorScroll) raiz.style.setProperty('--cb-con-scroll-thumb', colorScroll);

  let barraEl = null;
  if (mostrarBarra) {
    barraEl = document.createElement('div');
    barraEl.className = 'cb-consola-barra';
    barraEl.textContent = titulo;
    if (barra.relleno) barraEl.style.padding = barra.relleno;
    if (barra.css) Object.assign(barraEl.style, barra.css);
    raiz.appendChild(barraEl);
  }

  const salida = document.createElement('div');
  salida.className = 'cb-consola-salida';
  if (rellenoSalida) salida.style.padding = aCss(rellenoSalida);
  raiz.appendChild(salida);

  contenedor.appendChild(raiz);

  const coloresFinales = {
    texto: colorTexto ?? color,
    ok: '#4ade80',
    error: '#f87171',
    aviso: '#fbbf24',
    info: '#38bdf8',
    dir: '#60a5fa',
    prefijo: '#94a3b8',
    ...colores,
  };

  return {
    elemento: raiz,
    barra: barraEl,
    salida,
    colores: coloresFinales,
    enfocar: () => {
      const inp = raiz.querySelector('.cb-consola-input');
      if (inp) inp.focus();
    },
    establecerTitulo: (nuevoTitulo) => {
      if (barraEl) barraEl.textContent = nuevoTitulo;
    },
    destruir: () => raiz.remove(),
  };
});