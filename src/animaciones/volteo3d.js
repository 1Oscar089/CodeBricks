import { asegurarEstilos } from '../utilidades/dom.js';

export const estilosVolteo3D = /*css*/`
/* Escena 3D */
.cb-anim-volteo-escena {
  perspective: var(--cb-volteo-perspectiva, 1100px);
}

.cb-anim-volteo-cuerpo {
  position: relative;
  width: 100%;
  height: 100%;
  transform-style: preserve-3d;
  transition: transform var(--cb-volteo-duracion, 0.55s) var(--cb-volteo-curva, cubic-bezier(0.22, 1, 0.36, 1));
  will-change: transform;
}

.cb-anim-volteo-cara {
  position: absolute;
  inset: 0;
  backface-visibility: hidden;
  -webkit-backface-visibility: hidden;
}

/* Variantes de giro */
.cb-anim-volteo-escena[data-animacion="flip-y"] .cb-anim-volteo-reverso {
  transform: rotateY(180deg);
}
.cb-anim-volteo-escena[data-animacion="flip-y"][data-volteada="true"] .cb-anim-volteo-cuerpo {
  transform: rotateY(180deg);
}

.cb-anim-volteo-escena[data-animacion="flip-x"] .cb-anim-volteo-reverso {
  transform: rotateX(180deg);
}
.cb-anim-volteo-escena[data-animacion="flip-x"][data-volteada="true"] .cb-anim-volteo-cuerpo {
  transform: rotateX(180deg);
}

.cb-anim-volteo-escena[data-animacion="flip-diag"] .cb-anim-volteo-reverso {
  transform: rotate3d(1, 1, 0, 180deg);
}
.cb-anim-volteo-escena[data-animacion="flip-diag"][data-volteada="true"] .cb-anim-volteo-cuerpo {
  transform: rotate3d(1, 1, 0, 180deg);
}

.cb-anim-volteo-escena[data-animacion="fade"] .cb-anim-volteo-cuerpo {
  transform-style: flat;
  transition: none;
}
.cb-anim-volteo-escena[data-animacion="fade"] .cb-anim-volteo-cara {
  transition: opacity var(--cb-volteo-duracion, 0.35s) ease;
}
.cb-anim-volteo-escena[data-animacion="fade"] .cb-anim-volteo-reverso {
  opacity: 0;
  transform: none;
}
.cb-anim-volteo-escena[data-animacion="fade"][data-volteada="true"] .cb-anim-volteo-frente {
  opacity: 0;
}
.cb-anim-volteo-escena[data-animacion="fade"][data-volteada="true"] .cb-anim-volteo-reverso {
  opacity: 1;
}
`;

export function prepararVolteo3D(escenaEl, {
  animacion = 'flip-y',      // 'flip-y' | 'flip-x' | 'flip-diag' | 'fade'
  duracion = 550,            // ms
  perspectiva = 1100,        // px
  curva = 'cubic-bezier(0.22, 1, 0.36, 1)',
} = {}) {
  asegurarEstilos('anim-volteo3d', estilosVolteo3D);
  escenaEl.classList.add('cb-anim-volteo-escena');
  escenaEl.dataset.animacion = animacion;
  escenaEl.style.setProperty('--cb-volteo-duracion', `${duracion}ms`);
  escenaEl.style.setProperty('--cb-volteo-perspectiva', `${perspectiva}px`);
  escenaEl.style.setProperty('--cb-volteo-curva', curva);
}

export function establecerEstadoVolteo(escenaEl, volteada) {
  escenaEl.dataset.volteada = String(Boolean(volteada));
}

export function cambiarAnimacionVolteo(escenaEl, nuevaAnimacion) {
  escenaEl.dataset.animacion = nuevaAnimacion || 'flip-y';
}