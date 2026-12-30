function escaparHTML(str) {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

const FORMATOS_VISUALES = {
  negrita:        { tag: 'span', style: 'font-weight: bold;' },
  italica:        { tag: 'em',   style: '' },
  subrayado:      { tag: 'u',    style: '' },
  tachado:        { tag: 's',    style: '' },
  subrayadoDoble: { tag: 'span', style: 'text-decoration: underline double;' },
  superindice:    { tag: 'sup',  style: '' },
  subindice:      { tag: 'sub',  style: '' },
  resaltado:      { tag: 'mark', style: '' },
  monoespacio:    { tag: 'code', style: 'font-family: monospace;' },
};

/**
 * Formatea un texto aplicando transformaciones, estilos HTML y color personalizado.
 * Ejemplo con color:
 *   `Hola ${formatearTexto('mundo', 'negrita', 'color:oklch(0.5 0.25 271)')}`
 *   `Texto ${formatearTexto('alerta', 'mayuscula', 'color:#dc2626')}`
 *
 * @param {string} texto - El texto a formatear.
 * @param {...string} formatos - Formatos a aplicar o 'color:<valorCSS>'.
 * @returns {string} Fragmento HTML formateado.
 */
export function formatearTexto(texto, ...formatos) {
  if (texto === null || texto === undefined) return '';
  let resultado = String(texto);

  // 1) Transformaciones de texto
  if (formatos.includes('mayuscula'))   resultado = resultado.toUpperCase();
  if (formatos.includes('minuscula'))   resultado = resultado.toLowerCase();
  if (formatos.includes('capitalizar')) {
    resultado = resultado.charAt(0).toUpperCase() + resultado.slice(1).toLowerCase();
  }
  if (formatos.includes('titulo')) {
    resultado = resultado.toLowerCase().replace(/\b\w/g, (l) => l.toUpperCase());
  }

  // 2) Escapar caracteres especiales del texto puro
  resultado = escaparHTML(resultado);

  // 3) Envolturas visuales (HTML) y color personalizado
  for (const formato of formatos) {
    if (typeof formato !== 'string') continue;

    if (formato.startsWith('color:')) {
      const valorColor = formato.slice(6).trim();
      if (valorColor) {
        resultado = `<span style="color: ${valorColor};">${resultado}</span>`;
      }
      continue;
    }

    const cfg = FORMATOS_VISUALES[formato];
    if (!cfg) continue;
    resultado = cfg.style
      ? `<${cfg.tag} style="${cfg.style}">${resultado}</${cfg.tag}>`
      : `<${cfg.tag}>${resultado}</${cfg.tag}>`;
  }

  return resultado;
}