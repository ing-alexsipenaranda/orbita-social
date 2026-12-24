# Contribuir a Órbita Social

Usa Node.js 20 o posterior. Crea una rama breve y ejecuta `npm start`. Mantén los identificadores del código en inglés y los textos de interfaz y documentación en español.

## Antes de abrir un cambio

- Ejecuta `npm test` y `npm run build`. Si cambias el modelo, añade una prueba que cubra el comportamiento nuevo.
- Abre la aplicación en el servidor local y el HTML autónomo. Comprueba el selector de espacios, los filtros y la vista móvil.
- Si cambias la persistencia, prueba una exportación y restauración con un perfil temporal. Contempla la migración de bases anteriores.
- Usa contenido ficticio en las pruebas, capturas y propuestas. Revisa el diff para detectar datos locales.
- Describe qué problema resuelve el cambio y cómo reproducirlo. Adjunta una captura si modificas la interfaz.

La compilación reúne los módulos locales en orden de dependencia. Al añadir módulos, actualiza la lista de scripts/build.js. Mantén los imports estáticos con punto y coma, las declaraciones exportadas de nivel superior y nombres de módulo que no colisionen en el HTML autónomo.
