import { obtenerFirebase } from './initFirebase.js';

export async function cerrarSesion({
  firebase = null,
  redirigirA = 'index.html',
  limpiarStorage = true,
  alCerrar = null,
} = {}) {
  const fb = obtenerFirebase(firebase);
  if (!fb?.auth) {
    console.warn('cerrarSesion(): se requiere firebase.auth (desde initFirebase).');
    return { ok: false, error: 'Falta firebase.auth' };
  }

  try {
    const { signOut } = await import('firebase/auth');
    await signOut(fb.auth);

    if (limpiarStorage && typeof window !== 'undefined' && window.sessionStorage) {
      window.sessionStorage.removeItem('cb_auth_registro_pendiente');
    }

    if (typeof alCerrar === 'function') {
      await alCerrar();
    }

    if (redirigirA && typeof window !== 'undefined') {
      window.location.href = new URL(redirigirA, window.location.href).href;
    }

    return { ok: true };
  } catch (error) {
    console.error('cerrarSesion(): error al cerrar sesión', error);
    return { ok: false, error };
  }
}