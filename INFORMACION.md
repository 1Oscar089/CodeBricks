# COMANDOS
## Publicar una Beta
Colocar linea por linea
```
git add .
git commit -m "feat: descripcion de mis cambios"
npm version prerelease --preid=beta
git push origin main --tags
```
## Publicar versión estable
```
git add .
git commit -m "chore: version estable lista"
```
Elegir entre una segun el caso:
```
npm version patch   # Arreglo de bug (1.0.2 -> 1.0.3)
npm version minor   # Nueva función (1.0.2 -> 1.1.0)
npm version major   # Cambio que rompe el código anterior (1.0.2 -> 2.0.0)
```
Subir a github
`git push origin main --tags`

## Solo guardar en github
```
git add .
git commit -m "wip: guardando progreso por emergencia"
git push origin main
```

Nota: Comillas invertidas: ``
