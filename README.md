# CodeBricks

Framework educativo modular con estética retro, diseñado bajo un patrón **container-first** e **inyección de componentes (Render Props)**. Cada componente recibe su propio contenedor como primer argumento y delega estilos, textos, validaciones y notificaciones a funciones inyectables para un control total del DOM y la composición.

---

## Principios de Arquitectura

- **Container-first:** Todas las funciones de UI reciben `contenedor` como primer argumento (`Boton(contenedor, opciones)`, `Input(contenedor, opciones)`, `Auth(contenedor, opciones)`, etc.).
- **Cero `innerHTML` forzado para UI:** Los componentes que combinan íconos y texto (como `Boton`) crean y gestionan nodos DOM separados, evitando romper `formatearTexto`.
- **`formatearTexto` universal:** Todos los módulos que renderizan texto aceptan `formatearTexto` como opción para transformar o escapar cadenas de manera uniforme.
- **Inyección de dependencias:** La lógica (como `Auth`) no acopla reglas de negocio ni estilos de otros módulos; todo se controla desde funciones inyectadas (`validarCorreo`, `renderNotificacion`, `renderCamposRegistro`, `renderGrupoBotones`, etc.).

---

## Estructura del Proyecto

```text
src/
├── index.js                 # Exportaciones principales (re-exporta módulos)
├── documento/
│   ├── Titulo.js
│   ├── Subtitulo.js
│   └── Parrafo.js
├── formularios/
│   ├── Label.js             # Etiquetas conectadas por for/id con alineación
│   └── Input.js             # Inputs con label en 4 posiciones y ojito para password
├── ui/
│   ├── index.js
│   ├── Boton.js             # Botón con estados, ícono nativo y caché DOM
│   ├── GrupoBotones.js      # Agrupador con gap o unidos (ideal para toggles)
│   └── NotificacionPush.js  # Toasts en 9 zonas de la ventana
├── iconos/
│   └── index.js
└── firebase/
    ├── index.js
    ├── initFirebase.js
    ├── validarDominio.js    # Validador exportable de dominios de correo
    └── Auth.js              # Pantalla completa de autenticación desacoplada
```

---

## Componentes Principales

### `Label(contenedor, texto, opciones)`
Etiqueta accesible conectada a un `Input` mediante `forId` o `api.conectarCon(id)`.
- Soporta `requerido`, `color`, `tamanio`, `negrita`, `alineacion` (`'left' | 'center' | 'right'`) y `formatearTexto`.

### `Input(contenedor, opciones)`
Campo de formulario reutilizable (`text`, `email`, `password`, `date`, `number`, `select`, `textarea`, `checkbox`).
- **Posición del label:** `posicionEtiqueta`: `'arriba' | 'abajo' | 'izquierda' | 'derecha'`, con `anchoEtiqueta` y `alineacionEtiqueta`.
- **Contraseña:** botón de mostrar/ocultar (`mostrarOjito: true`).
- **Métodos:** `obtenerValor()` y `establecerValor(val)`.

### `Boton(contenedor, opciones)`
Botón 100% personalizable sin necesidad de armar HTML manual.
- **Ícono nativo:** `icono` (nombre de `Icono()`, SVG o `HTMLElement`), `posicionIcono` (`'izquierda' | 'derecha' | 'arriba' | 'abajo'`), `tamanoIcono`, `colorIcono` y `gap`.
- **Estados:** `estados: { normal, hover, activo, disabled, seleccionado }`. Solo se aplican los estados declarados. Cada estado puede modificar **estilos y `texto` / `icono`**.
- **Área de clic confiable:** Los hijos tienen `pointer-events: none` y caché interna para no recrear nodos en `mouseenter`/`mousedown`/`mouseup`.
- **Métodos:** `establecerTexto()`, `establecerIcono()`, `seleccionar()`, `estaSeleccionado()`, `deshabilitar()`, `habilitar()`.

### `GrupoBotones(contenedor, opciones)`
Construye grupos de botones reutilizando `Boton()`.
- **Layout:** `orientacion` (`'horizontal' | 'vertical'`), `gap` o `unidos: true` (colapsa bordes dobles), `expandir`.
- **Selección:** `'ninguna' | 'unica' | 'multiple'` con `valorInicial` y `alCambiar(valor, def, apiGrupo)`.

### `notificacionPush(contenedor, opciones)` *(alias: `Toast`)*
Sistema de notificaciones temporales en **9 zonas** de la ventana:
- `superior-izquierda`, `superior-centro`, `superior-derecha`
- `medio-izquierda`, `medio-centro`, `medio-derecha`
- `inferior-izquierda`, `inferior-centro`, `inferior-derecha`

Permite controlar `sombra`, `ancho`, `anchoMinimo`, `anchoMaximo`, `alto`, `relleno`, `borde`, `radio`, `duracion`, `tipoTexto` (`'parrafo' | 'subtitulo'`), `renderTexto`, `renderSubtitulo` y `formatearTexto`.

---

## Firebase y Autenticación

### `validarDominio(correo, dominiosPermitidos, mensajeError)`
Función exportable para restringir el acceso a dominios específicos (ej. `['gmail.com', 'edu.sv']`). Devuelve `{ valido, dominio, mensaje }`.

### `Auth(contenedor, opciones)`
Pantalla de autenticación desacoplada (Correo + Contraseña y Google):
- **`validarCorreo(correo)`:** Función inyectada para validar antes de enviar o después de Google (si falla en Google, ejecuta `signOut`).
- **`componentes.renderGrupoBotones`:** Reemplaza el toggle manual entre `ingresar` y `registrarse`.
- **`componentes.renderCamposRegistro`:** Permite declarar los campos extra directamente con `Label()` e `Input()`, devolviendo sus APIs para validación y recolección al registrarse.
- **`componentes.renderNotificacion`:** Conecta con `notificacionPush` con la configuración visual deseada.