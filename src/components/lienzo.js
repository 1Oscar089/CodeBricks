export function Lienzo(tipo = 'Clase', correlativo = 1){
    const div = document.createElement('div');
    div.className = 'lienzo-'+tipo+"-"+correlativo;
    document.body.appendChild(div);
    let contenedor = document.querySelector(`.lienzo-${tipo}-${correlativo}`);
    return contenedor;
}