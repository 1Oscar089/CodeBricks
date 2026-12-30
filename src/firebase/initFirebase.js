import { initializeApp, getApps, getApp } from 'firebase/app';

/**
 * Construye el objeto de configuración de Firebase a partir de una lista posicional
 * o de las variables de entorno en `.env.local` (Vite: import.meta.env).
 *
 * Orden de la lista:
 * [apiKey, authDomain, projectId, storageBucket, messagingSenderId, appId, measurementId?]
 */
function normalizarConfig(configLista) {
  if (Array.isArray(configLista) && configLista.length >= 6) {
    const [
      apiKey,
      authDomain,
      projectId,
      storageBucket,
      messagingSenderId,
      appId,
      measurementId,
    ] = configLista;

    return {
      apiKey,
      authDomain,
      projectId,
      storageBucket,
      messagingSenderId,
      appId,
      ...(measurementId ? { measurementId } : {}),
    };
  }

  const env = typeof import.meta !== 'undefined' && import.meta.env ? import.meta.env : {};
  return {
    apiKey: env.VITE_FIREBASE_API_KEY,
    authDomain: env.VITE_FIREBASE_AUTH_DOMAIN,
    projectId: env.VITE_FIREBASE_PROJECT_ID,
    storageBucket: env.VITE_FIREBASE_STORAGE_BUCKET,
    messagingSenderId: env.VITE_FIREBASE_MESSAGING_SENDER_ID,
    appId: env.VITE_FIREBASE_APP_ID,
    ...(env.VITE_FIREBASE_MEASUREMENT_ID
      ? { measurementId: env.VITE_FIREBASE_MEASUREMENT_ID }
      : {}),
  };
}

/**
 * Inicializa Firebase de forma modular y devuelve solo las herramientas solicitadas.
 *
 * @param {string[]} [configLista] - Lista posicional con los valores del SDK. Si se omite, lee `.env.local`.
 * @param {Array<'auth'|'firestore'|'storage'|'analytics'>} [herramientas=[]] - Herramientas a inicializar.
 * @returns {Promise<{ app: import('firebase/app').FirebaseApp, auth?: any, db?: any, storage?: any, analytics?: any }>}
 */
export async function initFirebase(configLista = null, herramientas = []) {
  const firebaseConfig = normalizarConfig(configLista);

  if (!firebaseConfig.apiKey || !firebaseConfig.projectId) {
    throw new Error(
      'initFirebase(): faltan credenciales de Firebase (apiKey o projectId). Revisa tu .env.local o la lista de configuración.'
    );
  }

  const app = getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);
  const resultado = { app };

  const lista = Array.isArray(herramientas)
    ? herramientas.map((h) => String(h).toLowerCase().trim())
    : [];

  for (const herramienta of lista) {
    if (herramienta === 'auth') {
      const { getAuth } = await import('firebase/auth');
      resultado.auth = getAuth(app);
    } else if (herramienta === 'firestore' || herramienta === 'db') {
      const { getFirestore } = await import('firebase/firestore');
      resultado.db = getFirestore(app);
    } else if (herramienta === 'storage') {
      const { getStorage } = await import('firebase/storage');
      resultado.storage = getStorage(app);
    } else if (herramienta === 'analytics') {
      const { getAnalytics, isSupported } = await import('firebase/analytics');
      if (await isSupported()) {
        resultado.analytics = getAnalytics(app);
      }
    } else {
      console.warn(`initFirebase(): herramienta desconocida "${herramienta}".`);
    }
  }

  return resultado;
}