const estilos = `
  body{
    background-color: #aaaaaa;
    margin: 0px;
    padding: 0px;
  }
  .lienzo{
    display: flex;
    background-color: #ffffff;
    margin: 5px 10px;
    padding: 10px 10px;
  }
  @media (min-width: 1024px){
    .lienzo{
      margin: 5px 200px;
      padding: 10px 20px;
    }
  }
`;
export function Lienzo(tipo = 'clase'){
  const tipos = ['clase', 'tarea', 'examen'];
  if (Lienzo.ejecutado || !tipos.includes(tipo)) return;
  Lienzo.ejecutado = true;
  //Normalizar el body y dar estilos al lienzo
  const style = document.createElement('style');
  style.className = 'estilos';
  style.textContent = estilos;
  document.head.appendChild(style);

  //
  const div = document.createElement('div');
  div.className = 'lienzo';
  document.body.appendChild(div);

  return {
    contenedor: div,
    puntaje: 0,
    tipo: tipo,
  };
}