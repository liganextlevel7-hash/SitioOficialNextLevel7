# Next Level 7 · Alta y actualización de jugadores

## Datos para solicitar un alta

- ID único de la hoja Jugadores y nombre
- Equipo, dorsal y posición (indicar si es portero)
- Complexión elegida (delgado, normal, atlético, fornido o corpulento)
- Foto frontal clara y, si existe, referencia de cuerpo completo
- Referencia de uniforme de frente y espalda si es nuevo o cambió

Compartir fotos por privado. Evitar guardar originales y datos de contacto en el repositorio público.

## Registro

1. Revisar el alta pendiente en ver-registros.html. Buscar primero el ID en la hoja Jugadores. Para un alta, pegar Copiar datos en A de una fila libre y comprobar el ID. Para una modificación, conservar la fila y el ID aunque cambie el dorsal.
2. Comprobar equipo, dorsal, posición y foto accesible en G (H como alternativa si G está vacía). Verificar en jugadores.html. La foto de la ficha no regenera las vistas ni las texturas del juego.

## Preparación visual e integración

1. Guardar un respaldo del estado previo. Revisar un jugador activo del mismo equipo y posición. Usar como referencia de proporciones y acabado a Marco de Cuervos, con brazos relajados, short holgado y sin balón integrado. Adaptar la complexión a la referencia indicada, sin deducirla del rostro.
2. Preparar ocho vistas a intervalos de 45 grados con el orden de la plantilla vigente. Conservar rostro, proporciones, escudo, patrocinadores, dorsal y uniforme de portero cuando corresponda. Revisar frente, perfil y espalda antes de publicar.
3. Para la versión fotográfica 2.5D crear jugadores/<equipo>/<ID>.json con id, image (WebP transparente en URL de datos base64) y boxes (ocho rectángulos x, y, ancho, alto dentro de la imagen). Medir cada recorte. No copiar coordenadas de otro jugador.
4. Revisar routesNL, buildsNL y posibles ajustes boxesNL en simulador/futbolistas-next-level.js. Vincular el ID y comprobar la ruta en jugadores.html y el visor 360. Verificar la complexión en pantalla.
5. Para el modelo articulado preparar por separado las texturas de uniforme y cabeza compatibles con el modelo de modelos3d/v24/. Integrar el ID en el paquete JSON del equipo y comprobar groups, dorsal y condición de portero. Revisar los demás catálogos del partido buscando un ID del mismo equipo. Mantener intactos los demás jugadores.
6. Al cambiar foto, uniforme o dorsal, revisar ambos sistemas y actualizar los recursos afectados con el mismo ID. Este proceso es manual. No existe un JSON maestro que genere automáticamente al jugador.

## Verificación antes de cerrar

- Validar los JSON, los ocho recortes y la carga del ID correcto sin sustitución genérica.
- Probar reposo, caminata, carrera, patada y festejo. Revisar codos, cuello, manos, rodillas y espalda en movimiento, sin franjas negras añadidas.
- Verificar ficha, equipo, entrada al campo y juego en los modos aplicables. Para porteros revisar uniforme, estirada, recuperación y pase. Revisar goleadores si corresponde por estadísticas.
- Conservar resultados e historial. Publicar, comprobar GitHub Pages y entregar enlaces de revisión junto con el cambio y el respaldo.
