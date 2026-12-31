import { aCss, definirComponente, resolverValor } from '../utilidades/dom.js';
import { aplicarEstilo } from '../utilidades/estilos.js';
import { authFoto, authNombre, authCorreo } from '../firebase/authDatos.js';

export const obtenerFoto = definirComponente('obtenerFoto', (
  contenedor,
  {
    foto = () => authFoto(),
    nombre = () => authNombre() || authCorreo(),
    tamano = 38,
    fondo = '#1e293b',
    colorTexto = '#ffffff',
    borde = '#0f172a',
    anchoBorde = '2px',
    alt = 'Foto de perfil',
    clase = '',
    ...estilosExtra
  } = {}
) => {
  const circulo = document.createElement('div');
  circulo.className = `cb-avatar-foto ${clase}`.trim();
  Object.assign(circulo.style, {
    width: aCss(tamano),
    height: aCss(tamano),
    borderRadius: '50%',
    overflow: 'hidden',
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: '0',
    backgroundColor: fondo,
    color: colorTexto,
    border: `${aCss(anchoBorde)} solid ${borde}`,
    fontWeight: 'bold',
    fontSize: aCss(Math.max(12, Math.round(tamano * 0.4))),
    userSelect: 'none',
    boxSizing: 'border-box',
  });
  aplicarEstilo(circulo, estilosExtra);

  const obtenerIniciales = (texto = '') => {
    const limpio = String(texto).trim();
    if (!limpio) return '?';
    const partes = limpio.split(/\s+/);
    if (partes.length >= 2) return (partes[0][0] + partes[1][0]).toUpperCase();
    return limpio.slice(0, 2).toUpperCase();
  };

  const mostrarIniciales = (txt) => {
    circulo.innerHTML = '';
    circulo.textContent = obtenerIniciales(txt);
  };

  const renderFoto = (url) => {
    if (!url) {
      resolverValor(nombre, mostrarIniciales);
      return;
    }

    const img = document.createElement('img');
    img.src = url;
    img.alt = alt;
    img.referrerPolicy = 'no-referrer';
    Object.assign(img.style, { width: '100%', height: '100%', objectFit: 'cover', display: 'block' });
    img.addEventListener('error', () => resolverValor(nombre, mostrarIniciales));

    circulo.innerHTML = '';
    circulo.appendChild(img);
  };

  resolverValor(foto, renderFoto);
  contenedor.appendChild(circulo);

  return {
    elemento: circulo,
    actualizarFoto: (nuevaFoto) => resolverValor(nuevaFoto, renderFoto),
  };
});