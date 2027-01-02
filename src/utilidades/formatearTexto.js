/**
 * utilidades/formatearTexto.js
 * Devuelve HTML inline con TODOS los formatos.
 *
 * Markdown inline:
 *   **negrita**   *cursiva*   __subrayado__   ~~tachado~~
 *   ==resaltado==  `codigo`  ^sup^  ~sub~  \n → <br>
 *   $latex$  $$latex bloque$$
 *
 * Formatos por argumento (string):
 *   'negrita' 'cursiva' 'subrayado' 'tachado' 'codigo' 'resaltado'
 *   'pequeno' 'superindice' 'subindice'
 *   'mayuscula' 'minuscula' 'capitalizar' 'titulo'
 *   'color:rojo' | 'color:#ff0000' | 'fondo:#fef08a' | 'bg:...'
 *   'tamanio:20px' | 'size:20px' | '20px'
 *   'fuente:Roboto' | 'font:Roboto'
 *   'peso:bold' | 'estilo:italic'
 *   font({ fuente:'Inter', peso:600, ... })  ← objeto ConfigFont
 */

import { construirEstiloFont } from './fuentes.js';

const FORMATOS_VISUALES = {
  negrita: { tag: 'strong' },
  cursiva: { tag: 'em' },
  subrayado: { tag: 'u' },
  tachado: { tag: 's' },
  codigo: {
    tag: 'code',
    style: 'background: rgba(15, 23, 42, 0.08); padding: 1px 5px; border-radius: 3px; font-family: monospace;',
  },
  resaltado: { tag: 'mark', style: 'background: #fef08a; padding: 0 3px;' },
  pequeno: { tag: 'small' },
  superindice: { tag: 'sup' },
  subindice: { tag: 'sub' },
};

const COLORES_NOMBRADOS = {
  rojo: '#dc2626',
  verde: '#16a34a',
  azul: '#2563eb',
  amarillo: '#eab308',
  naranja: '#ea580c',
  morado: '#9333ea',
  rosa: '#db2777',
  gris: '#6b7280',
  negro: '#000000',
  blanco: '#ffffff',
  pizarra: '#1e293b',
  crema: '#fffdf7',
  ambar: '#fef3c7',
  menta: '#10b981',
  burdeos: '#9f1239',
};

function resolverColor(valor) {
  if (!valor) return valor;
  const v = String(valor).trim().toLowerCase();
  return COLORES_NOMBRADOS[v] || valor;
}

function escaparHTML(texto) {
  return String(texto)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function aplicarFormatoInline(texto) {
  let res = texto;

  // Proteger code
  const codes = [];
  res = res.replace(/`([^`\n]+?)`/g, (_, contenido) => {
    const idx = codes.length;
    codes.push(`<code style="${FORMATOS_VISUALES.codigo.style}">${contenido}</code>`);
    return `\u0000CBCODE${idx}\u0000`;
  });

  res = res
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    .replace(/\*(.+?)\*/g, '<em>$1</em>')
    .replace(/__(.+?)__/g, '<u>$1</u>')
    .replace(/~~(.+?)~~/g, '<s>$1</s>')
    .replace(/==(.+?)==/g, `<mark style="${FORMATOS_VISUALES.resaltado.style}">$1</mark>`)
    .replace(/\^(.+?)\^/g, '<sup>$1</sup>')
    .replace(/~(.+?)~/g, '<sub>$1</sub>')
    .replace(/\n/g, '<br>');

  return res.replace(/\u0000CBCODE(\d+)\u0000/g, (_, idx) => codes[Number(idx)] || '');
}

function aplicarLatex(texto) {
  let res = texto;
  res = res.replace(/\$\$(.+?)\$\$/gs, (_, formula) => {
    if (typeof window !== 'undefined' && window.katex) {
      try {
        return window.katex.renderToString(formula.trim(), {
          displayMode: true,
          throwOnError: false,
        });
      } catch (e) {
        return `<code>$$${formula}$$</code>`;
      }
    }
    return `<code class="cb-latex-bloque">$$${formula}$$</code>`;
  });
  res = res.replace(/\$(.+?)\$/g, (_, formula) => {
    if (typeof window !== 'undefined' && window.katex) {
      try {
        return window.katex.renderToString(formula.trim(), {
          displayMode: false,
          throwOnError: false,
        });
      } catch (e) {
        return `<code>$${formula}$</code>`;
      }
    }
    return `<code class="cb-latex-inline">$${formula}$</code>`;
  });
  return res;
}

export function formatearTexto(texto, ...formatos) {
  if (texto === null || texto === undefined) return '';

  let resultado = String(texto);
  const listaFormatos = formatos.flat(Infinity).filter(Boolean);

  // Transformaciones
  if (listaFormatos.includes('mayuscula')) resultado = resultado.toUpperCase();
  if (listaFormatos.includes('minuscula')) resultado = resultado.toLowerCase();
  if (listaFormatos.includes('capitalizar')) {
    resultado = resultado.replace(/\b\p{L}/gu, (l) => l.toUpperCase());
  }
  if (listaFormatos.includes('titulo')) {
    resultado = resultado
      .toLowerCase()
      .replace(/(^|[^\p{L}\p{N}_])(\p{L})/gu, (_, sep, l) => `${sep}${l.toUpperCase()}`);
  }

  // Escapar + inline + LaTeX
  resultado = escaparHTML(resultado);
  resultado = aplicarFormatoInline(resultado);
  resultado = aplicarLatex(resultado);

  // Envolturas y estilos
  const estilosAcumulados = [];

  for (const formato of listaFormatos) {
    if (typeof formato === 'object' && formato._cbFont) {
      const css = construirEstiloFont(formato);
      if (css) estilosAcumulados.push(css);
      continue;
    }

    if (typeof formato !== 'string') continue;
    const fmt = formato.trim();

    if (fmt.startsWith('color:')) {
      const val = resolverColor(fmt.slice(6).trim());
      if (val) estilosAcumulados.push(`color: ${val}`);
      continue;
    }
    if (fmt.startsWith('tamanio:') || fmt.startsWith('size:')) {
      const val = fmt.slice(fmt.indexOf(':') + 1).trim();
      if (val) estilosAcumulados.push(`font-size: ${val}`);
      continue;
    }
    if (fmt.startsWith('fondo:') || fmt.startsWith('bg:')) {
      const val = resolverColor(fmt.slice(fmt.indexOf(':') + 1).trim());
      if (val) estilosAcumulados.push(`background: ${val}`);
      continue;
    }
    if (fmt.startsWith('fuente:') || fmt.startsWith('font:')) {
      const val = fmt.slice(fmt.indexOf(':') + 1).trim();
      if (val) estilosAcumulados.push(`font-family: ${val}`);
      continue;
    }
    if (fmt.startsWith('peso:')) {
      const val = fmt.slice(5).trim();
      if (val) estilosAcumulados.push(`font-weight: ${val}`);
      continue;
    }
    if (fmt.startsWith('estilo:')) {
      const val = fmt.slice(7).trim();
      if (val) estilosAcumulados.push(`font-style: ${val}`);
      continue;
    }
    if (/^\d+(\.\d+)?px$/i.test(fmt)) {
      estilosAcumulados.push(`font-size: ${fmt}`);
      continue;
    }

    const cfg = FORMATOS_VISUALES[fmt];
    if (cfg) {
      resultado = cfg.style
        ? `<${cfg.tag} style="${cfg.style}">${resultado}</${cfg.tag}>`
        : `<${cfg.tag}>${resultado}</${cfg.tag}>`;
    }
  }

  if (estilosAcumulados.length > 0) {
    resultado = `<span style="${estilosAcumulados.join('; ')};">${resultado}</span>`;
  }

  // Slots inline → spans hidratables
  resultado = resultado.replace(
    /\u0000cb_inline_(cb-in-\d+)\u0000/gi,
    (_, id) => `<span data-cb-slot="${id.toLowerCase()}"></span>`
  );

  return resultado;
}

export function formatearTextoPlano(texto) {
  if (texto === null || texto === undefined) return '';
  return String(texto);
}