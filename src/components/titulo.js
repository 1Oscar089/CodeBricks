/**
 *
 * @param {HTMLElement} contenedor - Elemento del DOM obligatorio (va primero, fuera del objeto).
 * @param {String} formato - clase, tarea, examen.
 * @param {Object} opciones
 * @param {String} opciones.texto - Obligatorio.
 * @param {String} opciones.color - Opcional (oklch(40% 0.3132 264.05) por defecto).
 * @param {String} opciones.size - Opcional (20px por defecto).
 * @param {boolean} [opciones.mayuscula=false] - Opcional (falso por defecto).
 */

const OPCIONES_VALIDAS = ["Clase", "Tarea", "Examen"];

export function Titulo(
  contenedor = (() => {
    throw new Error('El parámetro "contenedor" es obligatorio');
  })(),
  formato = (() => {
    throw new Error('El parámetro "formato" es obligatorio');
  })(),
  {
    texto = () => {
      throw new Error("El parametro texto es obligatorio");
    },
    color = "oklch(40% 0.3132 264.05)",
    size = "20px",
    mayuscula = false,
  },
) {
  if (!OPCIONES_VALIDAS.includes(formato)) {
    throw new Error(
      `El formato "${formato}" no es válido. Solo se permite: ${OPCIONES_VALIDAS.join(", ")}`,
    );
  };
  const titulo = document.createElement("h1");
  if (mayuscula == false) {
    titulo.textContent = `${formato}: ${texto}`;
  } else {
    let newTexto = texto.toUpperCase();
    titulo.textContent = formato + ": " + newTexto;
  }

  Object.assign(titulo.style, {
    fontSize: size,
    color: color,
  });
  contenedor.appendChild(titulo);
}
