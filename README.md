# Órbita Social

[**Abrir la demo en GitHub Pages**](https://ing-alexsipenaranda.github.io/orbita-social/) · [Pruebas y despliegues](https://github.com/ing-alexsipenaranda/orbita-social/actions)

**Organiza las publicaciones de varios proyectos en un calendario local.** Revisa carruseles y vídeos, prepara textos y mueve cada pieza desde el borrador hasta la publicación. La interfaz está en español y funciona sin registro ni servicios externos.

![Vista de la biblioteca con cuatro proyectos ficticios](docs/preview.png)

## Plan editorial · versión 0.4

Abre **Plan editorial** encima de la biblioteca. Para probar el flujo, elige un hueco, crea un borrador y comprueba cómo cambia la cuadrícula del proyecto.

![Calendario de catorce días con cuatro proyectos ficticios](docs/plan.png)

- **14 días** muestra todos los proyectos, incluso si filtraste la galería. Pulsa una celda para revisar sus publicaciones o crear una con el proyecto y el día elegidos.
- **Perfil** simula hasta 18 publicaciones de Instagram por proyecto y fecha. Activa y desactiva los borradores para comparar. Usa los datos locales y omite historias y piezas sin fecha.
- **Revisar** muestra alertas de la selección por textos repetidos, coincidencias de horario, fechas pasadas o material incompleto. Las coincidencias se comprueban en toda la biblioteca por proyecto y red.
- **Repartir** propone fechas para un máximo de 50 borradores o piezas por revisar. Elige intervalo, hora y días laborables, revisa las fechas y confirma. Se respetan los días ocupados por ese proyecto en esa red, incluso fuera de la selección. Guardar fechas no publica en redes.
- **Descargar selección · ICS** crea una copia puntual de las piezas con fecha en hora local. Incluye títulos, proyectos, redes y estados. Omite textos y archivos multimedia. Si importas el archivo en un calendario con sincronización, esos datos pueden salir del dispositivo.

### Referentes de diseño

El calendario de [Mixpost](https://github.com/inovector/mixpost), las franjas de [Shoutrrr](https://github.com/coollabsio/shoutrrr) y el flujo de aprobación de [Postsider](https://github.com/lumizone/postsider) inspiraron el plan editorial. Órbita combina la comparación visual de proyectos y el reparto de fechas en un HTML que funciona sin conexión.

## Versión 0.3

- En el móvil, cambia de proyecto desde la fila superior y usa la barra inferior para alternar entre galería, calendario, lista y tablero. Elige un día y pulsa **Crear** para rellenar la fecha del borrador.
- En el tablero móvil puedes seleccionar una columna y cambiar el estado de una pieza sin arrastrarla. **Compactar** permite ver más tarjetas en la galería.
- Filtra por proyecto, mes o texto y pulsa **Revisar selección** para recorrer los resultados en orden. La revisión permite copiar el texto sin abrir el editor. Usa las flechas para cambiar de publicación y **Mayús + flecha** para recorrer las láminas. En una pantalla táctil desliza sobre la imagen para recorrer el carrusel. Usa **Anterior** o **Siguiente** para cambiar de publicación.
- Cierra la revisión con **Esc** o **✕** para volver a la misma selección.

## Versión 0.2

- Agenda de siete días con navegación por semanas, filtro diario y progreso según el estado editorial. El recuento usa los filtros actuales y la hora local del navegador.
- Duplicación de piezas desde la tarjeta o el editor. La copia empieza como borrador sin fecha. Conserva el contenido y permite cambiar la red antes de guardar.
- Atajos de teclado con **/** para buscar y **N** para crear. El editor incluye un contador de caracteres.
- Portadas originales y modo oscuro. Si ya visitaste una versión anterior, usa **Guía y respaldo → Restablecer demo** para cargar los nuevos ejemplos. Reemplaza los cambios de la demo tras pedir confirmación y conserva tu espacio personal.

## Primer uso

Con Node.js 20 o posterior, ejecuta desde la raíz del proyecto

```sh
npm start
```

Abre [localhost en el puerto 4173](http://127.0.0.1:4173). El proyecto no requiere instalar dependencias. La demostración incluye doce piezas ficticias. Pulsa **Ir a mi espacio** para empezar con una biblioteca vacía y separada.

Para obtener un único archivo autónomo, ejecuta `npm run build` y abre `dist/index.html` en Chrome. También puedes servir ese archivo en un alojamiento estático. Para el trabajo habitual usa siempre la misma dirección, navegador y perfil. La persistencia de archivos abiertos con doble clic depende del navegador.

## Flujo editorial

1. Pulsa **Nueva publicación** y escribe el nombre de un proyecto. Puedes crear una idea sin adjuntos y completarla después.
2. Elige red, formato, fecha y hora local. Añade un texto o selecciona varios archivos para un carrusel.
3. Prueba la **Galería** para ver el conjunto y la **Lista** para revisar fechas. Filtra por red, proyecto, estado, formato o mes. El buscador ignora tildes.
4. Arrastra una tarjeta de día en el **Calendario** o de columna en el **Tablero**. También puedes editarla con el formulario desde el móvil.
5. Exporta la selección a CSV o abre **Guía y respaldo** para descargar una copia JSON del espacio activo.

Los estados «Programada» y «Publicada» son marcas editoriales manuales. Órbita no se conecta a perfiles, publica en redes, envía avisos ni importa métricas.

## Importación de carpetas

Selecciona una carpeta de proyecto desde **Importar carpeta**. Cada carpeta con archivos multimedia representa una publicación. Ejemplo de organización opcional

```text
Estudio/
├── 2027-01-08 · Carrusel · Materiales/
│   ├── Texto.txt
│   └── PUBLICAR/
│       ├── 01.jpg
│       └── 02.jpg
└── Proceso/
    ├── Texto.txt
    └── proceso.mp4
```

La fecha al principio del nombre es opcional. El importador ordena los archivos por nombre, admite PNG, JPEG, WebP, GIF, MP4, WebM y MOV, y crea borradores de Instagram que puedes editar. La reproducción depende de los códecs del navegador. Una ruta relativa ya importada se omite para evitar duplicados. Cambia el nombre de la carpeta para crear otra versión.

## Tus datos

- IndexedDB conserva publicaciones y archivos en el navegador. Las preferencias se guardan en localStorage. No hay telemetría.
- Cambiar de origen, incluso de puerto, crea otra biblioteca. Antes de cambiar de equipo o dirección exporta un respaldo y restáuralo en el destino.
- Restaurar reemplaza el espacio seleccionado después de confirmar. Los respaldos JSON incluyen los archivos codificados en base64 y no están cifrados. Conserva los originales y evita subir copias privadas al repositorio.
- El espacio disponible depende del navegador. Los respaldos de vídeos grandes pueden consumir mucha memoria. No hay sincronización entre pestañas, usuarios ni dispositivos.

## Desarrollo

| Comando | Resultado |
| --- | --- |
| `npm start` | Servidor local limitado a la interfaz de desarrollo |
| `npm test` | Pruebas del modelo con el ejecutor de Node |
| `npm run build` | Versión autónoma en un único HTML |

El código está dividido entre el [modelo](src/model.js), la [persistencia](src/storage.js), la [interfaz](src/app.js) y la [demo](src/demo.js). El [flujo de integración continua](.github/workflows/ci.yml) prueba el proyecto y genera un artefacto descargable en cada pull request o ejecución manual cuando GitHub Actions está disponible.

Consulta [cómo contribuir](CONTRIBUTING.md) y la [guía de seguridad](SECURITY.md). Distribuido bajo [licencia MIT](LICENSE).

## GitHub Pages

La demo sirve la raíz de la rama `gh-pages`. En Settings → Pages selecciona **Deploy from a branch**, rama `gh-pages`, carpeta `/ (root)`. El código fuente permanece en `main`.

Para actualizar la demo desde un clon con la rama remota ya creada, ejecuta en la raíz del proyecto con un directorio de trabajo limpio

```sh
npm test && npm run build
git fetch origin gh-pages
git worktree add --detach ../orbita-pages origin/gh-pages
cp dist/index.html ../orbita-pages/index.html
git -C ../orbita-pages add index.html
git -C ../orbita-pages commit -m "Update public demo"
git -C ../orbita-pages push origin HEAD:gh-pages
git worktree remove ../orbita-pages
```

La rama pública contiene únicamente el HTML autónomo y un archivo `.nojekyll`. Los cambios en `main` no se publican automáticamente.
