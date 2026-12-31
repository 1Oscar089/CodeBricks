import { crearConsola } from './contenedor.js';
import { escribirLinea, limpiarConsola } from './lineas.js';
import { crearEntradaConsola } from './teclado.js';
import { crearInterpreteFirestore } from './comandos.js';
import { authCorreo } from '../firebase/authDatos.js';
import { definirComponente } from '../utilidades/dom.js';

export { crearConsola } from './contenedor.js';
export { escribirLinea, limpiarConsola } from './lineas.js';
export { crearEntradaConsola } from './teclado.js';
export { resolverRuta, analizarRutaFirestore } from './rutas.js';
export { nano } from './nano.js';
export { crearInterpreteFirestore } from './comandos.js';

export const ConsolaFirestore = definirComponente('ConsolaFirestore', (
  contenedor,
  {
    firebase = null,
    coleccionesConocidas = ['usuarios'],
    rutaSalida = '',
    mensajeBienvenida = 'Máquina Firestore lista. Escribe "ayuda" para ver los comandos.',
    entrada: opcionesEntrada = {},
    nano: opcionesNano = {},
    estilosNano = {},
    colorPrompt = '#38bdf8',
    bordeSuperior = '#1e293b',
    alSalir = null,
    ...opcionesConsola
  } = {}
) => {
  const usuario = () => authCorreo(firebase) || 'codebricks';

  const consola = crearConsola(contenedor, {
    titulo: `consola@${usuario()}:/`,
    ...opcionesConsola,
  });
  if (!consola) return null;

  if (mensajeBienvenida) escribirLinea(consola, mensajeBienvenida, { tipo: 'info' });

  let entradaApi = null;
  const interprete = crearInterpreteFirestore({
    consola,
    firebase,
    coleccionesConocidas,
    rutaSalida,
    estilosNano: { ...estilosNano, ...opcionesNano },
    alSalir,
    alCambiarRuta: (nuevaRuta) => {
      entradaApi?.establecerPrompt(`${nuevaRuta} $`);
      consola.establecerTitulo(`consola@${usuario()}:${nuevaRuta}`);
    },
  });

  entradaApi = crearEntradaConsola(consola, {
    prompt: '/ $',
    colorPrompt,
    bordeSuperior,
    ...opcionesEntrada,
    alLimpiar: () => limpiarConsola(consola),
    alEnviar: async (cmd) => {
      escribirLinea(consola, cmd, { prefijo: `${interprete.obtenerRuta()} $` });
      await interprete.ejecutar(cmd);
    },
  });

  consola.enfocar();
  return { ...consola, entrada: entradaApi, interprete };
});