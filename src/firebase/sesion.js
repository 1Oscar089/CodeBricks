import { obtenerFirebase } from './initFirebase.js';

const CLAVE_SESION = 'cb_sesion';
let sesionActual = obtenerSesionLocal();

export function guardarSesionLocal({ nombre = '', correo = '', rol = '' } = {}) {
  sesionActual = { nombre, correo, rol };
  try {
    localStorage.setItem(CLAVE_SESION, JSON.stringify(sesionActual));
  } catch { /* ignorar */ }
}

export function obtenerSesionLocal() {
  try {
    const raw = localStorage.getItem(CLAVE_SESION);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function obtenerSesionActual() {
  return sesionActual || obtenerSesionLocal();
}

export function limpiarSesionLocal() {
  sesionActual = null;
  try {
    localStorage.removeItem(CLAVE_SESION);
  } catch { /* ignorar */ }
}

export async function sesion({
  firebase = null,
  rolPorDefecto = '',
  obtenerRol = null,
  alCambiar = null,
} = {}) {
  const fb = obtenerFirebase(firebase);
  if (!fb?.auth) return null;
  const { onAuthStateChanged } = await import('firebase/auth');

  return onAuthStateChanged(fb.auth, async (user) => {
    if (!user) {
      limpiarSesionLocal();
      if (typeof alCambiar === 'function') await alCambiar(null, null);
      return;
    }

    const nombre = user.displayName || '';
    const correo = user.email || '';
    const rol = typeof obtenerRol === 'function'
      ? (await obtenerRol(user)) ?? rolPorDefecto
      : rolPorDefecto;

    const datos = { nombre, correo, rol };
    guardarSesionLocal(datos);
    if (typeof alCambiar === 'function') await alCambiar(user, datos);
  });
}