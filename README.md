# SPIKE LEGENDS (Windows 11, 64 bits)

## Requisitos
Node.js LTS (https://nodejs.org) e internet la primera vez.

## Probar
    npm install
    npm start

## Publicar y actualizar con GitHub (sin instalar nada)
1. Crea en https://github.com un repositorio **público** vacío.
2. Sube el CONTENIDO de esta carpeta (Add file > Upload files), incluida la carpeta `.github`.
3. Pestaña Actions > "Publicar version" > Run workflow. En unos minutos aparece el instalador en Releases.
4. Desinstala la versión anterior e instala la de Releases una sola vez.

Para cada actualización: sube los archivos cambiados, sube el número `version` en `package.json`
(por ejemplo 1.2.1) y vuelve a pulsar Run workflow. El juego la detecta al abrirse.

## Compilar en tu PC (opcional)
    npm install
    npm run dist

El instalador queda en `dist`. No está firmado: Windows SmartScreen puede avisar.

## Controles
Teclas y sonido se cambian en Ajustes. F11: pantalla completa. Esc o P: pausa.
Mando: stick/cruceta mover, A saltar, X recibir o rematar, B o RB plancha, Start pausa.

## Archivos
- `main.js`: ventana de la aplicación
- `src/index.html`, `src/styles.css`, `src/game.js`: el juego
- `src/fonts`: tipografía Lilita One (licencia OFL)
- `build/icon.ico`: icono

## 2 contra 2
Elige Equipos en la pantalla inicial. Controlas al jugador con la flecha amarilla; tu compañero es un bot.
Un mismo jugador no puede tocar el balón dos veces seguidas.
