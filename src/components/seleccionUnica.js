const estiloBase = {
    listStyle: 'none',
    backgroundColor: 'transparent',
    padding: '5px 10px',
    border: '2px solid #e1e0e0',
    borderRadius: '10px',
    cursor: 'pointer',
    transition: 'all 0.2s ease'
};

export function SeleccionUnica(
    contenedor, 
    { pregunta, opciones, indiceCorrecto }, 
    puntos = 1, 
    alConfirmar = null, 
    color = 'oklch(40% 0.3132 264.05)', 
    requerida = true
) {
    let opcionSeleccionada = null;
    let bloqueado = false;
    let puntajeObtenido = 0;

    // 1. Crear el bloque de la pregunta
    const bloque = document.createElement('div');
    bloque.className = 'bloque-pregunta';
    Object.assign(bloque.style, {
        border: `2px solid ${color}`,
        borderLeft: `10px solid ${color}`,
        borderRadius: '15px',
        width: 'fit-content',
        padding: '5px 15px',
    });

    bloque.dataset.puntaje = '0';

    function oscurecer(colour, porcentaje = 40) {
        const col = colour.split(/\(|\s+/);
        col[1] = `${porcentaje}%`; // Corregido para mantener el formato oklch(XX% ...)
        return `${col[0]}(${col[1]} ${col[2]} ${col[3]}`;
    }

    // 2. Título y puntos de la pregunta
    const punto = document.createElement('span');
    punto.innerHTML = requerida 
        ? `${puntos} punto(s) <i style="color: red;">*</i>` 
        : `${puntos} punto(s)`;

    Object.assign(punto.style, {
        display: 'block',
        textAlign: 'right',
        fontSize: '15px',
        fontWeight: 'bold'
    });
    bloque.appendChild(punto);

    const titulo = document.createElement('p');
    titulo.textContent = pregunta;
    Object.assign(titulo.style, {
        fontWeight: 'bold',
        color: oscurecer(color),
        fontSize: '17px',
    });
    bloque.appendChild(titulo);

    // 3. Opciones
    const lista = document.createElement('ul');
    Object.assign(lista.style, {
        display: 'flex',
        flexDirection: 'column',
        gap: '7px',
        listStyle: 'none',
        padding: '0',
    });

    const elementosLi = [];

    opciones.forEach((textoOpcion, indice) => {
        const li = document.createElement('li');
        li.textContent = textoOpcion;
        Object.assign(li.style, estiloBase);

        li.addEventListener('mouseenter', () => {
            if (bloqueado || opcionSeleccionada === indice) return;
            li.style.border = '2px solid black';
        });

        li.addEventListener('mouseleave', () => {
            if (bloqueado || opcionSeleccionada === indice) return;
            li.style.border = '2px solid #e1e0e0';
        });

        li.addEventListener('click', () => {
            if (bloqueado) return;
            opcionSeleccionada = indice;

            elementosLi.forEach((item, i) => {
                if (i === indice) {
                    item.classList.add('activa');
                    Object.assign(item.style, {
                        border: `2px solid ${color}`,
                        padding: '5px 20px',
                    });
                } else {
                    item.classList.remove('activa');
                    Object.assign(item.style, estiloBase);
                }
            });
        });

        elementosLi.push(li);
        lista.appendChild(li);
    });
    bloque.appendChild(lista);

    // 4. Botón Aceptar
    const boton = document.createElement('button');
    boton.textContent = 'Aceptar';
    Object.assign(boton.style, {
        backgroundColor: color,
        color: 'white',
        border: '2px solid transparent',
        borderRadius: '5px',
        marginBottom: '10px',
        padding: '5px 10px',
        cursor: 'pointer'
    });

    boton.addEventListener('mouseenter', () => {
        if (bloqueado) return;
        Object.assign(boton.style, {
            backgroundColor: oscurecer(color, 60),
            border: '2px solid black',
        });
    });

    boton.addEventListener('mouseleave', () => {
        if (bloqueado) return;
        Object.assign(boton.style, {
            backgroundColor: color,
            border: '2px solid transparent',
        });
    });

    boton.addEventListener('click', () => {
        if (bloqueado) return;

        // Validación opcional si es requerida y no eligió nada
        if (requerida && opcionSeleccionada === null) {
            alert('Por favor, selecciona una opción antes de continuar.');
            return;
        }

        bloqueado = true;

        // Evaluar respuesta y calcular puntaje
        const esCorrecta = opcionSeleccionada === indiceCorrecto;
        puntajeObtenido = esCorrecta ? puntos : 0;
        bloque.dataset.puntaje = puntajeObtenido.toString();

        // Actualizar estilos de bloqueo en el bloque y botón
        bloque.style.borderColor = 'gray';
        bloque.style.borderLeftColor = 'gray';
        
        Object.assign(boton.style, {
            backgroundColor: 'gray',
            border: '2px solid transparent',
            cursor: 'default'
        });

        // Deshabilitar opciones
        elementosLi.forEach((item) => {
            item.style.pointerEvents = 'none';
            item.style.cursor = 'default';
        });

        // Enviar el puntaje obtenido al callback
        if (typeof alConfirmar === 'function') {
            alConfirmar(puntajeObtenido, esCorrecta);
        }
    });

    bloque.appendChild(boton);
    contenedor.appendChild(bloque);

    // Devuelve una función para leer el puntaje en cualquier momento si lo necesitas
    return {
        obtenerPuntaje: () => puntajeObtenido
    };
}
