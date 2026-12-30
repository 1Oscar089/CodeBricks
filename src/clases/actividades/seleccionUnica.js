import { Parrafo } from '../documento/Parrafo.js';
import { Boton } from '../ui/Boton.js';
import { obtenerReglasTipo } from '../documento/Encabezado.js';

const estilosSeleccionUnica = /*css*/`
.cb-actividad-su {
  width: 100%;
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  gap: 10px;
  padding: 12px 14px;
  border: 2px solid #1e293b;
  background-color: #fffdf7;
  border-radius: 0;
}

.cb-su-puntos {
  width: 100%;
  text-align: right;
  font-weight: bold;
  font-size: 13px;
  color: #1e293b;
}

.cb-su-opciones {
  display: grid;
  gap: 8px;
  width: 100%;
  box-sizing: border-box;
  grid-template-columns: 1fr;
}

.cb-su-opciones.cols-1 { grid-template-columns: 1fr; }
.cb-su-opciones.cols-2 { grid-template-columns: repeat(2, minmax(0, 1fr)); }
.cb-su-opciones.cols-3 { grid-template-columns: repeat(3, minmax(0, 1fr)); }
.cb-su-opciones.cols-4 { grid-template-columns: repeat(4, minmax(0, 1fr)); }

.cb-su-opcion {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 10px;
  border: 2px solid #1e293b;
  background-color: #ffffff;
  color: #1f2937;
  cursor: pointer;
  font-size: 14px;
  box-sizing: border-box;
  border-radius: 0;
  transition: background-color 0.12s ease, border-color 0.12s ease;
  user-select: none;
  word-break: break-word;
}

.cb-su-opcion:hover:not(.deshabilitada) {
  background-color: #f1f5f9;
}

.cb-su-opcion.seleccionada {
  background-color: #e0f2fe;
  border-color: #0369a1;
}

.cb-su-opcion.correcta {
  background-color: #dcfce7;
  border-color: #15803d;
  color: #14532d;
}

.cb-su-opcion.incorrecta {
  background-color: #fee2e2;
  border-color: #dc2626;
  color: #7f1d1d;
}

.cb-su-opcion.deshabilitada {
  cursor: not-allowed;
  opacity: 0.75;
}

.cb-su-opcion input[type="radio"] {
  margin: 0;
  flex-shrink: 0;
  accent-color: #1e293b;
  cursor: inherit;
}

.cb-su-pie {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  width: 100%;
}

.cb-su-feedback {
  font-size: 13px;
  font-weight: bold;
  min-height: 18px;
}

.cb-su-feedback.ok { color: #15803d; }
.cb-su-feedback.error { color: #dc2626; }
.cb-su-feedback.aviso { color: #b45309; }
`;

const PREFIJO_STORAGE = 'cb_su_';

function asegurarEstilosSU() {
  if (typeof document === 'undefined') return;
  if (document.querySelector('style[data-cb-seleccion-unica]')) return;

  const style = document.createElement('style');
  style.setAttribute('data-cb-seleccion-unica', 'true');
  style.textContent = estilosSeleccionUnica;
  document.head.appendChild(style);
}

function normalizarPuntaje(valor) {
  const num = Number(valor);
  if (!Number.isFinite(num)) return 0;
  return Number(num.toFixed(2));
}

function formatearPuntaje(valor) {
  return normalizarPuntaje(valor).toFixed(2);
}

function mezclarArray(lista) {
  const copia = [...lista];
  for (let i = copia.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copia[i], copia[j]] = [copia[j], copia[i]];
  }
  return copia;
}

function limpiarTextoPlano(html) {
  return String(html).replace(/<[^>]*>/g, '').trim();
}

/**
 * Calcula 1, 2, 3 o 4 columnas según el ancho REAL del contenedor y la opción más larga,
 * garantizando siempre filas simétricas (misma cantidad de opciones por fila).
 */
function calcularColumnasPorContenedor(opciones, anchoContenedor) {
  const n = opciones.length;
  const maxLen = Math.max(...opciones.map((op) => limpiarTextoPlano(op).length), 1);

  // Estimación de ancho mínimo por tarjeta:
  // radio + gap + paddings + borde (~48px) + ~7.6px por carácter en font-size 14px
  const anchoMinOpcion = Math.max(96, Math.ceil(48 + maxLen * 7.6));
  const gap = 8;

  // Máximo de columnas que caben físicamente en el contenedor
  const maxQueCaben = Math.max(
    1,
    Math.min(4, Math.floor((anchoContenedor + gap) / (anchoMinOpcion + gap)))
  );

  // Elegimos el mayor divisor exacto de n que quepa (misma cantidad por fila)
  for (let c = maxQueCaben; c >= 1; c--) {
    if (n % c === 0) return c;
  }

  return 1;
}

function leerEstado(clave) {
  if (!clave || typeof window === 'undefined' || !window.localStorage) return null;
  try {
    const raw = window.localStorage.getItem(clave);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function guardarEstado(clave, estado) {
  if (!clave || typeof window === 'undefined' || !window.localStorage) return;
  try {
    window.localStorage.setItem(clave, JSON.stringify(estado));
  } catch {
    // Evita errores si localStorage está lleno o bloqueado
  }
}

let contadorInstancias = 0;

export function seleccionUnica(
  contenedor,
  {
    id = null,
    puntos = 1,
    indicacion = '',
    respuestas = [],
    correcta,
    estilos = {},
    onCalificar = null,
  } = {}
) {
  if (!contenedor) return;

  if (!Array.isArray(respuestas) || respuestas.length < 2 || respuestas.length > 6) {
    console.warn('seleccionUnica(): la lista de respuestas debe tener entre 2 y 6 opciones.');
    return;
  }

  asegurarEstilosSU();
  contadorInstancias++;

  const reglas = obtenerReglasTipo(contenedor);
  const lienzoEl = contenedor.closest?.('.lienzo');
  const lienzoId = lienzoEl?.dataset?.lienzoId || 'global';
  const idActividad = id || `su-${contadorInstancias}`;
  const claveStorage = `${PREFIJO_STORAGE}${lienzoId}_${idActividad}`;

  const puntosBase = normalizarPuntaje(puntos);
  const textoCorrecto = typeof correcta === 'number' ? respuestas[correcta] : String(correcta);

  const guardado = leerEstado(claveStorage);

  const estado = {
    orden: Array.isArray(guardado?.orden) && guardado.orden.length === respuestas.length
      ? guardado.orden
      : mezclarArray(respuestas),
    intentos: guardado?.intentos ?? 0,
    finalizado: guardado?.finalizado ?? false,
    puntajeObtenido: guardado?.puntajeObtenido ?? 0,
    seleccionada: guardado?.seleccionada ?? null,
    descartadas: Array.isArray(guardado?.descartadas) ? guardado.descartadas : [],
    mensaje: guardado?.mensaje ?? '',
    tipoMensaje: guardado?.tipoMensaje ?? '',
  };

  const persistir = () => guardarEstado(claveStorage, estado);

  const {
    fondo = '#fffdf7',
    borde = '#1e293b',
    anchoBorde = '2px',
    estiloBorde = 'solid',
    relleno = '12px 14px',
    radio = '0px',
    colorPuntos = '#1e293b',
    fondoOpcion = '#ffffff',
    bordeOpcion = '#1e293b',
    colorTextoOpcion = '#1f2937',
  } = estilos;

  // Contenedor principal de la actividad
  const wrapper = document.createElement('div');
  wrapper.className = 'cb-actividad-su';
  wrapper.dataset.actividadId = idActividad;
  Object.assign(wrapper.style, {
    backgroundColor: fondo,
    border: `${anchoBorde} ${estiloBorde} ${borde}`,
    padding: relleno,
    borderRadius: radio,
  });

  // 1. Puntos alineados a la derecha en negrita
  const divPuntos = document.createElement('div');
  divPuntos.className = 'cb-su-puntos';
  divPuntos.style.color = colorPuntos;
  divPuntos.textContent = `${formatearPuntaje(puntosBase)} ptos`;
  wrapper.appendChild(divPuntos);
  // 2. Indicación usando Parrafo()
  Parrafo(wrapper, indicacion, {
    tamanio: 15,
    color: '#1f2937',
  });

  // 3. Opciones en cuadrícula adaptable al ancho real del contenedor
  const grid = document.createElement('div');
  grid.className = 'cb-su-opciones cols-1';
  const nameGrupo = `cb-su-radio-${lienzoId}-${idActividad}`;
  const labels = [];
  const label = document.createElement('label');
  label.className = 'cb-su-opcion';
  Object.assign(label.style, {
    backgroundColor: fondoOpcion,
    borderColor: bordeOpcion,
    color: colorTextoOpcion,
  });

  const aplicarColumnas = () => {
    const ancho = grid.clientWidth || wrapper.clientWidth || 320;
    const cols = calcularColumnasPorContenedor(estado.orden, ancho);
    grid.classList.remove('cols-1', 'cols-2', 'cols-3', 'cols-4');
    grid.classList.add(`cols-${cols}`);
  };

  const pintarEstadoOpciones = () => {
    labels.forEach(({ label, radio, texto }) => {
      label.classList.remove('seleccionada', 'correcta', 'incorrecta', 'deshabilitada');

      const esDescartada = estado.descartadas.includes(texto);
      const bloquear = estado.finalizado || esDescartada;
      radio.disabled = bloquear;
      if (bloquear) label.classList.add('deshabilitada');

      radio.checked = estado.seleccionada === texto;
      if (estado.seleccionada === texto && !estado.finalizado) {
        label.classList.add('seleccionada');
      }

      if (reglas.mostrarFeedback) {
        if (esDescartada) {
          label.classList.add('incorrecta');
        }
        if (estado.finalizado && estado.seleccionada === texto) {
          label.classList.add(texto === textoCorrecto ? 'correcta' : 'incorrecta');
        }
      }
    });
  };

  estado.orden.forEach((textoOpcion) => {
    const label = document.createElement('label');
    label.className = 'cb-su-opcion';

    const radio = document.createElement('input');
    radio.type = 'radio';
    radio.name = nameGrupo;
    radio.value = textoOpcion;

    const span = document.createElement('span');
    span.innerHTML = textoOpcion;

    radio.addEventListener('change', () => {
      if (estado.finalizado || estado.descartadas.includes(textoOpcion)) return;
      estado.seleccionada = textoOpcion;
      pintarEstadoOpciones();
      persistir();
    });

    label.append(radio, span);
    grid.appendChild(label);
    labels.push({ label, radio, texto: textoOpcion });
  });

  wrapper.appendChild(grid);

  // 4. Pie con retroalimentación y Boton() de enviar
  const pie = document.createElement('div');
  pie.className = 'cb-su-pie';

  const feedback = document.createElement('div');
  feedback.className = `cb-su-feedback ${estado.tipoMensaje}`;
  feedback.textContent = estado.mensaje;

  const setFeedback = (texto, tipo = '') => {
    estado.mensaje = texto;
    estado.tipoMensaje = tipo;
    feedback.textContent = texto;
    feedback.className = `cb-su-feedback ${tipo}`.trim();
  };

  const btnEnviar = Boton(pie, {
    id: `${idActividad}-btn`,
    texto: 'Enviar',
    color: '#1e293b',
    colorTexto: '#ffffff',
    borde: '#0f172a',
    ancho: 130,
    alto: 36,
    deshabilitado: estado.finalizado,
    accion: (_ev, btnApi) => {
      if (estado.finalizado) return;

      if (estado.seleccionada === null) {
        setFeedback('Selecciona una opción antes de enviar.', 'aviso');
        persistir();
        return;
      }

      estado.intentos += 1;
      const esCorrecta = estado.seleccionada === textoCorrecto;

      if (reglas.tipo === 'clase') {
        if (esCorrecta) {
          const valorIntento = estado.intentos === 1
            ? puntosBase
            : normalizarPuntaje(puntosBase / 2);

          estado.puntajeObtenido = valorIntento;
          estado.finalizado = true;
          btnApi.deshabilitar();
          setFeedback(`¡Correcto! Ganaste ${formatearPuntaje(valorIntento)} ptos.`, 'ok');
          if (typeof onCalificar === 'function') {
            onCalificar(valorIntento, { correcta: true, intentos: estado.intentos, tipo: 'clase' });
          }
        } else if (estado.intentos < reglas.intentosMaximos) {
          const mitad = normalizarPuntaje(puntosBase / 2);
          estado.descartadas.push(estado.seleccionada);
          estado.seleccionada = null;
          setFeedback(
            `Incorrecto. Intenta de nuevo por ${formatearPuntaje(mitad)} ptos.`,
            'error'
          );
        } else {
          estado.puntajeObtenido = 0;
          estado.finalizado = true;
          btnApi.deshabilitar();
          setFeedback('Incorrecto. Puntaje obtenido: 0.00 ptos.', 'error');
          if (typeof onCalificar === 'function') {
            onCalificar(0, { correcta: false, intentos: estado.intentos, tipo: 'clase' });
          }
        }
      } else if (reglas.tipo === 'tarea') {
        const valor = esCorrecta ? puntosBase : 0;
        estado.puntajeObtenido = valor;
        estado.finalizado = true;
        btnApi.deshabilitar();
        setFeedback(
          esCorrecta
            ? `¡Correcto! Ganaste ${formatearPuntaje(valor)} ptos.`
            : 'Incorrecto. Puntaje obtenido: 0.00 ptos.',
          esCorrecta ? 'ok' : 'error'
        );
        if (typeof onCalificar === 'function') {
          onCalificar(valor, { correcta: esCorrecta, intentos: estado.intentos, tipo: 'tarea' });
        }
      } else {
        const valor = esCorrecta ? puntosBase : 0;
        estado.puntajeObtenido = valor;
        estado.finalizado = true;
        btnApi.deshabilitar();
        setFeedback('Respuesta registrada.', '');
        if (typeof onCalificar === 'function') {
          onCalificar(valor, { correcta: esCorrecta, intentos: estado.intentos, tipo: 'examen' });
        }
      }

      pintarEstadoOpciones();
      persistir();
    },
  });

  pie.prepend(feedback);
  wrapper.appendChild(pie);

  pintarEstadoOpciones();
  contenedor.appendChild(wrapper);

  // Calcular columnas al insertar y cada vez que cambie el tamaño del contenedor
  aplicarColumnas();
  if (typeof ResizeObserver !== 'undefined') {
    const observer = new ResizeObserver(() => aplicarColumnas());
    observer.observe(grid);
  } else {
    window.addEventListener('resize', aplicarColumnas);
  }

  return {
    elemento: wrapper,
    obtenerPuntaje: () => normalizarPuntaje(estado.puntajeObtenido),
    obtenerPuntajeFormateado: () => formatearPuntaje(estado.puntajeObtenido),
    estaFinalizado: () => estado.finalizado,
    boton: btnEnviar,
  };
}