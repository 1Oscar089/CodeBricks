import { asegurarEstilos, aCss, combinarFont, definirComponente } from '../utilidades/dom.js';
import { aplicarFontElemento } from '../utils/index.js';
import { aplicarEstilo } from '../utilidades/estilos.js';

const HLJS_JS = 'https://cdn.jsdelivr.net/gh/highlightjs/cdn-release@11.10.0/build/highlight.min.js';

const estilosCodigo = /*css*/`
.cb-codigo-caja {
  width: 100%;
  box-sizing: border-box;
  border: 2px solid var(--cb-borde, #1e293b);
  border-radius: 0;
  box-shadow: 4px 4px 0 var(--cb-borde, #1e293b);
  overflow: hidden;
  display: flex;
  flex-direction: column;
}
.cb-codigo-caja[data-tema="oscuro"] {
  background-color: #1e222a;
  color: #abb2bf;
}
.cb-codigo-caja[data-tema="claro"] {
  background-color: #fffdf7;
  color: #1e293b;
}
.cb-codigo-barra {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  padding: 6px 12px;
  border-bottom: 2px solid var(--cb-borde, #1e293b);
  font-size: 12px;
  font-weight: 700;
  user-select: none;
}
.cb-codigo-caja[data-tema="oscuro"] .cb-codigo-barra {
  background-color: #111827;
  color: #e2e8f0;
}
.cb-codigo-caja[data-tema="claro"] .cb-codigo-barra {
  background-color: #f1f5f9;
  color: #1e293b;
}
.cb-codigo-meta {
  display: flex;
  align-items: center;
  gap: 8px;
  min-width: 0;
}
.cb-codigo-lang {
  padding: 2px 6px;
  border: 1.5px solid currentColor;
  text-transform: uppercase;
  font-size: 11px;
  letter-spacing: 0.4px;
}
.cb-codigo-titulo {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  opacity: 0.9;
}
.cb-codigo-copiar {
  padding: 3px 9px;
  border: 1.5px solid currentColor;
  background: transparent;
  color: inherit;
  font: inherit;
  font-size: 11px;
  cursor: pointer;
  transition: opacity 0.12s ease;
}
.cb-codigo-copiar:hover {
  opacity: 0.78;
}
.cb-codigo-scroll {
  display: flex;
  width: 100%;
  overflow-x: auto;
  box-sizing: border-box;
}
.cb-codigo-lineas {
  margin: 0;
  padding: 12px 10px 12px 12px;
  text-align: right;
  user-select: none;
  opacity: 0.45;
  border-right: 1px dashed currentColor;
  font-family: inherit;
  font-size: inherit;
  line-height: 1.55;
  flex-shrink: 0;
}
.cb-codigo-pre {
  margin: 0;
  padding: 12px 14px;
  flex: 1;
  min-width: 0;
  font-family: inherit;
  font-size: inherit;
  line-height: 1.55;
  background: transparent !important;
}
.cb-codigo-pre code.hljs {
  padding: 0;
  background: transparent !important;
  font-family: inherit;
  font-size: inherit;
  line-height: inherit;
}
.cb-codigo-inline {
  display: inline;
  padding: 1px 6px;
  border: 1.5px solid var(--cb-borde, #1e293b);
  background-color: rgba(15, 23, 42, 0.08);
  font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
  font-size: 0.92em;
}

/* Tokens encapsulados: tema oscuro (Atom One Dark) */
.cb-codigo-caja[data-tema="oscuro"] .hljs-comment,
.cb-codigo-caja[data-tema="oscuro"] .hljs-quote,
.cb-markdown-cuerpo pre code.hljs .hljs-comment,
.cb-markdown-cuerpo pre code.hljs .hljs-quote { color: #5c6370; font-style: italic; }

.cb-codigo-caja[data-tema="oscuro"] .hljs-doctag,
.cb-codigo-caja[data-tema="oscuro"] .hljs-keyword,
.cb-codigo-caja[data-tema="oscuro"] .hljs-formula,
.cb-markdown-cuerpo pre code.hljs .hljs-doctag,
.cb-markdown-cuerpo pre code.hljs .hljs-keyword,
.cb-markdown-cuerpo pre code.hljs .hljs-formula { color: #c678dd; }

.cb-codigo-caja[data-tema="oscuro"] .hljs-section,
.cb-codigo-caja[data-tema="oscuro"] .hljs-name,
.cb-codigo-caja[data-tema="oscuro"] .hljs-selector-tag,
.cb-codigo-caja[data-tema="oscuro"] .hljs-deletion,
.cb-codigo-caja[data-tema="oscuro"] .hljs-subst,
.cb-markdown-cuerpo pre code.hljs .hljs-section,
.cb-markdown-cuerpo pre code.hljs .hljs-name,
.cb-markdown-cuerpo pre code.hljs .hljs-selector-tag,
.cb-markdown-cuerpo pre code.hljs .hljs-deletion,
.cb-markdown-cuerpo pre code.hljs .hljs-subst { color: #e06c75; }

.cb-codigo-caja[data-tema="oscuro"] .hljs-literal,
.cb-markdown-cuerpo pre code.hljs .hljs-literal { color: #56b6c2; }

.cb-codigo-caja[data-tema="oscuro"] .hljs-string,
.cb-codigo-caja[data-tema="oscuro"] .hljs-regexp,
.cb-codigo-caja[data-tema="oscuro"] .hljs-addition,
.cb-codigo-caja[data-tema="oscuro"] .hljs-attribute,
.cb-codigo-caja[data-tema="oscuro"] .hljs-meta .hljs-string,
.cb-markdown-cuerpo pre code.hljs .hljs-string,
.cb-markdown-cuerpo pre code.hljs .hljs-regexp,
.cb-markdown-cuerpo pre code.hljs .hljs-addition,
.cb-markdown-cuerpo pre code.hljs .hljs-attribute,
.cb-markdown-cuerpo pre code.hljs .hljs-meta .hljs-string { color: #98c379; }

.cb-codigo-caja[data-tema="oscuro"] .hljs-attr,
.cb-codigo-caja[data-tema="oscuro"] .hljs-variable,
.cb-codigo-caja[data-tema="oscuro"] .hljs-template-variable,
.cb-codigo-caja[data-tema="oscuro"] .hljs-type,
.cb-codigo-caja[data-tema="oscuro"] .hljs-selector-class,
.cb-codigo-caja[data-tema="oscuro"] .hljs-selector-attr,
.cb-codigo-caja[data-tema="oscuro"] .hljs-selector-pseudo,
.cb-codigo-caja[data-tema="oscuro"] .hljs-number,
.cb-markdown-cuerpo pre code.hljs .hljs-attr,
.cb-markdown-cuerpo pre code.hljs .hljs-variable,
.cb-markdown-cuerpo pre code.hljs .hljs-template-variable,
.cb-markdown-cuerpo pre code.hljs .hljs-type,
.cb-markdown-cuerpo pre code.hljs .hljs-selector-class,
.cb-markdown-cuerpo pre code.hljs .hljs-selector-attr,
.cb-markdown-cuerpo pre code.hljs .hljs-selector-pseudo,
.cb-markdown-cuerpo pre code.hljs .hljs-number { color: #d19a66; }

.cb-codigo-caja[data-tema="oscuro"] .hljs-symbol,
.cb-codigo-caja[data-tema="oscuro"] .hljs-bullet,
.cb-codigo-caja[data-tema="oscuro"] .hljs-link,
.cb-codigo-caja[data-tema="oscuro"] .hljs-meta,
.cb-codigo-caja[data-tema="oscuro"] .hljs-selector-id,
.cb-codigo-caja[data-tema="oscuro"] .hljs-title,
.cb-markdown-cuerpo pre code.hljs .hljs-symbol,
.cb-markdown-cuerpo pre code.hljs .hljs-bullet,
.cb-markdown-cuerpo pre code.hljs .hljs-link,
.cb-markdown-cuerpo pre code.hljs .hljs-meta,
.cb-markdown-cuerpo pre code.hljs .hljs-selector-id,
.cb-markdown-cuerpo pre code.hljs .hljs-title { color: #61aeee; }

.cb-codigo-caja[data-tema="oscuro"] .hljs-built_in,
.cb-codigo-caja[data-tema="oscuro"] .hljs-title.class_,
.cb-codigo-caja[data-tema="oscuro"] .hljs-class .hljs-title,
.cb-markdown-cuerpo pre code.hljs .hljs-built_in,
.cb-markdown-cuerpo pre code.hljs .hljs-title.class_,
.cb-markdown-cuerpo pre code.hljs .hljs-class .hljs-title { color: #e6c07b; }

/* Tokens encapsulados: tema claro (GitHub Light) y codigo inline */
.cb-codigo-caja[data-tema="claro"] .hljs-comment,
.cb-codigo-caja[data-tema="claro"] .hljs-quote,
.cb-codigo-inline .hljs-comment,
.cb-codigo-inline .hljs-quote { color: #6a737d; font-style: italic; }

.cb-codigo-caja[data-tema="claro"] .hljs-doctag,
.cb-codigo-caja[data-tema="claro"] .hljs-keyword,
.cb-codigo-caja[data-tema="claro"] .hljs-template-tag,
.cb-codigo-caja[data-tema="claro"] .hljs-template-variable,
.cb-codigo-caja[data-tema="claro"] .hljs-type,
.cb-codigo-caja[data-tema="claro"] .hljs-variable.language_,
.cb-codigo-inline .hljs-doctag,
.cb-codigo-inline .hljs-keyword,
.cb-codigo-inline .hljs-type { color: #d73a49; }

.cb-codigo-caja[data-tema="claro"] .hljs-title,
.cb-codigo-caja[data-tema="claro"] .hljs-title.class_,
.cb-codigo-caja[data-tema="claro"] .hljs-title.function_,
.cb-codigo-inline .hljs-title,
.cb-codigo-inline .hljs-title.function_ { color: #6f42c1; }

.cb-codigo-caja[data-tema="claro"] .hljs-attr,
.cb-codigo-caja[data-tema="claro"] .hljs-attribute,
.cb-codigo-caja[data-tema="claro"] .hljs-literal,
.cb-codigo-caja[data-tema="claro"] .hljs-meta,
.cb-codigo-caja[data-tema="claro"] .hljs-number,
.cb-codigo-caja[data-tema="claro"] .hljs-operator,
.cb-codigo-caja[data-tema="claro"] .hljs-variable,
.cb-codigo-caja[data-tema="claro"] .hljs-selector-attr,
.cb-codigo-caja[data-tema="claro"] .hljs-selector-class,
.cb-codigo-caja[data-tema="claro"] .hljs-selector-id,
.cb-codigo-inline .hljs-attr,
.cb-codigo-inline .hljs-literal,
.cb-codigo-inline .hljs-number,
.cb-codigo-inline .hljs-variable { color: #005cc5; }

.cb-codigo-caja[data-tema="claro"] .hljs-regexp,
.cb-codigo-caja[data-tema="claro"] .hljs-string,
.cb-codigo-caja[data-tema="claro"] .hljs-meta .hljs-string,
.cb-codigo-inline .hljs-regexp,
.cb-codigo-inline .hljs-string { color: #032f62; }

.cb-codigo-caja[data-tema="claro"] .hljs-built_in,
.cb-codigo-caja[data-tema="claro"] .hljs-symbol,
.cb-codigo-inline .hljs-built_in,
.cb-codigo-inline .hljs-symbol { color: #e36209; }

.cb-codigo-caja[data-tema="claro"] .hljs-name,
.cb-codigo-caja[data-tema="claro"] .hljs-selector-tag,
.cb-codigo-caja[data-tema="claro"] .hljs-selector-pseudo,
.cb-codigo-inline .hljs-name,
.cb-codigo-inline .hljs-selector-tag { color: #22863a; }

.cb-codigo-caja .hljs-emphasis,
.cb-markdown-cuerpo pre code.hljs .hljs-emphasis { font-style: italic; }
.cb-codigo-caja .hljs-strong,
.cb-markdown-cuerpo pre code.hljs .hljs-strong { font-weight: 700; }
`;

function cargarTemaPersonalizadoHljs(tema) {
  if (typeof document === 'undefined') return;
  if (tema === 'oscuro' || tema === 'claro' || typeof tema !== 'string') return;
  const url = tema.trim();
  if (!/^https?:\/\//i.test(url)) return;
  if (document.querySelector(`link[data-cb-hljs-custom="${CSS.escape ? CSS.escape(url) : url}"]`)) return;

  const link = document.createElement('link');
  link.rel = 'stylesheet';
  link.href = url;
  link.setAttribute('data-cb-hljs-custom', url);
  document.head.appendChild(link);
}

export function cargarHighlightJS(tema = 'oscuro') {
  if (typeof window === 'undefined') return Promise.resolve(null);
  asegurarEstilos('codigo', estilosCodigo);
  cargarTemaPersonalizadoHljs(tema);
  if (window.hljs) return Promise.resolve(window.hljs);
  if (window.__cbPromesaHljs) return window.__cbPromesaHljs;

  window.__cbPromesaHljs = new Promise((resolve, reject) => {
    const script = document.createElement('script');
    script.src = HLJS_JS;
    script.async = true;
    script.onload = () => resolve(window.hljs);
    script.onerror = (err) => {
      window.__cbPromesaHljs = null;
      reject(err);
    };
    document.head.appendChild(script);
  });
  return window.__cbPromesaHljs;
}

export const Codigo = definirComponente('Codigo', (
  contenedor,
  codigoOCfg = '',
  opcionesArg = {}
) => {
  asegurarEstilos('codigo', estilosCodigo);

  const esObj = codigoOCfg && typeof codigoOCfg === 'object';
  const cfg = esObj ? codigoOCfg : { codigo: String(codigoOCfg ?? ''), ...opcionesArg };

  const {
    codigo = '',
    lenguaje = '',
    titulo = '',
    tema = 'oscuro',          // 'oscuro' | 'claro' | URL de tema highlight.js
    mostrarBarra = true,
    mostrarCopiar = true,
    numerosLinea = true,
    altoMaximo = '',
    inline = undefined,

    // Tipografía
    font = null,
    tamanio = undefined,
    fuente = undefined,
    peso = undefined,
    estiloFuente = undefined,
    interlineado = undefined,

    clase = '',
    ...estilosExtra
  } = cfg;

  const esInline = inline !== undefined ? Boolean(inline) : Boolean(contenedor._cbInlineContext);
  const fontFinal = combinarFont(
    font,
    { tamanio, fuente, peso, estilo: estiloFuente, interlineado },
    { tamanio: 13.5, fuente: 'ui-monospace, SFMono-Regular, Menlo, Consolas, monospace' }
  );

  // Modo inline opcional si se inserta dentro de texto
  if (esInline) {
    const codeInline = document.createElement('code');
    codeInline.className = `cb-codigo-inline ${lenguaje ? `language-${lenguaje}` : ''} ${clase}`.trim();
    codeInline.textContent = String(codigo);
    aplicarFontElemento(codeInline, fontFinal);
    aplicarEstilo(codeInline, estilosExtra);
    contenedor.appendChild(codeInline);

    cargarHighlightJS(tema).then((hljs) => {
      if (!hljs || !codeInline.isConnected) return;
      if (lenguaje && hljs.getLanguage(lenguaje)) {
        codeInline.innerHTML = hljs.highlight(String(codigo), { language: lenguaje }).value;
      }
    }).catch(() => {});

    return { elemento: codeInline, destruir: () => codeInline.remove() };
  }

  // Modo bloque retro
  const caja = document.createElement('div');
  caja.className = `cb-codigo-caja ${clase}`.trim();
  const esTemaUrl = typeof tema === 'string' && /^https?:\/\//i.test(tema.trim());
  caja.dataset.tema = esTemaUrl ? 'personalizado' : (tema === 'claro' ? 'claro' : 'oscuro');
  aplicarEstilo(caja, estilosExtra);

  let codigoActual = String(codigo).replace(/^\n+|\n+$/g, '');
  let lenguajeActual = String(lenguaje || '');
  let secuenciaRender = 0;
  let langSpan = null;
  let btnCopiar = null;

  if (mostrarBarra) {
    const barra = document.createElement('div');
    barra.className = 'cb-codigo-barra';

    const meta = document.createElement('div');
    meta.className = 'cb-codigo-meta';

    langSpan = document.createElement('span');
    langSpan.className = 'cb-codigo-lang';
    langSpan.textContent = lenguajeActual || 'auto';
    meta.appendChild(langSpan);

    if (titulo) {
      const titSpan = document.createElement('span');
      titSpan.className = 'cb-codigo-titulo';
      titSpan.textContent = titulo;
      meta.appendChild(titSpan);
    }

    barra.appendChild(meta);

    if (mostrarCopiar) {
      btnCopiar = document.createElement('button');
      btnCopiar.type = 'button';
      btnCopiar.className = 'cb-codigo-copiar';
      btnCopiar.textContent = 'Copiar';
      btnCopiar.addEventListener('click', async () => {
        try {
          await navigator.clipboard.writeText(codigoActual);
          btnCopiar.textContent = '¡Copiado!';
          setTimeout(() => { btnCopiar.textContent = 'Copiar'; }, 1600);
        } catch {
          btnCopiar.textContent = 'Error';
          setTimeout(() => { btnCopiar.textContent = 'Copiar'; }, 1600);
        }
      });
      barra.appendChild(btnCopiar);
    }

    caja.appendChild(barra);
  }

  const scroll = document.createElement('div');
  scroll.className = 'cb-codigo-scroll';
  if (altoMaximo) {
    scroll.style.maxHeight = aCss(altoMaximo);
    scroll.style.overflowY = 'auto';
  }
  aplicarFontElemento(scroll, fontFinal);

  const lineasEl = document.createElement('pre');
  lineasEl.className = 'cb-codigo-lineas';
  lineasEl.setAttribute('aria-hidden', 'true');

  const pre = document.createElement('pre');
  pre.className = 'cb-codigo-pre';

  const codeEl = document.createElement('code');
  codeEl.className = `hljs ${lenguajeActual ? `language-${lenguajeActual}` : ''}`.trim();
  pre.appendChild(codeEl);

  if (numerosLinea) scroll.appendChild(lineasEl);
  scroll.appendChild(pre);
  caja.appendChild(scroll);

  const actualizarLineas = (texto) => {
    if (!numerosLinea) return;
    const total = texto ? texto.split('\n').length : 1;
    lineasEl.textContent = Array.from({ length: total }, (_, i) => i + 1).join('\n');
  };

  const resaltar = (nuevoCodigo, nuevoLenguaje = lenguajeActual) => {
    const seq = ++secuenciaRender;
    codigoActual = String(nuevoCodigo ?? '').replace(/^\n+|\n+$/g, '');
    lenguajeActual = String(nuevoLenguaje || '');
    codeEl.className = `hljs ${lenguajeActual ? `language-${lenguajeActual}` : ''}`.trim();
    if (langSpan) langSpan.textContent = lenguajeActual || 'auto';

    actualizarLineas(codigoActual);
    codeEl.textContent = codigoActual;

    const codigoSnap = codigoActual;
    const langSnap = lenguajeActual;

    cargarHighlightJS(tema)
      .then((hljs) => {
        if (!hljs || !codeEl.isConnected || seq !== secuenciaRender) return;
        let res;
        if (langSnap && hljs.getLanguage(langSnap)) {
          res = hljs.highlight(codigoSnap, { language: langSnap });
        } else {
          res = hljs.highlightAuto(codigoSnap);
        }
        codeEl.innerHTML = res.value;
        if (langSpan && !langSnap && res.language) {
          langSpan.textContent = res.language;
        }
      })
      .catch(() => {
        if (seq === secuenciaRender) codeEl.textContent = codigoSnap;
      });
  };

  contenedor.appendChild(caja);
  resaltar(codigoActual, lenguajeActual);

  return {
    elemento: caja,
    establecerCodigo: resaltar,
    obtenerCodigo: () => codigoActual,
    copiar: () => navigator.clipboard?.writeText(codigoActual),
    destruir: () => caja.remove(),
  };
});