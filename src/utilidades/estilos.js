const COLOR_SOMBRA_DEFECTO = 'var(--cb-borde, #1e293b)';

const aCssLocal = (valor) => (typeof valor === 'number' ? `${valor}px` : valor);

export function resolverSombra(
  valor,
  {
    anchoDefecto = 4,
    colorDefecto = COLOR_SOMBRA_DEFECTO,
    anchoExtra = undefined,
    colorExtra = undefined,
  } = {}
) {
  const colorBase = colorExtra || colorDefecto;
  const tieneAnchoExtra = anchoExtra !== undefined && anchoExtra !== null && anchoExtra !== '';
  const anchoBase = tieneAnchoExtra ? anchoExtra : anchoDefecto;

  if (valor === false || valor === 0) return 'none';

  // Si no pasaron `sombra`, pero sí `anchoSombra` / `tamanioSombra` / `colorSombra`
  if (valor === undefined || valor === null || valor === '') {
    if (!tieneAnchoExtra && !colorExtra) return null;
    if (anchoBase === 0 || anchoBase === '0' || anchoBase === '0px') return 'none';
    const tam = aCssLocal(anchoBase);
    return `${tam} ${tam} 0 ${colorBase}`;
  }

  if (valor === true) {
    if (anchoBase === 0 || anchoBase === '0' || anchoBase === '0px') return 'none';
    const tam = aCssLocal(anchoBase);
    return `${tam} ${tam} 0 ${colorBase}`;
  }

  if (typeof valor === 'number') {
    return `${valor}px ${valor}px 0 ${colorBase}`;
  }

  if (typeof valor === 'string') {
    const limpio = valor.trim();
    if (!limpio) return null;
    const lower = limpio.toLowerCase();
    if (lower === 'none' || lower === 'ninguna' || lower === '0' || lower === '0px') return 'none';
    // Si pasan solo un tamaño (ej. "8px" o "8")
    if (/^\d+(\.\d+)?(px|rem|em)?$/i.test(limpio)) {
      const tam = /^\d+(\.\d+)?$/.test(limpio) ? `${limpio}px` : limpio;
      return `${tam} ${tam} 0 ${colorBase}`;
    }
    return limpio;
  }

  if (typeof valor === 'object') {
    const medidaUnica = valor.ancho ?? valor.tamanio ?? valor.grosor ?? valor.desplazamiento ?? anchoBase;
    const xVal = valor.x ?? medidaUnica;
    const yVal = valor.y ?? medidaUnica;
    if ((xVal === 0 || xVal === '0px') && (yVal === 0 || yVal === '0px') && !valor.blur && !valor.spread) {
      return 'none';
    }
    const x = aCssLocal(xVal);
    const y = aCssLocal(yVal);
    const blur = aCssLocal(valor.blur ?? 0);
    const spread = valor.spread !== undefined ? ` ${aCssLocal(valor.spread)}` : '';
    const color = valor.color || colorBase;
    const inset = valor.interna || valor.inset ? 'inset ' : '';
    return `${inset}${x} ${y} ${blur}${spread} ${color}`;
  }

  return null;
}

const MAP_ESTADOS = {
  hover: 'hover',
  activo: 'activo',
  active: 'activo',
  focus: 'focus',
  disabled: 'disabled',
  deshabilitado: 'disabled',
  seleccionado: 'seleccionado',
  error: 'error',
  ok: 'ok',
  aviso: 'aviso',
};

const MAP_PROPS_ESTADO = {
  fondo: 'bg',
  color: 'color',
  borde: 'borde',
  sombra: 'sombra',
  opacidad: 'opacidad',
  transform: 'transform',
};

export function aplicarEstilo(el, estilos = {}) {
  if (!el || !estilos || typeof estilos !== 'object') return;

  const {
    fondo,
    color,
    borde,
    anchoBorde,
    estiloBorde,
    radio,
    sombra,
    anchoSombra,
    tamanioSombra,
    colorSombra,
    ancho,
    alto,
    anchoMinimo,
    anchoMaximo,
    altoMinimo,
    altoMaximo,
    relleno,
    margen,
    opacidad,
    cursor,
    zIndex,
    clase,
    estados,
    css,
  } = estilos;

  if (fondo !== undefined && fondo !== '') el.style.backgroundColor = fondo;
  if (color !== undefined && color !== '') el.style.color = color;

  if (borde !== undefined && borde !== '') {
    if (borde === false || borde === 'none') {
      el.style.border = 'none';
    } else if (String(borde).includes(' ')) {
      el.style.border = String(borde);
    } else {
      el.style.borderColor = String(borde);
      el.style.borderStyle = estiloBorde || 'solid';
      if (anchoBorde !== undefined) el.style.borderWidth = aCssLocal(anchoBorde);
      else if (!el.style.borderWidth) el.style.borderWidth = '2px';
    }
  } else {
    if (anchoBorde !== undefined) el.style.borderWidth = aCssLocal(anchoBorde);
    if (estiloBorde !== undefined) el.style.borderStyle = estiloBorde;
  }

  if (radio !== undefined) el.style.borderRadius = aCssLocal(radio);

  const sombraResuelta = resolverSombra(sombra, {
    anchoExtra: anchoSombra ?? tamanioSombra,
    colorExtra: colorSombra,
  });
  if (sombraResuelta !== null) el.style.boxShadow = sombraResuelta;

  if (ancho !== undefined) el.style.width = aCssLocal(ancho);
  if (alto !== undefined) el.style.height = aCssLocal(alto);
  if (anchoMinimo !== undefined) el.style.minWidth = aCssLocal(anchoMinimo);
  if (anchoMaximo !== undefined) el.style.maxWidth = aCssLocal(anchoMaximo);
  if (altoMinimo !== undefined) el.style.minHeight = aCssLocal(altoMinimo);
  if (altoMaximo !== undefined) el.style.maxHeight = aCssLocal(altoMaximo);
  if (relleno !== undefined) el.style.padding = aCssLocal(relleno);
  if (margen !== undefined) el.style.margin = aCssLocal(margen);
  if (opacidad !== undefined) el.style.opacity = String(opacidad);
  if (cursor !== undefined) el.style.cursor = cursor;
  if (zIndex !== undefined) el.style.zIndex = String(zIndex);

  if (clase) {
    el.classList.add(...String(clase).split(/\s+/).filter(Boolean));
  }

  if (estados && typeof estados === 'object') {
    for (const [claveEstado, cfgEstado] of Object.entries(estados)) {
      const prefijo = MAP_ESTADOS[claveEstado];
      if (!prefijo || !cfgEstado || typeof cfgEstado !== 'object') continue;
      for (const [prop, sufijo] of Object.entries(MAP_PROPS_ESTADO)) {
        if (cfgEstado[prop] === undefined) continue;
        const val = prop === 'sombra'
          ? resolverSombra(cfgEstado[prop], {
              anchoExtra: cfgEstado.anchoSombra ?? cfgEstado.tamanioSombra,
              colorExtra: cfgEstado.colorSombra,
            })
          : cfgEstado[prop];
        if (val !== null) el.style.setProperty(`--cb-${prefijo}-${sufijo}`, String(val));
      }
    }
  }

  if (css && typeof css === 'object') {
    Object.assign(el.style, css);
  }
}