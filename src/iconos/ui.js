export const uiIconos = {
  ojoAbierto: (color = 'currentColor') => /*html*/`
    <svg width="100%" height="100%" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg" style="shape-rendering: crispEdges; display: block;">
      <!-- Párpado superior -->
      <rect x="5" y="4" width="6" height="1.5" fill="${color}"/>
      <rect x="3" y="5.5" width="2" height="1.5" fill="${color}"/>
      <rect x="11" y="5.5" width="2" height="1.5" fill="${color}"/>
      <rect x="1.5" y="7" width="1.5" height="2" fill="${color}"/>
      <rect x="13" y="7" width="1.5" height="2" fill="${color}"/>
      <!-- Párpado inferior -->
      <rect x="3" y="9" width="2" height="1.5" fill="${color}"/>
      <rect x="11" y="9" width="2" height="1.5" fill="${color}"/>
      <rect x="5" y="10.5" width="6" height="1.5" fill="${color}"/>
      <!-- Pupila cuadrada centrada -->
      <rect x="6.5" y="6.5" width="3" height="3" fill="${color}"/>
    </svg>
  `,
  ojoCerrado: (color = 'currentColor') => /*html*/`
    <svg width="100%" height="100%" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg" style="shape-rendering: crispEdges; display: block;">
      <!-- Párpado superior -->
      <rect x="5" y="4" width="6" height="1.5" fill="${color}"/>
      <rect x="3" y="5.5" width="2" height="1.5" fill="${color}"/>
      <rect x="11" y="5.5" width="2" height="1.5" fill="${color}"/>
      <rect x="1.5" y="7" width="1.5" height="2" fill="${color}"/>
      <rect x="13" y="7" width="1.5" height="2" fill="${color}"/>
      <!-- Párpado inferior -->
      <rect x="3" y="9" width="2" height="1.5" fill="${color}"/>
      <rect x="11" y="9" width="2" height="1.5" fill="${color}"/>
      <rect x="5" y="10.5" width="6" height="1.5" fill="${color}"/>
      <!-- Pupila cuadrada centrada -->
      <rect x="6.5" y="6.5" width="3" height="3" fill="${color}"/>
      <!-- Diagonal de tachado retro -->
      <line x1="2" y1="2" x2="14" y2="14" stroke="${color}" stroke-width="1.8" stroke-linecap="square"/>
    </svg>
  `,
  
};