import { font, construirEstiloFont } from './font.js';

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

const fragmentosSeguros = new Set();
const REGEX_TOKEN_PROTEGIDO = /\u0000cb_fmt_(\d+)\u0000/gi;

function registrarFragmento(html) {
  if (fragmentosSeguros.size >= 500) {
    fragmentosSeguros.delete(fragmentosSeguros.values().next().value);
  }
  fragmentosSeguros.add(html);
}

function escaparHTML(texto) {
  return String(texto)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function aplicarFormatoEnLinea(texto) {
  const codigos = [];
  let res = texto.replace(/`([^`\n]+?)`/g, (_, contenido) => {
    const idx = codigos.length;
    codigos.push(`<code style="${FORMATOS_VISUALES.codigo.style}">${contenido}</code>`);
    return `\u0000cb_code_${idx}\u0000`;
  });

  res = res
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    .replace(/\*(.+?)\*/g, '<em>$1</em>')
    .replace(/__(.+?)__/g, '<u>$1</u>')
    .replace(/~~(.+?)~~/g, '<s>$1</s>')
    .replace(/==(.+?)==/g, `<mark style="${FORMATOS_VISUALES.resaltado.style}">$1</mark>`)
    .replace(/\n/g, '<br>');

  return res.replace(/\u0000cb_code_(\d+)\u0000/g, (_, idx) => codigos[Number(idx)] ?? '');
}

export function formatearTexto(texto, ...formatos) {
  if (texto === null || texto === undefined) return '';
  let resultado = String(texto);
  const listaFormatos = formatos.flat().filter(Boolean);

  // Proteger fragmentos HTML ya generados por formatearTexto()
  const protegidos = [];
  if (resultado.includes('<') && fragmentosSeguros.size > 0) {
    const lista = Array.from(fragmentosSeguros).reverse();
    for (const frag of lista) {
      if (resultado.includes(frag)) {
        const idx = protegidos.length;
        const token = `\u0000CB_FMT_${idx}\u0000`;
        protegidos.push(frag);
        resultado = resultado.split(frag).join(token);
      }
    }
  }

  // 1) Transformaciones de texto
  if (listaFormatos.includes('mayuscula')) resultado = resultado.toUpperCase();
  if (listaFormatos.includes('minuscula')) resultado = resultado.toLowerCase();
  if (listaFormatos.includes('capitalizar')) {
    resultado = resultado.toLowerCase().replace(/^((?:\u0000cb_fmt_\d+\u0000|\s)*)(\p{L})/u, (_, pre, l) => `${pre}${l.toUpperCase()}`);
  }
  if (listaFormatos.includes('titulo')) {
    resultado = resultado
      .toLowerCase()
      .replace(/(^|[^\p{L}\p{N}_])(\p{L})/gu, (_, sep, l) => `${sep}${l.toUpperCase()}`);
  }

  // 2) Escapar HTML puro y aplicar formato en línea
  resultado = escaparHTML(resultado);
  const antesInline = resultado;
  resultado = aplicarFormatoEnLinea(resultado);
  const aplicoInline = resultado !== antesInline;

  // Restaurar fragmentos protegidos (insensible a cambios de capitalización)
  if (protegidos.length > 0) {
    resultado = resultado.replace(REGEX_TOKEN_PROTEGIDO, (_, idx) => protegidos[Number(idx)] ?? '');
  }

  // 3) Envolturas visuales, color y tipografía (font())
  let envolvioHtml = aplicoInline;
  const estilosFont = [];

  for (const formato of listaFormatos) {
    if (typeof formato === 'object' && formato._cbFont) {
      const cssFont = construirEstiloFont(formato);
      if (cssFont) estilosFont.push(cssFont);
      continue;
    }

    if (typeof formato !== 'string') continue;

    if (formato.startsWith('color:')) {
      const val = formato.slice(6).trim();
      if (val) estilosFont.push(`color: ${val}`);
      continue;
    }
    if (formato.startsWith('tamanio:') || formato.startsWith('size:')) {
      const val = formato.slice(formato.indexOf(':') + 1).trim();
      if (val) estilosFont.push(construirEstiloFont(font({ tamanio: val })));
      continue;
    }
    if (/^\d+(\.\d+)?px$/i.test(formato.trim())) {
      estilosFont.push(`font-size: ${formato.trim()}`);
      continue;
    }
    if (formato.startsWith('fuente:') || formato.startsWith('font:')) {
      const val = formato.slice(formato.indexOf(':') + 1).trim();
      if (val) estilosFont.push(construirEstiloFont(font(val)));
      continue;
    }
    if (formato.startsWith('estilo:')) {
      const val = formato.slice(7).trim();
      if (val) estilosFont.push(construirEstiloFont(font({ estilo: val })));
      continue;
    }
    if (formato.startsWith('peso:')) {
      const val = formato.slice(5).trim();
      if (val) estilosFont.push(construirEstiloFont(font({ peso: val })));
      continue;
    }

    const cfg = FORMATOS_VISUALES[formato];
    if (!cfg) continue;
    resultado = cfg.style
      ? `<${cfg.tag} style="${cfg.style}">${resultado}</${cfg.tag}>`
      : `<${cfg.tag}>${resultado}</${cfg.tag}>`;
    envolvioHtml = true;
  }

  if (estilosFont.length > 0) {
    resultado = `<span style="${estilosFont.join('; ')};">${resultado}</span>`;
    envolvioHtml = true;
  }

  if (envolvioHtml) registrarFragmento(resultado);
  return resultado;
}