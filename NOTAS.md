# Notas del proyecto
- Volver a armar `publico/`: `npm install` y luego `herramientas/empaca.sh`.
- Textos: `js/textos.js` (los dos idiomas), `js/libros.js` (español), `js/books.js` (inglés).
- Figuras: `node herramientas/esculpir.mjs nombre` crea `modelos/nombre.js`.
- Pruebas (con `python3 -m http.server 8124` en esta carpeta y Playwright): `pruebas/partida.cjs`, `humano.cjs`, `extras.cjs`, `fotos.cjs`, `vistas.cjs`, `duracion.cjs`.
- Fluidez, con tarjeta gráfica real en Mac: `pruebas/perf.cjs`, `tirones.cjs`, `perfil.cjs`, `album.cjs`.

## Reglas
- La página no se pasa hasta que llegan todos. La lámpara da luz; las 12 piedras construyen la Ciudad de Dios.
- La Cruz está al final de la página de Jesús (en el tablero de papel va antes de Mateo; se puede cambiar).

## Rendimiento (Mac M5 Pro)
- 1080p: más de 350 cuadros/s. 4K: más de 110. A 60 cuadros casi no hay tirones.
- Las luces son siempre 4 (`luces` en `js/mundo.js`); no agregar PointLight sueltas en las páginas.
- `alista()` prepara cada página antes de mostrarla.

## Duración (jugada solo por la compu; con gente es más larga)
- Corta: 2 jugadores 8 min, 4 jugadores 12 min, 6 jugadores 14 min. Navidad con 4: 5 min.

## Falta
- Probarlo en una tele o proyector real y oír el sonido en un salón.
