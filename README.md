# 🧱 CodeBricks

> Una librería modular de componentes UI y utilidades diseñada para profesores, directores y desarrolladores. Ligera, rápida y sin dependencias.

[![npm version](https://img.shields.io/npm/v/@1oscar089/codebricks.svg)](https://www.npmjs.com/package/@1oscar089/codebricks)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)

## ✨ Características

- **Ultraligera:** Cero dependencias externas, construida con Vanilla JS.
- **Modular:** Importa solo lo que necesitas.
- **Universal:** Funciona con NPM y directamente en el navegador vía CDN.
- **Tipado:** Incluye archivos de tipos para autocompletado en TypeScript.
- **Educativa:** Herramientas pensadas para el aula y la administración escolar.

---

## 📦 Instalación

### Usando NPM
npm install @1oscar089/codebricks

### Usando CDN
Agrega la hoja de estilos en tu HTML:
<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/@1oscar089/codebricks@latest/dist/codebricks.css">

Agrega el JavaScript global (expone window.CodeBricks):
<script src="https://cdn.jsdelivr.net/npm/@1oscar089/codebricks@latest"></script>

Para la Beta
<script src="https://cdn.jsdelivr.net/npm/@1oscar089/codebricks@'numero de beta 1.0.4-beta.1'/dist/codebricks.umd.js"></script>

---

## 🚀 Uso Básico

import { createProfileCard, formatDate } from '@1oscar089/codebricks';
import '@1oscar089/codebricks/style.css';

const card = createProfileCard({ name: 'Oscar', role: 'Director' });
document.getElementById('app').innerHTML = card;

---

## 📚 Documentación de la API

### 🧩 Componentes (UI)
Importación: `import { ... } from '@1oscar089/codebricks/components'`

#### createBadge(text, color)
Genera el HTML de una insignia de estado.
- **text** (string): Texto de la insignia.
- **color** (string): Opcional. Acepta 'blue', 'green' o 'red'. Por defecto es 'blue'.
- **Retorna:** string (HTML).

Ejemplo:
createBadge('Nuevo', 'green');

#### createProfileCard(options)
Genera una tarjeta de perfil para docentes o alumnos.
- **options** (object):
  - **name** (string): Nombre principal.
  - **role** (string): Cargo o puesto.
  - **badge** (string): Opcional. Texto de la insignia a mostrar.
- **Retorna:** string (HTML).

Ejemplo:
createProfileCard({ name: 'Ana', role: 'Alumna', badge: '10/10' });

---

### ⚙️ Utilidades (Lógica)
Importación: `import { ... } from '@1oscar089/codebricks/utils'`

#### formatDate(date, format, locale)
Formatea fechas usando el estándar nativo de internacionalización.
- **date** (Date | string | number): Fecha a formatear.
- **format** (string): Opcional. 'short', 'medium', 'long' o 'full'. Por defecto 'medium'.
- **locale** (string): Opcional. Código de idioma. Por defecto 'es-ES'.
- **Retorna:** string.

Ejemplo:
formatDate(new Date(), 'full');

---

## 🛠️ Desarrollo Local

Clonar el repositorio: git clone git@github.com:1Oscar089/CodeBricks.git
Instalar dependencias: npm install
Iniciar servidor local: npm run dev
Compilar para producción: npm run build

## 📄 Licencia
MIT © 2026 Oscar. Hecho con ❤️ para la comunidad educativa.