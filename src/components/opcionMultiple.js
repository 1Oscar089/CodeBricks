import '../styles/opcionMultiple.css';
export function crearPregunta(contenedor, { pregunta, opciones, indiceCorrecto }, alConfirmar = null) {
    // Estado interno del bloque
    let indiceSeleccionado = null;
    let bloqueado = false;

    // 1. Crear el bloque contenedor principal
    const bloque = document.createElement('div');
    bloque.className = 'bloque-pregunta';
    bloque.dataset.puntaje = '0'; // Valor inicial en el HTML

    // 2. Título de la pregunta
    const titulo = document.createElement('p');
    titulo.textContent = pregunta;
    bloque.appendChild(titulo);

    // 3. Lista <ul> para las opciones en <li>
    const lista = document.createElement('ul');
    lista.style.listStyle = 'none';
    lista.style.padding = '0';

    const elementosLi = [];

    opciones.forEach((textoOpcion, indice) => {
        const li = document.createElement('li');
        li.textContent = textoOpcion;
        li.style.cursor = 'pointer';
        li.style.maxWidth = '50%'
        li.style.padding = '8px 12px';
        li.style.margin = '4px 0';
        li.style.border = '1px solid #ccc';
        li.style.borderRadius = '4px';

        // Selección de opción al hacer clic en el <li>
        li.addEventListener('click', () => {
            if (bloqueado) return; // No hace nada si ya se envió

            indiceSeleccionado = indice;

            // Resaltar visualmente la opción elegida y limpiar las demás
            elementosLi.forEach((item, i) => {
                if (i === indice) {
                    item.style.borderColor = 'green';
                    item.dataset.seleccionado = 'true';
                } else {
                    item.style.backgroundColor = '';
                    item.style.borderColor = '#ccc';
                    delete item.dataset.seleccionado;
                }
            });
        });

        elementosLi.push(li);
        lista.appendChild(li);
    });

    bloque.appendChild(lista);

    // 4. Botón "Aceptar" dentro del mismo bloque
    const botonAceptar = document.createElement('button');
    botonAceptar.type = 'button';
    botonAceptar.textContent = 'Aceptar';
    botonAceptar.style.marginTop = '8px';

    botonAceptar.addEventListener('click', () => {
        // Evitar enviar si ya está bloqueado o si no ha elegido ninguna opción
        if (bloqueado || indiceSeleccionado === null) return;

        // Evaluar si es correcta (1) o incorrecta (0)
        const puntaje = (indiceSeleccionado === indiceCorrecto) ? 1 : 0;

        // Guardar en el atributo HTML del bloque
        bloque.dataset.puntaje = puntaje;
        bloque.dataset.respondido = 'true';

        // Bloquear interacción futura
        bloqueado = true;
        botonAceptar.disabled = true;
        elementosLi.forEach(item => {
            item.style.cursor = 'not-allowed';
            item.style.opacity = '0.75';
        });

        // Ejecutar callback opcional si se proporcionó
        if (typeof alConfirmar === 'function') {
            alConfirmar(puntaje);
        }
    });

    bloque.appendChild(botonAceptar);

    // 5. Insertar en el HTML
    contenedor.appendChild(bloque);

    // 6. Retornar referencias útiles
    return {
        elementoHTML: bloque,
        obtenerPuntaje: () => Number(bloque.dataset.puntaje)
    };
}
