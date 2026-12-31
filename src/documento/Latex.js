import { asegurarEstilos, combinarFont, definirComponente } from '../utilidades/dom.js';
import { aplicarFontElemento } from '../utils/index.js';
import { aplicarEstilo } from '../utilidades/estilos.js';

const KATEX_CSS = 'https://cdn.jsdelivr.net/npm/katex@0.16.11/dist/katex.min.css';
const KATEX_JS = 'https://cdn.jsdelivr.net/npm/katex@0.16.11/dist/katex.min.js';

const estilosLatex = /*css*/`
.cb-latex-caja {
  width: 100%;
  box-sizing: border-box;
  padding: 16px 20px;
  border: 2px solid var(--cb-borde, #1e293b);
  border-radius: 0;
  background-color: var(--cb-superficie, #fffdf7);
  color: var(--cb-texto, #1e293b);
  box-shadow: 4px 4px 0 var(--cb-borde, #1e293b);
}
.cb-latex-caja.cb-latex-sin-caja {
  padding: 0;
  border: none;
  background: transparent;
  box-shadow: none;
}
.cb-latex-cuerpo {
  width: 100%;
  box-sizing: border-box;
  line-height: 1.65;
}
.cb-latex-cuerpo > *:first-child { margin-top: 0; }
.cb-latex-cuerpo > *:last-child  { margin-bottom: 0; }
.cb-latex-titulo {
  margin: 0 0 10px;
  text-align: center;
  font-size: 1.55em;
  font-weight: 700;
}
.cb-latex-meta {
  margin: 0 0 14px;
  text-align: center;
  font-size: 0.92em;
  opacity: 0.85;
}
.cb-latex-sec {
  margin: 16px 0 8px;
  padding-bottom: 4px;
  border-bottom: 2px solid var(--cb-borde, #1e293b);
  font-size: 1.25em;
  font-weight: 700;
}
.cb-latex-subsec {
  margin: 14px 0 6px;
  font-size: 1.1em;
  font-weight: 700;
}
.cb-latex-subsubsec {
  margin: 10px 0 4px;
  font-size: 1em;
  font-weight: 700;
}
.cb-latex-p {
  margin: 8px 0;
}
.cb-latex-lista {
  margin: 8px 0;
  padding-left: 26px;
}
.cb-latex-lista li {
  margin: 4px 0;
}
.cb-latex-quote {
  margin: 12px 0;
  padding: 10px 14px;
  border: 2px solid var(--cb-borde, #1e293b);
  border-left-width: 5px;
  background-color: rgba(15, 23, 42, 0.04);
}
.cb-latex-center {
  text-align: center;
  margin: 10px 0;
}
.cb-latex-math-bloque {
  margin: 10px 0;
  overflow-x: auto;
  overflow-y: hidden;
  text-align: center;
}
.cb-latex-math-inline {
  display: inline-block;
  vertical-align: middle;
}
.cb-latex-hr {
  border: none;
  border-top: 2px dashed var(--cb-borde, #1e293b);
  margin: 14px 0;
}
`;

function cargarKaTeX() {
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

function escaparHtml(s) {
  return String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function sanitizarUrl(url) {
  const limpio = String(url || '').trim();
  const compacto = limpio.replace(/[\u0000-\u001F\u007F\s]+/g, '').toLowerCase();
  if (!compacto || compacto.startsWith('javascript:') || compacto.startsWith('vbscript:') || compacto.startsWith('data:')) {
    return '';
  }
  return limpio;
}

function sanitizarColor(color) {
  const limpio = String(color || '').trim();
  return /^[#a-zA-Z0-9(),.%\s-]+$/.test(limpio) ? limpio : '';
}

function leerGrupoLlaves(str, idxInicio) {
  if (str[idxInicio] !== '{') return null;
  let profundidad = 0;
  for (let i = idxInicio; i < str.length; i++) {
    if (str[i] === '\\' && i + 1 < str.length) {
      i++;
      continue;
    }
    if (str[i] === '{') profundidad++;
    else if (str[i] === '}') {
      profundidad--;
      if (profundidad === 0) {
        return { contenido: str.slice(idxInicio + 1, i), fin: i + 1 };
      }
    }
  }
  return null;
}

function reemplazarComando(texto, regexCmd, numArgs, renderFn) {
  let salida = '';
  let pos = 0;
  regexCmd.lastIndex = 0;
  let m;

  while ((m = regexCmd.exec(texto)) !== null) {
    if (m.index < pos) continue;
    let cursor = m.index + m[0].length;
    const args = [];
    let ok = true;

    for (let k = 0; k < numArgs; k++) {
      while (cursor < texto.length && /\s/.test(texto[cursor])) cursor++;
      const grupo = leerGrupoLlaves(texto, cursor);
      if (!grupo) {
        ok = false;
        break;
      }
      args.push(grupo.contenido);
      cursor = grupo.fin;
    }

    if (!ok) {
      salida += texto.slice(pos, m.index + m[0].length);
      pos = m.index + m[0].length;
      regexCmd.lastIndex = pos;
      continue;
    }

    salida += texto.slice(pos, m.index) + renderFn(...args);
    pos = cursor;
    regexCmd.lastIndex = pos;
  }

  return salida + texto.slice(pos);
}

function transformarComandosTexto(html) {
  let res = String(html);

  // Proteger escapes LaTeX para que no confundan llaves ni caracteres especiales
  const mapaEscapes = {
    '%': '%',
    '$': '$',
    '&': '&amp;',
    '#': '#',
    '_': '_',
    '{': '&#123;',
    '}': '&#125;',
  };
  res = res.replace(/\\([%$&#_{}])/g, (_, ch) => mapaEscapes[ch] || ch);

  const comandos1 = [
    [/\\textbf(?=\s*\{)/g, (a) => `<strong>${transformarComandosTexto(a)}</strong>`],
    [/\\textit(?=\s*\{)/g, (a) => `<em>${transformarComandosTexto(a)}</em>`],
    [/\\emph(?=\s*\{)/g, (a) => `<em>${transformarComandosTexto(a)}</em>`],
    [/\\underline(?=\s*\{)/g, (a) => `<u>${transformarComandosTexto(a)}</u>`],
    [/\\texttt(?=\s*\{)/g, (a) => `<code style="font-family:monospace;background:rgba(15,23,42,0.08);padding:1px 4px;">${transformarComandosTexto(a)}</code>`],
    [/\\textsc(?=\s*\{)/g, (a) => `<span style="font-variant:small-caps;">${transformarComandosTexto(a)}</span>`],
    [/\\text(?=\s*\{)/g, (a) => transformarComandosTexto(a)],
    [/\\url(?=\s*\{)/g, (u) => {
      const segura = sanitizarUrl(u);
      return segura ? `<a href="${segura}" target="_blank" rel="noopener noreferrer">${u}</a>` : u;
    }],
  ];

  const comandos2 = [
    [/\\textcolor(?=\s*\{)/g, (c, txt) => {
      const colorOk = sanitizarColor(c);
      const inner = transformarComandosTexto(txt);
      return colorOk ? `<span style="color:${colorOk};">${inner}</span>` : inner;
    }],
    [/\\href(?=\s*\{)/g, (u, txt) => {
      const segura = sanitizarUrl(u);
      const inner = transformarComandosTexto(txt);
      return segura ? `<a href="${segura}" target="_blank" rel="noopener noreferrer">${inner}</a>` : inner;
    }],
  ];

  for (const [rx, fn] of comandos2) res = reemplazarComando(res, rx, 2, fn);
  for (const [rx, fn] of comandos1) res = reemplazarComando(res, rx, 1, fn);

  return res
    .replace(/\\noindent\b/g, '')
    .replace(/\\\\/g, '<br>')
    .replace(/``/g, '&ldquo;')
    .replace(/''/g, '&rdquo;')
    .replace(/---/g, '&mdash;')
    .replace(/--/g, '&ndash;');
}

function convertirListaLatex(cuerpo, tag) {
  const items = cuerpo
    .split(/\\item\b/)
    .map((s) => s.trim())
    .filter(Boolean)
    .map((item) => `<li>${transformarComandosTexto(item)}</li>`)
    .join('');
  return `<${tag} class="cb-latex-lista">${items}</${tag}>`;
}

function compilarLatexAHtml(fuente) {
  const mathTokens = [];
  const guardarMath = (codigo, display) => {
    const idx = mathTokens.length;
    mathTokens.push({ codigo: codigo.trim(), display });
    return display ? `\n\n@@CB_LATEX_MATH_${idx}@@\n\n` : `@@CB_LATEX_MATH_${idx}@@`;
  };

  // Quitar comentarios LaTeX (% no escapado)
  let texto = String(fuente).replace(/(^|[^\\])%[^\n]*/g, '$1');

  // 1) Extraer entornos matemáticos en bloque
  texto = texto.replace(
    /\\begin\{(equation\*?|align\*?|gather\*?|multline\*?)\}([\s\S]*?)\\end\{\1\}/g,
    (_match, env, body) => {
      if (env.startsWith('align')) {
        return guardarMath(`\\begin{aligned}${body}\\end{aligned}`, true);
      }
      if (env.startsWith('gather') || env.startsWith('multline')) {
        return guardarMath(`\\begin{gathered}${body}\\end{gathered}`, true);
      }
      return guardarMath(body, true);
    }
  );
  texto = texto.replace(/\$\$([\s\S]+?)\$\$/g, (_, m) => guardarMath(m, true));
  texto = texto.replace(/\\\[([\s\S]+?)\\\]/g, (_, m) => guardarMath(m, true));

  // 2) Extraer matemática inline
  texto = texto.replace(/\\\(([\s\S]+?)\\\)/g, (_, m) => guardarMath(m, false));
  texto = texto.replace(/(?<!\\)\$([^$\n]+?)(?<!\\)\$/g, (_, m) => guardarMath(m, false));

  // 3) Escapar HTML crudo fuera de la matemática
  let html = escaparHtml(texto);

  // 4) Extraer bloques estructurales para no envolverlos en <p>
  const bloquesHtml = [];
  const guardarBloque = (frag) => {
    const idx = bloquesHtml.length;
    bloquesHtml.push(frag);
    return `\n\n@@CB_LATEX_BLK_${idx}@@\n\n`;
  };

  html = reemplazarComando(html, /\\title(?=\s*\{)/g, 1, (t) => guardarBloque(`<h2 class="cb-latex-titulo">${transformarComandosTexto(t)}</h2>`));
  html = reemplazarComando(html, /\\author(?=\s*\{)/g, 1, (t) => guardarBloque(`<div class="cb-latex-meta">${transformarComandosTexto(t)}</div>`));
  html = reemplazarComando(html, /\\date(?=\s*\{)/g, 1, (t) => guardarBloque(`<div class="cb-latex-meta">${transformarComandosTexto(t)}</div>`));
  html = html.replace(/\\maketitle\b/g, '');
  html = reemplazarComando(html, /\\section\*?(?=\s*\{)/g, 1, (t) => guardarBloque(`<h3 class="cb-latex-sec">${transformarComandosTexto(t)}</h3>`));
  html = reemplazarComando(html, /\\subsection\*?(?=\s*\{)/g, 1, (t) => guardarBloque(`<h4 class="cb-latex-subsec">${transformarComandosTexto(t)}</h4>`));
  html = reemplazarComando(html, /\\subsubsection\*?(?=\s*\{)/g, 1, (t) => guardarBloque(`<h5 class="cb-latex-subsubsec">${transformarComandosTexto(t)}</h5>`));
  html = html.replace(/\\hrule\b|\\hline\b/g, () => guardarBloque('<hr class="cb-latex-hr">'));

  // Resolver listas desde las más internas hacia afuera (soporta listas anidadas)
  const rxListaInterna = /\\begin\{(itemize|enumerate)\}((?:(?!\\begin\{(?:itemize|enumerate)\})[\s\S])*?)\\end\{\1\}/g;
  for (let paso = 0; paso < 10; paso++) {
    const siguiente = html.replace(rxListaInterna, (_, env, cuerpo) =>
      guardarBloque(convertirListaLatex(cuerpo, env === 'enumerate' ? 'ol' : 'ul'))
    );
    if (siguiente === html) break;
    html = siguiente;
  }

  html = html
    .replace(/\\begin\{quote\}([\s\S]*?)\\end\{quote\}/g, (_, b) => guardarBloque(`<blockquote class="cb-latex-quote">${transformarComandosTexto(b.trim())}</blockquote>`))
    .replace(/\\begin\{center\}([\s\S]*?)\\end\{center\}/g, (_, b) => guardarBloque(`<div class="cb-latex-center">${transformarComandosTexto(b.trim())}</div>`));

  // 5) Convertir párrafos y comandos de texto sin envolver bloques ni fórmulas en bloque
  const parrafos = html
    .split(/\n{2,}/)
    .map((p) => p.trim())
    .filter(Boolean)
    .map((p) => {
      if (/^@@CB_LATEX_BLK_\d+@@$/.test(p)) return p;
      const mMath = p.match(/^@@CB_LATEX_MATH_(\d+)@@$/);
      if (mMath && mathTokens[Number(mMath[1])]?.display) return p;
      return `<p class="cb-latex-p">${transformarComandosTexto(p)}</p>`;
    })
    .join('\n');

  let salida = parrafos;
  for (let paso = 0; paso < 10 && salida.includes('@@CB_LATEX_BLK_'); paso++) {
    salida = salida.replace(/@@CB_LATEX_BLK_(\d+)@@/g, (_, idx) => bloquesHtml[Number(idx)] || '');
  }

  // 6) Insertar placeholders de KaTeX
  salida = salida.replace(/@@CB_LATEX_MATH_(\d+)@@/g, (_, idx) => {
    const item = mathTokens[Number(idx)];
    const tag = item.display ? 'div' : 'span';
    const cls = item.display ? 'cb-latex-math-bloque' : 'cb-latex-math-inline';
    return `<${tag} class="${cls}" data-cb-latex-math="${idx}"></${tag}>`;
  });

  return { html: salida, mathTokens };
}

export const Latex = definirComponente('Latex', (
  contenedor,
  contenidoOCfg = '',
  opcionesArg = {}
) => {
  if (contenedor._cbInlineContext) {
    console.warn('Latex(): es un componente solo de bloque y no puede usarse inline. Para fórmulas en línea usa Formula().');
    return null;
  }

  asegurarEstilos('latex', estilosLatex);

  const esObj = contenidoOCfg && typeof contenidoOCfg === 'object';
  const cfg = esObj ? contenidoOCfg : { contenido: String(contenidoOCfg ?? ''), ...opcionesArg };

  const {
    contenido = '',
    latex = '',
    texto = '',
    conCaja = true,
    macros = {},
    errorColor = '#dc2626',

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
  caja.className = `cb-latex-caja ${conCaja ? '' : 'cb-latex-sin-caja'} ${clase}`.trim();
  aplicarEstilo(caja, estilosExtra);

  const cuerpo = document.createElement('div');
  cuerpo.className = 'cb-latex-cuerpo';

  const fontFinal = combinarFont(
    font,
    { tamanio, fuente, peso, estilo: estiloFuente, interlineado },
    { tamanio: 15, interlineado: 1.65 }
  );
  aplicarFontElemento(cuerpo, fontFinal);
  caja.appendChild(cuerpo);

  let latexActual = String(contenido || latex || texto || '');

  const renderizar = (nuevoLatex) => {
    latexActual = String(nuevoLatex ?? '');
    const { html, mathTokens } = compilarLatexAHtml(latexActual);
    cuerpo.innerHTML = html;

    if (mathTokens.length === 0) return;

    const pintarMath = (katex) => {
      if (!cuerpo.isConnected) return;
      cuerpo.querySelectorAll('[data-cb-latex-math]').forEach((nodo) => {
        const idx = Number(nodo.getAttribute('data-cb-latex-math'));
        const token = mathTokens[idx];
        if (!token) return;
        if (katex) {
          katex.render(token.codigo, nodo, {
            displayMode: token.display,
            throwOnError: false,
            errorColor,
            macros,
          });
        } else {
          nodo.textContent = token.codigo;
        }
      });
    };

    if (window.katex) {
      pintarMath(window.katex);
    } else {
      cargarKaTeX()
        .then((katex) => pintarMath(katex))
        .catch(() => pintarMath(null));
    }
  };

  contenedor.appendChild(caja);
  renderizar(latexActual);

  return {
    elemento: caja,
    establecerLatex: renderizar,
    obtenerLatex: () => latexActual,
    destruir: () => caja.remove(),
  };
});