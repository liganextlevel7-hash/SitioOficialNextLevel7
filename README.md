# Next Level 7 · Portal de la liga

[Inicio](https://liganextlevel7-hash.github.io/SitioOficialNextLevel7/) · [Partidos](https://liganextlevel7-hash.github.io/SitioOficialNextLevel7/partidos.html) · [Jugadores](https://liganextlevel7-hash.github.io/SitioOficialNextLevel7/jugadores.html)

**[Alta y actualización de jugadores](docs/alta-jugadores.md)** · Consultar antes de añadir jugadores o modificar fotos, uniformes, dorsales y modelos. La guía incluye las pruebas en cancha y el respaldo previo.

Las páginas HTML y el reglamento conservan sus direcciones públicas.

| Carpeta | Contenido |
| --- | --- |
| [jugadores](jugadores/) | Fichas 360° separadas por equipo |
| [uniformes](uniformes/) | Texturas de playeras para el visor 3D |
| [escudos](escudos/) | Identidad de la liga y patrocinadores |
| [imagenes](imagenes/) | Fondos, tarjetas e ilustraciones |
| [audio](audio/) | Narración, horarios, frases y música |
| [modelos3d](modelos3d/) | Modelos y animaciones GLB |
| [simulador](simulador/) | Cancha y futbolistas del portal |
| [nl3d](nl3d/) | Three.js, cargadores y licencia |
| [juegos](juegos/) | Control de juegos |
| [css](css/) y [js](js/) | Estilos y scripts de las páginas |
| [docs](docs/) | Guía de mantenimiento |

## Mantenimiento

Al añadir una ficha, guarda el JSON en la carpeta del equipo y registra su nombre en `rutas360` de `jugadores.html`. Conserva el identificador y el dorsal del registro. Las rutas de los scripts se resuelven desde la página HTML y las de los estilos externos desde la carpeta CSS.

La pantalla de partidos conserva su script original y cinco recursos en la raíz por compatibilidad con las imágenes de los reportes. Si cambian esos recursos, actualiza también sus copias de la raíz.
