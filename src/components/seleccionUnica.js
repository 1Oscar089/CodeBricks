const estiloBase = {
    listStyle: 'none',
    backgroundColor: 'transparent',
    padding: '5px 10px',
    border: '2px solid #e1e0e0',
    borderRadius: '10px',
    cursor: 'pointer' // Agregado para mejor experiencia visual
};

export function SeleccionUnica(contenedor, { pregunta, opciones, indiceCorrecto }, puntos = 1, alConfirmar = null, color = 'oklch(40% 0.3132 264.05)', requerida = true) {
    let opcionSeleccionada = null;
    let bloqueado = false;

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

    function oscurecer(colour, porcentaje = 40){
        const col = color.split(/\(|\s+/);
        col[1]=porcentaje/100;
        const colorFormateado = `${col[0]}(${col[1]} ${col[2]} ${col[3]}`;
        return colorFormateado;
    }

    // 2. Título de la pregunta
    const punto = document.createElement('span');
    if (requerida) {punto.innerHTML = `${puntos} punto(s) <i style="color: red;">*</i>`;}
    else{punto.innerHTML = `${puntos} punto(s)`;}
    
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

        // Hover: Entra el cursor
        li.addEventListener('mouseenter', () => {
            if (bloqueado || opcionSeleccionada === indice) return;
            Object.assign(li.style, {
                border: '2px solid black',
            });
        });

        // Hover: Sale el cursor
        li.addEventListener('mouseleave', () => {
            if (bloqueado || opcionSeleccionada === indice) return;
            Object.assign(li.style, {
                border: '2px solid #e1e0e0',
            });
        });

        // Click: Seleccionar opción
        li.addEventListener('click', () => {
            if (bloqueado) return;

            opcionSeleccionada = indice;

            // Resaltar visualmente la opción elegida y limpiar las demás
            elementosLi.forEach((item, i) => {
                if (i === indice) {
                    item.classList.add("activa");
                    Object.assign(item.style, {
                        border: `2px solid ${color}`,
                        padding: '5px 20px',
                    });
                } else {
                    item.classList.remove("activa");
                    Object.assign(item.style, estiloBase); // Corregido: antes decía opcionSeleccionada
                }
            });
        });

        elementosLi.push(li);
        lista.appendChild(li);
    });
    bloque.appendChild(lista);
    //Agregar botón
    const boton = document.createElement('button');
    boton.textContent = 'Aceptar';
    Object.assign(boton.style, {
        backgroundColor: color,
        border: '2px solid transparent',
        borderRadius: '5px',
        marginBottom: '10px',
        padding: '5px 10px',
    })
    boton.addEventListener('mouseenter', ()=>{
        Object.assign(boton.style, {
            backgroundColor: oscurecer(color,60),
            border: '2px solid black',
            cursor: 'pointer',
        });
    })
    boton.addEventListener('mouseleave', ()=>{
        Object.assign(boton.style, {
            backgroundColor: color,
            border: '2px solid transparent',
        });
    })
    bloque.appendChild(boton);
    contenedor.appendChild(bloque);
}
