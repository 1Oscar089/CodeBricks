export function Separador(contenedor, ancho = 100, { color = 'blue', alto = '2px' } = {}) {
  if (!contenedor) return;

  const pct = Math.max(0, Math.min(100, Number(ancho) || 0));
  const hr = document.createElement('hr');

  Object.assign(hr.style, {
    border: 'none',
    width: '100%',
    margin: '4px 0',
    background: `linear-gradient(to right, ${color} ${pct}%, transparent ${pct}%)`,
    height: alto,
  });

  contenedor.appendChild(hr);
  return hr;
}