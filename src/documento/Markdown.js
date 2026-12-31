import { asegurarEstilos, combinarFont, definirComponente } from '../utilidades/dom.js';
import { aplicarFontElemento } from '../utils/index.js';
import { aplicarEstilo } from '../utilidades/estilos.js';
import { cargarHighlightJS } from './Codigo.js';

const MARKED_JS = 'https://cdn.jsdelivr.net/npm/marked@12.0.2/marked.min.js';

const estilosMarkdown = /*css*/`
.cb-markdown-caja {
  width: 100%;
  box-sizing: border-box;
  padding: 16px 20px;
  border: 2px solid var(--cb-borde, #1e293b);
  border-radius: 0;
  background-color: var(--cb-superficie, #fffdf7);
  color: var(--cb-texto, #1e293b);
  box-shadow: 4px 4px 0 var(--cb-borde, #1e293b);
}
.cb-markdown-caja.cb-markdown-sin-caja {
  padding: 0;
  border: none;
  background: transparent;
  box-shadow: none;
}
.cb-markdown-cuerpo {
  width: 100%;
  box-sizing: border-box;
  line-height: 1.6;
  word-wrap: break-word;
}
.cb-markdown-cuerpo > *:first-child { margin-top: 0; }
.cb-markdown-cuerpo > *:last-child  { margin-bottom: 0; }
.cb-markdown-cuerpo h1,
.cb-markdown-cuerpo h2,
.cb-markdown-cuerpo h3,
.cb-markdown-cuerpo h4 {
  margin: 16px 0 8px;
  line-height: 1.25;
}
.cb-markdown-cuerpo h1,
.cb-markdown-cuerpo h2 {
  padding-bottom: 4px;
  border-bottom: 2px solid var(--cb-borde, #1e293b);
}
.cb-markdown-cuerpo p { margin: 8px 0; }
.cb-markdown-cuerpo ul,
.cb-markdown-cuerpo ol {
  margin: 8px 0;
  padding-left: 24px;
}
.cb-markdown-cuerpo blockquote {
  margin: 12px 0;
  padding: 10px 14px;
  border: 2px solid var(--cb-borde, #1e293b);
  border-left-width: 5px;
  background-color: rgba(15, 23, 42, 0.04);
}
.cb-markdown-cuerpo code {
  padding: 1px 5px;
  border: 1px solid rgba(30, 41, 59, 0.25);
  background-color: rgba(15, 23, 42, 0.07);
  font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
  font-size: 0.9em;
}
.cb-markdown-cuerpo pre {
  margin: 12px 0;
  padding: 12px 14px;
  border: 2px solid var(--cb-borde, #1e293b);
  background-color: #1e222a;
  color: #e2e8f0;
  overflow-x: auto;
}
.cb-markdown-cuerpo pre code {
  padding: 0;
  border: none;
  background: transparent !important;
  color: inherit;
  font-size: 13px;
}
.cb-markdown-cuerpo table {
  width: 100%;
  border-collapse: collapse;
  margin: 12px 0;
  font-size: 0.95em;
}
.cb-markdown-cuerpo th,
.cb-markdown-cuerpo td {
  padding: 8px 10px;
  border: 2px solid var(--cb-borde, #1e293b);
  text-align: left;
}
.cb-markdown-cuerpo th {
  background-color: rgba(15, 23, 42, 0.08);
  font-weight: 700;
}
.cb-markdown-cuerpo hr {
  border: none;
  border-top: 2px dashed var(--cb-borde, #1e293b);
  margin: 14px 0;
}
.cb-markdown-cuerpo a {
  color: #0369a1;
  text-decoration: underline;
  text-underline-offset: 2px;
}
.cb-markdown-cuerpo img {
  max-width: 100%;
  height: auto;
  border: 2px solid var(--cb-borde, #1e293b);
}
`;

const ETIQUETAS_PROHIBIDAS = 'script,iframe,object,embed,svg,math,style,link,meta,base,form';
const ATRIBUTOS_URL = new Set(['href', 'src', 'xlink:href', 'action', 'formaction']);

let promesaMarked = null;

function cargarMarked() {
  if (typeof window === 'undefined') return Promise.resolve(null);
  if (window.marked) return Promise.resolve(window.marked);
  if (promesaMarked) return promesaMarked;

  promesaMarked = new Promise((resolve, reject) => {
    const script = document.createElement('script');
    script.src = MARKED_JS;
    script.async = true;
    script.onload = () => resolve(window.marked);
    script.onerror = (err) => {
      promesaMarked = null;
      reject(err);
    };
    document.head.appendChild(script);
  });
  return promesaMarked;
}

function esUrlSegura(valor, attrNombre) {
  const limpio = String(valor || '').replace(/[\u0000-\u001F\u007F\s]+/g, '').toLowerCase();
  if (!limpio) return true;
  if (limpio.startsWith('javascript:') || limpio.startsWith('vbscript:')) return false;
  if (limpio.startsWith('data:')) {
    return attrNombre === 'src' && /^data:image\/(png|jpe?g|gif|webp|avif);base64,/i.test(limpio);
  }
  return true;
}

function sanitizarHtmlBasico(html) {
  const crudo = String(html ?? '');
  if (typeof DOMParser === 'undefined') {
    return crudo
      .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '')
      .replace(/[\s/]on\w+\s*=\s*("[^"]*"|'[^']*'|[^\s>]+)/gi, '');
  }

  const doc = new DOMParser().parseFromString(crudo, 'text/html');
  doc.body.querySelectorAll(ETIQUETAS_PROHIBIDAS).forEach((el) => el.remove());

  doc.body.querySelectorAll('*').forEach((el) => {
    Array.from(el.attributes).forEach((attr) => {
      const nombre = attr.name.toLowerCase();
      if (nombre.startsWith('on') || nombre === 'srcdoc') {
        el.removeAttribute(attr.name);
        return;
      }
      if (ATRIBUTOS_URL.has(nombre) && !esUrlSegura(attr.value, nombre)) {
        el.removeAttribute(attr.name);
      }
    });
  });

  return doc.body.innerHTML;
}

export const Markdown = definirComponente('Markdown', (
  contenedor,
  contenidoOCfg = '',
  opcionesArg = {}
) => {
  if (contenedor._cbInlineContext) {
    console.warn('Markdown(): es un componente solo de bloque y no puede usarse inline.');
    return null;
  }

  asegurarEstilos('markdown', estilosMarkdown);

  const esObj = contenidoOCfg && typeof contenidoOCfg === 'object';
  const cfg = esObj ? contenidoOCfg : { contenido: String(contenidoOCfg ?? ''), ...opcionesArg };

  const {
    contenido = '',
    texto = '',
    conCaja = true,
    gfm = true,
    saltosLinea = true,
    resaltarCodigo = true,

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

  const caja = document.createElement('div');
  caja.className = `cb-markdown-caja ${conCaja ? '' : 'cb-markdown-sin-caja'} ${clase}`.trim();
  aplicarEstilo(caja, estilosExtra);

  const cuerpo = document.createElement('div');
  cuerpo.className = 'cb-markdown-cuerpo';

  const fontFinal = combinarFont(
    font,
    { tamanio, fuente, peso, estilo: estiloFuente, interlineado },
    { tamanio: 15, interlineado: 1.6 }
  );
  aplicarFontElemento(cuerpo, fontFinal);
  caja.appendChild(cuerpo);

  let mdActual = String(contenido || texto || '');

  const renderizar = (nuevoMd) => {
    mdActual = String(nuevoMd ?? '');
    cuerpo.textContent = mdActual;

    cargarMarked()
      .then((marked) => {
        if (!marked || !cuerpo.isConnected) return;
        const htmlCrudo = marked.parse(mdActual, { gfm, breaks: saltosLinea });
        cuerpo.innerHTML = sanitizarHtmlBasico(htmlCrudo);

        if (resaltarCodigo && cuerpo.querySelector('pre code')) {
          cargarHighlightJS('oscuro')
            .then((hljs) => {
              if (!hljs || !cuerpo.isConnected) return;
              cuerpo.querySelectorAll('pre code').forEach((bloque) => {
                bloque.classList.add('hljs');
                hljs.highlightElement(bloque);
              });
            })
            .catch(() => {});
        }
      })
      .catch(() => {
        cuerpo.textContent = mdActual;
      });
  };

  contenedor.appendChild(caja);
  renderizar(mdActual);

  return {
    elemento: caja,
    establecerContenido: renderizar,
    obtenerContenido: () => mdActual,
    destruir: () => caja.remove(),
  };
});