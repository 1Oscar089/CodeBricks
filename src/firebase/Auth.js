import { Boton } from '../clases/ui/Boton.js';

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
  background-color: oklch(0.955 0.025 85);
  overflow-y: auto;
}

.cb-auth-wrapper {
  width: 100%;
  max-width: 420px;
  display: flex;
  flex-direction: column;
  align-items: stretch;
  gap: 14px;
  box-sizing: border-box;
  margin: auto;
}

.cb-auth-titulo {
  margin: 0;
  text-align: center;
  font-size: 26px;
  font-weight: bold;
  color: #1e293b;
  letter-spacing: 0.3px;
}

.cb-auth-card {
  width: 100%;
  background-color: #fffdf7;
  border: 3px solid #1e293b;
  border-radius: 0;
  padding: 24px;
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.cb-auth-toggle {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(0, 1fr));
  border: 2px solid #1e293b;
  background-color: #e2e8f0;
  width: 100%;
  box-sizing: border-box;
}

.cb-auth-toggle-btn {
  border: none;
  border-radius: 0;
  padding: 10px 12px;
  font-family: inherit;
  font-size: 13px;
  font-weight: bold;
  cursor: pointer;
  background-color: transparent;
  color: #1e293b;
  transition: background-color 0.12s ease, color 0.12s ease;
}

.cb-auth-toggle-btn.activo {
  background-color: var(--cb-auth-toggle-activo-bg, #1e293b);
  color: var(--cb-auth-toggle-activo-color, #ffffff);
}

.cb-auth-form {
  display: flex;
  flex-direction: column;
  gap: 12px;
  width: 100%;
}

.cb-auth-extras {
  display: flex;
  flex-direction: column;
  gap: 12px;
  width: 100%;
}

.cb-auth-extras.oculto {
  display: none;
}

.cb-auth-campo {
  display: flex;
  flex-direction: column;
  gap: 4px;
  width: 100%;
}

.cb-auth-campo.cb-auth-campo-check {
  flex-direction: row;
  align-items: center;
  gap: 8px;
}

.cb-auth-campo label {
  font-size: 13px;
  font-weight: bold;
  color: #1e293b;
}

.cb-auth-campo input,
.cb-auth-campo select,
.cb-auth-campo textarea {
  width: 100%;
  box-sizing: border-box;
  padding: 10px 12px;
  border: 2px solid #1e293b;
  border-radius: 0;
  background-color: #ffffff;
  color: #0f172a;
  font-family: inherit;
  font-size: 14px;
}

.cb-auth-campo.cb-auth-campo-check input[type="checkbox"] {
  width: auto;
  margin: 0;
  accent-color: #1e293b;
}

.cb-auth-campo input:focus,
.cb-auth-campo select:focus,
.cb-auth-campo textarea:focus {
  outline: 2px solid #0369a1;
  outline-offset: 1px;
}

.cb-auth-password-wrap {
  position: relative;
  display: flex;
  align-items: center;
  width: 100%;
}

.cb-auth-password-wrap input {
  padding-right: 42px;
}

.cb-auth-eye-btn {
  position: absolute;
  right: 2px;
  top: 2px;
  bottom: 2px;
  width: 36px;
  border: none;
  border-left: 2px solid #1e293b;
  border-radius: 0;
  background-color: transparent;
  color: #1e293b;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 0;
}

.cb-auth-eye-btn:hover {
  background-color: #e2e8f0;
}

.cb-auth-submit-wrap,
.cb-auth-google-wrap {
  display: flex;
  width: 100%;
  box-sizing: border-box;
}

.cb-auth-submit-wrap .cb-boton,
.cb-auth-google-wrap .cb-boton {
  width: 100% !important;
}

.cb-auth-google-content {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
}

.cb-auth-separador {
  display: flex;
  align-items: center;
  gap: 10px;
  color: #475569;
  font-size: 12px;
  font-weight: bold;
  text-transform: uppercase;
  width: 100%;
}

.cb-auth-separador::before,
.cb-auth-separador::after {
  content: '';
  flex: 1;
  height: 2px;
  background-color: currentColor;
  opacity: 0.45;
}

.cb-auth-mensaje {
  min-height: 18px;
  font-size: 13px;
  font-weight: bold;
  text-align: center;
  word-break: break-word;
}

.cb-auth-mensaje.error {
  color: #dc2626;
}

.cb-auth-mensaje.ok {
  color: #15803d;
}
`;

const CLAVE_REGISTRO_PENDIENTE = 'cb_auth_registro_pendiente';

const SVG_GOOGLE_RETRO = /*html*/`
<svg width="18" height="18" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" style="shape-rendering: crispEdges;">
  <rect x="0.5" y="0.5" width="15" height="15" fill="#ffffff" stroke="#1e293b" stroke-width="1"/>
  <rect x="4" y="3" width="8" height="2" fill="#ea4335"/>
  <rect x="3" y="4" width="2" height="4" fill="#ea4335"/>
  <rect x="3" y="8" width="2" height="4" fill="#fbbc05"/>
  <rect x="4" y="11" width="8" height="2" fill="#34a853"/>
  <rect x="10" y="7" width="3" height="5" fill="#4285f4"/>
  <rect x="8" y="7" width="5" height="2" fill="#4285f4"/>
</svg>
`;

const SVG_OJO_ABIERTO = /*html*/`
<svg width="18" height="18" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
  <path d="M2 12L6 6H18L22 12L18 18H6L2 12Z" stroke="currentColor" stroke-width="2" stroke-linejoin="miter"/>
  <rect x="10" y="10" width="4" height="4" fill="currentColor"/>
</svg>
`;

const SVG_OJO_CERRADO = /*html*/`
<svg width="18" height="18" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
  <path d="M2 12L6 6H18L22 12L18 18H6L2 12Z" stroke="currentColor" stroke-width="2" stroke-linejoin="miter"/>
  <rect x="10" y="10" width="4" height="4" fill="currentColor"/>
  <line x1="3" y1="3" x2="21" y2="21" stroke="currentColor" stroke-width="2.2" stroke-linecap="square"/>
</svg>
`;

function asegurarEstilosAuth() {
  if (typeof document === 'undefined') return;
  if (document.querySelector('style[data-cb-auth]')) return;

  const style = document.createElement('style');
  style.setAttribute('data-cb-auth', 'true');
  style.textContent = estilosAuth;
  document.head.appendChild(style);
}

function traducirErrorAuth(error) {
  const code = error?.code || '';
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
  return mapa[code] || error?.message || 'Ocurrió un error al autenticar.';
}

function resolverRuta(destino) {
  if (!destino || typeof destino !== 'string') return null;
  const limpio = destino.trim();
  if (!limpio) return null;

  try {
    return new URL(limpio, window.location.href).href;
  } catch {
    return limpio;
  }
}

function crearCampoDinamico(def, { colorEtiqueta, fondoInput, colorInput, bordeInput }) {
  const {
    nombre,
    etiqueta = nombre,
    tipo = 'text',
    placeholder = '',
    requerido = false,
    valorInicial = '',
    opciones = [],
    min,
    max,
    step,
    atributos = {},
  } = def;

  const wrapper = document.createElement('div');
  wrapper.className = tipo === 'checkbox'
    ? 'cb-auth-campo cb-auth-campo-check'
    : 'cb-auth-campo';

  const label = document.createElement('label');
  label.textContent = etiqueta;
  label.style.color = colorEtiqueta;

  let control;

  if (tipo === 'select') {
    control = document.createElement('select');
    const optVacia = document.createElement('option');
    optVacia.value = '';
    optVacia.textContent = placeholder || 'Selecciona una opción';
    control.appendChild(optVacia);

    opciones.forEach((opt) => {
      const optionEl = document.createElement('option');
      if (typeof opt === 'object' && opt !== null) {
        optionEl.value = opt.valor ?? opt.value ?? '';
        optionEl.textContent = opt.etiqueta ?? opt.label ?? optionEl.value;
      } else {
        optionEl.value = String(opt);
        optionEl.textContent = String(opt);
      }
      control.appendChild(optionEl);
    });
    if (valorInicial !== '') control.value = String(valorInicial);
  } else if (tipo === 'textarea') {
    control = document.createElement('textarea');
    control.placeholder = placeholder;
    if (valorInicial !== '') control.value = String(valorInicial);
  } else {
    control = document.createElement('input');
    control.type = tipo;
    if (tipo === 'checkbox') {
      control.checked = Boolean(valorInicial);
    } else {
      control.placeholder = placeholder;
      if (valorInicial !== '') control.value = String(valorInicial);
    }
    if (min !== undefined) control.min = String(min);
    if (max !== undefined) control.max = String(max);
    if (step !== undefined) control.step = String(step);
  }

  control.name = nombre;
  control.required = Boolean(requerido);

  if (tipo !== 'checkbox') {
    Object.assign(control.style, {
      backgroundColor: fondoInput,
      color: colorInput,
      borderColor: bordeInput,
    });
  }

  Object.entries(atributos).forEach(([k, v]) => {
    control.setAttribute(k, String(v));
  });

  if (tipo === 'checkbox') {
    wrapper.append(control, label);
  } else {
    wrapper.append(label, control);
  }

  return {
    wrapper,
    control,
    def: { nombre, etiqueta, tipo, requerido },
    leerValor: () => {
      if (tipo === 'checkbox') return control.checked;
      if (tipo === 'number') {
        return control.value === '' ? null : Number(control.value);
      }
      return control.value.trim();
    },
  };
}

/**
 * Pantalla completa de autenticación para CodeBricks (sin Firestore).
 *
 * @param {Object} opciones
 * @param {HTMLElement} [opciones.contenedor=document.body]
 * @param {Object} opciones.firebase - Objeto devuelto por initFirebase() ({ app, auth }).
 * @param {string} [opciones.titulo='Acceso CodeBricks']
 * @param {Array<'correo'|'google'>} [opciones.metodos=['correo', 'google']]
 * @param {Array<'ingresar'|'registrarse'>} [opciones.acciones=['ingresar', 'registrarse']]
 * @param {Array<Object>} [opciones.camposRegistro=[]] - Campos extra a pedir al registrarse con correo.
 * @param {string|null} [opciones.redirigirA='dashboard.html'] - Ruta relativa o absoluta.
 * @param {Object} [opciones.estilos={}] - Personalización de colores, bordes y tamaños.
 * @param {(usuario: any, modo: 'ingresar'|'registrarse'|'google', datosRegistro: Object|null) => void|Promise<void>} [opciones.alAutenticar]
 */
export async function Auth({
  contenedor = typeof document !== 'undefined' ? document.body : null,
  firebase,
  titulo = 'Acceso CodeBricks',
  metodos = ['correo', 'google'],
  acciones = ['ingresar', 'registrarse'],
  camposRegistro = [],
  redirigirA = 'dashboard.html',
  estilos = {},
  alAutenticar = null,
} = {}) {
  if (!contenedor || !firebase?.auth) {
    console.warn('Auth(): se requiere un contenedor y firebase.auth (desde initFirebase).');
    return;
  }

  asegurarEstilosAuth();

  const {
    fondoPantalla = 'oklch(0.955 0.025 85)',
    anchoMaximo = '420px',
    colorTitulo = '#1e293b',
    tamanioTitulo = '26px',
    fondo = '#fffdf7',
    borde = '#1e293b',
    anchoBorde = '3px',
    estiloBorde = 'solid',
    relleno = '24px',
    radio = '0px',
    fondoToggle = '#e2e8f0',
    colorToggle = '#1e293b',
    fondoToggleActivo = '#1e293b',
    colorToggleActivo = '#ffffff',
    bordeToggle = '#1e293b',
    colorEtiqueta = '#1e293b',
    fondoInput = '#ffffff',
    colorInput = '#0f172a',
    bordeInput = '#1e293b',
    colorSeparador = '#475569',
    colorBoton = '#1e293b',
    colorTextoBoton = '#ffffff',
    bordeBoton = '#0f172a',
    colorBotonGoogle = '#ffffff',
    colorTextoBotonGoogle = '#1e293b',
    bordeBotonGoogle = '#1e293b',
    altoBotones = 42,
  } = estilos;

  const {
    signInWithEmailAndPassword,
    createUserWithEmailAndPassword,
    signInWithPopup,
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
    const h1 = document.createElement('h1');
    h1.className = 'cb-auth-titulo';
    h1.innerHTML = titulo;
    h1.style.color = colorTitulo;
    h1.style.fontSize = tamanioTitulo;
    wrapper.appendChild(h1);
  }

  const card = document.createElement('div');
  card.className = 'cb-auth-card';
  Object.assign(card.style, {
    backgroundColor: fondo,
    border: `${anchoBorde} ${estiloBorde} ${borde}`,
    padding: relleno,
    borderRadius: radio,
  });

  const toggleDiv = document.createElement('div');
  toggleDiv.className = 'cb-auth-toggle';
  Object.assign(toggleDiv.style, {
    backgroundColor: fondoToggle,
    borderColor: bordeToggle,
  });
  toggleDiv.style.setProperty('--cb-auth-toggle-activo-bg', fondoToggleActivo);
  toggleDiv.style.setProperty('--cb-auth-toggle-activo-color', colorToggleActivo);

  const botonesToggle = new Map();
  let btnSubmitApi = null;
  let extrasWrap = null;
  const camposExtrasApi = [];

  const sincronizarModo = () => {
    const esRegistro = modoActual === 'registrarse';
    botonesToggle.forEach((btn, modo) => {
      const activo = modo === modoActual;
      btn.classList.toggle('activo', activo);
      btn.style.color = activo ? colorToggleActivo : colorToggle;
    });
    if (btnSubmitApi) {
      btnSubmitApi.establecerTexto(esRegistro ? 'Registrarse' : 'Ingresar');
    }
    if (extrasWrap) {
      extrasWrap.classList.toggle('oculto', !esRegistro);
      camposExtrasApi.forEach(({ control, def }) => {
        control.required = esRegistro && Boolean(def.requerido);
      });
    }
  };

  accionesFinales.forEach((accion) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'cb-auth-toggle-btn';
    btn.textContent = accion === 'registrarse' ? 'Registrarse' : 'Ingresar';
    btn.addEventListener('click', () => {
      modoActual = accion;
      limpiarMensaje();
      sincronizarModo();
    });
    toggleDiv.appendChild(btn);
    botonesToggle.set(accion, btn);
  });

  if (accionesFinales.length > 1) {
    card.appendChild(toggleDiv);
  }

  const mensajeEl = document.createElement('div');
  mensajeEl.className = 'cb-auth-mensaje';

  const setMensaje = (texto, tipo = '') => {
    mensajeEl.textContent = texto;
    mensajeEl.className = `cb-auth-mensaje ${tipo}`.trim();
  };
  const limpiarMensaje = () => setMensaje('', '');

  const finalizarIngreso = async (cred, metodo, textoOk, datosRegistro = null) => {
    if (datosRegistro && typeof window !== 'undefined' && window.sessionStorage) {
      try {
        window.sessionStorage.setItem(
          CLAVE_REGISTRO_PENDIENTE,
          JSON.stringify({ uid: cred.user.uid, ...datosRegistro })
        );
      } catch {
        // Evita errores si sessionStorage no está disponible
      }
    }

    setMensaje(textoOk, 'ok');

    if (typeof alAutenticar === 'function') {
      await alAutenticar(cred.user, metodo, datosRegistro);
    }

    const urlDestino = resolverRuta(redirigirA);
    if (urlDestino) {
      window.location.href = urlDestino;
    }
  };

  if (tieneCorreo) {
    const form = document.createElement('form');
    form.className = 'cb-auth-form';

    if (Array.isArray(camposRegistro) && camposRegistro.length > 0) {
      extrasWrap = document.createElement('div');
      extrasWrap.className = 'cb-auth-extras';

      camposRegistro.forEach((def) => {
        if (!def || !def.nombre) return;
        const campoApi = crearCampoDinamico(def, {
          colorEtiqueta,
          fondoInput,
          colorInput,
          bordeInput,
        });
        camposExtrasApi.push(campoApi);
        extrasWrap.appendChild(campoApi.wrapper);
      });

      form.appendChild(extrasWrap);
    }

    const campoCorreo = document.createElement('div');
    campoCorreo.className = 'cb-auth-campo';
    const labelCorreo = document.createElement('label');
    labelCorreo.textContent = 'Correo electrónico';
    labelCorreo.style.color = colorEtiqueta;
    const inputCorreo = document.createElement('input');
    inputCorreo.type = 'email';
    inputCorreo.required = true;
    inputCorreo.placeholder = 'alumno@ejemplo.com';
    Object.assign(inputCorreo.style, {
      backgroundColor: fondoInput,
      color: colorInput,
      borderColor: bordeInput,
    });
    campoCorreo.append(labelCorreo, inputCorreo);

    const campoPass = document.createElement('div');
    campoPass.className = 'cb-auth-campo';
    const labelPass = document.createElement('label');
    labelPass.textContent = 'Contraseña';
    labelPass.style.color = colorEtiqueta;

    const passwordWrap = document.createElement('div');
    passwordWrap.className = 'cb-auth-password-wrap';

    const inputPassword = document.createElement('input');
    inputPassword.type = 'password';
    inputPassword.required = true;
    inputPassword.placeholder = '••••••••';
    Object.assign(inputPassword.style, {
      backgroundColor: fondoInput,
      color: colorInput,
      borderColor: bordeInput,
    });

    const btnOjo = document.createElement('button');
    btnOjo.type = 'button';
    btnOjo.className = 'cb-auth-eye-btn';
    btnOjo.title = 'Mostrar contraseña';
    btnOjo.setAttribute('aria-label', 'Mostrar contraseña');
    btnOjo.style.borderLeftColor = bordeInput;
    btnOjo.style.color = colorInput;
    btnOjo.innerHTML = SVG_OJO_ABIERTO;

    btnOjo.addEventListener('click', () => {
      const estaOculta = inputPassword.type === 'password';
      inputPassword.type = estaOculta ? 'text' : 'password';
      btnOjo.innerHTML = estaOculta ? SVG_OJO_CERRADO : SVG_OJO_ABIERTO;
      const textoAccion = estaOculta ? 'Ocultar contraseña' : 'Mostrar contraseña';
      btnOjo.title = textoAccion;
      btnOjo.setAttribute('aria-label', textoAccion);
    });

    passwordWrap.append(inputPassword, btnOjo);
    campoPass.append(labelPass, passwordWrap);

    const submitWrap = document.createElement('div');
    submitWrap.className = 'cb-auth-submit-wrap';

    const recolectarDatosRegistro = () => {
      const datos = {};
      for (const item of camposExtrasApi) {
        const valor = item.leerValor();
        const vacio =
          valor === '' ||
          valor === null ||
          (item.def.tipo === 'checkbox' && valor === false);

        if (item.def.requerido && vacio) {
          return { error: `Completa el campo: ${item.def.etiqueta}.` };
        }
        datos[item.def.nombre] = valor;
      }
      return { datos };
    };

    const ejecutarCorreo = async () => {
      limpiarMensaje();
      const esRegistro = modoActual === 'registrarse';
      const correo = inputCorreo.value.trim();
      const password = inputPassword.value;

      let datosRegistro = null;
      if (esRegistro && camposExtrasApi.length > 0) {
        const res = recolectarDatosRegistro();
        if (res.error) {
          setMensaje(res.error, 'error');
          return;
        }
        datosRegistro = res.datos;
      }

      if (!correo || !password) {
        setMensaje('Completa correo y contraseña.', 'error');
        return;
      }

      btnSubmitApi.deshabilitar();
      try {
        const cred = esRegistro
          ? await createUserWithEmailAndPassword(firebase.auth, correo, password)
          : await signInWithEmailAndPassword(firebase.auth, correo, password);

        await finalizarIngreso(
          cred,
          modoActual,
          esRegistro ? 'Cuenta creada.' : 'Sesión iniciada.',
          datosRegistro
        );
      } catch (err) {
        setMensaje(traducirErrorAuth(err), 'error');
      } finally {
        btnSubmitApi.habilitar();
      }
    };

    btnSubmitApi = Boton(submitWrap, {
      texto: modoActual === 'registrarse' ? 'Registrarse' : 'Ingresar',
      color: colorBoton,
      colorTexto: colorTextoBoton,
      borde: bordeBoton,
      ancho: '100%',
      alto: altoBotones,
      accion: ejecutarCorreo,
    });

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      ejecutarCorreo();
    });

    form.append(campoCorreo, campoPass, submitWrap);
    card.appendChild(form);
  }

  if (tieneCorreo && tieneGoogle) {
    const sep = document.createElement('div');
    sep.className = 'cb-auth-separador';
    sep.style.color = colorSeparador;
    sep.textContent = 'o';
    card.appendChild(sep);
  }

  if (tieneGoogle) {
    const googleWrap = document.createElement('div');
    googleWrap.className = 'cb-auth-google-wrap';

    Boton(googleWrap, {
      texto: `<span class="cb-auth-google-content">${SVG_GOOGLE_RETRO}<span>Iniciar sesión con Google</span></span>`,
      color: colorBotonGoogle,
      colorTexto: colorTextoBotonGoogle,
      borde: bordeBotonGoogle,
      ancho: '100%',
      alto: altoBotones,
      accion: async (_ev, btnApi) => {
        limpiarMensaje();
        btnApi.deshabilitar();
        try {
          const provider = new GoogleAuthProvider();
          const cred = await signInWithPopup(firebase.auth, provider);
          await finalizarIngreso(cred, 'google', 'Sesión iniciada con Google.', null);
        } catch (err) {
          setMensaje(traducirErrorAuth(err), 'error');
        } finally {
          btnApi.habilitar();
        }
      },
    });

    card.appendChild(googleWrap);
  }

  card.appendChild(mensajeEl);
  wrapper.appendChild(card);
  overlay.appendChild(wrapper);
  contenedor.appendChild(overlay);

  sincronizarModo();

  return {
    elemento: overlay,
    destruir: () => overlay.remove(),
  };
}