import { asegurarEstilos, aCss, definirComponente, renderizarTexto } from '../utilidades/dom.js';
import { aplicarEstilo } from '../utilidades/estilos.js';

const MAX_NIVELES = 6;

const estilosLista = /*css*/`
.cb-lista-caja {
  width: 100%;
  box-sizing: border-box;
  padding: 14px 18px;
  border: 2px solid var(--cb-borde, #1e293b);
  border-radius: 0;
  background-color: var(--cb-superficie, #fffdf7);
  color: var(--cb-texto, #1e293b);
  box-shadow: 4px 4px 0 var(--cb-borde, #1e293b);
}
.cb-lista {
  margin: 0;
  padding-left: var(--cb-lista-sangria, 24px);
  display: flex;
  flex-direction: column;
  gap: var(--cb-lista-gap, 6px);
  list-style-position: var(--cb-lista-pos, outside);
  box-sizing: border-box;
}
.cb-lista.cb-lista-sin-marcador {
  padding-left: 0;
}
.cb-lista-item {
  line-height: 1.5;
  box-sizing: border-box;
}
.cb-lista-item::marker {
  color: var(--cb-lista-marcador-color, var(--cb-borde, #1e293b));
  font-weight: var(--cb-lista-marcador-peso, 700);
}
.cb-lista-item-texto {
  display: inline;
}
.cb-lista-sub {
  margin-top: 6px;
}
`;

const ALIAS_MARCADORES = {
  // Viñetas (ul)
  punto: 'disc',
  disco: 'disc',
  circulo: 'circle',
  cuadrado: 'square',
  flecha: 'disclosure-closed',
  ninguno: 'none',
  sin: 'none',

  // Números / Letras (ol)
  numero: 'decimal',
  numeros: 'decimal',
  cero: 'decimal-leading-zero',
  'decimal-cero': 'decimal-leading-zero',
  romano: 'lower-roman',
  'romano-minus': 'lower-roman',
  'romano-mayus': 'upper-roman',
  letra: 'lower-alpha',
  'letra-minus': 'lower-alpha',
  'letra-mayus': 'upper-alpha',
  alfabeto: 'lower-alpha',
  'alfabeto-mayus': 'upper-alpha',
  griego: 'lower-greek',
  armenio: 'armenian',
  georgiano: 'georgian',
};

const MARCADORES_CSS_ESTANDAR = new Set([
  'disc', 'circle', 'square', 'none', 'disclosure-open', 'disclosure-closed',
  'decimal', 'decimal-leading-zero', 'lower-roman', 'upper-roman',
  'lower-alpha', 'upper-alpha', 'lower-latin', 'upper-latin',
  'lower-greek', 'armenian', 'georgian', 'hebrew',
  'cjk-ideographic', 'hiragana', 'katakana', 'hiragana-iroha', 'katakana-iroha',
  'arabic-indic', 'persian', 'devanagari', 'bengali', 'gujarati', 'thai',
]);

const MARCADORES_DEFAULT_UL = ['square', 'disc', 'circle', 'square', 'disc', 'circle'];
const MARCADORES_DEFAULT_OL = ['decimal', 'lower-alpha', 'lower-roman', 'upper-alpha', 'upper-roman', 'decimal-leading-zero'];

function resolverMarcadorCSS(marcador, tipo, nivel) {
  if (!marcador) {
    const tabla = tipo === 'ol' ? MARCADORES_DEFAULT_OL : MARCADORES_DEFAULT_UL;
    return tabla[(nivel - 1) % tabla.length];
  }
  const limpio = String(marcador).trim();
  const lower = limpio.toLowerCase();
  if (ALIAS_MARCADORES[lower]) return ALIAS_MARCADORES[lower];
  if (MARCADORES_CSS_ESTANDAR.has(lower)) return lower;
  const escapado = limpio.replace(/"/g, '\\"');
  return `"${escapado} "`;
}

function detectarNivel(contenedor) {
  const ancestro = contenedor?.closest?.('[data-cb-lista-nivel]');
  if (!ancestro) return 1;
  const nivelPadre = Number(ancestro.dataset.cbListaNivel) || 1;
  return nivelPadre + 1;
}

function esNodoDom(valor) {
  return typeof Node !== 'undefined' && valor instanceof Node;
}

export const Lista = definirComponente('Lista', (
  contenedor,
  itemsOCfg = [],
  opcionesArg = {}
) => {
  if (contenedor._cbInlineContext) {
    console.warn('Lista(): es un componente solo de bloque y no puede usarse inline.');
    return null;
  }

  const nivel = detectarNivel(contenedor);
  if (nivel > MAX_NIVELES) {
    console.warn(`Lista(): se alcanzó el límite máximo de ${MAX_NIVELES} niveles de anidación.`);
    return null;
  }

  asegurarEstilos('lista', estilosLista);

  const esArray = Array.isArray(itemsOCfg);
  const cfg = esArray ? { items: itemsOCfg, ...opcionesArg } : (itemsOCfg || {});

  const {
    tipo = 'ul',
    items = [],
    marcador = '',
    vineta = '',
    numero = '',
    inicio = undefined,
    invertida = false,
    posicionMarcador = 'outside',
    colorMarcador = '',
    pesoMarcador = '',
    gap = 6,
    sangria = 24,
    conCaja = undefined,

    // Tipografía (delegada a font() / formatearTexto)
    font = null,
    tamanio = undefined,
    fuente = undefined,
    peso = undefined,
    estiloFuente = undefined,
    interlineado = undefined,
    formatos = [],
    formatearTexto = null,

    // Estilos de caja retro
    fondo,
    color,
    colorTexto,
    borde,
    anchoBorde,
    radio,
    sombra,
    relleno,
    margen,
    clase = '',
    ...estilosExtra
  } = cfg;

  const tipoFinal = String(tipo).toLowerCase() === 'ol' ? 'ol' : 'ul';
  const marcadorElegido = marcador || vineta || numero;
  const marcadorCSS = resolverMarcadorCSS(marcadorElegido, tipoFinal, nivel);
  const esSublista = nivel > 1;
  const usarCaja = conCaja !== undefined ? Boolean(conCaja) : !esSublista;

  const listaEl = document.createElement(tipoFinal);
  listaEl.className = `cb-lista ${marcadorCSS === 'none' ? 'cb-lista-sin-marcador' : ''} ${esSublista ? 'cb-lista-sub' : ''}`.trim();
  listaEl.dataset.cbListaNivel = String(nivel);
  listaEl.style.listStyleType = marcadorCSS;
  listaEl.style.setProperty('--cb-lista-gap', aCss(gap));
  listaEl.style.setProperty('--cb-lista-sangria', aCss(sangria));
  listaEl.style.setProperty('--cb-lista-pos', posicionMarcador);
  if (colorMarcador) listaEl.style.setProperty('--cb-lista-marcador-color', colorMarcador);
  if (pesoMarcador) listaEl.style.setProperty('--cb-lista-marcador-peso', String(pesoMarcador));

  if (tipoFinal === 'ol') {
    if (inicio !== undefined && inicio !== null) listaEl.start = Number(inicio);
    if (invertida) listaEl.reversed = true;
  }

  let raiz = listaEl;
  if (usarCaja) {
    const caja = document.createElement('div');
    caja.className = `cb-lista-caja ${clase}`.trim();
    aplicarEstilo(caja, {
      ...(fondo !== undefined ? { fondo } : {}),
      ...(colorTexto !== undefined || color !== undefined ? { color: colorTexto ?? color } : {}),
      ...(borde !== undefined ? { borde } : {}),
      ...(anchoBorde !== undefined ? { anchoBorde } : {}),
      ...(radio !== undefined ? { radio } : {}),
      ...(sombra !== undefined ? { sombra } : {}),
      ...(relleno !== undefined ? { relleno } : {}),
      ...(margen !== undefined ? { margen } : {}),
      ...estilosExtra,
    });
    caja.appendChild(listaEl);
    raiz = caja;
  } else {
    if (clase) listaEl.classList.add(...clase.split(/\s+/).filter(Boolean));
    aplicarEstilo(listaEl, {
      ...(fondo !== undefined ? { fondo } : {}),
      ...(colorTexto !== undefined || color !== undefined ? { color: colorTexto ?? color } : {}),
      ...(borde !== undefined ? { borde } : {}),
      ...(anchoBorde !== undefined ? { anchoBorde } : {}),
      ...(radio !== undefined ? { radio } : {}),
      ...(sombra !== undefined ? { sombra } : {}),
      ...(relleno !== undefined ? { relleno } : {}),
      ...(margen !== undefined ? { margen } : {}),
      ...estilosExtra,
    });
  }

  const optsTexto = {
    formatearTexto,
    font,
    tamanio,
    fuente,
    peso,
    estiloFuente,
    interlineado,
    formatos,
    defaultsFont: { tamanio: 15 },
  };

  const montarSublista = (li, sub) => {
    if (!sub) return;
    if (nivel >= MAX_NIVELES) {
      console.warn(`Lista(): no se puede anidar más allá del nivel ${MAX_NIVELES}.`);
      return;
    }

    if (typeof sub === 'function') {
      sub(li);
    } else if (esNodoDom(sub)) {
      li.appendChild(sub);
    } else if (esNodoDom(sub?.elemento)) {
      li.appendChild(sub.elemento);
    } else if (Array.isArray(sub)) {
      Lista(li, { tipo: tipoFinal, items: sub, formatearTexto, font, fuente });
    } else if (typeof sub === 'object') {
      Lista(li, {
        tipo: sub.tipo ?? tipoFinal,
        formatearTexto: sub.formatearTexto ?? formatearTexto,
        font: sub.font ?? font,
        fuente: sub.fuente ?? fuente,
        ...sub,
      });
    }
  };

  const agregarItem = (item) => {
    if (item === null || item === undefined || item === false) return null;

    const li = document.createElement('li');
    li.className = 'cb-lista-item';

    // Si el item es un objeto de configuración { texto, sublista / lista / items / hijos, ... }
    if (
      typeof item === 'object' &&
      !Array.isArray(item) &&
      !esNodoDom(item) &&
      !esNodoDom(item.elemento)
    ) {
      const {
        texto = '',
        sublista = null,
        lista = null,
        items: subItems = null,
        hijos = null,
        valor = undefined,
        color: colorItem,
        font: fontItem,
        tamanio: tamItem,
        fuente: fuenteItem,
        peso: pesoItem,
        estiloFuente: estiloItem,
        formatos: formatosItem,
        formatearTexto: fmtItem,
        ...estilosItem
      } = item;

      if (tipoFinal === 'ol' && valor !== undefined) li.value = Number(valor);
      if (colorItem) li.style.color = colorItem;
      aplicarEstilo(li, estilosItem);

      const spanTexto = document.createElement('span');
      spanTexto.className = 'cb-lista-item-texto';
      renderizarTexto(spanTexto, texto, {
        ...optsTexto,
        ...(fmtItem !== undefined ? { formatearTexto: fmtItem } : {}),
        ...(fontItem !== undefined ? { font: fontItem } : {}),
        ...(tamItem !== undefined ? { tamanio: tamItem } : {}),
        ...(fuenteItem !== undefined ? { fuente: fuenteItem } : {}),
        ...(pesoItem !== undefined ? { peso: pesoItem } : {}),
        ...(estiloItem !== undefined ? { estiloFuente: estiloItem } : {}),
        ...(formatosItem !== undefined ? { formatos: formatosItem } : {}),
      });
      li.appendChild(spanTexto);

      const sub = sublista ?? lista ?? subItems ?? hijos;
      if (sub) {
        listaEl.appendChild(li); // Se adjunta antes para que detectarNivel() encuentre el padre
        montarSublista(li, sub);
        return li;
      }

      listaEl.appendChild(li);
      return li;
    }

    // Item simple: string, array, Node o componente inline
    const spanTexto = document.createElement('span');
    spanTexto.className = 'cb-lista-item-texto';
    if (esNodoDom(item)) spanTexto.appendChild(item);
    else if (esNodoDom(item?.elemento)) spanTexto.appendChild(item.elemento);
    else renderizarTexto(spanTexto, item, optsTexto);
    li.appendChild(spanTexto);
    listaEl.appendChild(li);
    return li;
  };

  contenedor.appendChild(raiz);
  items.forEach(agregarItem);

  return {
    elemento: raiz,
    lista: listaEl,
    nivel,
    agregarItem,
    limpiar: () => { listaEl.innerHTML = ''; },
    destruir: () => raiz.remove(),
  };
});