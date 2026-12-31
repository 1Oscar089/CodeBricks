import { Titulo } from '../documento/Titulo.js';
import { Boton } from '../ui/Boton.js';
import { GrupoBotones } from '../ui/GrupoBotones.js';
import { notificacionPush } from '../ui/NotificacionPush.js';
import { Input } from '../formularios/Input.js';
import { Icono } from '../iconos/index.js';
import { obtenerFirebase } from './initFirebase.js';
import { asegurarEstilos, crearFmt, esContenedor, validarContenedor } from '../utilidades/dom.js';

const estilosAuth = /*css*/`
.cb-auth-overlay {
  position: fixed;
  inset: 0;
  z-index: 9999;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 20px;
  box-sizing: border-box;
  background-color: var(--cb-fondo, oklch(0.955 0.025 85));
  overflow-y: auto;
}
.cb-auth-wrapper { width: 100%; max-width: 420px; display: flex; flex-direction: column; align-items: stretch; gap: 14px; box-sizing: border-box; margin: auto; }
.cb-auth-titulo-wrap, .cb-auth-subtitulo-wrap { width: 100%; text-align: center; }
.cb-auth-card { width: 100%; background-color: var(--cb-superficie, #fffdf7); border: 3px solid var(--cb-borde, #1e293b); border-radius: 0; padding: 24px; box-sizing: border-box; display: flex; flex-direction: column; gap: 16px; }
.cb-auth-toggle-wrap { width: 100%; }
.cb-auth-accion-unica { width: 100%; box-sizing: border-box; border: 2px solid #1e293b; padding: 10px 12px; text-align: center; font-family: inherit; font-size: 13px; font-weight: bold; text-transform: uppercase; letter-spacing: 0.5px; background-color: #1e293b; color: #ffffff; }
.cb-auth-form, .cb-auth-extras { display: flex; flex-direction: column; gap: 12px; width: 100%; }
.cb-auth-extras.oculto { display: none; }
.cb-auth-submit-wrap, .cb-auth-google-wrap { display: flex; width: 100%; box-sizing: border-box; }
.cb-auth-submit-wrap .cb-boton, .cb-auth-google-wrap .cb-boton { width: 100% !important; }
.cb-auth-separador { display: flex; align-items: center; gap: 10px; color: #475569; font-size: 12px; font-weight: bold; text-transform: uppercase; width: 100%; }
.cb-auth-separador::before, .cb-auth-separador::after { content: ''; flex: 1; height: 2px; background-color: currentColor; opacity: 0.45; }
.cb-auth-mensaje { min-height: 18px; font-size: 13px; font-weight: bold; text-align: center; word-break: break-word; }
.cb-auth-mensaje.error { color: #dc2626; }
.cb-auth-mensaje.ok { color: #15803d; }
`;

const CLAVE_REGISTRO_PENDIENTE = 'cb_auth_registro_pendiente';

function traducirErrorAuth(error) {
  const mapa = {
    'auth/invalid-email': 'El correo electrónico no es válido.',
    'auth/missing-password': 'Escribe tu contraseña.',
    'auth/weak-password': 'La contraseña debe tener al menos 6 caracteres.',
    'auth/email-already-in-use': 'Ese correo ya está registrado.',
    'auth/user-not-found': 'No existe una cuenta con ese correo.',
    'auth/wrong-password': 'Contraseña incorrecta.',
    'auth/invalid-credential': 'Correo o contraseña incorrectos.',
    'auth/popup-closed-by-user': 'Se cerró la ventana de Google antes de completar el ingreso.',
  };
  return mapa[error?.code] || error?.message || 'Ocurrió un error al autenticar.';
}

function resolverRuta(destino) {
  if (!destino || typeof destino !== 'string') return null;
  const limpio = destino.trim();
  if (!limpio) return null;
  try { return new URL(limpio, window.location.href).href; } catch { return limpio; }
}

export async function Auth(contenedorOCfg, opcionesArg) {
  const esCont = esContenedor(contenedorOCfg);
  const contenedor = esCont ? contenedorOCfg : (typeof document !== 'undefined' ? document.body : null);
  const {
    firebase = null,
    titulo = 'Acceso CodeBricks',
    metodos = ['correo', 'google'],
    acciones = ['ingresar', 'registrarse'],
    validarCorreo = null,
    redirigirA = 'dashboard.html',
    estilos = {},
    componentes = {},
    formatearTexto = null,
    alAutenticar = null,
  } = (esCont ? opcionesArg : contenedorOCfg) || {};

  const fb = obtenerFirebase(firebase);
  if (!validarContenedor(contenedor, 'Auth') || !fb?.auth) {
    console.warn('Auth(): se requiere firebase.auth (desde initFirebase).');
    return;
  }

  asegurarEstilos('auth', estilosAuth);
  const fmt = crearFmt(formatearTexto);

  const {
    fondoPantalla = 'var(--cb-fondo, oklch(0.955 0.025 85))',
    anchoMaximo = '420px',
    fondo = 'var(--cb-superficie, #fffdf7)',
    borde = 'var(--cb-borde, #1e293b)',
    anchoBorde = '3px',
    estiloBorde = 'solid',
    relleno = '24px',
    radio = '0px',
    colorSeparador = '#475569',
  } = estilos;

  const {
    renderTitulo = (cont, texto) => Titulo(cont, fmt(texto), { posicion: 'center', tamanio: 2 }),
    renderSubtitulo = null,
    renderCamposRegistro = null,
    renderInput = (cont, cfg) => Input(cont, cfg),
    renderBoton = (cont, cfg) => Boton(cont, cfg),
    renderGrupoBotones = (cont, cfg) => GrupoBotones(cont, cfg),
    renderIcono = (nombre, opts) => Icono(nombre, opts),
    renderBotonGoogle = (cont, { alClick }) =>
      Boton(cont, {
        texto: 'Iniciar sesión con Google',
        icono: 'google',
        posicionIcono: 'izquierda',
        tamanoIcono: 18,
        gap: 8,
        fondo: '#ffffff',
        colorTexto: '#1e293b',
        borde: '#1e293b',
        ancho: '100%',
        alto: 42,
        formatearTexto,
        renderIcono,
        accion: alClick,
      }),
    renderMensaje = null,
    renderNotificacion = (opts) => notificacionPush(document.body, { ...opts, formatearTexto }),
  } = componentes;

  const {
    signInWithEmailAndPassword,
    createUserWithEmailAndPassword,
    signInWithPopup,
    signOut,
    GoogleAuthProvider,
  } = await import('firebase/auth');

  const metodosSet = new Set(metodos.map((m) => String(m).toLowerCase().trim()));
  const tieneCorreo = metodosSet.has('correo');
  const tieneGoogle = metodosSet.has('google');

  const accionesValidas = acciones
    .map((a) => String(a).toLowerCase().trim())
    .filter((a) => a === 'ingresar' || a === 'registrarse');
  const accionesFinales = accionesValidas.length > 0 ? accionesValidas : ['ingresar'];

  let modoActual = accionesFinales[0];

  const overlay = document.createElement('div');
  overlay.className = 'cb-auth-overlay';
  overlay.style.backgroundColor = fondoPantalla;

  const wrapper = document.createElement('div');
  wrapper.className = 'cb-auth-wrapper';
  wrapper.style.maxWidth = anchoMaximo;

  if (titulo) {
    const tituloWrap = document.createElement('div');
    tituloWrap.className = 'cb-auth-titulo-wrap';
    if (typeof titulo === 'function') titulo(tituloWrap, fmt);
    else renderTitulo(tituloWrap, fmt(titulo));
    wrapper.appendChild(tituloWrap);
  }

  let subWrap = null;
  if (typeof renderSubtitulo === 'function') {
    subWrap = document.createElement('div');
    subWrap.className = 'cb-auth-subtitulo-wrap';
    wrapper.appendChild(subWrap);
  }

  const card = document.createElement('div');
  card.className = 'cb-auth-card';
  Object.assign(card.style, {
    backgroundColor: fondo,
    border: `${anchoBorde} ${estiloBorde} ${borde}`,
    padding: relleno,
    borderRadius: radio,
  });

  let btnSubmitApi = null;
  let extrasWrap = null;
  const camposExtrasApi = [];

  const sincronizarModo = () => {
    const esRegistro = modoActual === 'registrarse';
    if (subWrap && typeof renderSubtitulo === 'function') {
      subWrap.innerHTML = '';
      renderSubtitulo(subWrap, modoActual, fmt);
    }
    if (btnSubmitApi?.establecerTexto) {
      btnSubmitApi.establecerTexto(fmt(esRegistro ? 'Registrarse' : 'Ingresar'));
    }
    if (extrasWrap) {
      extrasWrap.classList.toggle('oculto', !esRegistro);
      camposExtrasApi.forEach(({ control, def }) => {
        if (control) control.required = esRegistro && Boolean(def.requerido);
      });
    }
  };

  if (accionesFinales.length > 1) {
    const toggleWrap = document.createElement('div');
    toggleWrap.className = 'cb-auth-toggle-wrap';
    renderGrupoBotones(toggleWrap, {
      unidos: true,
      expandir: true,
      seleccion: 'unica',
      valorInicial: modoActual,
      formatearTexto,
      botones: accionesFinales.map((accion) => ({
        valor: accion,
        texto: accion === 'registrarse' ? 'Registrarse' : 'Ingresar',
      })),
      alCambiar: (nuevoModo) => {
        modoActual = nuevoModo;
        limpiarMensaje();
        sincronizarModo();
      },
    });
    card.appendChild(toggleWrap);
  } else {
    const cabeceraAccion = document.createElement('div');
    cabeceraAccion.className = 'cb-auth-accion-unica';
    cabeceraAccion.innerHTML = fmt(modoActual === 'registrarse' ? 'Registrarse' : 'Ingresar');
    card.appendChild(cabeceraAccion);
  }

  const mensajeEl = document.createElement('div');
  mensajeEl.className = 'cb-auth-mensaje';

  const setMensaje = (texto, tipo = '') => {
    if (typeof renderMensaje === 'function') {
      mensajeEl.innerHTML = '';
      if (texto) renderMensaje(mensajeEl, fmt(texto), tipo);
      return;
    }
    mensajeEl.innerHTML = texto ? fmt(texto) : '';
    mensajeEl.className = `cb-auth-mensaje ${tipo}`.trim();
  };
  const limpiarMensaje = () => setMensaje('', '');

  const notificar = (texto, tipo = 'error') => {
    const colores = {
      error: { fondo: '#dc2626', colorTexto: '#ffffff', borde: '#7f1d1d' },
      ok: { fondo: '#15803d', colorTexto: '#ffffff', borde: '#14532d' },
    };
    renderNotificacion({ texto, tipo, ...(colores[tipo] || colores.error) });
  };

  const finalizarIngreso = async (cred, metodo, textoOk, datosRegistro = null) => {
    if (datosRegistro && typeof window !== 'undefined' && window.sessionStorage) {
      try {
        window.sessionStorage.setItem(CLAVE_REGISTRO_PENDIENTE, JSON.stringify({ uid: cred.user.uid, ...datosRegistro }));
      } catch { /* ignorar */ }
    }
    setMensaje(textoOk, 'ok');
    notificar(textoOk, 'ok');
    if (typeof alAutenticar === 'function') await alAutenticar(cred.user, metodo, datosRegistro);
    const urlDestino = resolverRuta(redirigirA);
    if (urlDestino) window.location.href = urlDestino;
  };

  if (tieneCorreo) {
    const form = document.createElement('form');
    form.className = 'cb-auth-form';

    if (typeof renderCamposRegistro === 'function') {
      extrasWrap = document.createElement('div');
      extrasWrap.className = 'cb-auth-extras';
      (renderCamposRegistro(extrasWrap, { formatearTexto }) || []).forEach((api) => {
        if (!api || !api.nombre) return;
        camposExtrasApi.push({
          ...api,
          def: {
            nombre: api.nombre,
            etiqueta: api.etiqueta || api.nombre,
            tipo: api.tipo || api.control?.type || 'text',
            requerido: Boolean(api.requerido),
          },
        });
      });
      form.appendChild(extrasWrap);
    }

    const correoApi = renderInput(form, {
      nombre: 'correo',
      etiqueta: 'Correo electrónico',
      tipo: 'email',
      placeholder: 'alumno@ejemplo.com',
      requerido: true,
      formatearTexto,
    });

    const passwordApi = renderInput(form, {
      nombre: 'password',
      etiqueta: 'Contraseña',
      tipo: 'password',
      placeholder: '••••••••',
      requerido: true,
      mostrarOjito: true,
      formatearTexto,
    });

    const submitWrap = document.createElement('div');
    submitWrap.className = 'cb-auth-submit-wrap';

    const recolectarDatosRegistro = () => {
      const datos = {};
      for (const item of camposExtrasApi) {
        const valor = item.obtenerValor();
        const vacio = valor === '' || valor === null || (item.def.tipo === 'checkbox' && valor === false);
        if (item.def.requerido && vacio) return { error: `Completa el campo: ${item.def.etiqueta}.` };
        datos[item.def.nombre] = valor;
      }
      return { datos };
    };

    const ejecutarCorreo = async () => {
      limpiarMensaje();
      const esRegistro = modoActual === 'registrarse';
      const correo = correoApi.obtenerValor();
      const password = passwordApi.control.value;

      if (!correo || !password) {
        setMensaje('Completa correo y contraseña.', 'error');
        notificar('Completa correo y contraseña.', 'error');
        return;
      }

      if (typeof validarCorreo === 'function') {
        const check = validarCorreo(correo);
        if (!check?.valido) {
          const msg = check?.mensaje || 'Correo no autorizado.';
          setMensaje(msg, 'error');
          notificar(msg, 'error');
          return;
        }
      }

      let datosRegistro = null;
      if (esRegistro && camposExtrasApi.length > 0) {
        const res = recolectarDatosRegistro();
        if (res.error) { setMensaje(res.error, 'error'); notificar(res.error, 'error'); return; }
        datosRegistro = res.datos;
      }

      btnSubmitApi?.deshabilitar?.();
      try {
        const cred = esRegistro
          ? await createUserWithEmailAndPassword(fb.auth, correo, password)
          : await signInWithEmailAndPassword(fb.auth, correo, password);

        await finalizarIngreso(cred, modoActual, esRegistro ? 'Cuenta creada.' : 'Sesión iniciada.', datosRegistro);
      } catch (err) {
        const msg = traducirErrorAuth(err);
        setMensaje(msg, 'error');
        notificar(msg, 'error');
      } finally {
        btnSubmitApi?.habilitar?.();
      }
    };

    btnSubmitApi = renderBoton(submitWrap, {
      texto: fmt(modoActual === 'registrarse' ? 'Registrarse' : 'Ingresar'),
      accion: ejecutarCorreo,
    });

    form.addEventListener('submit', (e) => { e.preventDefault(); ejecutarCorreo(); });
    form.appendChild(submitWrap);
    card.appendChild(form);
  }

  if (tieneCorreo && tieneGoogle) {
    const sep = document.createElement('div');
    sep.className = 'cb-auth-separador';
    sep.style.color = colorSeparador;
    sep.innerHTML = fmt('o');
    card.appendChild(sep);
  }

  if (tieneGoogle) {
    const googleWrap = document.createElement('div');
    googleWrap.className = 'cb-auth-google-wrap';

    const accionGoogle = async (_ev, btnApi) => {
      limpiarMensaje();
      btnApi?.deshabilitar?.();
      try {
        const cred = await signInWithPopup(fb.auth, new GoogleAuthProvider());

        if (typeof validarCorreo === 'function') {
          const check = validarCorreo(cred.user.email);
          if (!check?.valido) {
            await signOut(fb.auth);
            const msg = check?.mensaje || 'Correo no autorizado.';
            setMensaje(msg, 'error');
            notificar(msg, 'error');
            return;
          }
        }

        await finalizarIngreso(cred, 'google', 'Sesión iniciada con Google.', null);
      } catch (err) {
        const msg = traducirErrorAuth(err);
        setMensaje(msg, 'error');
        notificar(msg, 'error');
      } finally {
        btnApi?.habilitar?.();
      }
    };

    renderBotonGoogle(googleWrap, { alClick: accionGoogle, formatearTexto });
    card.appendChild(googleWrap);
  }

  card.appendChild(mensajeEl);
  wrapper.appendChild(card);
  overlay.appendChild(wrapper);
  contenedor.appendChild(overlay);
  sincronizarModo();

  return { elemento: overlay, destruir: () => overlay.remove() };
}