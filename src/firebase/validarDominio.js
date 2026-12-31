/**
 * Verifica si un correo electrónico pertenece a los dominios permitidos.
 * Si la lista de dominios está vacía, permite cualquier dominio.
 *
 * @param {string} correo
 * @param {Array<string>} [dominiosPermitidos=[]] - Ej: ['gmail.com', 'edu.sv', 'miempresa.com']
 * @param {string} [mensajeError='Dominio de correo no permitido para iniciar sesión.']
 * @returns {{ valido: boolean, dominio: string, mensaje: string }}
 */
export function validarDominio(
  correo = '',
  dominiosPermitidos = [],
  mensajeError = 'Dominio de correo no permitido para iniciar sesión.'
) {
  if (!Array.isArray(dominiosPermitidos) || dominiosPermitidos.length === 0) {
    return { valido: true, dominio: '', mensaje: '' };
  }

  const limpio = String(correo || '').trim().toLowerCase();
  const partes = limpio.split('@');
  const dominio = partes.length === 2 ? partes[1] : '';

  if (!dominio) {
    return {
      valido: false,
      dominio: '',
      mensaje: 'El correo electrónico no tiene un dominio válido.',
    };
  }

  const permitidos = dominiosPermitidos.map((d) =>
    String(d || '').trim().toLowerCase().replace(/^@/, '')
  );

  const valido = permitidos.includes(dominio);

  return {
    valido,
    dominio,
    mensaje: valido ? '' : mensajeError,
  };
}