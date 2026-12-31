import { asegurarEstilos, aCss, crearFmt, definirComponente, montarHijos } from '../utilidades/dom.js';
import { aplicarEstilo } from '../utilidades/estilos.js';

const estilosForm = /*css*/`
.cb-formulario {
  display: flex;
  flex-direction: column;
  width: 100%;
  box-sizing: border-box;
}
`;

export const Formulario = definirComponente('Formulario', (
  contenedor,
  {
    gap = 12,
    contenido = null,
    formatearTexto = null,
    alEnviar = null,
    alError = null,
    ...estilos
  } = {}
) => {
  asegurarEstilos('formulario', estilosForm);
  const fmt = crearFmt(formatearTexto);

  const form = document.createElement('form');
  form.className = 'cb-formulario';
  form.noValidate = true;
  form.style.gap = aCss(gap);
  aplicarEstilo(form, estilos);

  if (contenido) montarHijos(form, contenido);

  const obtenerCampos = () =>
    Array.from(form.querySelectorAll('[data-cb-campo]'))
      .map((el) => el._cbCampo)
      .filter(Boolean);

  const obtenerDatos = () => {
    const datos = {};
    obtenerCampos().forEach((campo) => {
      if (campo.nombre) datos[campo.nombre] = campo.obtenerValor();
    });
    return datos;
  };

  const validar = () => {
    const errores = [];
    obtenerCampos().forEach((campo) => {
      const val = campo.obtenerValor();
      const vacio = val === '' || val === null || val === undefined || (campo.tipo === 'checkbox' && val === false);
      if (campo.requerido && vacio) {
        const msg = fmt(`Completa ${campo.etiqueta || campo.nombre || 'este campo'}.`);
        campo.establecerEstado?.('error', msg);
        errores.push({ campo: campo.nombre, mensaje: msg, api: campo });
      } else {
        campo.establecerEstado?.('normal', '');
      }
    });
    return errores;
  };

  const api = {
    elemento: form,
    obtenerDatos,
    validar,
    obtenerCampos,
    reiniciar: () => {
      form.reset();
      obtenerCampos().forEach((c) => c.establecerEstado?.('normal', ''));
    },
  };

  form.addEventListener('submit', async (ev) => {
    ev.preventDefault();
    const errores = validar();
    if (errores.length > 0) {
      if (typeof alError === 'function') alError(errores, api);
      return;
    }

    const botonesSubmit = Array.from(form.querySelectorAll('button[type="submit"]'));
    botonesSubmit.forEach((b) => { b.disabled = true; });
    try {
      if (typeof alEnviar === 'function') await alEnviar(obtenerDatos(), api);
    } finally {
      botonesSubmit.forEach((b) => { b.disabled = false; });
    }
  });

  contenedor.appendChild(form);
  return api;
});