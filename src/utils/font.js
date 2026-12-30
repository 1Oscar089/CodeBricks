const PROVEEDORES = {
  google: (nombre) =>
    `https://fonts.googleapis.com/css2?family=${encodeURIComponent(nombre).replace(/%20/g, '+')}:wght@300;400;500;600;700&display=swap`,
  fontshare: (nombre) =>
    `https://api.fontshare.com/v2/css?f[]=${encodeURIComponent(nombre.toLowerCase().replace(/\s+/g, '-'))}@300,400,500,600,700&display=swap`,
  bunny: (nombre) =>
    `https://fonts.bunny.net/css?family=${encodeURIComponent(nombre.toLowerCase()).replace(/%20/g, '-')}:300,400,500,600,700&display=swap`,
};

export function font(nombreFuente, proveedor = 'google', respaldo = 'sans-serif') {
  if (!nombreFuente || typeof document === 'undefined') return;

  const prov = String(proveedor).toLowerCase().trim();
  const nombreLimpio = nombreFuente.trim();
  const clave = `${prov}:${nombreLimpio}:${respaldo}`;

  const styleActual = document.querySelector('style[data-dynamic-font]');
  if (styleActual && styleActual.dataset.fontKey === clave) return;

  document.querySelectorAll('[data-dynamic-font]').forEach((el) => el.remove());

  const generarUrl = PROVEEDORES[prov];
  if (generarUrl) {
    const linkEl = document.createElement('link');
    linkEl.rel = 'stylesheet';
    linkEl.href = generarUrl(nombreLimpio);
    linkEl.setAttribute('data-dynamic-font', 'true');
    document.head.appendChild(linkEl);
  }

  const styleEl = document.createElement('style');
  styleEl.setAttribute('data-dynamic-font', 'true');
  styleEl.dataset.fontKey = clave;
  styleEl.textContent = `body { font-family: '${nombreLimpio.replace(/'/g, "\\'")}', ${respaldo}; }`;
  document.head.appendChild(styleEl);
}