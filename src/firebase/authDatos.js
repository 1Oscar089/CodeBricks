import { obtenerFirebase } from './initFirebase.js';

export function authCorreo(firebase) {
  return obtenerFirebase(firebase)?.auth?.currentUser?.email || '';
}

export function authNombre(firebase) {
  const user = obtenerFirebase(firebase)?.auth?.currentUser;
  if (!user) return '';
  if (user.displayName) return user.displayName;
  try {
    const raw = window.sessionStorage.getItem('cb_auth_registro_pendiente');
    if (raw) {
      const datos = JSON.parse(raw);
      if (datos?.uid === user.uid && datos?.nombre) return datos.nombre;
    }
  } catch { /* sin sessionStorage */ }
  return '';
}

export function authFoto(firebase) {
  return obtenerFirebase(firebase)?.auth?.currentUser?.photoURL || '';
}