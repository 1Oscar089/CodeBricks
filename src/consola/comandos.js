import { escribirLinea, limpiarConsola } from './lineas.js';
import { resolverRuta, analizarRutaFirestore } from './rutas.js';
import { nano } from './nano.js';
import { obtener, crear, eliminar } from '../firebase/firestore.js';
import { obtenerFirebase } from '../firebase/initFirebase.js';

export function crearInterpreteFirestore({
  consola,
  firebase = null,
  coleccionesConocidas = ['usuarios'],
  rutaSalida = '',
  estilosNano = {},
  alCambiarRuta = null,
  alSalir = null,
} = {}) {
  const fb = obtenerFirebase(firebase);
  let rutaActual = '/';
  const registroColecciones = new Set(coleccionesConocidas);

  const notificarRuta = () => {
    if (typeof alCambiarRuta === 'function') alCambiarRuta(rutaActual);
  };

  const ejecutar = async (lineaRaw) => {
    const tokens = String(lineaRaw || '').trim().split(/\s+/).filter(Boolean);
    if (tokens.length === 0) return;

    const cmd = tokens[0].toLowerCase();
    const arg = tokens.slice(1).join(' ');

    if (cmd === 'clear' || cmd === 'limpiar') { limpiarConsola(consola); return; }

    if (cmd === 'whoami') {
      const correo = fb?.auth?.currentUser?.email || 'anonimo';
      const nombre = fb?.auth?.currentUser?.displayName || '';
      escribirLinea(consola, nombre ? `${nombre} <${correo}>` : correo, { tipo: 'info' });
      return;
    }

    if (cmd === 'exit' || cmd === 'salir') {
      if (typeof alSalir === 'function') await alSalir(rutaSalida);
      if (rutaSalida && typeof window !== 'undefined') {
        escribirLinea(consola, `Saliendo a ${rutaSalida}...`, { tipo: 'info' });
        window.location.href = rutaSalida;
      } else if (!alSalir) {
        escribirLinea(consola, 'exit: no se configuró "rutaSalida".', { tipo: 'aviso' });
      }
      return;
    }

    if (cmd === 'pwd') { escribirLinea(consola, rutaActual, { tipo: 'info' }); return; }

    if (cmd === 'help' || cmd === 'ayuda') {
      escribirLinea(consola, [
        'Comandos disponibles:',
        '  whoami               Muestra el usuario autenticado actual',
        '  pwd                  Muestra la ruta actual',
        '  ls [ruta]            Lista colecciones (carpetas) o documentos (.json)',
        '  cd [ruta]            Cambia de directorio (soporta /, ~, ., ..)',
        '  mkdir <coleccion>    Crea una colección en Firestore',
        '  touch <archivo.json> Crea un documento vacío {} en Firestore',
        '  nano <archivo.json>  Crea o edita un documento JSON con nano',
        '  cat <archivo.json>   Muestra el JSON de un documento',
        '  rm <ruta>            Elimina un documento .json o colección',
        '  clear / limpiar      Limpia la pantalla',
        '  exit / salir         Sale a la ruta o URL configurada',
      ].join('\n'), { tipo: 'info' });
      return;
    }

    if (cmd === 'cd') {
      const info = analizarRutaFirestore(resolverRuta(rutaActual, arg || '/'));
      if (info.tipo === 'invalida') { escribirLinea(consola, `cd: ${info.error}`, { tipo: 'error' }); return; }
      if (info.tipo === 'documento') { escribirLinea(consola, `cd: "${info.archivo}" es un archivo JSON, no una colección.`, { tipo: 'error' }); return; }
      if (info.tipo === 'coleccion') registroColecciones.add(info.coleccion);
      rutaActual = info.ruta;
      notificarRuta();
      return;
    }

    if (cmd === 'ls') {
      const info = analizarRutaFirestore(arg ? resolverRuta(rutaActual, arg) : rutaActual);
      if (info.tipo === 'invalida') { escribirLinea(consola, `ls: ${info.error}`, { tipo: 'error' }); return; }

      if (info.tipo === 'raiz') {
        const lista = Array.from(registroColecciones).sort();
        escribirLinea(consola, lista.length ? lista.map((c) => `${c}/`).join('  ') : '(raíz vacía)', { tipo: lista.length ? 'dir' : 'aviso' });
        return;
      }

      if (info.tipo === 'coleccion') {
        const res = await obtener({ firebase: fb, coleccion: info.coleccion });
        if (!res.ok) { escribirLinea(consola, `ls: error al leer "${info.coleccion}": ${res.error?.message || res.error}`, { tipo: 'error' }); return; }
        escribirLinea(consola, res.datos?.length ? res.datos.map((d) => `${d.id}.json`).join('  ') : `(colección "${info.coleccion}" sin documentos)`, { tipo: res.datos?.length ? 'ok' : 'aviso' });
        return;
      }

      if (info.tipo === 'documento') escribirLinea(consola, info.archivo, { tipo: 'ok' });
      return;
    }

    if (cmd === 'mkdir') {
      if (!arg) { escribirLinea(consola, 'mkdir: falta el nombre de la colección.', { tipo: 'error' }); return; }
      const info = analizarRutaFirestore(resolverRuta(rutaActual, arg));
      if (info.tipo !== 'coleccion') { escribirLinea(consola, `mkdir: "${arg}" no es un nombre de colección válido.`, { tipo: 'error' }); return; }
      const res = await crear({ firebase: fb, coleccion: info.coleccion });
      if (!res.ok) { escribirLinea(consola, `mkdir: error: ${res.error?.message || res.error}`, { tipo: 'error' }); return; }
      registroColecciones.add(info.coleccion);
      escribirLinea(consola, `Colección "${info.coleccion}/" creada.`, { tipo: 'ok' });
      return;
    }

    if (cmd === 'touch') {
      if (!arg) { escribirLinea(consola, 'touch: indica un archivo (ej. touch nota.json).', { tipo: 'error' }); return; }
      const info = analizarRutaFirestore(resolverRuta(rutaActual, arg));
      if (info.tipo !== 'documento') { escribirLinea(consola, info.error || `touch: "${arg}" no es válido.`, { tipo: 'error' }); return; }
      const res = await crear({ firebase: fb, coleccion: info.coleccion, documento: info.documento, valor: {} });
      if (!res.ok) { escribirLinea(consola, `touch: error: ${res.error?.message || res.error}`, { tipo: 'error' }); return; }
      registroColecciones.add(info.coleccion);
      escribirLinea(consola, `Creado ${info.ruta}`, { tipo: 'ok' });
      return;
    }

    if (cmd === 'cat') {
      if (!arg) { escribirLinea(consola, 'cat: indica un archivo .json.', { tipo: 'error' }); return; }
      const info = analizarRutaFirestore(resolverRuta(rutaActual, arg));
      if (info.tipo !== 'documento') { escribirLinea(consola, `cat: "${arg}" no es válido.`, { tipo: 'error' }); return; }
      const res = await obtener({ firebase: fb, coleccion: info.coleccion, documento: info.documento });
      if (!res.ok) { escribirLinea(consola, `cat: error: ${res.error?.message || res.error}`, { tipo: 'error' }); return; }
      if (!res.existe) { escribirLinea(consola, `cat: no existe "${info.ruta}".`, { tipo: 'error' }); return; }
      escribirLinea(consola, JSON.stringify(res.datos, null, 2));
      return;
    }

    if (cmd === 'nano') {
      if (!arg) { escribirLinea(consola, 'nano: indica un archivo (ej. nano nuevo.json).', { tipo: 'error' }); return; }
      const info = analizarRutaFirestore(resolverRuta(rutaActual, arg));
      if (info.tipo !== 'documento') { escribirLinea(consola, info.error || `nano: "${arg}" no es válido.`, { tipo: 'error' }); return; }
      const res = await obtener({ firebase: fb, coleccion: info.coleccion, documento: info.documento });
      nano(consola, {
        nombreArchivo: info.ruta,
        contenido: res.ok && res.existe ? JSON.stringify(res.datos, null, 2) : '{\n  \n}',
        estilos: estilosNano,
        alGuardar: async (objeto) => {
          const guardado = await crear({ firebase: fb, coleccion: info.coleccion, documento: info.documento, valor: objeto });
          if (guardado.ok) registroColecciones.add(info.coleccion);
          return guardado;
        },
        alSalir: ({ guardado }) => {
          if (guardado) escribirLinea(consola, `Guardado ${info.ruta}`, { tipo: 'ok' });
        },
      });
      return;
    }

    if (cmd === 'rm') {
      if (!arg) { escribirLinea(consola, 'rm: indica un archivo .json o colección.', { tipo: 'error' }); return; }
      const info = analizarRutaFirestore(resolverRuta(rutaActual, arg));
      if (info.tipo === 'raiz' || info.tipo === 'invalida') { escribirLinea(consola, info.error || 'rm: no puedes eliminar /.', { tipo: 'error' }); return; }
      const res = await eliminar({ firebase: fb, coleccion: info.coleccion, documento: info.tipo === 'documento' ? info.documento : '' });
      if (!res.ok) { escribirLinea(consola, `rm: error: ${res.error?.message || res.error}`, { tipo: 'error' }); return; }
      if (info.tipo === 'coleccion') registroColecciones.delete(info.coleccion);
      escribirLinea(consola, `Eliminado: ${info.ruta}`, { tipo: 'ok' });
      return;
    }

    escribirLinea(consola, `${cmd}: comando no encontrado. Escribe "ayuda".`, { tipo: 'error' });
  };

  return {
    ejecutar,
    obtenerRuta: () => rutaActual,
    agregarColeccion: (nombre) => registroColecciones.add(nombre),
  };
}