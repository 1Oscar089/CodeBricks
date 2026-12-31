/**
 * Normaliza una ruta tipo POSIX (soporta /, ~, ., ..).
 */
export function resolverRuta(rutaActual = '/', destino = '') {
  const raw = String(destino || '').trim();
  if (!raw || raw === '~') return '/';

  const base = raw.startsWith('/') ? '' : (rutaActual === '/' ? '' : rutaActual);
  const partes = `${base}/${raw.replace(/^~\/?/, '')}`.split('/');
  const pila = [];

  for (const parte of partes) {
    if (!parte || parte === '.') continue;
    if (parte === '..') pila.pop();
    else pila.push(parte);
  }

  return pila.length === 0 ? '/' : `/${pila.join('/')}`;
}

/**
 * Analiza una ruta de la máquina virtual de Firestore:
 * - '/' -> { tipo: 'raiz', coleccion: '', documento: '' }
 * - '/usuarios' -> { tipo: 'coleccion', coleccion: 'usuarios', documento: '' }
 * - '/usuarios/juan.json' -> { tipo: 'documento', coleccion: 'usuarios', documento: 'juan', archivo: 'juan.json' }
 */
export function analizarRutaFirestore(rutaAbsoluta = '/') {
  const limpia = resolverRuta('/', rutaAbsoluta);
  if (limpia === '/') {
    return { tipo: 'raiz', ruta: '/', coleccion: '', documento: '', archivo: '' };
  }

  const partes = limpia.slice(1).split('/');
  if (partes.length === 1) {
    const seg = partes[0];
    if (seg.endsWith('.json')) {
      return { tipo: 'invalida', ruta: limpia, error: 'No puedes crear archivos .json en la raíz /. Entra a una colección primero.' };
    }
    return { tipo: 'coleccion', ruta: `/${seg}`, coleccion: seg, documento: '', archivo: '' };
  }

  if (partes.length === 2) {
    const [coleccion, archivo] = partes;
    const documento = archivo.endsWith('.json') ? archivo.slice(0, -5) : archivo;
    return {
      tipo: 'documento',
      ruta: `/${coleccion}/${documento}.json`,
      coleccion,
      documento,
      archivo: `${documento}.json`,
    };
  }

  return {
    tipo: 'invalida',
    ruta: limpia,
    error: `Ruta no soportada: "${limpia}". Usa /coleccion o /coleccion/documento.json.`,
  };
}