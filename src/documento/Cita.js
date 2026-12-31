import { asegurarEstilos, aCss, crearFmt, definirComponente, esContenedor, renderizarTexto } from '../utilidades/dom.js';
import { aplicarEstilo } from '../utilidades/estilos.js';

const estilosCita = /*css*/`
.cb-cita-inline {
  display: inline;
  color: inherit;
}
.cb-cita-comilla {
  color: var(--cb-cita-comillas, inherit);
  font-weight: 700;
}
.cb-cita-ref {
  color: var(--cb-cita-ref, inherit);
}
.cb-cita-ref-link {
  color: var(--cb-cita-ref, inherit);
  text-decoration: underline dotted;
  text-underline-offset: 2px;
}
.cb-cita-ref-link:hover {
  text-decoration-style: solid;
}
.cb-cita-bloque {
  width: 100%;
  box-sizing: border-box;
  margin: 0;
  padding: 14px 18px;
  border: 2px solid var(--cb-borde, #1e293b);
  border-radius: 0;
  background-color: var(--cb-superficie, #fffdf7);
  color: var(--cb-texto, #1e293b);
  box-shadow: 4px 4px 0 var(--cb-borde, #1e293b);
}
.cb-cita-bloque-intro {
  margin: 0 0 6px 0;
}
.cb-cita-bloque-texto {
  margin: 0;
}
.cb-cita-bloque-pie {
  margin-top: 10px;
  padding-top: 6px;
  border-top: 1px dashed var(--cb-borde, #1e293b);
  text-align: right;
}
`;

const TIPOS_TITULO_CURSIVA = new Set(['libro', 'web', 'informe', 'tesis', 'video', 'podcast']);

function escaparHtml(texto) {
  return String(texto)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function sanitizarUrl(url) {
  if (!url) return '';
  const limpio = String(url).trim();
  const compacto = limpio.replace(/[\u0000-\u001F\u007F\s]+/g, '').toLowerCase();
  if (!compacto || compacto.startsWith('javascript:') || compacto.startsWith('vbscript:') || compacto.startsWith('data:')) {
    return '';
  }
  return limpio;
}

function normalizarAutores(autor) {
  if (!autor) return [];
  if (Array.isArray(autor)) return autor.map((a) => String(a).trim()).filter(Boolean);
  return [String(autor).trim()].filter(Boolean);
}

function normalizarComillas(comillas) {
  if (comillas === false) return ['', ''];
  if (Array.isArray(comillas) && comillas.length >= 2) return [String(comillas[0]), String(comillas[1])];
  if (typeof comillas === 'string' && comillas.length === 2) return [comillas[0], comillas[1]];
  if (typeof comillas === 'string' && comillas.length === 1) return [comillas, comillas];
  return ['"', '"'];
}

function formatearAutoresAPA(autor, { sigla = '', primeraVez = true, tipo = 'libro', titulo = '', idioma = 'es', esParentetica = true, fmt }) {
  const lista = normalizarAutores(autor).map((a) => fmt(a));

  if (lista.length === 0) {
    if (!titulo) return idioma === 'en' ? 'Anonymous' : 'Anónimo';
    const tituloFmt = fmt(String(titulo).trim());
    return TIPOS_TITULO_CURSIVA.has(tipo) ? `<em>${tituloFmt}</em>` : `"${tituloFmt}"`;
  }
  if (lista.length === 1) {
    const unico = lista[0];
    if (sigla) {
      const siglaFmt = fmt(sigla);
      if (!primeraVez) return siglaFmt;
      return esParentetica ? `${unico} [${siglaFmt}]` : `${unico} (${siglaFmt})`;
    }
    return unico;
  }
  if (lista.length === 2) {
    const conector = idioma === 'en' ? (esParentetica ? '&amp;' : 'and') : 'y';
    return `${lista[0]} ${conector} ${lista[1]}`;
  }
  return `${lista[0]} et al.`;
}

function formatearLocalizadorAPA(cfg = {}, idioma = 'es', fmt = (t) => t) {
  const { pagina = '', paginas = '', parrafo = '', capitulo = '', seccion = '', tiempo = '', diapositiva = '', tabla = '', figura = '', localizador = '' } = cfg;
  const partes = [];
  if (seccion) partes.push(idioma === 'en' ? `section ${fmt(seccion)}` : `sección ${fmt(seccion)}`);
  if (capitulo) partes.push(idioma === 'en' ? `chap. ${fmt(capitulo)}` : `cap. ${fmt(capitulo)}`);
  if (pagina !== '' && pagina !== null && pagina !== undefined) partes.push(`p. ${fmt(pagina)}`);
  if (paginas) partes.push(`pp. ${fmt(paginas)}`);
  if (parrafo !== '' && parrafo !== null && parrafo !== undefined) {
    partes.push(idioma === 'en' ? `para. ${fmt(parrafo)}` : `párr. ${fmt(parrafo)}`);
  }
  if (tiempo) partes.push(fmt(String(tiempo)));
  if (diapositiva) partes.push(idioma === 'en' ? `slide ${fmt(diapositiva)}` : `diap. ${fmt(diapositiva)}`);
  if (tabla) partes.push(idioma === 'en' ? `Table ${fmt(tabla)}` : `Tabla ${fmt(tabla)}`);
  if (figura) partes.push(idioma === 'en' ? `Figure ${fmt(figura)}` : `Figura ${fmt(figura)}`);
  if (localizador) partes.push(fmt(String(localizador)));
  return partes.join(', ');
}

function construirEntradaParentetica(fuente, idioma, fmt) {
  const anio = fuente.anio ? fmt(String(fuente.anio)) : (idioma === 'en' ? 'n.d.' : 's. f.');
  const autores = formatearAutoresAPA(fuente.autor, {
    sigla: fuente.sigla,
    primeraVez: fuente.primeraVez ?? true,
    tipo: fuente.tipo || 'libro',
    titulo: fuente.titulo,
    idioma,
    esParentetica: true,
    fmt,
  });

  if (fuente.comunicacionPersonal) {
    const etiqueta = idioma === 'en' ? 'personal communication' : 'comunicación personal';
    const fecha = fuente.fecha ? fmt(String(fuente.fecha)) : anio;
    return `${autores}, ${etiqueta}, ${fecha}`;
  }
  const loc = formatearLocalizadorAPA(fuente, idioma, fmt);
  return [autores, anio, ...(loc ? [loc] : [])].join(', ');
}

function envolverConUrl(html, url) {
  const urlSegura = sanitizarUrl(url);
  if (!urlSegura) return `<span class="cb-cita-ref">${html}</span>`;
  return `<a class="cb-cita-ref cb-cita-ref-link" href="${escaparHtml(urlSegura)}" target="_blank" rel="noopener noreferrer">${html}</a>`;
}

export const Cita = definirComponente('Cita', (
  contenedor,
  cfg = {}
) => {
  asegurarEstilos('cita', estilosCita);

  const {
    tipo = 'libro',
    estilo = 'parentetica',
    idioma = 'es',
    autor = '',
    sigla = '',
    primeraVez = true,
    anio = '',
    titulo = '',
    pagina = '',
    paginas = '',
    parrafo = '',
    capitulo = '',
    seccion = '',
    tiempo = '',
    diapositiva = '',
    tabla = '',
    figura = '',
    localizador = '',
    comunicacionPersonal = false,
    fecha = '',
    fuentes = null,
    texto = '',
    verbo = '',
    url = '',
    inline = undefined,
    comillas = ['"', '"'],
    formatearTexto = null,

    // Tipografía (delegada a font() / formatearTexto)
    font = null,
    fontReferencia = null,
    tamanio = undefined,
    fuente = undefined,
    peso = undefined,
    estiloFuente = undefined,
    interlineado = undefined,
    tamanioReferencia = undefined,
    pesoReferencia = undefined,
    formatos = [],

    // Personalización visual retro
    fondo,
    color,
    colorTexto,
    colorReferencia = '',
    colorComillas = '',
    bordeIzquierdo = '',
    anchoBordeIzquierdo = '',
    lineaPie = true,
    sangria = '',
    alineacion = '',
    alineacionReferencia = '',
    clase = '',
    ...estilosExtra
  } = cfg;

  const fmtBase = crearFmt(formatearTexto);
  const fmt = formatearTexto === false ? (v) => escaparHtml(v ?? '') : fmtBase;
  const esInline = inline !== undefined ? Boolean(inline) : Boolean(contenedor._cbInlineContext);
  const [comillaAbre, comillaCierra] = normalizarComillas(comillas);
  const urlSegura = sanitizarUrl(url);

  const fuenteBase = {
    tipo, autor, sigla, primeraVez, anio, titulo,
    pagina, paginas, parrafo, capitulo, seccion, tiempo,
    diapositiva, tabla, figura, localizador, comunicacionPersonal, fecha,
  };

  const anioTexto = anio ? fmt(String(anio)) : (idioma === 'en' ? 'n.d.' : 's. f.');
  const locTexto = formatearLocalizadorAPA(fuenteBase, idioma, fmt);
  const verboFmt = verbo ? fmt(verbo) : '';

  const generarReferenciaParentetica = () => {
    const listaFuentes = Array.isArray(fuentes) && fuentes.length > 0 ? fuentes : [fuenteBase];
    const interior = listaFuentes.map((f) => construirEntradaParentetica(f, idioma, fmt)).join('; ');
    return envolverConUrl(`(${interior})`, urlSegura);
  };

  const generarReferenciaNarrativa = (conLoc = true) => {
    const autores = formatearAutoresAPA(autor, { sigla, primeraVez, tipo, titulo, idioma, esParentetica: false, fmt });
    if (comunicacionPersonal) {
      const etiqueta = idioma === 'en' ? 'personal communication' : 'comunicación personal';
      return envolverConUrl(`${autores} (${etiqueta}, ${fecha ? fmt(String(fecha)) : anioTexto})`, urlSegura);
    }
    const parentesis = conLoc && locTexto ? `(${anioTexto}, ${locTexto})` : `(${anioTexto})`;
    return envolverConUrl(`${autores} ${parentesis}`, urlSegura);
  };

  const optsTexto = { formatearTexto, font, tamanio, fuente, peso, estiloFuente, interlineado, formatos };
  const optsRef = { formatearTexto, font: fontReferencia, tamanio: tamanioReferencia, peso: pesoReferencia, permitirHtml: true };

  const aplicarVisualComun = (el) => {
    if (colorReferencia) el.style.setProperty('--cb-cita-ref', colorReferencia);
    if (colorComillas) el.style.setProperty('--cb-cita-comillas', colorComillas);
    aplicarEstilo(el, {
      ...(fondo !== undefined ? { fondo } : {}),
      ...(colorTexto !== undefined || color !== undefined ? { color: colorTexto ?? color } : {}),
      ...estilosExtra,
    });
  };

  const tieneTexto = texto !== '' && texto !== null && texto !== undefined;

  // --- MODO INLINE ---
  if (esInline) {
    const span = document.createElement('span');
    span.className = `cb-cita-inline ${clase}`.trim();
    aplicarVisualComun(span);

    if (!tieneTexto) {
      const optsInlineRef = {
        ...optsTexto,
        permitirHtml: true,
        ...(fontReferencia ? { font: fontReferencia } : {}),
        ...(tamanioReferencia !== undefined ? { tamanio: tamanioReferencia } : {}),
        ...(pesoReferencia !== undefined ? { peso: pesoReferencia } : {}),
      };
      renderizarTexto(span, estilo === 'narrativa' ? generarReferenciaNarrativa(true) : generarReferenciaParentetica(), optsInlineRef);
    } else if (estilo === 'narrativa') {
      const prefijo = document.createElement('span');
      renderizarTexto(prefijo, `${generarReferenciaNarrativa(false)}${verboFmt ? ` ${verboFmt} ` : ': '}`, optsRef);

      const abre = document.createElement('span');
      abre.className = 'cb-cita-comilla';
      abre.textContent = comillaAbre;

      const cuerpo = document.createElement('span');
      renderizarTexto(cuerpo, texto, optsTexto);

      const cierra = document.createElement('span');
      cierra.className = 'cb-cita-comilla';
      cierra.textContent = comillaCierra;

      span.append(prefijo, abre, cuerpo, cierra);

      if (locTexto) {
        const locSpan = document.createElement('span');
        renderizarTexto(locSpan, ` ${envolverConUrl(`(${locTexto})`, urlSegura)}`, optsRef);
        span.appendChild(locSpan);
      }
    } else {
      const abre = document.createElement('span');
      abre.className = 'cb-cita-comilla';
      abre.textContent = comillaAbre;

      const cuerpo = document.createElement('span');
      renderizarTexto(cuerpo, texto, optsTexto);

      const cierra = document.createElement('span');
      cierra.className = 'cb-cita-comilla';
      cierra.textContent = comillaCierra;

      const ref = document.createElement('span');
      renderizarTexto(ref, ` ${generarReferenciaParentetica()}`, optsRef);

      span.append(abre, cuerpo, cierra, ref);
    }

    contenedor.appendChild(span);
    return { elemento: span, destruir: () => span.remove() };
  }

  // --- MODO BLOQUE (Retro) ---
  const bloque = document.createElement('blockquote');
  bloque.className = `cb-cita-bloque ${clase}`.trim();
  if (urlSegura) bloque.cite = urlSegura;
  aplicarVisualComun(bloque);

  if (bordeIzquierdo === false || bordeIzquierdo === 'none') {
    bloque.style.borderLeft = 'none';
  } else if (bordeIzquierdo !== '' && bordeIzquierdo !== undefined && bordeIzquierdo !== null) {
    if (typeof bordeIzquierdo === 'number') {
      bloque.style.borderLeftWidth = aCss(bordeIzquierdo);
    } else {
      const strBorde = String(bordeIzquierdo).trim();
      bloque.style.borderLeft = strBorde.includes(' ')
        ? strBorde
        : `${aCss(anchoBordeIzquierdo || 5)} solid ${strBorde}`;
    }
  } else if (anchoBordeIzquierdo) {
    bloque.style.borderLeftWidth = aCss(anchoBordeIzquierdo);
  }
  if (sangria) bloque.style.paddingLeft = aCss(sangria);

  if (estilo === 'narrativa' && tieneTexto) {
    const intro = document.createElement('p');
    intro.className = 'cb-cita-bloque-intro';
    renderizarTexto(intro, `${generarReferenciaNarrativa(false)}${verboFmt ? ` ${verboFmt}:` : ':'}`, optsRef);
    bloque.appendChild(intro);
  }

  if (tieneTexto) {
    const pTexto = document.createElement('p');
    pTexto.className = 'cb-cita-bloque-texto';
    if (alineacion) pTexto.style.textAlign = alineacion;
    renderizarTexto(pTexto, texto, { ...optsTexto, defaultsFont: { tamanio: 15, interlineado: 1.55 } });
    bloque.appendChild(pTexto);
  }

  const crearPie = (html) => {
    const pie = document.createElement('footer');
    pie.className = 'cb-cita-bloque-pie';
    if (!lineaPie) {
      pie.style.borderTop = 'none';
      pie.style.paddingTop = '0';
    }
    if (alineacionReferencia) pie.style.textAlign = alineacionReferencia;
    renderizarTexto(pie, html, { ...optsRef, defaultsFont: { tamanio: 13, peso: 'bold' } });
    return pie;
  };

  if (estilo === 'narrativa' && tieneTexto) {
    if (locTexto) bloque.appendChild(crearPie(envolverConUrl(`(${locTexto})`, urlSegura)));
  } else {
    bloque.appendChild(crearPie(
      estilo === 'narrativa' ? generarReferenciaNarrativa(true) : generarReferenciaParentetica()
    ));
  }

  contenedor.appendChild(bloque);
  return { elemento: bloque, destruir: () => bloque.remove() };
});

Cita.inline = (arg1 = {}, arg2 = {}) => {
  if (esContenedor(arg1)) return Cita(arg1, { ...(arg2 || {}), inline: true });
  return Cita({ ...(arg1 || {}), inline: true });
};