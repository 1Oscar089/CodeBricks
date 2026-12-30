# 🧱 CodeBricks

> Una librería modular de componentes UI y utilidades diseñada para clases, tareas, exámenes y desarrolladores. Ligera, rápida y sin dependencias externas.

[![npm version](https://img.shields.io/npm/v/@1oscar089/codebricks.svg)](https://www.npmjs.com/package/@1oscar089/codebricks)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)

## ✨ Características

- **Ultraligera:** Sin dependencias en tiempo de ejecución, construida con Vanilla JS.
- **Modular:** Construye documentos educativos por piezas (`Lienzo`, `Encabezado`, `Titulo`, `Subtitulo`, `Seccion`, `Separador`).
- **Universal:** Disponible como ESM (`dist/index.js`, `dist/utils/index.js`) y UMD (`dist/codebricks.umd.js` bajo `window.CodeBricks`).
- **Tipado:** Incluye declaraciones en TypeScript (`src/index.d.ts` y `src/utils/index.d.ts`).
- **Enfocada en el aula:** Pensada para clases, tareas y exámenes con control de puntaje.

---

## 📦 Instalación

### Usando NPM
```bash
npm install @1oscar089/codebricks
```

### Usando CDN
```html
<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/@1oscar089/codebricks@latest/dist/codebricks.css">
<script src="https://cdn.jsdelivr.net/npm/@1oscar089/codebricks@latest/dist/codebricks.umd.js"></script>
```

---

## 🚀 Uso Básico

```js
import {
  font,
  Lienzo,
  Encabezado,
  Titulo,
  Subtitulo,
  Seccion,
  Separador,
  formatearTexto,
} from '@1oscar089/codebricks';
import '@1oscar089/codebricks/style.css';

font('Lora', 'google', 'serif');

const lienzo = Lienzo({ id: 'u1-c1-l1', tipo: 'clase' });
const encabezado = Encabezado(lienzo.contenedor, lienzo.obtenerPuntaje());

lienzo.onPuntajeChange((nuevoPuntaje) => {
  encabezado.actualizarPuntaje(nuevoPuntaje);
});

Titulo(lienzo.contenedor, 'Mi primer título', { color: 'oklch(0.5 0.3 170)' });
Subtitulo(lienzo.contenedor, { tamanio: 2, texto: 'Introducción' });
Separador(lienzo.contenedor, 90, { color: 'red' });

const [izq, der] = Seccion(lienzo.contenedor, 4, 2, [
  { fondo: '#f8fafc', borde: '#cbd5e1', relleno: '12px' },
  { fondo: '#ecfdf5', borde: '#10b981', relleno: '12px' },
], 1);

izq.innerHTML = formatearTexto('concepto clave', 'negrita', 'subrayado');
der.textContent = 'Actividad práctica';
```

---

## 📚 Documentación de la API

### 🧩 Documento (UI)
Importación principal: `import { ... } from '@1oscar089/codebricks'`

- **`Lienzo({ contenedor, tipo, id, permitirMultiples })`**: Crea el contenedor base (`clase`, `tarea` o `examen`) y expone `contenedor`, `tipo`, `id`, `obtenerPuntaje()`, `sumarPuntaje(puntos)`, `establecerPuntaje(puntos)`, `onPuntajeChange(fn)` y `destruir()`.
- **`Encabezado(contenedor, puntaje, color)`**: Renderiza una barra superior pegajosa (`sticky`) con el puntaje y devuelve `{ elemento, actualizarPuntaje, actualizarColor }`.
- **`Titulo(contenedor, texto, { posicion, color })`**: Inserta el título principal con soporte para `left`, `right`, `center` y `justify`.
- **`Subtitulo(contenedor, { tamanio, texto, color })`**: Inserta un subtítulo de escala `1` a `5` y devuelve el contador acumulado de llamadas.
- **`Seccion(contenedor, internas, visibles, estilos, ...medidas)`**: Divide una fila en columnas flexibles responsivas con soporte de estilos por fila o por columna (`fondo`, `borde`, `anchoBorde`, `estiloBorde`, `radio`, `relleno`).
- **`Separador(contenedor, ancho, { color, alto })`**: Dibuja una línea divisoria con degradado porcentual (`0` a `100`).

### ⚙️ Utilidades
Importación secundaria: `import { ... } from '@1oscar089/codebricks/utils'`

- **`font(nombreFuente, proveedor, respaldo)`**: Carga fuentes dinámicas desde `google`, `fontshare`, `bunny` o `sistema` y aplica el `font-family` al `body`.
- **`formatearTexto(texto, ...formatos)`**: Escapa HTML de entrada y aplica transformaciones (`mayuscula`, `minuscula`, `capitalizar`, `titulo`) y estilos (`negrita`, `italica`, `subrayado`, `tachado`, `subrayadoDoble`, `superindice`, `subindice`, `resaltado`, `monoespacio`).

---

## 🛠️ Desarrollo Local

```bash
git clone git@github.com:1Oscar089/CodeBricks.git
cd CodeBricks
npm install
npm run dev
npm run build
```

## 📄 Licencia
MIT © 2026 Oscar.