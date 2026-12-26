
export function Titulo(contenedor, texto = "Titulo", tipo = null,color = "blue"){
  const style = document.querySelector("style");
  style.textContent += estilos;
  alert(style);
  const titulo = document.createElement("p");
  titulo.className = "titulo";
  titulo.textContent = texto;
  contenedor.appendChild(titulo);
}
const estilos = `
.titulo{
  font-wight: bold;
  color = ${color};
}
`