import { asegurarEstilos, definirComponente, renderizarTexto } from '../utilidades/dom.js';
import { aplicarEstilo } from '../utilidades/estilos.js';

const tamanios = [28, 25, 22, 20, 18, 16];
const estilosSubtitulo = /*css*/`.subtitulo { box-sizing: border-box; width: 100%; font-weight: bold; }`;

export const Subtitulo = definirComponente('Subtitulo', (
  contenedor,
  textoOCfg = 'subtitulo',
  opcionesArg = {}
) => {
  asegurarEstilos('subtitulo', estilosSubtitulo);

  const esObjeto = textoOCfg && typeof textoOCfg === 'object' && !Array.isArray(textoOCfg);
  const {
    tamanio = 1,
    texto = esObjeto ? 'subtitulo' : textoOCfg,
    color = 'oklch(0.5 0.25 271)',
    formatearTexto = null,
    ...estilosExtra
  } = esObjeto ? textoOCfg : opcionesArg;

  const nivel = Math.max(1, Math.min(6, Number(tamanio) || 1));

  const div = document.createElement('div');
  div.className = 'subtitulo';
  div.style.color = color;
  div.style.fontSize = `${tamanios[nivel - 1]}px`;
  aplicarEstilo(div, estilosExtra);
  renderizarTexto(div, texto, { formatearTexto });

  contenedor.appendChild(div);

  return {
    elemento: div,
    establecerTexto: (nuevoTexto) => renderizarTexto(div, nuevoTexto, { formatearTexto }),
  };
});