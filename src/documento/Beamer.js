import {
  asegurarEstilos,
  combinarFont,
  crearFmt,
  definirComponente,
  esContenedor,
  montarHijos,
  renderizarTexto,
  resolverValor,
} from '../utilidades/dom.js';
import { aplicarFontElemento } from '../utils/index.js';
import { aplicarEstilo } from '../utilidades/estilos.js';

const KATEX_CSS = 'https://cdn.jsdelivr.net/npm/katex@0.16.11/dist/katex.min.css';
const KATEX_JS = 'https://cdn.jsdelivr.net/npm/katex@0.16.11/dist/katex.min.js';

// ============================================================================
// 1. TEMAS DE COLOR Y ESTRUCTURAS (\usetheme / \usecolortheme)
//    Pega aquí nuevas paletas o usa Beamer.registrarColorTema() / registrarTema()
// ============================================================================

const TEMAS_COLOR = {
  retro: {
    primario: '#1e293b',
    primarioTexto: '#ffffff',
    secundario: '#0369a1',
    acento: '#0369a1',
    fondoDiapositiva: '#fffdf7',
    texto: '#1e293b',
    borde: '#1e293b',
    alerta: '#dc2626',
    ejemplo: '#15803d',
  },
  clasico: {
    primario: '#262686',
    primarioTexto: '#ffffff',
    secundario: '#3333b2',
    acento: '#3333b2',
    fondoDiapositiva: '#ffffff',
    texto: '#0f172a',
    borde: '#262686',
    alerta: '#b91c1c',
    ejemplo: '#15803d',
  },
  metropolis: {
    primario: '#23373b',
    primarioTexto: '#fafafa',
    secundario: '#23373b',
    acento: '#eb811b',
    fondoDiapositiva: '#fafafa',
    texto: '#23373b',
    borde: '#23373b',
    alerta: '#eb811b',
    ejemplo: '#14b03d',
  },
  oscuro: {
    primario: '#0f172a',
    primarioTexto: '#38bdf8',
    secundario: '#0284c7',
    acento: '#38bdf8',
    fondoDiapositiva: '#1e293b',
    texto: '#f8fafc',
    borde: '#38bdf8',
    alerta: '#f87171',
    ejemplo: '#4ade80',
  },
  menta: {
    primario: '#047857',
    primarioTexto: '#ffffff',
    secundario: '#065f46',
    acento: '#059669',
    fondoDiapositiva: '#f0fdf4',
    texto: '#064e3b',
    borde: '#065f46',
    alerta: '#dc2626',
    ejemplo: '#0d9488',
  },
  burdeos: {
    primario: '#881337',
    primarioTexto: '#ffffff',
    secundario: '#9f1239',
    acento: '#be123c',
    fondoDiapositiva: '#fff1f2',
    texto: '#1f2937',
    borde: '#881337',
    alerta: '#dc2626',
    ejemplo: '#15803d',
  },
  crane: {
    primario: '#f59e0b',
    primarioTexto: '#1e293b',
    secundario: '#b45309',
    acento: '#d97706',
    fondoDiapositiva: '#fffbeb',
    texto: '#1e293b',
    borde: '#b45309',
    alerta: '#dc2626',
    ejemplo: '#15803d',
  },
};

const MAPA_USETHEME = {
  retro:       { layout: 'retro',      color: 'retro',      navTop: false, redondeado: false },
  codebricks:  { layout: 'retro',      color: 'retro',      navTop: false, redondeado: false },
  madrid:      { layout: 'clasico',    color: 'clasico',    navTop: false, redondeado: true },
  boadilla:    { layout: 'clasico',    color: 'clasico',    navTop: false, redondeado: false },
  warsaw:      { layout: 'clasico',    color: 'clasico',    navTop: true,  redondeado: true },
  berlin:      { layout: 'clasico',    color: 'clasico',    navTop: true,  redondeado: false },
  copenhagen:  { layout: 'clasico',    color: 'clasico',    navTop: true,  redondeado: false },
  cambridgeus: { layout: 'clasico',    color: 'burdeos',    navTop: false, redondeado: true },
  annarbor:    { layout: 'clasico',    color: 'crane',      navTop: false, redondeado: true },
  metropolis:  { layout: 'metropolis', color: 'metropolis', navTop: false, redondeado: false },
  moloch:      { layout: 'metropolis', color: 'metropolis', navTop: false, redondeado: false },
  default:     { layout: 'metropolis', color: 'clasico',    navTop: false, redondeado: false },
};

const MAPA_COLORTHEME = {
  default:    'clasico',
  whale:      'clasico',
  dolphin:    'clasico',
  seahorse:   'clasico',
  metropolis: 'metropolis',
  owl:        'oscuro',
  albatross:  'oscuro',
  spruce:     'menta',
  beaver:     'burdeos',
  rose:       'burdeos',
  crane:      'crane',
  wolverine:  'crane',
  retro:      'retro',
  clasico:    'clasico',
  oscuro:     'oscuro',
  menta:      'menta',
  burdeos:    'burdeos',
};

// ============================================================================
// 2. UTILIDADES BASE DEL PARSER
// ============================================================================

function escaparHtml(s) {
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

function sanitizarUrl(url) {
  const u = String(url || '').trim();
  if (/^(javascript|vbscript|data):/i.test(u)) return '#';
  return u;
}

function saltarEspacios(texto, pos) {
  while (pos < texto.length && (texto[pos] === ' ' || texto[pos] === '\t')) pos++;
  return pos;
}

function leerGrupo(texto, pos, abrir = '{', cerrar = '}') {
  if (texto[pos] !== abrir) return null;
  let profundidad = 0;
  let i = pos;
  while (i < texto.length) {
    const ch = texto[i];
    if (ch === '\\' && i + 1 < texto.length) {
      i += 2;
      continue;
    }
    if (ch === abrir) profundidad++;
    else if (ch === cerrar) {
      profundidad--;
      if (profundidad === 0) {
        return { contenido: texto.slice(pos + 1, i), fin: i + 1 };
      }
    }
    i++;
  }
  return null;
}

function contarBarrasPrevias(texto, pos) {
  let n = 0;
  let p = pos - 1;
  while (p >= 0 && texto[p] === '\\') { n++; p--; }
  return n;
}

function extraerMeta(tex, comando) {
  const regex = new RegExp(`\\\\${comando}(?:\\[[^\\]]*\\])?\\s*\\{`);
  const m = regex.exec(tex);
  if (!m) return '';
  const posLlave = m.index + m[0].length - 1;
  const g = leerGrupo(tex, posLlave, '{', '}');
  return g ? g.contenido.trim() : '';
}

function extraerComandoConLlaves(tex, comando) {
  const regex = new RegExp(`\\\\${comando}\\s*\\{`);
  const m = regex.exec(tex);
  if (!m) return { valor: '', resto: tex };
  const posLlave = m.index + m[0].length - 1;
  const g = leerGrupo(tex, posLlave, '{', '}');
  if (!g) return { valor: '', resto: tex };
  const resto = tex.slice(0, m.index) + tex.slice(g.fin);
  return { valor: g.contenido.trim(), resto };
}

function resolverColorLatex(valor, coloresCustom) {
  const raw = String(valor || '').trim();
  if (!raw) return '';
  if (coloresCustom?.has(raw.toLowerCase())) return coloresCustom.get(raw.toLowerCase());

  if (raw.includes('!')) {
    const partes = raw.split('!').map((p) => p.trim()).filter(Boolean);
    if (partes.length >= 2) {
      const c1 = resolverColorLatex(partes[0], coloresCustom);
      const pct = Number(partes[1]);
      const c2 = partes[2] ? resolverColorLatex(partes[2], coloresCustom) : 'white';
      if (Number.isFinite(pct)) return `color-mix(in srgb, ${c1} ${pct}%, ${c2})`;
    }
  }
  return raw;
}

function dividirItemsLista(cuerpo) {
  const items = [];
  let profundidad = 0;
  let inicioActual = -1;
  let i = 0;
  const len = cuerpo.length;

  while (i < len) {
    if (cuerpo[i] !== '\\') {
      i++;
      continue;
    }
    if (contarBarrasPrevias(cuerpo, i) % 2 === 1) {
      i++;
      continue;
    }

    const resto = cuerpo.slice(i);
    const mEnv = resto.match(/^\\(begin|end)\{(itemize|enumerate)\}/);
    if (mEnv) {
      profundidad += mEnv[1] === 'begin' ? 1 : -1;
      i += mEnv[0].length;
      continue;
    }

    if (profundidad === 0 && resto.startsWith('\\item') && !/[a-zA-Z]/.test(resto[5] || '')) {
      if (inicioActual >= 0) {
        const chunk = cuerpo.slice(inicioActual, i).trim();
        if (chunk) items.push(chunk);
      }
      let cursor = i + 5;
      if (cuerpo[saltarEspacios(cuerpo, cursor)] === '<') {
        const g = leerGrupo(cuerpo, saltarEspacios(cuerpo, cursor), '<', '>');
        if (g) cursor = g.fin;
      }
      if (cuerpo[saltarEspacios(cuerpo, cursor)] === '[') {
        const g = leerGrupo(cuerpo, saltarEspacios(cuerpo, cursor), '[', ']');
        if (g) cursor = g.fin;
      }
      inicioActual = cursor;
      i = cursor;
      continue;
    }

    i++;
  }

  if (inicioActual >= 0) {
    const ultimo = cuerpo.slice(inicioActual).trim();
    if (ultimo) items.push(ultimo);
  }
  return items;
}

// ============================================================================
// 3. REGISTROS DECLARATIVOS (SOLO PEGA NUEVOS COMANDOS O ENTORNOS AQUÍ)
// ============================================================================

const COMANDOS_INLINE = [
  { nombre: 'textbf', args: 1, render: ([t]) => `<strong>${t}</strong>` },
  { nombre: 'textit', args: 1, render: ([t]) => `<em>${t}</em>` },
  { nombre: 'emph', args: 1, render: ([t]) => `<em>${t}</em>` },
  { nombre: 'underline', args: 1, render: ([t]) => `<u>${t}</u>` },
  { nombre: 'textsc', args: 1, render: ([t]) => `<span style="font-variant:small-caps;">${t}</span>` },
  { nombre: 'texttt', args: 1, render: ([t]) => `<code class="cb-beamer-code-inline">${t}</code>` },
  { nombre: 'text', args: 1, render: ([t]) => t },
  { nombre: 'alert', args: 1, overlay: true, render: ([t]) => `<span class="cb-beamer-alert">${t}</span>` },
  { nombre: 'structure', args: 1, overlay: true, render: ([t]) => `<span class="cb-beamer-structure">${t}</span>` },
  {
    nombre: 'textcolor',
    args: 2,
    argsCrudos: [0],
    render: ([col, txt], { ctx }) => `<span style="color:${resolverColorLatex(col, ctx.coloresCustom)};">${txt}</span>`,
  },
  {
    nombre: 'href',
    args: 2,
    argsCrudos: [0],
    render: ([url, txt], { escapar }) => `<a href="${escapar(sanitizarUrl(url))}" target="_blank" rel="noopener noreferrer">${txt}</a>`,
  },
  {
    nombre: 'url',
    args: 1,
    argsCrudos: [0],
    render: ([url], { escapar }) => `<a href="${escapar(sanitizarUrl(url))}" target="_blank" rel="noopener noreferrer">${escapar(url)}</a>`,
  },
  { nombre: 'textbackslash', args: 0, render: () => '&#92;' },
  { nombre: 'newline', args: 0, render: () => '<br>' },
  { nombre: 'noindent', args: 0, render: () => '' },
  { nombre: 'quad', args: 0, render: () => '&emsp;' },
  { nombre: 'qquad', args: 0, render: () => '&emsp;&emsp;' },
  { nombre: 'LaTeX', args: 0, render: () => '<span style="letter-spacing:0.02em;">L<sup>A</sup>T<sub>E</sub>X</span>' },

  // === PEGA NUEVOS COMANDOS INLINE AQUÍ ===
  // { nombre: 'tachado', args: 1, render: ([t]) => `<del>${t}</del>` },
  // { nombre: 'resaltar', args: 1, render: ([t]) => `<mark>${t}</mark>` },
];

const COMANDOS_BLOQUE = [
  {
    nombre: 'titlepage',
    args: 0,
    render: (_, { ctx, procesar }) => {
      const m = ctx.meta || {};
      const tit = m.titulo ? `<h2 class="cb-beamer-portada-titulo">${procesar(m.titulo)}</h2>` : '';
      const sub = m.subtitulo ? `<p class="cb-beamer-portada-subtitulo">${procesar(m.subtitulo)}</p>` : '';
      const aut = m.autor ? `<p class="cb-beamer-portada-autor">${procesar(m.autor)}</p>` : '';
      const ins = m.instituto ? `<p class="cb-beamer-portada-instituto">${procesar(m.instituto)}</p>` : '';
      const fec = m.fecha ? `<p class="cb-beamer-portada-fecha">${procesar(m.fecha)}</p>` : '';
      return `
        <div class="cb-beamer-portada">
          <div class="cb-beamer-portada-caja">${tit}${sub}</div>
          ${aut}${ins}${fec}
        </div>
      `;
    },
  },
  {
    nombre: 'tableofcontents',
    args: 0,
    opcional: true,
    render: (_, { ctx, procesar }) => {
      if (!ctx.secciones || ctx.secciones.length === 0) return '';
      const items = ctx.secciones.map((s, i) => `<li>${i + 1}. ${procesar(s)}</li>`).join('');
      return `<ul class="cb-beamer-toc">${items}</ul>`;
    },
  },
  { nombre: 'hrule', args: 0, render: () => '<hr class="cb-beamer-hr">' },
  { nombre: 'hline', args: 0, render: () => '<hr class="cb-beamer-hr">' },

  // === PEGA NUEVOS COMANDOS DE BLOQUE AQUÍ ===
  // { nombre: 'separador', args: 0, render: () => '<hr class="cb-beamer-hr">' },
];

function guardarMath(codigo, display, ctx) {
  const idx = ctx.mathTokens.length;
  ctx.mathTokens.push({ codigo: String(codigo).trim(), display });
  return `@@CB_BM_MATH_${idx}@@`;
}

const DEF_COLUMNA = {
  nombre: 'column',
  opcional: true,
  args: 1,
  render: (cuerpo, { args, compilar }) => {
    const anchoRaw = (args[0] || '').trim();
    let flexStyle = '';
    const pctMatch = anchoRaw.match(/^([\d.]+)\\(textwidth|linewidth)$/);
    if (pctMatch) {
      const pct = Math.max(10, Math.min(100, Number(pctMatch[1]) * 100));
      flexStyle = ` style="flex: 0 1 calc(${pct}% - 12px);"`;
    }
    return `<div class="cb-beamer-col"${flexStyle}>${compilar(cuerpo)}</div>`;
  },
};

const crearDefBloqueBeamer = (nombre, claseTipo = '') => ({
  nombre,
  overlay: true,
  args: 1,
  render: (cuerpo, { args, compilar, procesar }) => {
    const titulo = args[0] ? procesar(args[0]) : '';
    return `
      <div class="cb-beamer-block ${claseTipo}">
        ${titulo ? `<div class="cb-beamer-block-head">${titulo}</div>` : ''}
        <div class="cb-beamer-block-body">${compilar(cuerpo)}</div>
      </div>
    `;
  },
});

const crearDefTeorema = (nombre, etiqueta, claseTipo = '') => ({
  nombre,
  opcional: true,
  args: 0,
  render: (cuerpo, { opt, compilar, procesar }) => {
    const encabezado = opt ? `${etiqueta} (${procesar(opt)})` : etiqueta;
    return `
      <div class="cb-beamer-block ${claseTipo}">
        <div class="cb-beamer-block-head">${encabezado}</div>
        <div class="cb-beamer-block-body">${compilar(cuerpo)}</div>
      </div>
    `;
  },
});

const crearDefLista = (nombre, tag) => ({
  nombre,
  opcional: true,
  args: 0,
  render: (cuerpo, { compilar }) => {
    const items = dividirItemsLista(cuerpo)
      .map((item) => `<li>${compilar(item)}</li>`)
      .join('');
    return `<${tag} class="cb-beamer-lista">${items}</${tag}>`;
  },
});

const ENTORNOS_BLOQUE = [
  // Entornos matemáticos (crudos para no tocar su interior antes de KaTeX)
  { nombre: 'equation',  crudo: true, render: (cuerpo, { ctx }) => guardarMath(cuerpo, true, ctx) },
  { nombre: 'equation*', crudo: true, render: (cuerpo, { ctx }) => guardarMath(cuerpo, true, ctx) },
  { nombre: 'align',     crudo: true, render: (cuerpo, { ctx }) => guardarMath(`\\begin{aligned}${cuerpo}\\end{aligned}`, true, ctx) },
  { nombre: 'align*',    crudo: true, render: (cuerpo, { ctx }) => guardarMath(`\\begin{aligned}${cuerpo}\\end{aligned}`, true, ctx) },
  { nombre: 'gather',    crudo: true, render: (cuerpo, { ctx }) => guardarMath(`\\begin{aligned}${cuerpo}\\end{aligned}`, true, ctx) },
  { nombre: 'gather*',   crudo: true, render: (cuerpo, { ctx }) => guardarMath(`\\begin{aligned}${cuerpo}\\end{aligned}`, true, ctx) },
  { nombre: 'multline',  crudo: true, render: (cuerpo, { ctx }) => guardarMath(`\\begin{gathered}${cuerpo}\\end{gathered}`, true, ctx) },
  { nombre: 'multline*', crudo: true, render: (cuerpo, { ctx }) => guardarMath(`\\begin{gathered}${cuerpo}\\end{gathered}`, true, ctx) },

  // Texto literal / código simple
  {
    nombre: 'verbatim',
    crudo: true,
    render: (cuerpo, { escapar }) => `<pre class="cb-beamer-verbatim">${escapar(cuerpo.replace(/^\n+|\n+$/g, ''))}</pre>`,
  },

  // Columnas Beamer
  {
    nombre: 'columns',
    opcional: true,
    args: 0,
    render: (cuerpo, { compilar, ctx }) => {
      const columnas = [];
      const mapaCols = new Map([['column', DEF_COLUMNA]]);
      extraerEntornos(cuerpo, mapaCols, ctx, {
        compilar,
        procesar: (s) => procesarTexto(s, ctx),
        guardarBloque: (html) => { columnas.push(html); return ''; },
      });
      return `<div class="cb-beamer-columns">${columnas.join('')}</div>`;
    },
  },

  // Bloques Beamer
  crearDefBloqueBeamer('block', ''),
  crearDefBloqueBeamer('alertblock', 'alert'),
  crearDefBloqueBeamer('exampleblock', 'example'),

  // Entornos académicos
  crearDefTeorema('theorem', 'Teorema', ''),
  crearDefTeorema('definition', 'Definición', ''),
  crearDefTeorema('lemma', 'Lema', ''),
  crearDefTeorema('corollary', 'Corolario', ''),
  crearDefTeorema('example', 'Ejemplo', 'example'),

  {
    nombre: 'proof',
    opcional: true,
    args: 0,
    render: (cuerpo, { opt, compilar, procesar }) => {
      const label = opt ? procesar(opt) : 'Demostración';
      return `
        <div class="cb-beamer-proof">
          <span class="cb-beamer-proof-label">${label}.</span> ${compilar(cuerpo)}
          <span class="cb-beamer-qed" aria-hidden="true">□</span>
        </div>
      `;
    },
  },

  // Listas y estructura básica
  crearDefLista('itemize', 'ul'),
  crearDefLista('enumerate', 'ol'),
  { nombre: 'center', args: 0, render: (cuerpo, { compilar }) => `<div class="cb-beamer-center">${compilar(cuerpo)}</div>` },
  { nombre: 'quote', args: 0, render: (cuerpo, { compilar }) => `<blockquote class="cb-beamer-quote">${compilar(cuerpo)}</blockquote>` },

  // === PEGA NUEVOS ENTORNOS AQUÍ ===
  // {
  //   nombre: 'nota',
  //   opcional: true, // permite \begin{nota}[Título]
  //   args: 0,        // número de argumentos {obligatorios}
  //   crudo: false,   // true si no quieres procesar LaTeX dentro
  //   render: (cuerpo, { opt, compilar, procesar }) => {
  //     const html = compilar(cuerpo).trim();
  //     const titulo = opt ? `<strong>${procesar(opt)}:</strong> ` : '';
  //     if (titulo && html.startsWith('<p class="cb-beamer-p">')) {
  //       return `<div class="cb-beamer-quote">${html.replace('<p class="cb-beamer-p">', `<p class="cb-beamer-p">${titulo}`)}</div>`;
  //     }
  //     return `<div class="cb-beamer-quote">${titulo}${html}</div>`;
  //   },
  // },
];

function upsertRegistro(lista, def) {
  if (!def || !def.nombre || typeof def.render !== 'function') return;
  const idx = lista.findIndex((item) => item.nombre === def.nombre);
  if (idx >= 0) lista[idx] = def;
  else lista.push(def);
}

function construirMapas(comandosExtra = [], entornosExtra = []) {
  const mapaInline = new Map();
  const mapaBloque = new Map();
  const mapaEntornos = new Map();

  COMANDOS_INLINE.forEach((d) => mapaInline.set(d.nombre, d));
  COMANDOS_BLOQUE.forEach((d) => mapaBloque.set(d.nombre, d));
  ENTORNOS_BLOQUE.forEach((d) => mapaEntornos.set(d.nombre, d));

  if (Array.isArray(comandosExtra)) {
    comandosExtra.forEach((d) => {
      if (!d?.nombre || typeof d.render !== 'function') return;
      if (d.bloque) mapaBloque.set(d.nombre, d);
      else mapaInline.set(d.nombre, d);
    });
  }
  if (Array.isArray(entornosExtra)) {
    entornosExtra.forEach((d) => {
      if (!d?.nombre || typeof d.render !== 'function') return;
      mapaEntornos.set(d.nombre, d);
    });
  }

  return { mapaInline, mapaBloque, mapaEntornos };
}

// ============================================================================
// 4. ESTILOS CSS
// ============================================================================

const estilosBeamer = /*css*/`
.cb-beamer {
  width: 100%;
  box-sizing: border-box;
  border: 2px solid var(--cb-bm-borde, var(--cb-borde, #1e293b));
  border-radius: 0;
  background-color: var(--cb-bm-fondo, #fffdf7);
  color: var(--cb-bm-texto, #1e293b);
  box-shadow: 4px 4px 0 var(--cb-bm-borde, var(--cb-borde, #1e293b));
  display: flex;
  flex-direction: column;
  overflow: hidden;
  outline: none;
}
.cb-beamer:fullscreen {
  width: 100vw;
  height: 100vh;
  border: none;
  box-shadow: none;
}
.cb-beamer-escenario {
  position: relative;
  width: 100%;
  aspect-ratio: var(--cb-bm-ratio, 16 / 9);
  background-color: var(--cb-bm-fondo, #fffdf7);
  display: flex;
  flex-direction: column;
  overflow: hidden;
}
.cb-beamer:fullscreen .cb-beamer-escenario {
  aspect-ratio: auto;
  flex: 1;
}
.cb-beamer-navtop {
  display: none;
  flex-wrap: wrap;
  align-items: center;
  gap: 14px;
  padding: 5px 16px;
  font-size: 11px;
  font-weight: 600;
  background-color: #111827;
  color: rgba(255, 255, 255, 0.72);
  border-bottom: 1px solid rgba(255, 255, 255, 0.15);
  flex-shrink: 0;
}
.cb-beamer[data-navtop="true"] .cb-beamer-navtop {
  display: flex;
}
.cb-beamer-navtop-item.activa {
  color: #ffffff;
  text-decoration: underline;
  text-underline-offset: 3px;
}
.cb-beamer-slide {
  display: none;
  flex-direction: column;
  width: 100%;
  height: 100%;
  box-sizing: border-box;
  overflow: hidden;
}
.cb-beamer-slide.activa {
  display: flex;
}
.cb-beamer-cabecera {
  padding: 12px 22px;
  background-color: var(--cb-bm-primario, #1e293b);
  color: var(--cb-bm-primario-txt, #ffffff);
  border-bottom: 2px solid var(--cb-bm-borde, #1e293b);
  flex-shrink: 0;
}
.cb-beamer-frametitle {
  margin: 0;
  font-size: 1.35em;
  font-weight: 700;
  line-height: 1.2;
}
.cb-beamer-framesubtitle {
  margin: 3px 0 0;
  font-size: 0.9em;
  opacity: 0.88;
}
.cb-beamer-cuerpo {
  flex: 1;
  padding: 18px 24px;
  overflow-y: auto;
  box-sizing: border-box;
  line-height: 1.55;
}
.cb-beamer-cuerpo > *:first-child { margin-top: 0; }
.cb-beamer-cuerpo > *:last-child  { margin-bottom: 0; }
.cb-beamer-portada {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  text-align: center;
  gap: 12px;
  padding: 24px;
}
.cb-beamer-portada-caja {
  width: min(88%, 680px);
  padding: 18px 24px;
  background-color: var(--cb-bm-primario, #1e293b);
  color: var(--cb-bm-primario-txt, #ffffff);
  border: 2px solid var(--cb-bm-borde, #1e293b);
  border-radius: var(--cb-bm-radio-interno, 0px);
  box-shadow: 4px 4px 0 var(--cb-bm-secundario, #0369a1);
}
.cb-beamer-portada-titulo {
  margin: 0;
  font-size: 1.7em;
  font-weight: 700;
  line-height: 1.2;
}
.cb-beamer-portada-subtitulo {
  margin: 8px 0 0;
  font-size: 1.05em;
  opacity: 0.9;
}
.cb-beamer-portada-autor {
  margin: 8px 0 0;
  font-size: 1.05em;
  font-weight: 600;
}
.cb-beamer-portada-instituto,
.cb-beamer-portada-fecha {
  margin: 0;
  font-size: 0.9em;
  opacity: 0.82;
}
.cb-beamer-p { margin: 8px 0; }
.cb-beamer-lista { margin: 8px 0; padding-left: 24px; }
.cb-beamer-lista li { margin: 4px 0; }
.cb-beamer-lista li > p.cb-beamer-p:first-child { margin-top: 0; }
.cb-beamer-lista li > p.cb-beamer-p:last-child  { margin-bottom: 0; }
.cb-beamer-lista li::marker { color: var(--cb-bm-acento, var(--cb-bm-secundario, #0369a1)); }
.cb-beamer-alert { color: var(--cb-bm-alerta, #dc2626); font-weight: 700; }
.cb-beamer-structure { color: var(--cb-bm-secundario, #0369a1); font-weight: 700; }
.cb-beamer-code-inline {
  font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
  background: rgba(15, 23, 42, 0.08);
  padding: 1px 4px;
  font-size: 0.92em;
}
.cb-beamer-verbatim {
  margin: 10px 0;
  padding: 12px 14px;
  border: 2px solid var(--cb-bm-borde, #1e293b);
  background-color: #1e222a;
  color: #e2e8f0;
  font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
  font-size: 0.88em;
  line-height: 1.5;
  overflow-x: auto;
}
.cb-beamer-quote {
  margin: 10px 0;
  padding: 10px 14px;
  border: 2px solid var(--cb-bm-borde, #1e293b);
  border-left-width: 5px;
  border-left-color: var(--cb-bm-secundario, #0369a1);
  background-color: rgba(15, 23, 42, 0.04);
}
.cb-beamer-quote > *:first-child { margin-top: 0; }
.cb-beamer-quote > *:last-child  { margin-bottom: 0; }
.cb-beamer-hr {
  border: none;
  border-top: 2px dashed var(--cb-bm-borde, #1e293b);
  margin: 12px 0;
}

/* Slots y componentes mixtos de CodeBricks */
.cb-beamer-slot,
.cb-beamer-mixto-item {
  width: 100%;
  margin: 10px 0;
  box-sizing: border-box;
}
.cb-beamer-slot-inline {
  display: inline-flex;
  align-items: center;
  vertical-align: middle;
  margin: 0 2px;
}
.cb-beamer-slot-faltante {
  padding: 8px 12px;
  border: 2px dashed var(--cb-bm-alerta, #dc2626);
  color: var(--cb-bm-alerta, #dc2626);
  font-size: 12px;
  font-weight: 700;
  font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
}

/* Bloques Beamer */
.cb-beamer-block {
  margin: 10px 0;
  border: 2px solid var(--cb-bm-block-borde, var(--cb-bm-borde, #1e293b));
  border-radius: var(--cb-bm-radio-interno, 0px);
  background-color: var(--cb-bm-block-bg, rgba(15, 23, 42, 0.03));
  overflow: hidden;
}
.cb-beamer-block-head {
  padding: 6px 12px;
  font-weight: 700;
  font-size: 0.95em;
  background-color: var(--cb-bm-block-head-bg, var(--cb-bm-primario, #1e293b));
  color: var(--cb-bm-block-head-fg, var(--cb-bm-primario-txt, #ffffff));
  border-bottom: 2px solid var(--cb-bm-block-borde, var(--cb-bm-borde, #1e293b));
}
.cb-beamer-block.alert { border-color: var(--cb-bm-alerta, #dc2626); }
.cb-beamer-block.alert .cb-beamer-block-head {
  background-color: var(--cb-bm-alerta, #dc2626);
  color: #ffffff;
  border-bottom-color: var(--cb-bm-alerta, #dc2626);
}
.cb-beamer-block.example { border-color: var(--cb-bm-ejemplo, #15803d); }
.cb-beamer-block.example .cb-beamer-block-head {
  background-color: var(--cb-bm-ejemplo, #15803d);
  color: #ffffff;
  border-bottom-color: var(--cb-bm-ejemplo, #15803d);
}
.cb-beamer-block-body {
  padding: 10px 12px;
}
.cb-beamer-block-body > *:first-child { margin-top: 0; }
.cb-beamer-block-body > *:last-child  { margin-bottom: 0; }
.cb-beamer-proof {
  position: relative;
  margin: 10px 0;
  padding: 6px 28px 6px 12px;
  border-left: 3px solid var(--cb-bm-secundario, #0369a1);
}
.cb-beamer-proof > .cb-beamer-proof-label + p.cb-beamer-p {
  display: inline;
  margin: 0;
}
.cb-beamer-proof > .cb-beamer-proof-label + p.cb-beamer-p + *:not(.cb-beamer-qed) {
  margin-top: 8px;
}
.cb-beamer-proof > p.cb-beamer-p:last-of-type {
  margin-bottom: 0;
}
.cb-beamer-proof-label {
  font-style: italic;
  font-weight: 700;
  color: var(--cb-bm-secundario, #0369a1);
}
.cb-beamer-qed {
  position: absolute;
  right: 10px;
  bottom: 6px;
  font-size: 0.9em;
  line-height: 1.55;
  color: var(--cb-bm-secundario, #0369a1);
}

/* --- VARIANTES ESTRUCTURALES --- */
.cb-beamer[data-layout="clasico"] .cb-beamer-cabecera {
  background: linear-gradient(90deg, var(--cb-bm-primario, #262686), var(--cb-bm-secundario, #3333b2));
  border-bottom: none;
}
.cb-beamer[data-layout="clasico"] .cb-beamer-portada-caja {
  border: none;
  box-shadow: 0 6px 16px rgba(15, 23, 42, 0.2);
}
.cb-beamer[data-layout="clasico"] .cb-beamer-block {
  border: none;
  background-color: #eef2ff;
  box-shadow: 0 3px 8px rgba(15, 23, 42, 0.14);
}
.cb-beamer[data-layout="clasico"] .cb-beamer-block-head { border-bottom: none; }
.cb-beamer[data-layout="clasico"] .cb-beamer-block.alert { background-color: #fef2f2; }
.cb-beamer[data-layout="clasico"] .cb-beamer-block.example { background-color: #f0fdf4; }

.cb-beamer[data-layout="metropolis"] .cb-beamer-cabecera {
  padding: 14px 26px;
  border-bottom: 3px solid var(--cb-bm-acento, #eb811b);
}
.cb-beamer[data-layout="metropolis"] .cb-beamer-frametitle {
  font-weight: 500;
  letter-spacing: 0.2px;
}
.cb-beamer[data-layout="metropolis"] .cb-beamer-portada {
  align-items: flex-start;
  text-align: left;
  padding: 36px 44px;
}
.cb-beamer[data-layout="metropolis"] .cb-beamer-portada-caja {
  width: 100%;
  padding: 0 0 14px 0;
  background: transparent;
  color: var(--cb-bm-texto, #23373b);
  border: none;
  border-bottom: 2px solid var(--cb-bm-acento, #eb811b);
  box-shadow: none;
}
.cb-beamer[data-layout="metropolis"] .cb-beamer-block {
  border: none;
  border-left: 3px solid var(--cb-bm-primario, #23373b);
  background-color: rgba(35, 55, 59, 0.05);
}
.cb-beamer[data-layout="metropolis"] .cb-beamer-block-head {
  background: transparent;
  color: var(--cb-bm-primario, #23373b);
  border-bottom: none;
  padding-bottom: 2px;
}
.cb-beamer[data-layout="metropolis"] .cb-beamer-block.alert {
  border-left-color: var(--cb-bm-alerta, #eb811b);
  background-color: rgba(235, 129, 27, 0.08);
}
.cb-beamer[data-layout="metropolis"] .cb-beamer-block.alert .cb-beamer-block-head {
  background: transparent;
  color: var(--cb-bm-alerta, #eb811b);
}
.cb-beamer[data-layout="metropolis"] .cb-beamer-block.example {
  border-left-color: var(--cb-bm-ejemplo, #14b03d);
  background-color: rgba(20, 176, 61, 0.08);
}
.cb-beamer[data-layout="metropolis"] .cb-beamer-block.example .cb-beamer-block-head {
  background: transparent;
  color: var(--cb-bm-ejemplo, #14b03d);
}
.cb-beamer[data-layout="metropolis"] .cb-beamer-infoline {
  background-color: transparent;
  color: var(--cb-bm-texto, #23373b);
  border-top: 1px solid rgba(35, 55, 59, 0.15);
  opacity: 0.78;
}

.cb-beamer-columns {
  display: flex;
  flex-wrap: wrap;
  gap: 16px;
  align-items: flex-start;
  margin: 10px 0;
}
.cb-beamer-col {
  flex: 1 1 200px;
  min-width: 0;
  box-sizing: border-box;
}
.cb-beamer-center { text-align: center; margin: 10px 0; }
.cb-beamer-math-bloque { display: block; margin: 10px 0; overflow-x: auto; text-align: center; }
.cb-beamer-math-inline { display: inline-block; vertical-align: middle; }
.cb-beamer-toc {
  list-style: none;
  padding: 0;
  margin: 8px 0;
  display: flex;
  flex-direction: column;
  gap: 8px;
}
.cb-beamer-toc li {
  padding: 6px 12px;
  border: 2px solid var(--cb-bm-borde, #1e293b);
  border-left: 6px solid var(--cb-bm-acento, var(--cb-bm-secundario, #0369a1));
  font-weight: 600;
}
.cb-beamer-pause-oculto {
  opacity: 0;
  visibility: hidden;
  transition: opacity 0.18s ease;
}
.cb-beamer-pause-visible {
  opacity: 1;
  visibility: visible;
  transition: opacity 0.18s ease;
}
.cb-beamer-infoline {
  display: grid;
  grid-template-columns: 1fr auto 1fr;
  align-items: center;
  gap: 8px;
  padding: 5px 14px;
  font-size: 11px;
  font-weight: 600;
  background-color: var(--cb-bm-secundario, #0369a1);
  color: #ffffff;
  border-top: 2px solid var(--cb-bm-borde, #1e293b);
  flex-shrink: 0;
}
.cb-beamer-infoline-izq { text-align: left; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.cb-beamer-infoline-cen { text-align: center; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.cb-beamer-infoline-der { text-align: right; white-space: nowrap; }
.cb-beamer-progreso {
  width: 100%;
  height: 4px;
  background-color: rgba(15, 23, 42, 0.15);
  flex-shrink: 0;
}
.cb-beamer-progreso-barra {
  height: 100%;
  width: 0%;
  background-color: var(--cb-bm-acento, var(--cb-bm-secundario, #0369a1));
  transition: width 0.2s ease;
}
.cb-beamer-controles {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  padding: 8px 12px;
  background-color: var(--cb-bm-primario, #1e293b);
  color: var(--cb-bm-primario-txt, #ffffff);
  border-top: 2px solid var(--cb-bm-borde, #1e293b);
  user-select: none;
  flex-shrink: 0;
}
.cb-beamer-nav {
  display: flex;
  align-items: center;
  gap: 8px;
}
.cb-beamer-btn {
  padding: 4px 10px;
  border: 1.5px solid currentColor;
  background: transparent;
  color: inherit;
  font: inherit;
  font-size: 12px;
  font-weight: 700;
  cursor: pointer;
}
.cb-beamer-btn:disabled {
  opacity: 0.4;
  cursor: not-allowed;
}
.cb-beamer-contador {
  font-size: 12px;
  font-weight: 700;
  min-width: 56px;
  text-align: center;
}
`;

// ============================================================================
// 5. MOTOR DE RENDERIZADO (KaTeX + COMANDOS + ENTORNOS + formatearTexto + SLOTS)
// ============================================================================

let promesaKaTeX = null;

function cargarKaTeX() {
  if (typeof window === 'undefined') return Promise.resolve(null);
  if (window.katex) return Promise.resolve(window.katex);
  if (promesaKaTeX) return promesaKaTeX;

  promesaKaTeX = new Promise((resolve, reject) => {
    if (!document.querySelector('link[data-cb-katex-css]')) {
      const link = document.createElement('link');
      link.rel = 'stylesheet';
      link.href = KATEX_CSS;
      link.setAttribute('data-cb-katex-css', '1');
      document.head.appendChild(link);
    }
    const script = document.createElement('script');
    script.src = KATEX_JS;
    script.async = true;
    script.onload = () => resolve(window.katex);
    script.onerror = (err) => {
      promesaKaTeX = null;
      reject(err);
    };
    document.head.appendChild(script);
  });
  return promesaKaTeX;
}

function extraerEstilosPreambulo(tex) {
  const preambulo = String(tex || '').split(/\\begin\{frame\}/)[0] || '';
  const coloresCustom = new Map();

  const regexDefColor = /\\definecolor\{([^}]+)\}\{([^}]+)\}\{([^}]+)\}/g;
  let mc;
  while ((mc = regexDefColor.exec(preambulo)) !== null) {
    const nombre = mc[1].trim().toLowerCase();
    const modelo = mc[2].trim();
    const val = mc[3].trim();
    if (modelo.toLowerCase() === 'html') {
      coloresCustom.set(nombre, val.startsWith('#') ? val : `#${val}`);
    } else if (modelo === 'RGB') {
      coloresCustom.set(nombre, `rgb(${val})`);
    } else if (modelo === 'rgb') {
      const nums = val.split(',').map((n) => Math.round(Number(n.trim()) * 255));
      if (nums.length === 3) coloresCustom.set(nombre, `rgb(${nums.join(', ')})`);
    }
  }

  const useTheme = extraerMeta(preambulo, 'usetheme').toLowerCase();
  const useColorTheme = extraerMeta(preambulo, 'usecolortheme').toLowerCase();
  const useInnerTheme = extraerMeta(preambulo, 'useinnertheme').toLowerCase();

  const overridesColor = {};
  const regexSetColor = /\\setbeamercolor\*?\{([^}]+)\}\{([^}]+)\}/g;
  let ms;
  while ((ms = regexSetColor.exec(preambulo)) !== null) {
    const objetivo = ms[1].trim().toLowerCase();
    const props = {};
    ms[2].split(',').forEach((par) => {
      const [k, v] = par.split('=').map((s) => s?.trim());
      if (k && v) props[k.toLowerCase()] = resolverColorLatex(v, coloresCustom);
    });
    overridesColor[objetivo] = { ...(overridesColor[objetivo] || {}), ...props };
  }

  return { useTheme, useColorTheme, useInnerTheme, coloresCustom, overridesColor };
}

function leerEspecificacionEntorno(texto, posInicio, def) {
  let cursor = posInicio;
  let overlay = '';
  let opt = '';
  if (def.overlay) {
    const c = saltarEspacios(texto, cursor);
    if (texto[c] === '<') {
      const g = leerGrupo(texto, c, '<', '>');
      if (g) { overlay = g.contenido; cursor = g.fin; }
    }
  }
  if (def.opcional) {
    const c = saltarEspacios(texto, cursor);
    if (texto[c] === '[') {
      const g = leerGrupo(texto, c, '[', ']');
      if (g) { opt = g.contenido; cursor = g.fin; }
    }
  }
  const numArgs = def.args ?? 0;
  const args = [];
  for (let k = 0; k < numArgs; k++) {
    const c = saltarEspacios(texto, cursor);
    const g = leerGrupo(texto, c, '{', '}');
    if (!g) return null;
    args.push(g.contenido);
    cursor = g.fin;
  }
  return { overlay, opt, args, cursor };
}

function buscarFinEntorno(texto, posInicio, nombre) {
  const esc = nombre.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const regex = new RegExp(`\\\\(begin|end)\\{${esc}\\}`, 'g');
  regex.lastIndex = posInicio;
  let profundidad = 1;
  let m;
  while ((m = regex.exec(texto)) !== null) {
    if (contarBarrasPrevias(texto, m.index) % 2 === 1) continue;
    if (m[1] === 'begin') profundidad++;
    else {
      profundidad--;
      if (profundidad === 0) {
        return { finCuerpo: m.index, finTotal: regex.lastIndex };
      }
    }
  }
  return null;
}

function extraerEntornos(texto, mapaEntornos, ctx, { compilar, procesar, guardarBloque }) {
  let salida = '';
  let i = 0;
  const len = texto.length;

  while (i < len) {
    const pos = texto.indexOf('\\begin{', i);
    if (pos === -1) {
      salida += texto.slice(i);
      break;
    }
    if (contarBarrasPrevias(texto, pos) % 2 === 1) {
      salida += texto.slice(i, pos + 7);
      i = pos + 7;
      continue;
    }

    const finNombre = texto.indexOf('}', pos + 7);
    if (finNombre === -1) {
      salida += texto.slice(i);
      break;
    }

    const nombre = texto.slice(pos + 7, finNombre).trim();
    const def = mapaEntornos.get(nombre);
    if (!def) {
      salida += texto.slice(i, finNombre + 1);
      i = finNombre + 1;
      continue;
    }

    const spec = leerEspecificacionEntorno(texto, finNombre + 1, def);
    if (!spec) {
      salida += texto.slice(i, finNombre + 1);
      i = finNombre + 1;
      continue;
    }

    const cierre = buscarFinEntorno(texto, spec.cursor, nombre);
    if (!cierre) {
      salida += texto.slice(i, spec.cursor);
      i = spec.cursor;
      continue;
    }

    const cuerpo = texto.slice(spec.cursor, cierre.finCuerpo);
    const html = def.render(cuerpo, {
      args: spec.args,
      opt: spec.opt,
      overlay: spec.overlay,
      ctx,
      compilar,
      procesar,
      escapar: escaparHtml,
    });

    salida += texto.slice(i, pos) + `\n\n${guardarBloque(html)}\n\n`;
    i = cierre.finTotal;
  }

  return salida;
}

function extraerComandosBloque(texto, mapaBloque, ctx, guardarBloque, procesar) {
  let salida = '';
  let i = 0;
  const len = texto.length;

  while (i < len) {
    if (texto[i] !== '\\') {
      salida += texto[i++];
      continue;
    }
    if (i + 1 < len && !/[a-zA-Z*]/.test(texto[i + 1])) {
      salida += texto.slice(i, i + 2);
      i += 2;
      continue;
    }
    let j = i + 1;
    while (j < len && /[a-zA-Z*]/.test(texto[j])) j++;
    const nombre = texto.slice(i + 1, j);
    const def = nombre ? mapaBloque.get(nombre) : null;

    if (!def) {
      salida += texto.slice(i, j);
      i = j;
      continue;
    }

    let cursor = j;
    let overlay = '';
    let opt = '';
    if (def.overlay) {
      const c = saltarEspacios(texto, cursor);
      if (texto[c] === '<') {
        const g = leerGrupo(texto, c, '<', '>');
        if (g) { overlay = g.contenido; cursor = g.fin; }
      }
    }
    if (def.opcional) {
      const c = saltarEspacios(texto, cursor);
      if (texto[c] === '[') {
        const g = leerGrupo(texto, c, '[', ']');
        if (g) { opt = g.contenido; cursor = g.fin; }
      }
    }

    const numArgs = def.args ?? 0;
    const rawSet = new Set(def.argsCrudos || []);
    const args = [];
    let ok = true;
    for (let k = 0; k < numArgs; k++) {
      const c = saltarEspacios(texto, cursor);
      const g = leerGrupo(texto, c, '{', '}');
      if (!g) { ok = false; break; }
      args.push(rawSet.has(k) ? g.contenido : procesar(g.contenido));
      cursor = g.fin;
    }

    if (!ok) {
      salida += texto.slice(i, j);
      i = j;
      continue;
    }

    const html = def.render(args, { opt, overlay, ctx, procesar, escapar: escaparHtml });
    salida += `\n\n${guardarBloque(html)}\n\n`;
    i = cursor;
  }

  return salida;
}

function extraerMath(texto, ctx, envolverBloque = true) {
  const wrap = (tok) => (envolverBloque ? `\n\n${tok}\n\n` : tok);
  let res = String(texto);
  res = res.replace(/\$\$([\s\S]+?)\$\$/g, (_, m) => wrap(guardarMath(m, true, ctx)));
  res = res.replace(/\\\[([\s\S]+?)\\\]/g, (_, m) => wrap(guardarMath(m, true, ctx)));
  res = res.replace(/\\\(([\s\S]+?)\\\)/g, (_, m) => guardarMath(m, false, ctx));
  res = res.replace(/(?<!\\)\$([^$\n]+?)(?<!\\)\$/g, (_, m) => guardarMath(m, false, ctx));
  return res;
}

function extraerSlots(texto, ctx, envolverBloque = true) {
  let salida = '';
  let i = 0;
  const len = texto.length;

  while (i < len) {
    if (texto[i] !== '\\') {
      salida += texto[i++];
      continue;
    }
    if (i + 1 < len && !/[a-zA-Z]/.test(texto[i + 1])) {
      salida += texto.slice(i, i + 2);
      i += 2;
      continue;
    }
    let j = i + 1;
    while (j < len && /[a-zA-Z]/.test(texto[j])) j++;
    const nombreCmd = texto.slice(i + 1, j);
    if (nombreCmd !== 'slot' && nombreCmd !== 'componente') {
      salida += texto.slice(i, j);
      i = j;
      continue;
    }

    let cursor = saltarEspacios(texto, j);
    let modo = 'bloque';
    if (texto[cursor] === '[') {
      const gOpt = leerGrupo(texto, cursor, '[', ']');
      if (gOpt) {
        if (gOpt.contenido.trim().toLowerCase() === 'inline') modo = 'inline';
        cursor = saltarEspacios(texto, gOpt.fin);
      }
    }
    const gNombre = leerGrupo(texto, cursor, '{', '}');
    if (!gNombre) {
      salida += texto.slice(i, j);
      i = j;
      continue;
    }

    const idx = ctx.slotTokens.length;
    ctx.slotTokens.push({ nombre: gNombre.contenido.trim(), modo });
    const marcador = `@@CB_BM_SLOT_${idx}@@`;
    salida += (envolverBloque && modo !== 'inline') ? `\n\n${marcador}\n\n` : marcador;
    i = gNombre.fin;
  }

  return salida;
}

function reemplazarPlaceholders(html, ctx) {
  let out = html.replace(/@@CB_BM_MATH_(\d+)@@/g, (_, idx) => {
    const item = ctx.mathTokens[Number(idx)];
    if (!item) return '';
    const cls = item.display ? 'cb-beamer-math-bloque' : 'cb-beamer-math-inline';
    return `<span class="${cls}" data-cb-bm-math="${idx}"></span>`;
  });

  out = out.replace(/@@CB_BM_SLOT_(\d+)@@/g, (_, idx) => {
    const item = ctx.slotTokens[Number(idx)];
    if (!item) return '';
    const tag = item.modo === 'inline' ? 'span' : 'div';
    const cls = item.modo === 'inline' ? 'cb-beamer-slot-inline' : 'cb-beamer-slot';
    return `<${tag} class="${cls}" data-cb-bm-slot="${idx}"></${tag}>`;
  });

  return out;
}

// Tokeniza comandos LaTeX, matemáticas, slots, escapes y tipografía antes de
// pasar el texto completo por ctx.fmt (crearFmt/formatearTexto de los utils),
// permitiendo recursividad entre Markdown y comandos LaTeX en ambos sentidos.
function procesarTexto(textoCrudo, ctx, { yaExtraido = false } = {}) {
  let texto = String(textoCrudo ?? '');
  if (!yaExtraido) {
    texto = extraerMath(texto, ctx, false);
    texto = extraerSlots(texto, ctx, false);
  }

  const tokens = [];
  const guardarToken = (valor) => {
    const idx = tokens.length;
    tokens.push(valor);
    return `\u0001CBBMT${idx}\u0001`;
  };

  const procesarHijo = (sub) => procesarTexto(sub, ctx, { yaExtraido: true });
  const procesarConExtraccion = (sub) => procesarTexto(sub, ctx);

  const tokenizar = (entrada) => {
    let salida = '';
    let i = 0;
    const len = entrada.length;

    while (i < len) {
      const ch = entrada[i];

      // 1) Slots inline de CodeBricks (definirComponente().toString())
      if (ch === '\u0000') {
        const mCb = /^\u0000cb_inline_cb-in-\d+\u0000/i.exec(entrada.slice(i));
        if (mCb) {
          salida += guardarToken(mCb[0]);
          i += mCb[0].length;
          continue;
        }
      }

      // 2) Placeholders internos de matemáticas y slots
      if (ch === '@' && entrada[i + 1] === '@') {
        const mPh = /^@@CB_BM_(?:MATH|SLOT)_\d+@@/.exec(entrada.slice(i));
        if (mPh) {
          salida += guardarToken(mPh[0]);
          i += mPh[0].length;
          continue;
        }
      }

      // 3) Tipografía LaTeX y saltos de línea simples dentro del párrafo
      if (ch === '`' && entrada[i + 1] === '`') {
        salida += guardarToken('&ldquo;');
        i += 2;
        continue;
      }
      if (ch === '\'' && entrada[i + 1] === '\'') {
        salida += guardarToken('&rdquo;');
        i += 2;
        continue;
      }
      if (ch === '-' && entrada[i + 1] === '-' && entrada[i + 2] === '-') {
        salida += guardarToken('&mdash;');
        i += 3;
        continue;
      }
      if (ch === '-' && entrada[i + 1] === '-') {
        salida += guardarToken('&ndash;');
        i += 2;
        continue;
      }
      if (ch === '\n') {
        salida += ' ';
        i += 1;
        continue;
      }

      // 4) Comandos y escapes LaTeX
      if (ch !== '\\') {
        salida += ch;
        i += 1;
        continue;
      }

      if (i + 1 < len && /^[\\{}$%&#_~*]$/.test(entrada[i + 1])) {
        const esc = entrada[i + 1];
        salida += guardarToken(esc === '\\' ? '<br>' : escaparHtml(esc));
        i += 2;
        continue;
      }

      let j = i + 1;
      while (j < len && /[a-zA-Z*]/.test(entrada[j])) j++;
      const nombre = entrada.slice(i + 1, j);
      const def = nombre ? ctx.mapaInline.get(nombre) : null;

      if (!def) {
        salida += entrada.slice(i, j || i + 1);
        i = j || i + 1;
        continue;
      }

      let cursor = j;
      let overlay = '';
      let opt = '';
      if (def.overlay) {
        const c = saltarEspacios(entrada, cursor);
        if (entrada[c] === '<') {
          const g = leerGrupo(entrada, c, '<', '>');
          if (g) { overlay = g.contenido; cursor = g.fin; }
        }
      }
      if (def.opcional) {
        const c = saltarEspacios(entrada, cursor);
        if (entrada[c] === '[') {
          const g = leerGrupo(entrada, c, '[', ']');
          if (g) { opt = g.contenido; cursor = g.fin; }
        }
      }

      const numArgs = def.args ?? 1;
      const rawSet = new Set(def.argsCrudos || []);
      const args = [];
      let ok = true;
      for (let k = 0; k < numArgs; k++) {
        const c = saltarEspacios(entrada, cursor);
        const g = leerGrupo(entrada, c, '{', '}');
        if (!g) { ok = false; break; }
        args.push(rawSet.has(k) ? g.contenido : procesarHijo(g.contenido));
        cursor = g.fin;
      }

      if (!ok) {
        salida += entrada.slice(i, j);
        i = j;
        continue;
      }

      const htmlCmd = def.render(args, {
        opt,
        overlay,
        ctx,
        procesar: procesarConExtraccion,
        escapar: escaparHtml,
      });
      salida += guardarToken(htmlCmd);
      i = cursor;
    }

    return salida;
  };

  const conTokens = tokenizar(texto);
  let html = '';

  if (ctx?.usarFormateador && typeof ctx?.fmt === 'function') {
    html = /\S/.test(conTokens) ? ctx.fmt(conTokens) : conTokens;
  } else {
    html = escaparHtml(conTokens);
  }

  html = html.replace(/\u0001CBBMT(\d+)\u0001/gi, (_, idx) => tokens[Number(idx)] ?? '');
  return yaExtraido ? html : reemplazarPlaceholders(html, ctx);
}

function compilarFragmentoBeamer(textoCrudo, ctx) {
  const bloques = [];
  const guardarBloque = (frag) => {
    const idx = bloques.length;
    bloques.push(frag);
    return `@@CB_BM_BLK_${idx}@@`;
  };
  const compilar = (sub) => compilarFragmentoBeamer(sub, ctx);
  const procesar = (sub) => procesarTexto(sub, ctx);

  let texto = String(textoCrudo ?? '');

  // 1) Entornos (crudos como verbatim/equation primero)
  texto = extraerEntornos(texto, ctx.mapaEntornos, ctx, { compilar, procesar, guardarBloque });

  // 2) Comandos de bloque (\titlepage, \tableofcontents, \hrule, etc.)
  texto = extraerComandosBloque(texto, ctx.mapaBloque, ctx, guardarBloque, procesar);

  // 3) Matemáticas inline/display y slots de componentes CodeBricks
  texto = extraerMath(texto, ctx, true);
  texto = extraerSlots(texto, ctx, true);

  // 4) Párrafos
  const parrafos = texto
    .split(/\n{2,}/)
    .map((p) => p.trim())
    .filter(Boolean)
    .map((p) => {
      if (/^@@CB_BM_BLK_\d+@@$/.test(p)) return p;
      const mSlot = p.match(/^@@CB_BM_SLOT_(\d+)@@$/);
      if (mSlot && ctx.slotTokens[Number(mSlot[1])]?.modo !== 'inline') {
        return `<div class="cb-beamer-slot" data-cb-bm-slot="${mSlot[1]}"></div>`;
      }
      const mMath = p.match(/^@@CB_BM_MATH_(\d+)@@$/);
      if (mMath && ctx.mathTokens[Number(mMath[1])]?.display) {
        return `<span class="cb-beamer-math-bloque" data-cb-bm-math="${mMath[1]}"></span>`;
      }
      return `<p class="cb-beamer-p">${procesarTexto(p, ctx, { yaExtraido: true })}</p>`;
    })
    .join('\n');

  // 5) Reinsertar bloques y placeholders
  const conBloques = parrafos.replace(/@@CB_BM_BLK_(\d+)@@/g, (_, idx) => bloques[Number(idx)] || '');
  return reemplazarPlaceholders(conBloques, ctx);
}

// ============================================================================
// 6. MONTAJE RECURSIVO USANDO UTILIDADES COMPARTIDAS (dom.js)
// ============================================================================

function esItemComponente(item) {
  return (
    typeof item === 'function' ||
    esContenedor(item) ||
    (typeof Node !== 'undefined' && item instanceof Node) ||
    (item && typeof item === 'object' && (
      typeof item.then === 'function' ||
      (typeof Node !== 'undefined' && item.elemento instanceof Node)
    ))
  );
}

function montarItemEnContenedor(
  nodo,
  item,
  {
    esInline = false,
    formatearTexto = null,
    registrarDisposer = null,
    estaActivo = null,
  } = {}
) {
  if (item === null || item === undefined || item === false) return;
  if (estaActivo && !estaActivo()) return;
  if (esInline) nodo._cbInlineContext = true;

  const liberar = () => {
    if (esInline) delete nodo._cbInlineContext;
  };

  // 1) Componentes creados con definirComponente() o callbacks (contenedor) => ...
  if (item?._cbComponente || item?._cbInline || (typeof item === 'function' && item.length >= 1)) {
    try {
      const res = item(nodo);
      if (typeof res?.destruir === 'function' && typeof registrarDisposer === 'function') {
        registrarDisposer(res.destruir);
      }
      if (res && typeof Node !== 'undefined' && res instanceof Node && !nodo.contains(res)) {
        nodo.appendChild(res);
      } else if (
        res?.elemento &&
        typeof Node !== 'undefined' &&
        res.elemento instanceof Node &&
        !nodo.contains(res.elemento)
      ) {
        nodo.appendChild(res.elemento);
      }
    } finally {
      liberar();
    }
    return;
  }

  // 2) Arrays anidados (montaje recursivo)
  if (Array.isArray(item)) {
    try {
      item.forEach((sub) =>
        montarItemEnContenedor(nodo, sub, { esInline, formatearTexto, registrarDisposer, estaActivo })
      );
    } finally {
      liberar();
    }
    return;
  }

  // 3) Fragmentos, nodos DOM e instancias { elemento } mediante montarHijos()
  if (typeof DocumentFragment !== 'undefined' && item instanceof DocumentFragment) {
    try {
      nodo.appendChild(item);
    } finally {
      liberar();
    }
    return;
  }

  if (esContenedor(item) || (typeof HTMLElement !== 'undefined' && item?.elemento instanceof HTMLElement)) {
    try {
      if (typeof item?.destruir === 'function' && typeof registrarDisposer === 'function') {
        registrarDisposer(item.destruir);
      }
      montarHijos(nodo, item);
    } finally {
      liberar();
    }
    return;
  }

  if (typeof Node !== 'undefined' && (item instanceof Node || item?.elemento instanceof Node)) {
    try {
      if (typeof item?.destruir === 'function' && typeof registrarDisposer === 'function') {
        registrarDisposer(item.destruir);
      }
      nodo.appendChild(item instanceof Node ? item : item.elemento);
    } finally {
      liberar();
    }
    return;
  }

  // 4) Funciones perezosas (0 args) y promesas delegadas a resolverValor()
  if (typeof item === 'function' || typeof item?.then === 'function') {
    const placeholder = document.createElement(esInline ? 'span' : 'div');
    if (!esInline) placeholder.className = 'cb-beamer-mixto-item';
    nodo.appendChild(placeholder);
    liberar();

    resolverValor(
      item,
      (resuelto) => {
        if (estaActivo && !estaActivo()) return;
        placeholder.innerHTML = '';
        if (resuelto === null || resuelto === undefined || resuelto === false) {
          placeholder.remove();
          return;
        }
        montarItemEnContenedor(placeholder, resuelto, {
          esInline,
          formatearTexto,
          registrarDisposer,
          estaActivo,
        });
      },
      (err) => {
        console.error('Beamer(): error al resolver elemento dinámico', err);
        placeholder.remove();
      }
    );
    return;
  }

  // 5) Texto primitivo delegado a renderizarTexto()
  try {
    const nodoTexto = document.createElement(esInline ? 'span' : 'p');
    if (!esInline) nodoTexto.className = 'cb-beamer-p';
    renderizarTexto(nodoTexto, String(item), { formatearTexto });
    nodo.appendChild(nodoTexto);
  } finally {
    liberar();
  }
}

function extraerFramesYSecciones(tex) {
  const limpio = String(tex || '').replace(/(^|[^\\])%[^\n]*/g, '$1');
  const secciones = [];
  const framesCrudos = [];
  let seccionActual = -1;
  let i = 0;
  const len = limpio.length;

  while (i < len) {
    const pos = limpio.indexOf('\\', i);
    if (pos === -1) break;
    if (contarBarrasPrevias(limpio, pos) % 2 === 1) {
      i = pos + 1;
      continue;
    }

    // 1) \section[corto]{largo} o \section*{largo}
    const mSec = /^\\section\*?(?![a-zA-Z])/.exec(limpio.slice(pos, pos + 12));
    if (mSec) {
      let cursor = saltarEspacios(limpio, pos + mSec[0].length);
      if (limpio[cursor] === '[') {
        const gOpt = leerGrupo(limpio, cursor, '[', ']');
        if (gOpt) cursor = saltarEspacios(limpio, gOpt.fin);
      }
      const gTit = leerGrupo(limpio, cursor, '{', '}');
      if (gTit) {
        secciones.push(gTit.contenido.trim());
        seccionActual = secciones.length - 1;
        i = gTit.fin;
        continue;
      }
    }

    // 2) \begin{frame}<...>[...]{título}{subtítulo}...\end{frame}
    if (limpio.startsWith('\\begin{frame}', pos)) {
      let cursor = saltarEspacios(limpio, pos + 13);
      if (limpio[cursor] === '<') {
        const gOv = leerGrupo(limpio, cursor, '<', '>');
        if (gOv) cursor = saltarEspacios(limpio, gOv.fin);
      }
      if (limpio[cursor] === '[') {
        const gOpt = leerGrupo(limpio, cursor, '[', ']');
        if (gOpt) cursor = saltarEspacios(limpio, gOpt.fin);
      }

      let titulo = '';
      let subtitulo = '';
      const gTit = leerGrupo(limpio, cursor, '{', '}');
      if (gTit) {
        titulo = gTit.contenido.trim();
        cursor = saltarEspacios(limpio, gTit.fin);
        const gSub = leerGrupo(limpio, cursor, '{', '}');
        if (gSub) {
          subtitulo = gSub.contenido.trim();
          cursor = gSub.fin;
        }
      }

      const cierre = buscarFinEntorno(limpio, cursor, 'frame');
      if (cierre) {
        let cuerpo = limpio.slice(cursor, cierre.finCuerpo);

        const ft = extraerComandoConLlaves(cuerpo, 'frametitle');
        if (ft.valor) { titulo = ft.valor; cuerpo = ft.resto; }
        const fst = extraerComandoConLlaves(cuerpo, 'framesubtitle');
        if (fst.valor) { subtitulo = fst.valor; cuerpo = fst.resto; }

        framesCrudos.push({
          tipo: 'latex',
          titulo,
          subtitulo,
          esPortada: /\\titlepage\b/.test(cuerpo),
          seccionIndex: seccionActual,
          cuerpo,
        });
        i = cierre.finTotal;
        continue;
      }
    }

    i = pos + 1;
  }

  return { limpio, secciones, framesCrudos };
}

function normalizarDiapositivaJS(item, secciones, indicePorDefecto) {
  if (typeof item === 'string') {
    let cuerpo = item;
    let titulo = '';
    let subtitulo = '';
    const ft = extraerComandoConLlaves(cuerpo, 'frametitle');
    if (ft.valor) { titulo = ft.valor; cuerpo = ft.resto; }
    const fst = extraerComandoConLlaves(cuerpo, 'framesubtitle');
    if (fst.valor) { subtitulo = fst.valor; cuerpo = fst.resto; }
    return {
      tipo: 'latex',
      titulo,
      subtitulo,
      esPortada: /\\titlepage\b/.test(cuerpo),
      seccionIndex: indicePorDefecto,
      cuerpo,
    };
  }

  if (esItemComponente(item)) {
    return {
      tipo: 'mixta',
      titulo: '',
      subtitulo: '',
      esPortada: false,
      seccionIndex: indicePorDefecto,
      elementos: [item],
    };
  }

  if (Array.isArray(item)) {
    return {
      tipo: 'mixta',
      titulo: '',
      subtitulo: '',
      esPortada: false,
      seccionIndex: indicePorDefecto,
      elementos: item,
    };
  }

  if (item && typeof item === 'object') {
    let seccionIndex = indicePorDefecto;
    if (item.seccion) {
      const idxExist = secciones.indexOf(item.seccion);
      if (idxExist >= 0) seccionIndex = idxExist;
      else {
        secciones.push(item.seccion);
        seccionIndex = secciones.length - 1;
      }
    }

    const bruto = item.contenido ?? item.componentes ?? item.items ?? item.latex ?? '';
    const elementos = Array.isArray(bruto) ? bruto : (bruto !== '' ? [bruto] : []);
    const esSoloLatex = elementos.length === 1 && typeof elementos[0] === 'string';

    return {
      tipo: esSoloLatex ? 'latex' : 'mixta',
      titulo: item.titulo || '',
      subtitulo: item.subtitulo || '',
      esPortada: Boolean(item.portada) || (esSoloLatex && /\\titlepage\b/.test(elementos[0])),
      seccionIndex,
      cuerpo: esSoloLatex ? elementos[0] : '',
      elementos,
      fondo: item.fondo || '',
      color: item.color || '',
      clase: item.clase || '',
      css: item.css || null,
    };
  }

  return null;
}

// ============================================================================
// 7. COMPONENTE Beamer
// ============================================================================

export const Beamer = definirComponente('Beamer', (
  contenedor,
  contenidoOCfg = '',
  opcionesArg = {}
) => {
  if (contenedor._cbInlineContext) {
    console.warn('Beamer(): es un componente solo de bloque y no puede usarse inline.');
    return null;
  }

  asegurarEstilos('beamer', estilosBeamer);

  const esObj = contenidoOCfg && typeof contenidoOCfg === 'object';
  const cfg = esObj ? contenidoOCfg : { contenido: String(contenidoOCfg ?? ''), ...opcionesArg };

  const {
    contenido = '',
    latex = '',
    preambulo = '',
    meta: metaJS = {},
    diapositivas = [],
    slides = [],
    slots: slotsIniciales = {},
    comandos: comandosExtra = [],
    entornos: entornosExtra = [],

    estilo = '',                    // '' (lee \usetheme) | 'retro' | 'clasico' | 'metropolis'
    tema = '',                      // '' (lee \usecolortheme) | 'retro' | 'clasico' | 'metropolis' | 'oscuro' | 'menta' | 'burdeos' | 'crane'
    relacion = '16:9',              // '16:9' | '4:3'
    diapositivaInicial = 0,
    mostrarPie = true,
    mostrarProgreso = true,
    mostrarControles = true,
    mostrarBarraSecciones = undefined,
    redondeado = undefined,
    permitirTeclado = true,
    macros = {},
    errorColor = '#dc2626',

    // Paleta desde JS (prioridad sobre LaTeX)
    colorPrimario = '',
    colorPrimarioTexto = '',
    colorSecundario = '',
    colorAcento = '',
    fondoDiapositiva = '',
    colorTexto = '',
    colorAlerta = '',
    colorEjemplo = '',

    // Tipografía
    font = null,
    fontTitulo = null,
    tamanio = undefined,
    fuente = undefined,
    proveedor = undefined,
    respaldo = undefined,
    peso = undefined,
    estiloFuente = undefined,
    interlineado = undefined,
    espaciado = undefined,

    formatearTexto = null,
    clase = '',
    alCambiar = null,
    ...estilosExtra
  } = cfg;

  const caja = document.createElement('div');
  caja.className = `cb-beamer ${clase}`.trim();
  caja.tabIndex = 0;
  caja.setAttribute('role', 'region');
  caja.setAttribute('aria-label', 'Presentación Beamer');
  caja.style.setProperty('--cb-bm-ratio', relacion === '4:3' ? '4 / 3' : '16 / 9');
  aplicarEstilo(caja, estilosExtra);

  const fontFinal = combinarFont(
    font,
    { tamanio, fuente, proveedor, respaldo, peso, estilo: estiloFuente, interlineado, espaciado },
    { tamanio: 15 }
  );
  const fontTituloFinal = fontTitulo ? combinarFont(fontTitulo) : null;
  aplicarFontElemento(caja, fontFinal);

  const escenario = document.createElement('div');
  escenario.className = 'cb-beamer-escenario';

  const navTop = document.createElement('div');
  navTop.className = 'cb-beamer-navtop';
  escenario.appendChild(navTop);

  const slidesWrap = document.createElement('div');
  slidesWrap.style.cssText = 'flex:1;display:flex;flex-direction:column;min-height:0;';
  escenario.appendChild(slidesWrap);

  caja.appendChild(escenario);

  // Pie de página (infoline)
  const infoline = document.createElement('div');
  infoline.className = 'cb-beamer-infoline';
  const infoIzq = document.createElement('span');
  infoIzq.className = 'cb-beamer-infoline-izq';
  const infoCen = document.createElement('span');
  infoCen.className = 'cb-beamer-infoline-cen';
  const infoDer = document.createElement('span');
  infoDer.className = 'cb-beamer-infoline-der';
  infoline.append(infoIzq, infoCen, infoDer);
  if (mostrarPie) caja.appendChild(infoline);

  // Barra de progreso
  const progresoWrap = document.createElement('div');
  progresoWrap.className = 'cb-beamer-progreso';
  const progresoBarra = document.createElement('div');
  progresoBarra.className = 'cb-beamer-progreso-barra';
  progresoWrap.appendChild(progresoBarra);
  if (mostrarProgreso) caja.appendChild(progresoWrap);

  // Controles
  const controles = document.createElement('div');
  controles.className = 'cb-beamer-controles';

  const navIzq = document.createElement('div');
  navIzq.className = 'cb-beamer-nav';

  const btnAnterior = document.createElement('button');
  btnAnterior.type = 'button';
  btnAnterior.className = 'cb-beamer-btn';
  btnAnterior.textContent = '← Anterior';

  const contador = document.createElement('span');
  contador.className = 'cb-beamer-contador';

  const btnSiguiente = document.createElement('button');
  btnSiguiente.type = 'button';
  btnSiguiente.className = 'cb-beamer-btn';
  btnSiguiente.textContent = 'Siguiente →';

  navIzq.append(btnAnterior, contador, btnSiguiente);

  const btnFull = document.createElement('button');
  btnFull.type = 'button';
  btnFull.className = 'cb-beamer-btn';
  btnFull.textContent = '⛶ Pantalla completa';

  controles.append(navIzq, btnFull);
  if (mostrarControles) caja.appendChild(controles);

  let mapaSlots = { ...slotsIniciales };
  let destruido = false;
  let disposersSlides = [];
  const disposersPorSlot = new Map();

  const estaActivo = () => !destruido;
  const registrarDisposerSlide = (fn) => {
    if (typeof fn === 'function') disposersSlides.push(fn);
  };
  const limpiarListaDisposers = (lista) => {
    if (!Array.isArray(lista)) return;
    const copia = lista.splice(0, lista.length);
    copia.forEach((fn) => {
      if (typeof fn === 'function') fn();
    });
  };
  const limpiarDisposersSlot = (el) => {
    const lista = disposersPorSlot.get(el);
    if (lista) limpiarListaDisposers(lista);
    disposersPorSlot.delete(el);
  };
  const limpiarTodosDisposers = () => {
    limpiarListaDisposers(disposersSlides);
    disposersPorSlot.forEach((lista) => limpiarListaDisposers(lista));
    disposersPorSlot.clear();
  };

  let estado = {
    ctx: null,
    meta: {},
    secciones: [],
    framesMeta: [],
    slidesDom: [],
    pasosPorSlide: [],
    estilosTex: null,
    indice: 0,
    paso: 0,
  };

  const pintarMathEnNodo = (nodo, mathTokens) => {
    if (!mathTokens || mathTokens.length === 0) return;
    if (!nodo.querySelector('[data-cb-bm-math]')) return;

    const pintar = (katex) => {
      if (destruido) return;
      nodo.querySelectorAll('[data-cb-bm-math]').forEach((el) => {
        const idx = Number(el.getAttribute('data-cb-bm-math'));
        const token = mathTokens[idx];
        if (!token) return;
        if (katex) {
          katex.render(token.codigo, el, {
            displayMode: token.display,
            throwOnError: false,
            errorColor,
            macros,
          });
        } else {
          el.textContent = token.codigo;
        }
      });
    };

    if (window.katex) pintar(window.katex);
    else cargarKaTeX().then(pintar).catch(() => pintar(null));
  };

  const montarSlotsEnNodo = (nodo, slotTokens) => {
    nodo.querySelectorAll('[data-cb-bm-slot]').forEach((el) => {
      const idx = Number(el.getAttribute('data-cb-bm-slot'));
      const token = slotTokens[idx];
      if (!token) return;
      el.dataset.cbSlotNombre = token.nombre;
      limpiarDisposersSlot(el);
      el.innerHTML = '';
      const item = mapaSlots[token.nombre];
      if (item !== undefined && item !== null) {
        el.classList.remove('cb-beamer-slot-faltante');
        const lista = [];
        disposersPorSlot.set(el, lista);
        montarItemEnContenedor(el, item, {
          esInline: token.modo === 'inline',
          formatearTexto,
          registrarDisposer: (fn) => lista.push(fn),
          estaActivo,
        });
      } else {
        el.classList.add('cb-beamer-slot-faltante');
        el.textContent = `[Slot "${token.nombre}" no definido]`;
      }
    });
  };

  const aplicarEstiloVisual = ({ layoutOverride = '', temaOverride = '' } = {}) => {
    const tex = estado.estilosTex || {};
    const cfgThemeTex = MAPA_USETHEME[tex.useTheme] || null;
    const colorDesdeTex = MAPA_COLORTHEME[tex.useColorTheme] || cfgThemeTex?.color || 'retro';

    const layoutFinal = layoutOverride || estilo || cfgThemeTex?.layout || 'retro';
    const temaKey = temaOverride || tema || colorDesdeTex;
    const paleta = TEMAS_COLOR[temaKey] || TEMAS_COLOR.retro;
    const ov = tex.overridesColor || {};

    const usarNavTop = mostrarBarraSecciones !== undefined
      ? Boolean(mostrarBarraSecciones)
      : Boolean(cfgThemeTex?.navTop && estado.secciones.length > 0);

    const usarRedondeado = redondeado !== undefined
      ? Boolean(redondeado)
      : (tex.useInnerTheme === 'rounded' || (tex.useInnerTheme !== 'rectangles' && Boolean(cfgThemeTex?.redondeado)));

    caja.dataset.layout = layoutFinal;
    caja.dataset.navtop = String(usarNavTop);
    caja.style.setProperty('--cb-bm-radio-interno', usarRedondeado ? '8px' : '0px');

    const primario = colorPrimario || ov['frametitle']?.bg || ov['palette primary']?.bg || ov['structure']?.fg || paleta.primario;
    const primarioTxt = colorPrimarioTexto || ov['frametitle']?.fg || ov['palette primary']?.fg || paleta.primarioTexto;
    const secundario = colorSecundario || ov['palette secondary']?.bg || ov['structure']?.fg || paleta.secundario;
    const acento = colorAcento || ov['progress bar']?.fg || ov['structure']?.fg || paleta.acento || secundario;
    const fondoSlide = fondoDiapositiva || ov['background canvas']?.bg || ov['normal text']?.bg || paleta.fondoDiapositiva;
    const txtSlide = colorTexto || ov['normal text']?.fg || paleta.texto;
    const alerta = colorAlerta || ov['alerted text']?.fg || ov['block title alerted']?.bg || paleta.alerta;
    const ejemplo = colorEjemplo || ov['block title example']?.bg || paleta.ejemplo;
    const colorBordeEstilo = (
      typeof estilosExtra.borde === 'string' &&
      estilosExtra.borde.trim() !== '' &&
      !estilosExtra.borde.trim().includes(' ') &&
      estilosExtra.borde !== 'none'
    ) ? estilosExtra.borde.trim() : '';

    caja.style.setProperty('--cb-bm-primario', primario);
    caja.style.setProperty('--cb-bm-primario-txt', primarioTxt);
    caja.style.setProperty('--cb-bm-secundario', secundario);
    caja.style.setProperty('--cb-bm-acento', acento);
    caja.style.setProperty('--cb-bm-fondo', fondoSlide);
    caja.style.setProperty('--cb-bm-texto', txtSlide);
    caja.style.setProperty('--cb-bm-borde', colorBordeEstilo || paleta.borde);
    caja.style.setProperty('--cb-bm-alerta', alerta);
    caja.style.setProperty('--cb-bm-ejemplo', ejemplo);

    if (ov['block title']?.bg) caja.style.setProperty('--cb-bm-block-head-bg', ov['block title'].bg);
    if (ov['block title']?.fg) caja.style.setProperty('--cb-bm-block-head-fg', ov['block title'].fg);
    if (ov['block body']?.bg) caja.style.setProperty('--cb-bm-block-bg', ov['block body'].bg);
  };

  const renderizarNavTop = (ctx) => {
    navTop.querySelectorAll('[data-cb-bm-slot]').forEach(limpiarDisposersSlot);
    navTop.innerHTML = '';
    ctx.secciones.forEach((s) => {
      const item = document.createElement('span');
      item.className = 'cb-beamer-navtop-item';
      renderizarTexto(item, procesarTexto(s, ctx), { permitirHtml: true });
      navTop.appendChild(item);
    });
    montarSlotsEnNodo(navTop, ctx.slotTokens);
    pintarMathEnNodo(navTop, ctx.mathTokens);
  };

  const construirElementoSlide = (frame, ctx) => {
    const slide = document.createElement('section');
    slide.className = 'cb-beamer-slide';
    aplicarEstilo(slide, {
      fondo: frame.fondo,
      color: frame.color,
      clase: frame.clase,
      css: frame.css,
    });

    if (frame.titulo && !frame.esPortada) {
      const cab = document.createElement('header');
      cab.className = 'cb-beamer-cabecera';

      const h = document.createElement('h3');
      h.className = 'cb-beamer-frametitle';
      renderizarTexto(h, procesarTexto(frame.titulo, ctx), { permitirHtml: true });
      if (fontTituloFinal) aplicarFontElemento(h, fontTituloFinal);
      cab.appendChild(h);

      if (frame.subtitulo) {
        const sub = document.createElement('p');
        sub.className = 'cb-beamer-framesubtitle';
        renderizarTexto(sub, procesarTexto(frame.subtitulo, ctx), { permitirHtml: true });
        cab.appendChild(sub);
      }
      slide.appendChild(cab);
    }

    const cuerpo = document.createElement('div');
    cuerpo.className = 'cb-beamer-cuerpo';

    let totalPasos = 1;

    if (frame.tipo === 'latex') {
      const segmentos = String(frame.cuerpo || '').split(/\\pause\b/);
      totalPasos = segmentos.length;
      segmentos.forEach((seg, idxPaso) => {
        const wrapSeg = document.createElement('div');
        wrapSeg.setAttribute('data-cb-bm-paso', String(idxPaso));
        renderizarTexto(wrapSeg, compilarFragmentoBeamer(seg.trim(), ctx), { permitirHtml: true });
        cuerpo.appendChild(wrapSeg);
      });
    } else {
      const gruposPasos = [[]];
      (frame.elementos || []).forEach((elem) => {
        if (typeof elem === 'string') {
          const partes = elem.split(/\\pause\b/);
          partes.forEach((parte, idxParte) => {
            if (idxParte > 0) gruposPasos.push([]);
            if (parte.trim()) gruposPasos[gruposPasos.length - 1].push(parte);
          });
        } else if (elem !== null && elem !== undefined) {
          gruposPasos[gruposPasos.length - 1].push(elem);
        }
      });

      totalPasos = gruposPasos.length;
      gruposPasos.forEach((grupo, idxPaso) => {
        const wrapSeg = document.createElement('div');
        wrapSeg.setAttribute('data-cb-bm-paso', String(idxPaso));
        grupo.forEach((elem) => {
          const itemWrap = document.createElement('div');
          if (typeof elem === 'string') {
            renderizarTexto(itemWrap, compilarFragmentoBeamer(elem, ctx), { permitirHtml: true });
          } else {
            itemWrap.className = 'cb-beamer-mixto-item';
            montarItemEnContenedor(itemWrap, elem, {
              esInline: false,
              formatearTexto,
              registrarDisposer: registrarDisposerSlide,
              estaActivo,
            });
          }
          wrapSeg.appendChild(itemWrap);
        });
        cuerpo.appendChild(wrapSeg);
      });
    }

    slide.appendChild(cuerpo);
    montarSlotsEnNodo(slide, ctx.slotTokens);
    pintarMathEnNodo(slide, ctx.mathTokens);

    return { slide, totalPasos };
  };

  const sincronizarVista = () => {
    const total = estado.slidesDom.length;
    if (total === 0) return;

    estado.slidesDom.forEach((slideEl, i) => {
      const activa = i === estado.indice;
      slideEl.classList.toggle('activa', activa);
      if (activa) {
        slideEl.querySelectorAll('[data-cb-bm-paso]').forEach((seg) => {
          const p = Number(seg.getAttribute('data-cb-bm-paso'));
          seg.classList.toggle('cb-beamer-pause-oculto', p > estado.paso);
          seg.classList.toggle('cb-beamer-pause-visible', p <= estado.paso);
        });
      }
    });

    const secActiva = estado.framesMeta[estado.indice]?.seccionIndex ?? -1;
    navTop.querySelectorAll('.cb-beamer-navtop-item').forEach((item, i) => {
      item.classList.toggle('activa', i === secActiva);
    });

    const num = `${estado.indice + 1} / ${total}`;
    contador.textContent = num;
    infoDer.textContent = num;
    progresoBarra.style.width = `${((estado.indice + 1) / total) * 100}%`;

    const enInicio = estado.indice === 0 && estado.paso === 0;
    const ultimoPaso = (estado.pasosPorSlide[estado.indice] || 1) - 1;
    const enFinal = estado.indice === total - 1 && estado.paso >= ultimoPaso;

    btnAnterior.disabled = enInicio;
    btnSiguiente.disabled = enFinal;

    if (typeof alCambiar === 'function') {
      alCambiar({ indice: estado.indice, paso: estado.paso, total });
    }
  };

  const irA = (indice, paso = 0) => {
    const total = estado.slidesDom.length;
    if (total === 0) return;
    estado.indice = Math.max(0, Math.min(total - 1, Number(indice) || 0));
    const maxPaso = (estado.pasosPorSlide[estado.indice] || 1) - 1;
    estado.paso = Math.max(0, Math.min(maxPaso, Number(paso) || 0));
    sincronizarVista();
  };

  const siguiente = () => {
    const total = estado.slidesDom.length;
    if (total === 0) return;
    const maxPaso = (estado.pasosPorSlide[estado.indice] || 1) - 1;
    if (estado.paso < maxPaso) {
      estado.paso += 1;
      sincronizarVista();
    } else if (estado.indice < total - 1) {
      estado.indice += 1;
      estado.paso = 0;
      sincronizarVista();
    }
  };

  const anterior = () => {
    if (estado.slidesDom.length === 0) return;
    if (estado.paso > 0) {
      estado.paso -= 1;
      sincronizarVista();
    } else if (estado.indice > 0) {
      estado.indice -= 1;
      estado.paso = (estado.pasosPorSlide[estado.indice] || 1) - 1;
      sincronizarVista();
    }
  };

  const pantallaCompleta = () => {
    if (document.fullscreenElement === caja) document.exitFullscreen?.();
    else caja.requestFullscreen?.();
  };

  btnAnterior.addEventListener('click', anterior);
  btnSiguiente.addEventListener('click', siguiente);
  btnFull.addEventListener('click', pantallaCompleta);

  if (permitirTeclado) {
    caja.addEventListener('keydown', (ev) => {
      const tag = ev.target?.tagName?.toLowerCase();
      if (tag === 'input' || tag === 'textarea' || tag === 'select' || ev.target?.isContentEditable) return;

      if (ev.key === 'ArrowRight' || ev.key === ' ' || ev.key === 'PageDown') {
        ev.preventDefault();
        siguiente();
      } else if (ev.key === 'ArrowLeft' || ev.key === 'PageUp') {
        ev.preventDefault();
        anterior();
      } else if (ev.key === 'Home') {
        ev.preventDefault();
        irA(0, 0);
      } else if (ev.key === 'End') {
        ev.preventDefault();
        irA(estado.slidesDom.length - 1, 0);
      }
    });
  }

  const construirSlides = (nuevoTex = '', { slidesExtra = [], nuevosSlots = null, nuevoPreambulo = preambulo } = {}) => {
    limpiarTodosDisposers();
    if (nuevosSlots) mapaSlots = { ...mapaSlots, ...nuevosSlots };

    const fuentePreambulo = `${nuevoPreambulo || ''}\n${String(nuevoTex || '').split(/\\begin\{frame\}/)[0] || ''}`;
    const estilosTex = extraerEstilosPreambulo(fuentePreambulo);
    const { secciones, framesCrudos } = extraerFramesYSecciones(nuevoTex);

    const meta = {
      titulo: metaJS.titulo || extraerMeta(fuentePreambulo, 'title'),
      subtitulo: metaJS.subtitulo || extraerMeta(fuentePreambulo, 'subtitle'),
      autor: metaJS.autor || extraerMeta(fuentePreambulo, 'author'),
      instituto: metaJS.instituto || extraerMeta(fuentePreambulo, 'institute'),
      fecha: metaJS.fecha || extraerMeta(fuentePreambulo, 'date'),
    };

    if (Array.isArray(metaJS.secciones)) {
      metaJS.secciones.forEach((s) => {
        if (s && !secciones.includes(s)) secciones.push(s);
      });
    }

    const todosFrames = [...framesCrudos];
    let ultimaSec = secciones.length - 1;
    (slidesExtra || []).forEach((item) => {
      const norm = normalizarDiapositivaJS(item, secciones, ultimaSec);
      if (norm) {
        ultimaSec = norm.seccionIndex;
        todosFrames.push(norm);
      }
    });

    const { mapaInline, mapaBloque, mapaEntornos } = construirMapas(comandosExtra, entornosExtra);
    const ctx = {
      meta,
      secciones,
      coloresCustom: estilosTex.coloresCustom,
      mathTokens: [],
      slotTokens: [],
      mapaInline,
      mapaBloque,
      mapaEntornos,
      fmt: crearFmt(formatearTexto),
      usarFormateador: formatearTexto !== false,
    };

    estado.ctx = ctx;
    estado.meta = meta;
    estado.secciones = secciones;
    estado.framesMeta = todosFrames;
    estado.estilosTex = estilosTex;
    estado.slidesDom = [];
    estado.pasosPorSlide = [];
    slidesWrap.innerHTML = '';

    renderizarNavTop(ctx);
    renderizarTexto(infoIzq, [meta.autor, meta.instituto].filter(Boolean).join(' — '), { formatearTexto });
    renderizarTexto(infoCen, meta.titulo || '', { formatearTexto });

    todosFrames.forEach((frame) => {
      const { slide, totalPasos } = construirElementoSlide(frame, ctx);
      slidesWrap.appendChild(slide);
      estado.slidesDom.push(slide);
      estado.pasosPorSlide.push(totalPasos);
    });

    aplicarEstiloVisual();
    irA(diapositivaInicial, 0);
  };

  const listaInicialSlides = [...(Array.isArray(diapositivas) ? diapositivas : []), ...(Array.isArray(slides) ? slides : [])];
  contenedor.appendChild(caja);
  construirSlides(contenido || latex, { slidesExtra: listaInicialSlides });

  return {
    elemento: caja,
    irA,
    siguiente,
    anterior,
    pantallaCompleta,
    establecerBeamer: (nuevoTex, opts = {}) => construirSlides(nuevoTex, {
      slidesExtra: opts.diapositivas ?? opts.slides ?? [],
      nuevosSlots: opts.slots ?? null,
      nuevoPreambulo: opts.preambulo ?? preambulo,
    }),
    agregarDiapositiva: (item, indice = undefined) => {
      if (!estado.ctx) return;
      const prevSecs = estado.secciones.length;
      const ultimaSec = estado.framesMeta[estado.framesMeta.length - 1]?.seccionIndex ?? -1;
      const norm = normalizarDiapositivaJS(item, estado.secciones, ultimaSec);
      if (!norm) return;

      const { slide, totalPasos } = construirElementoSlide(norm, estado.ctx);
      if (estado.secciones.length !== prevSecs) renderizarNavTop(estado.ctx);

      const pos = indice === undefined
        ? estado.slidesDom.length
        : Math.max(0, Math.min(estado.slidesDom.length, Number(indice) || 0));

      if (pos >= estado.slidesDom.length) slidesWrap.appendChild(slide);
      else slidesWrap.insertBefore(slide, estado.slidesDom[pos]);

      estado.framesMeta.splice(pos, 0, norm);
      estado.slidesDom.splice(pos, 0, slide);
      estado.pasosPorSlide.splice(pos, 0, totalPasos);
      aplicarEstiloVisual();
      sincronizarVista();
    },
    registrarSlot: (nombre, item) => {
      mapaSlots[nombre] = item;
      if (!estado.ctx) return;
      caja.querySelectorAll('[data-cb-slot-nombre]').forEach((nodo) => {
        if (nodo.dataset.cbSlotNombre !== nombre) return;
        const idx = Number(nodo.getAttribute('data-cb-bm-slot'));
        const modo = estado.ctx.slotTokens[idx]?.modo || 'bloque';
        limpiarDisposersSlot(nodo);
        nodo.classList.remove('cb-beamer-slot-faltante');
        nodo.innerHTML = '';
        const lista = [];
        disposersPorSlot.set(nodo, lista);
        montarItemEnContenedor(nodo, item, {
          esInline: modo === 'inline',
          formatearTexto,
          registrarDisposer: (fn) => lista.push(fn),
          estaActivo,
        });
      });
    },
    cambiarTema: (nuevoTema) => aplicarEstiloVisual({ temaOverride: nuevoTema }),
    cambiarEstilo: (nuevoLayout) => aplicarEstiloVisual({ layoutOverride: nuevoLayout }),
    obtenerIndice: () => estado.indice,
    totalDiapositivas: () => estado.slidesDom.length,
    destruir: () => {
      destruido = true;
      limpiarTodosDisposers();
      caja.remove();
    },
  };
});

// ============================================================================
// 8. MÉTODOS ESTÁTICOS PARA EXTENDER BEAMER SIN EDITAR ESTE ARCHIVO
// ============================================================================

Beamer.registrarComando = (def) => {
  if (!def) return;
  upsertRegistro(def.bloque ? COMANDOS_BLOQUE : COMANDOS_INLINE, def);
};

Beamer.registrarEntorno = (def) => {
  upsertRegistro(ENTORNOS_BLOQUE, def);
};

Beamer.registrarTema = (nombre, config) => {
  if (!nombre || !config) return;
  MAPA_USETHEME[String(nombre).toLowerCase()] = config;
};

Beamer.registrarColorTema = (nombre, paleta) => {
  if (!nombre || !paleta) return;
  const key = String(nombre).toLowerCase();
  TEMAS_COLOR[key] = paleta;
  MAPA_COLORTHEME[key] = key;
};