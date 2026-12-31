/**
 * Extrae todo lo que está antes del '@' en el correo electrónico.
 */
export function extraerNIE(correo = '') {
  if (!correo || typeof correo !== 'string') return '';
  return correo.split('@')[0].trim();
}

/**
 * Condición: Es estudiante si lo que está antes del '@' son SOLO números.
 */
export function condicionEstudiante({ correo = '' } = {}) {
  const prefijo = extraerNIE(correo);
  return prefijo.length > 0 && /^\d+$/.test(prefijo);
}

/**
 * Condición: Es docente si lo que está antes del '@' NO son solo números.
 */
export function condicionDocente({ correo = '' } = {}) {
  const prefijo = extraerNIE(correo);
  return prefijo.length > 0 && !/^\d+$/.test(prefijo);
}

/**
 * Evalúa una lista de roles en orden y devuelve el primero cuya condición se cumpla.
 * Cada elemento: { nombre: string, condicion: (ctx) => boolean | Promise<boolean> }
 */
export async function rol(roles = [], contexto = {}, porDefecto = '') {
  for (const item of roles) {
    if (!item?.nombre) continue;
    if (typeof item.condicion === 'function') {
      const cumple = await item.condicion(contexto);
      if (cumple) return item.nombre;
    } else if (item.condicion === true) {
      return item.nombre;
    }
  }
  return porDefecto;
}