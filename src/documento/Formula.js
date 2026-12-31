import { asegurarEstilos, aCss, definirComponente, esContenedor } from '../utilidades/dom.js';
import { aplicarEstilo } from '../utilidades/estilos.js';

const KATEX_CSS = 'https://cdn.jsdelivr.net/npm/katex@0.16.11/dist/katex.min.css';
const KATEX_JS = 'https://cdn.jsdelivr.net/npm/katex@0.16.11/dist/katex.min.js';

const estilosFormula = /*css*/`
.cb-formula-bloque {
  width: 100%;
  box-sizing: border-box;
  overflow-x: auto;
  overflow-y: hidden;
  padding: 8px 12px;
  text-align: center;
}
.cb-formula-inline {
  display: inline-block;
  vertical-align: middle;
  margin: 0 2px;
  line-height: 1.2;
}
`;

export function cargarKaTeX() {
  if (typeof window === 'undefined') return Promise.resolve(null);
  if (window.katex) return Promise.resolve(window.katex);
  if (window.__cbPromesaKaTeX) return window.__cbPromesaKaTeX;

  window.__cbPromesaKaTeX = new Promise((resolve, reject) => {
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
        window.__cbPromesaKaTeX = null;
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
      window.__cbPromesaKaTeX = null;
      reject(err);
    };
    document.head.appendChild(script);
  });

  return window.__cbPromesaKaTeX;
}

export const Formula = definirComponente('Formula', (
  contenedor,
  latexOCfg = '',
  opcionesArg = {}
) => {
  asegurarEstilos('formula', estilosFormula);

  const esObjeto = latexOCfg && typeof latexOCfg === 'object';
  const {
    latex = esObjeto ? '' : String(latexOCfg),
    inline = undefined,
    alineacion = 'center',
    color = '',
    tamanio = '',
    macros = {},
    errorColor = '#dc2626',
    clase = '',
    ...estilosExtra
  } = esObjeto ? latexOCfg : opcionesArg;

  const esInline = inline !== undefined ? Boolean(inline) : Boolean(contenedor._cbInlineContext);
  const el = document.createElement(esInline ? 'span' : 'div');
  el.className = `${esInline ? 'cb-formula-inline' : 'cb-formula-bloque'} ${clase}`.trim();

  if (!esInline) el.style.textAlign = alineacion;
  if (color) el.style.color = color;
  if (tamanio) el.style.fontSize = aCss(tamanio);
  aplicarEstilo(el, estilosExtra);

  let codigoActual = String(latex);

  const pintar = (codigo) => {
    codigoActual = String(codigo ?? '');
    const opcionesKatex = { displayMode: !esInline, throwOnError: false, errorColor, macros };

    if (window.katex) {
      window.katex.render(codigoActual, el, opcionesKatex);
      return;
    }

    el.textContent = codigoActual;
    cargarKaTeX()
      .then((katex) => {
        if (katex && el.isConnected) katex.render(codigoActual, el, opcionesKatex);
      })
      .catch(() => { el.textContent = codigoActual; });
  };

  contenedor.appendChild(el);
  pintar(codigoActual);

  return {
    elemento: el,
    establecerFormula: pintar,
    obtenerFormula: () => codigoActual,
    destruir: () => el.remove(),
  };
});

Formula.inline = (arg1, arg2 = '', arg3 = {}) => {
  if (esContenedor(arg1)) {
    const esObj = arg2 && typeof arg2 === 'object';
    return esObj ? Formula(arg1, { ...arg2, inline: true }) : Formula(arg1, arg2, { ...arg3, inline: true });
  }
  const esObj = arg1 && typeof arg1 === 'object';
  return esObj ? Formula({ ...arg1, inline: true }) : Formula(arg1, { ...(arg2 || {}), inline: true });
};