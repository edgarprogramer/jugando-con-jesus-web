# Jugando con Jesús (web)
Juego de mesa en 3D, español e inglés, para una sola pantalla. Basado en el concepto del juego de mesa del papá de Edgar.

- Jugar: abrir `publico/index.html` (funciona sin internet).
- Volver a armar `publico/`: `npm install` y luego `herramientas/empaca.sh`.
- Textos: `js/textos.js` (los dos idiomas), `js/libros.js` (español), `js/books.js` (inglés).
- Figuras: `node herramientas/esculpir.mjs nombre` crea `modelos/nombre.js`.
- Pruebas (con `python3 -m http.server 8124` en esta carpeta): `pruebas/partida.cjs`, `humano.cjs`, `extras.cjs`, `fotos.cjs`, `vistas.cjs`.

## Reglas
- La página no se pasa hasta que llegan todos. La lámpara da luz; las 12 piedras construyen la Ciudad de Dios.
- La Cruz está al final de la página de Jesús (en el tablero de papel va antes de Mateo: falta confirmarlo).

## Falta
- Probarlo en una tele o proyector real y oír el sonido en un salón.
- Voces grabadas (ElevenLabs): solo con el sí de Edgar.
