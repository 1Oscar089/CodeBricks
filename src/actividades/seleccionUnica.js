import { Parrafo } from '../documento/Parrafo.js';
import { Boton } from '../ui/Boton.js';
import { obtenerReglasTipo } from '../documento/Encabezado.js';
import { obtenerLienzo } from '../documento/Lienzo.js';
import { asegurarEstilos, aCss, definirComponente, renderizarTexto } from '../utilidades/dom.js';
import { aplicarEstilo } from '../utilidades/estilos.js';

const MAX_PROFUNDIDAD = 24;

const estilosSeleccionUnica = /*css*/`
.cb-actividad-su {
  width: 100%; box-sizing: border-box; display: flex; flex-direction: column;
  gap: 10px; padding: 12px 14px; border: 2px solid #1e293b; background-color: #fffdf7; border-radius: 0;
}
.cb-su-puntos { width: 100%; text-align: right; font-weight: bold; font-size: 13px; color: var(--cb-su-puntos, #1e293b); }
.cb-su-indicacion {
  width: 100%; box-sizing: border-box; display: flex; flex-direction: column; gap: 8px;
  font-size: 15px; line-height: 1.5; color: var(--cb-su-color, #1f2937);
}
.cb-su-opciones { display: grid; gap: 8px; width: 100%; box-sizing: border-box; grid-template-columns: 1fr; }
.cb-su-opciones.cols-1 { grid-template-columns: 1fr; }
.cb-su-opciones.cols-2 { grid-template-columns: repeat(2, minmax(0, 1fr)); }
.cb-su-opciones.cols-3 { grid-template-columns: repeat(3, minmax(0, 1fr)); }
.cb-su-opciones.cols-4 { grid-template-columns: repeat(4, minmax(0, 1fr)); }
.cb-su-opcion {
  display: flex; align-items: center; gap: 8px; padding: 8px 10px;
  border: 2px solid var(--cb-su-op-borde, #1e293b); background-color: var(--cb-su-op-bg, #ffffff);
  color: var(--cb-su-op-color, #1f2937); border-radius: var(--cb-su-op-radio, 0px);
  cursor: pointer; font-size: 14px; box-sizing: border-box; min-width: 0;
  transition: background-color 0.12s ease, border-color 0.12s ease; user-select: none; word-break: break-word;
}
.cb-su-opcion-contenido {
  flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 4px;
}
.cb-su-texto { display: inline; line-height: 1.45; }
.cb-su-subtitulo { font-size: 0.88em; opacity: 0.82; line-height: 1.35; }
.cb-su-emoji { font-size: 1.6em; line-height: 1.1; display: inline-block; }
.cb-su-img-pregunta {
  display: block; max-width: 100%; max-height: 320px; width: auto; height: auto;
  object-fit: contain; box-sizing: border-box;
}
.cb-su-img-opcion {
  display: block; max-width: 100%; max-height: 160px; width: auto; height: auto;
  object-fit: contain; box-sizing: border-box;
}
.cb-su-opcion:hover:not(.deshabilitada) { background-color: var(--cb-su-op-hover, #f1f5f9); }
.cb-su-opcion.seleccionada { background-color: var(--cb-su-op-sel-bg, #e0f2fe); border-color: var(--cb-su-op-sel-borde, #0369a1); }
.cb-su-opcion.correcta { background-color: var(--cb-su-op-ok-bg, #dcfce7); border-color: var(--cb-su-op-ok-borde, #15803d); color: #14532d; }
.cb-su-opcion.incorrecta { background-color: var(--cb-su-op-err-bg, #fee2e2); border-color: var(--cb-su-op-err-borde, #dc2626); color: #7f1d1d; }
.cb-su-opcion.deshabilitada { cursor: not-allowed; opacity: 0.75; }
.cb-su-opcion input[type="radio"] { margin: 0; flex-shrink: 0; accent-color: var(--cb-su-op-borde, #1e293b); cursor: inherit; }
.cb-su-pie { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 10px; width: 100%; }
.cb-su-feedback { font-size: 13px; font-weight: bold; min-height: 18px; }
.cb-su-feedback.ok { color: #15803d; }
.cb-su-feedback.error { color: #dc2626; }
.cb-su-feedback.aviso { color: #b45309; }
`;

const PREFIJO_STORAGE = 'cb_su_';
const EVENTO_REINICIO = 'cb:reiniciar-actividades';
const normalizarPuntaje = (v) => (Number.isFinite(Number(v)) ? Number(Number(v).toFixed(2)) : 0);
const formatearPuntaje = (v) => normalizarPuntaje(v).toFixed(2);

function esNodoDom(val) {
  return typeof Node !== 'undefined' && val instanceof Node;
}

function tieneValor(v) {
  return v !== undefined && v !== null && v !== '';
}

function sanitizarUrlMedia(url) {
  const limpio = String(url || '').trim();
  const compacto = limpio.replace(/[\u0000-\u001F\u007F\s]+/g, '').toLowerCase();
  if (!compacto || compacto.startsWith('javascript:') || compacto.startsWith('vbscript:')) return '';
  return limpio;
}

function esUrlImagenDirecta(str) {
  if (typeof str !== 'string') return false;
  const t = str.trim();
  if (!t || /\s/.test(t)) return false;
  if (/^data:image\//i.test(t)) return true;
  return /^(https?:\/\/|\.\/|\.\.\/|\/).+\.(png|jpe?g|gif|webp|avif|svg)([?#].*)?$/i.test(t);
}

function crearImagen(src, cfg = {}, claseImg = 'cb-su-img-opcion') {
  const urlSegura = sanitizarUrlMedia(src);
  if (!urlSegura) return null;
  const img = document.createElement('img');
  img.className = claseImg;
  img.src = urlSegura;
  img.alt = cfg.alt || '';
  if (tieneValor(cfg.ancho)) img.style.width = aCss(cfg.ancho);
  if (tieneValor(cfg.alto)) img.style.height = aCss(cfg.alto);
  if (tieneValor(cfg.radio)) img.style.borderRadius = aCss(cfg.radio);
  if (tieneValor(cfg.ajuste || cfg.objectFit)) img.style.objectFit = cfg.ajuste || cfg.objectFit;
  if (tieneValor(cfg.borde)) img.style.border = cfg.borde;
  if (cfg.css && typeof cfg.css === 'object') Object.assign(img.style, cfg.css);
  return img;
}

function montarContenido(destino, entrada, opts = {}, profundidad = 0) {
  if (!destino || entrada === null || entrada === undefined || entrada === false || entrada === '') return;
  if (profundidad >= MAX_PROFUNDIDAD) {
    console.warn('seleccionUnica(): se alcanzó el límite máximo de recursividad al montar contenido.');
    return;
  }

  const { formatearTexto = null, permitirHtml = false, claseImg = 'cb-su-img-opcion' } = opts;

  if (typeof entrada === 'object' && typeof entrada.then === 'function') {
    const marcador = document.createElement('span');
    marcador.style.display = 'contents';
    destino.appendChild(marcador);
    entrada
      .then((resuelto) => {
        if (!marcador.parentNode) return;
        const frag = document.createDocumentFragment();
        montarContenido(frag, resuelto, opts, profundidad + 1);
        marcador.replaceWith(frag);
      })
      .catch((err) => {
        console.error('seleccionUnica(): error al resolver promesa de contenido', err);
        marcador.remove();
      });
    return;
  }

  if (esNodoDom(entrada)) {
    if (!destino.contains(entrada)) destino.appendChild(entrada);
    return;
  }

  if (typeof entrada === 'object' && esNodoDom(entrada.elemento)) {
    if (!destino.contains(entrada.elemento)) destino.appendChild(entrada.elemento);
    return;
  }

  if (typeof entrada === 'function') {
    const res = entrada(destino);
    if (entrada._cbComponente) {
      if (esNodoDom(res) && !res.parentNode) destino.appendChild(res);
      else if (esNodoDom(res?.elemento) && !res.elemento.parentNode) destino.appendChild(res.elemento);
      return;
    }
    if (res === undefined || res === null || res === false) return;
    if (esNodoDom(res)) {
      if (!destino.contains(res)) destino.appendChild(res);
      return;
    }
    if (typeof res === 'object' && esNodoDom(res.elemento)) {
      if (!destino.contains(res.elemento)) destino.appendChild(res.elemento);
      return;
    }
    montarContenido(destino, res, opts, profundidad + 1);
    return;
  }

  if (Array.isArray(entrada)) {
    entrada.forEach((item) => montarContenido(destino, item, opts, profundidad + 1));
    return;
  }

  if (typeof entrada === 'object') {
    const mediaImg = entrada.imagen ?? entrada.src ?? (entrada.tipo === 'imagen' ? entrada.url : undefined);
    if (tieneValor(mediaImg)) {
      if (typeof mediaImg === 'string') {
        const img = crearImagen(mediaImg, entrada, claseImg);
        if (img) destino.appendChild(img);
      } else {
        montarContenido(destino, mediaImg, opts, profundidad + 1);
      }
    }

    const mediaIcono = entrada.emoji ?? entrada.icono;
    if (tieneValor(mediaIcono)) {
      if (typeof mediaIcono === 'string' && !esUrlImagenDirecta(mediaIcono)) {
        const spanEmoji = document.createElement('span');
        spanEmoji.className = 'cb-su-emoji';
        if (tieneValor(entrada.tamanioIcono)) spanEmoji.style.fontSize = aCss(entrada.tamanioIcono);
        spanEmoji.textContent = mediaIcono;
        destino.appendChild(spanEmoji);
      } else {
        montarContenido(destino, mediaIcono, opts, profundidad + 1);
      }
    }

    const contenidoExtra = entrada.contenido ?? entrada.texto ?? entrada.titulo;
    if (tieneValor(contenidoExtra)) {
      montarContenido(destino, contenidoExtra, opts, profundidad + 1);
    }

    if (tieneValor(entrada.subtitulo)) {
      const sub = document.createElement('span');
      sub.className = 'cb-su-subtitulo';
      montarContenido(sub, entrada.subtitulo, opts, profundidad + 1);
      destino.appendChild(sub);
    }
    return;
  }

  if (typeof entrada === 'string' && esUrlImagenDirecta(entrada)) {
    const img = crearImagen(entrada, {}, claseImg);
    if (img) {
      destino.appendChild(img);
      return;
    }
  }

  const span = document.createElement('span');
  span.className = 'cb-su-texto';
  renderizarTexto(span, String(entrada), { formatearTexto, permitirHtml });
  destino.appendChild(span);
}

function mezclarIndices(n) {
  const arr = Array.from({ length: n }, (_, i) => i);
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function medirLongitud(op) {
  if (op === null || op === undefined) return 1;
  if (typeof op === 'function' || Array.isArray(op) || esNodoDom(op)) return 22;
  if (typeof op === 'object') {
    if (tieneValor(op.imagen) || tieneValor(op.src) || esNodoDom(op.elemento)) return 22;
    const texto = op.texto ?? op.contenido ?? op.emoji ?? op.icono ?? '';
    return Math.max(12, medirLongitud(texto));
  }
  if (typeof op === 'string' && esUrlImagenDirecta(op)) return 22;
  return String(op).replace(/\u0000cb_inline_cb-in-\d+\u0000/gi, 'XXXXXX').replace(/<[^>]*>/g, '').trim().length || 1;
}

function calcularColumnas(respuestas, anchoContenedor) {
  const n = respuestas.length;
  const maxLen = Math.max(...respuestas.map(medirLongitud), 1);
  const anchoMinOpcion = Math.max(96, Math.ceil(48 + maxLen * 7.6));
  const maxQueCaben = Math.max(1, Math.min(4, Math.floor((anchoContenedor + 8) / (anchoMinOpcion + 8))));
  for (let c = maxQueCaben; c >= 1; c--) {
    if (n % c === 0) return c;
  }
  return 1;
}

function resolverIndiceCorrecto(respuestas, correcta) {
  if (typeof correcta === 'number') return correcta;
  const porRef = respuestas.indexOf(correcta);
  if (porRef !== -1) return porRef;
  return respuestas.findIndex((r) => {
    if (r === null || r === undefined || typeof r === 'function') return false;
    if (typeof r === 'object') {
      const clave = r.id ?? r.valor ?? r.texto ?? r.imagen ?? r.src ?? r.emoji;
      return clave !== undefined && String(clave) === String(correcta);
    }
    return String(r) === String(correcta);
  });
}

function leerEstado(clave) {
  try { return JSON.parse(window.localStorage.getItem(clave) || 'null'); } catch { return null; }
}

function guardarEstado(clave, estado) {
  try { window.localStorage.setItem(clave, JSON.stringify(estado)); } catch { /* ignorar */ }
}

let contadorInstancias = 0;

export const seleccionUnica = definirComponente('seleccionUnica', (
  contenedor,
  {
    id = null,
    puntos = 1,
    indicacion = '',
    pregunta = undefined,
    respuestas = [],
    correcta,
    permitirHtml = false,
    formatearTexto = null,
    estilos = {},
    opcion = {},
    boton = {},
    autoSumarLienzo = true,
    onCalificar = null,
    ...estilosExtra
  } = {}
) => {
  if (!Array.isArray(respuestas) || respuestas.length < 2 || respuestas.length > 6) {
    console.warn('seleccionUnica(): la lista de respuestas debe tener entre 2 y 6 opciones.');
    return null;
  }

  asegurarEstilos('seleccion-unica', estilosSeleccionUnica);
  contadorInstancias++;

  const reglas = obtenerReglasTipo(contenedor);
  const lienzo = obtenerLienzo(contenedor);
  const lienzoId = lienzo?.id || contenedor.closest?.('.lienzo')?.dataset?.lienzoId || 'global';
  const idActividad = id || `su-${contadorInstancias}`;
  const claveStorage = `${PREFIJO_STORAGE}${lienzoId}_${idActividad}`;

  const puntosBase = normalizarPuntaje(puntos);
  const indiceCorrecto = resolverIndiceCorrecto(respuestas, correcta);

  if (!Number.isInteger(indiceCorrecto) || indiceCorrecto < 0 || indiceCorrecto >= respuestas.length) {
    console.warn(`seleccionUnica(${idActividad}): la respuesta correcta no coincide con ninguna opción válida.`);
  }

  const esIndiceValido = (i) => Number.isInteger(i) && i >= 0 && i < respuestas.length;
  const guardado = leerEstado(claveStorage);
  const ordenValido = Array.isArray(guardado?.orden)
    && guardado.orden.length === respuestas.length
    && guardado.orden.every(esIndiceValido)
    && new Set(guardado.orden).size === respuestas.length;

  const estado = {
    orden: ordenValido ? guardado.orden : mezclarIndices(respuestas.length),
    intentos: ordenValido ? (guardado?.intentos ?? 0) : 0,
    finalizado: ordenValido ? (guardado?.finalizado ?? false) : false,
    puntajeObtenido: ordenValido ? (guardado?.puntajeObtenido ?? 0) : 0,
    seleccionada: ordenValido && esIndiceValido(guardado?.seleccionada) ? guardado.seleccionada : null,
    descartadas: ordenValido && Array.isArray(guardado?.descartadas)
      ? Array.from(new Set(guardado.descartadas.filter(esIndiceValido)))
      : [],
    mensaje: ordenValido ? (guardado?.mensaje ?? '') : '',
    tipoMensaje: ordenValido ? (guardado?.tipoMensaje ?? '') : '',
  };

  const persistir = () => guardarEstado(claveStorage, estado);

  const wrapper = document.createElement('div');
  wrapper.className = 'cb-actividad-su';
  wrapper.dataset.actividadId = idActividad;
  aplicarEstilo(wrapper, { ...estilos, ...estilosExtra });

  const setVar = (k, v) => { if (v !== undefined) wrapper.style.setProperty(k, String(v)); };
  setVar('--cb-su-color', estilosExtra.color || estilos.color);
  setVar('--cb-su-puntos', estilos.colorPuntos);
  setVar('--cb-su-op-bg', opcion.fondo ?? estilos.fondoOpcion);
  setVar('--cb-su-op-borde', opcion.borde ?? estilos.bordeOpcion);
  setVar('--cb-su-op-color', opcion.color ?? estilos.colorTextoOpcion);
  setVar('--cb-su-op-radio', opcion.radio);
  setVar('--cb-su-op-hover', opcion.hover);
  setVar('--cb-su-op-sel-bg', opcion.fondoSeleccionada);
  setVar('--cb-su-op-sel-borde', opcion.bordeSeleccionada);

  const divPuntos = document.createElement('div');
  divPuntos.className = 'cb-su-puntos';
  renderizarTexto(divPuntos, `${formatearPuntaje(puntosBase)} ptos`, { formatearTexto });
  wrapper.appendChild(divPuntos);

  // Pregunta / indicación con soporte recursivo universal
  const enunciado = tieneValor(indicacion) ? indicacion : (pregunta ?? '');
  const divIndicacion = document.createElement('div');
  divIndicacion.className = 'cb-su-indicacion';
  const esTextoSimple = (typeof enunciado === 'string' || typeof enunciado === 'number')
    && !esUrlImagenDirecta(String(enunciado))
    && !permitirHtml;

  if (esTextoSimple) {
    Parrafo(divIndicacion, String(enunciado), {
      tamanio: 15,
      color: estilosExtra.color || estilos.color || '#1f2937',
      formatearTexto,
    });
  } else {
    montarContenido(divIndicacion, enunciado, {
      formatearTexto,
      permitirHtml,
      claseImg: 'cb-su-img-pregunta',
    });
  }
  wrapper.appendChild(divIndicacion);

  const grid = document.createElement('div');
  grid.className = 'cb-su-opciones cols-1';
  const nameGrupo = `cb-su-radio-${lienzoId}-${idActividad}`;
  let labels = [];

  // Crear cada opción una sola vez para poder reordenarla al reiniciar sin destruir componentes
  const opcionesPorIndice = respuestas.map((contenidoRespuesta, indice) => {
    const label = document.createElement('label');
    label.className = 'cb-su-opcion';

    const radioEl = document.createElement('input');
    radioEl.type = 'radio';
    radioEl.name = nameGrupo;
    radioEl.value = String(indice);

    const cuerpoOpcion = document.createElement('div');
    cuerpoOpcion.className = 'cb-su-opcion-contenido';
    montarContenido(cuerpoOpcion, contenidoRespuesta, {
      formatearTexto,
      permitirHtml,
      claseImg: 'cb-su-img-opcion',
    });

    radioEl.addEventListener('change', () => {
      if (estado.finalizado || estado.descartadas.includes(indice)) return;
      estado.seleccionada = indice;
      pintarEstadoOpciones();
      persistir();
    });

    label.append(radioEl, cuerpoOpcion);
    return { label, radio: radioEl, indice };
  });

  const aplicarColumnas = () => {
    const cols = calcularColumnas(respuestas, grid.clientWidth || wrapper.clientWidth || 320);
    grid.classList.remove('cols-1', 'cols-2', 'cols-3', 'cols-4');
    grid.classList.add(`cols-${cols}`);
  };

  const pintarEstadoOpciones = () => {
    labels.forEach(({ label, radio: radioEl, indice }) => {
      label.classList.remove('seleccionada', 'correcta', 'incorrecta', 'deshabilitada');
      const esDescartada = estado.descartadas.includes(indice);
      const bloquear = estado.finalizado || esDescartada;
      radioEl.disabled = bloquear;
      if (bloquear) label.classList.add('deshabilitada');

      radioEl.checked = estado.seleccionada === indice;
      if (estado.seleccionada === indice && !estado.finalizado) label.classList.add('seleccionada');

      if (reglas.mostrarFeedback) {
        if (esDescartada) label.classList.add('incorrecta');
        if (estado.finalizado && estado.seleccionada === indice) {
          label.classList.add(indice === indiceCorrecto ? 'correcta' : 'incorrecta');
        }
      }
    });
  };

  const construirOpciones = () => {
    grid.textContent = '';
    labels = [];
    estado.orden.forEach((indice) => {
      const entrada = opcionesPorIndice[indice];
      if (!entrada) return;
      grid.appendChild(entrada.label);
      labels.push(entrada);
    });
  };

  construirOpciones();
  wrapper.appendChild(grid);

  const pie = document.createElement('div');
  pie.className = 'cb-su-pie';

  const feedback = document.createElement('div');
  feedback.className = `cb-su-feedback ${estado.tipoMensaje}`;
  if (estado.mensaje) renderizarTexto(feedback, estado.mensaje, { formatearTexto });

  const setFeedback = (texto, tipo = '') => {
    estado.mensaje = texto;
    estado.tipoMensaje = tipo;
    renderizarTexto(feedback, texto, { formatearTexto });
    feedback.className = `cb-su-feedback ${tipo}`.trim();
  };

  const notificarCalificacion = (valor, meta) => {
    if (autoSumarLienzo && lienzo && valor > 0) lienzo.sumarPuntaje(valor);
    if (typeof onCalificar === 'function') onCalificar(valor, meta);
  };

  const btnEnviar = Boton(pie, {
    id: `${idActividad}-btn`,
    texto: 'Enviar',
    fondo: '#1e293b',
    colorTexto: '#ffffff',
    borde: '#0f172a',
    ancho: 130,
    alto: 36,
    formatearTexto,
    ...boton,
    deshabilitado: estado.finalizado,
    accion: (_ev, btnApi) => {
      if (estado.finalizado) return;
      if (estado.seleccionada === null) {
        setFeedback('Selecciona una opción antes de enviar.', 'aviso');
        persistir();
        return;
      }

      estado.intentos += 1;
      const esCorrecta = estado.seleccionada === indiceCorrecto;

      if (reglas.tipo === 'clase') {
        if (esCorrecta) {
          const valor = estado.intentos === 1 ? puntosBase : normalizarPuntaje(puntosBase / 2);
          estado.puntajeObtenido = valor;
          estado.finalizado = true;
          btnApi.deshabilitar();
          setFeedback(`¡Correcto! Ganaste ${formatearPuntaje(valor)} ptos.`, 'ok');
          notificarCalificacion(valor, { correcta: true, intentos: estado.intentos, tipo: 'clase' });
        } else if (estado.intentos < reglas.intentosMaximos) {
          estado.descartadas.push(estado.seleccionada);
          estado.seleccionada = null;
          setFeedback(`Incorrecto. Intenta de nuevo por ${formatearPuntaje(puntosBase / 2)} ptos.`, 'error');
        } else {
          estado.puntajeObtenido = 0;
          estado.finalizado = true;
          btnApi.deshabilitar();
          setFeedback('Incorrecto. Puntaje obtenido: 0.00 ptos.', 'error');
          notificarCalificacion(0, { correcta: false, intentos: estado.intentos, tipo: 'clase' });
        }
      } else if (reglas.tipo === 'tarea') {
        const valor = esCorrecta ? puntosBase : 0;
        estado.puntajeObtenido = valor;
        estado.finalizado = true;
        btnApi.deshabilitar();
        setFeedback(
          esCorrecta ? `¡Correcto! Ganaste ${formatearPuntaje(valor)} ptos.` : 'Incorrecto. Puntaje obtenido: 0.00 ptos.',
          esCorrecta ? 'ok' : 'error'
        );
        notificarCalificacion(valor, { correcta: esCorrecta, intentos: estado.intentos, tipo: 'tarea' });
      } else {
        const valor = esCorrecta ? puntosBase : 0;
        estado.puntajeObtenido = valor;
        estado.finalizado = true;
        btnApi.deshabilitar();
        setFeedback('Respuesta registrada.', '');
        notificarCalificacion(valor, { correcta: esCorrecta, intentos: estado.intentos, tipo: 'examen' });
      }

      pintarEstadoOpciones();
      persistir();
    },
  });

  const reiniciar = () => {
    try { window.localStorage.removeItem(claveStorage); } catch { /* ignorar */ }
    estado.orden = mezclarIndices(respuestas.length);
    estado.intentos = 0;
    estado.finalizado = false;
    estado.puntajeObtenido = 0;
    estado.seleccionada = null;
    estado.descartadas = [];
    setFeedback('', '');
    btnEnviar.habilitar();
    construirOpciones();
    pintarEstadoOpciones();
    aplicarColumnas();
  };

  window.addEventListener(EVENTO_REINICIO, reiniciar);
  pie.prepend(feedback);
  wrapper.appendChild(pie);
  pintarEstadoOpciones();
  contenedor.appendChild(wrapper);

  aplicarColumnas();
  let observer = null;
  if (typeof ResizeObserver !== 'undefined') {
    observer = new ResizeObserver(() => aplicarColumnas());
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
    reiniciar,
    destruir: () => {
      window.removeEventListener(EVENTO_REINICIO, reiniciar);
      if (observer) observer.disconnect();
      else window.removeEventListener('resize', aplicarColumnas);
      wrapper.remove();
    },
  };
});