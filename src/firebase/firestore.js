import { obtenerFirebase } from './initFirebase.js';

export function normalizarIdDoc(texto = '') {
  return String(texto)
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/\s+/g, '')
    .toLowerCase()
    .trim();
}

function aplanarMap(obj, prefijo = '') {
  const resultado = {};
  for (const [k, v] of Object.entries(obj)) {
    const ruta = prefijo ? `${prefijo}.${k}` : k;
    if (v !== null && typeof v === 'object' && !Array.isArray(v)) {
      Object.assign(resultado, aplanarMap(v, ruta));
    } else {
      resultado[ruta] = v;
    }
  }
  return resultado;
}

export async function comparar({
  firebase = null,
  coleccion,
  campo,
  valor = undefined,
} = {}) {
  const fb = obtenerFirebase(firebase);
  if (!fb?.db || !coleccion || !campo) {
    console.warn('comparar(): se requieren firebase.db, coleccion y campo.');
    return false;
  }

  try {
    const { collection, getDocs, query, where, limit } = await import('firebase/firestore');
    const colRef = collection(fb.db, coleccion);

    const esPrimitivo =
      valor !== undefined &&
      (valor === null || ['string', 'number', 'boolean'].includes(typeof valor));

    if (esPrimitivo) {
      const snapEq = await getDocs(query(colRef, where(campo, '==', valor), limit(1)));
      if (!snapEq.empty) return true;

      if (valor !== null) {
        const snapArr = await getDocs(query(colRef, where(campo, 'array-contains', valor), limit(1)));
        return !snapArr.empty;
      }
      return false;
    }

    const snap = await getDocs(colRef);
    if (snap.empty) return false;

    const conValor = valor !== undefined;
    for (const d of snap.docs) {
      const data = d.data();
      if (!Object.prototype.hasOwnProperty.call(data, campo)) continue;
      if (!conValor) return true;

      const actual = data[campo];
      if (actual === valor) return true;
      if (Array.isArray(actual) && actual.includes(valor)) return true;
      if (typeof actual === 'object' && actual !== null && typeof valor === 'object' && valor !== null) {
        if (JSON.stringify(actual) === JSON.stringify(valor)) return true;
      }
    }

    return false;
  } catch (error) {
    console.error('comparar(): error al consultar Firestore', error);
    return false;
  }
}

export async function obtener({
  firebase = null,
  coleccion,
  documento = '',
  filtros = [],
  ordenarPor = null,
  limite = null,
} = {}) {
  const fb = obtenerFirebase(firebase);
  if (!fb?.db || !coleccion) {
    return { ok: false, error: 'Falta firebase.db o coleccion.' };
  }

  try {
    const { doc, collection, getDoc, getDocs, query, where, orderBy, limit } =
      await import('firebase/firestore');

    if (documento) {
      const snap = await getDoc(doc(fb.db, coleccion, documento));
      if (!snap.exists()) return { ok: true, existe: false, id: documento, datos: null };
      return { ok: true, existe: true, id: snap.id, datos: snap.data() };
    }

    const constraints = [];
    if (Array.isArray(filtros)) {
      for (const f of filtros) {
        if (Array.isArray(f) && f.length === 3) constraints.push(where(f[0], f[1], f[2]));
      }
    }
    if (Array.isArray(ordenarPor) && ordenarPor[0]) {
      constraints.push(orderBy(ordenarPor[0], ordenarPor[1] || 'asc'));
    }
    if (typeof limite === 'number' && limite > 0) {
      constraints.push(limit(limite));
    }

    const refCol = collection(fb.db, coleccion);
    const q = constraints.length > 0 ? query(refCol, ...constraints) : refCol;
    const snap = await getDocs(q);
    return { ok: true, datos: snap.docs.map((d) => ({ id: d.id, ...d.data() })) };
  } catch (error) {
    console.error('obtener(): error al leer en Firestore', error);
    return { ok: false, error };
  }
}

export async function escuchar({
  firebase = null,
  coleccion,
  documento = '',
  filtros = [],
  alCambiar = null,
  alError = null,
} = {}) {
  const fb = obtenerFirebase(firebase);
  if (!fb?.db || !coleccion || typeof alCambiar !== 'function') {
    console.warn('escuchar(): se requieren firebase.db, coleccion y alCambiar.');
    return () => {};
  }

  try {
    const { doc, collection, query, where, onSnapshot } = await import('firebase/firestore');

    if (documento) {
      return onSnapshot(
        doc(fb.db, coleccion, documento),
        (snap) => alCambiar(snap.exists() ? { id: snap.id, ...snap.data() } : null),
        (err) => (typeof alError === 'function' ? alError(err) : console.error('escuchar():', err))
      );
    }

    const constraints = [];
    if (Array.isArray(filtros)) {
      for (const f of filtros) {
        if (Array.isArray(f) && f.length === 3) constraints.push(where(f[0], f[1], f[2]));
      }
    }

    const refCol = collection(fb.db, coleccion);
    const q = constraints.length > 0 ? query(refCol, ...constraints) : refCol;

    return onSnapshot(
      q,
      (snap) => alCambiar(snap.docs.map((d) => ({ id: d.id, ...d.data() }))),
      (err) => (typeof alError === 'function' ? alError(err) : console.error('escuchar():', err))
    );
  } catch (error) {
    console.error('escuchar(): error al iniciar escucha', error);
    return () => {};
  }
}

export async function crear({
  firebase = null,
  coleccion,
  documento = '',
  campo = '',
  valor = null,
  agregarFecha = false,
} = {}) {
  const fb = obtenerFirebase(firebase);
  if (!fb?.db || !coleccion) {
    return { ok: false, error: 'Falta firebase.db o coleccion.' };
  }

  try {
    const { doc, setDoc, serverTimestamp } = await import('firebase/firestore');
    const idDoc = documento || '_meta';
    const ref = doc(fb.db, coleccion, idDoc);
    const extraFecha = agregarFecha ? { actualizadoEn: serverTimestamp() } : {};

    if (campo) {
      if (valor && typeof valor === 'object' && !Array.isArray(valor)) {
        await setDoc(ref, { [campo]: valor, ...extraFecha }, { merge: true });
      } else if (campo.includes('.')) {
        await setDoc(ref, { ...aplanarMap({ [campo]: valor }), ...extraFecha }, { merge: true });
      } else {
        await setDoc(ref, { [campo]: valor, ...extraFecha }, { merge: true });
      }
    } else if (valor && typeof valor === 'object') {
      await setDoc(ref, { ...valor, ...extraFecha }, { merge: true });
    } else {
      await setDoc(ref, { creado: true, ...extraFecha }, { merge: true });
    }

    return { ok: true, id: idDoc };
  } catch (error) {
    console.error('crear(): error al crear en Firestore', error);
    return { ok: false, error };
  }
}

export async function editar({
  firebase = null,
  coleccion,
  documento = '',
  campo = '',
  valor = undefined,
  operacion = '',
  nuevaColeccion = '',
  nuevoDocumento = '',
  nuevoNombreCampo = '',
} = {}) {
  const fb = obtenerFirebase(firebase);
  if (!fb?.db || !coleccion) {
    return { ok: false, error: 'Falta firebase.db o coleccion.' };
  }

  try {
    const {
      doc, collection, getDoc, getDocs, setDoc, updateDoc, deleteDoc,
      deleteField, arrayUnion, arrayRemove, increment, serverTimestamp,
    } = await import('firebase/firestore');

    if (nuevaColeccion && !documento) {
      const snap = await getDocs(collection(fb.db, coleccion));
      if (snap.empty) return { ok: false, error: 'La colección está vacía o no existe.' };
      await Promise.all(
        snap.docs.map(async (d) => {
          await setDoc(doc(fb.db, nuevaColeccion, d.id), d.data());
          await deleteDoc(d.ref);
        })
      );
      return { ok: true, movidos: snap.size };
    }

    if (!documento) return { ok: false, error: 'Falta documento para editar.' };
    const ref = doc(fb.db, coleccion, documento);

    if (nuevoDocumento) {
      const snap = await getDoc(ref);
      if (!snap.exists()) return { ok: false, error: 'Documento no encontrado.' };
      await setDoc(doc(fb.db, nuevaColeccion || coleccion, nuevoDocumento), snap.data());
      await deleteDoc(ref);
      return { ok: true, id: nuevoDocumento };
    }

    if (operacion === 'agregarArray' && campo && valor !== undefined) {
      await updateDoc(ref, { [campo]: arrayUnion(...(Array.isArray(valor) ? valor : [valor])) });
      return { ok: true };
    }
    if (operacion === 'quitarArray' && campo && valor !== undefined) {
      await updateDoc(ref, { [campo]: arrayRemove(...(Array.isArray(valor) ? valor : [valor])) });
      return { ok: true };
    }
    if (operacion === 'agregarMap' && campo && valor && typeof valor === 'object' && !Array.isArray(valor)) {
      await updateDoc(ref, aplanarMap(valor, campo));
      return { ok: true };
    }
    if (operacion === 'incrementar' && campo && typeof valor === 'number') {
      await updateDoc(ref, { [campo]: increment(valor) });
      return { ok: true };
    }
    if (operacion === 'fechaServidor' && campo) {
      await updateDoc(ref, { [campo]: serverTimestamp() });
      return { ok: true };
    }
    if (campo && nuevoNombreCampo) {
      const snap = await getDoc(ref);
      if (!snap.exists()) return { ok: false, error: 'Documento no encontrado.' };
      const data = snap.data();
      if (!Object.prototype.hasOwnProperty.call(data, campo)) {
        return { ok: false, error: `El campo "${campo}" no existe.` };
      }
      await updateDoc(ref, { [nuevoNombreCampo]: data[campo], [campo]: deleteField() });
      return { ok: true };
    }
    if (campo && valor !== undefined) {
      await updateDoc(ref, { [campo]: valor });
      return { ok: true };
    }
    if (!campo && valor && typeof valor === 'object') {
      await updateDoc(ref, valor);
      return { ok: true };
    }

    return { ok: false, error: 'Nada para actualizar.' };
  } catch (error) {
    console.error('editar(): error al editar en Firestore', error);
    return { ok: false, error };
  }
}

export async function eliminar({
  firebase = null,
  coleccion,
  documento = '',
  campo = '',
} = {}) {
  const fb = obtenerFirebase(firebase);
  if (!fb?.db || !coleccion) {
    return { ok: false, error: 'Falta firebase.db o coleccion.' };
  }

  try {
    const { doc, collection, getDocs, deleteDoc, updateDoc, deleteField } =
      await import('firebase/firestore');

    if (documento && campo) {
      await updateDoc(doc(fb.db, coleccion, documento), { [campo]: deleteField() });
      return { ok: true };
    }
    if (documento) {
      await deleteDoc(doc(fb.db, coleccion, documento));
      return { ok: true };
    }

    const snap = await getDocs(collection(fb.db, coleccion));
    await Promise.all(snap.docs.map((d) => deleteDoc(d.ref)));
    return { ok: true, eliminados: snap.size };
  } catch (error) {
    console.error('eliminar(): error al eliminar en Firestore', error);
    return { ok: false, error };
  }
}