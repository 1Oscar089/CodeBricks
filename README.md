# CodeBricks

Biblioteca modular de componentes UI retro/neobrutalistas, recursivos (32 niveles)
y altamente personalizables. Escrita en JavaScript vanilla con módulos ES, sin
dependencias de framework.

## Instalación

```bash
npm install codebricks
# o prerelease:
npm install codebricks@beta
npm install codebricks@alpha

## Uso vía CDN (UMD)

Cualquiera de estos dos sirve el build UMD automáticamente:

```html
<!-- unpkg -->
<script src="https://unpkg.com/codebricks"></script>

<!-- jsdelivr -->
<script src="https://cdn.jsdelivr.net/npm/codebricks"></script>

<!-- versión fija -->
<script src="https://unpkg.com/codebricks@0.1.0/dist/codebricks.umd.js"></script>

<!-- prerelease -->
<script src="https://unpkg.com/codebricks@beta"></script>
```

El global es `CodeBricks`:

```html
<script>
  const { Boton, Tarjeta, PALETA, TEMAS } = CodeBricks;
  Tarjeta(document.getElementById('app'), {
    titulo: 'Hola',
    hijos: [Boton({ texto: 'Click' })],
  });
</script>
```

El UMD incluye TODAS las utilidades y componentes. No requiere build.