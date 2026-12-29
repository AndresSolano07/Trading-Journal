# Bitácora de trading
Journal para celular o PC. La guía de conexión está dentro de la app, en la pestaña Conectar.

## Conectar Google Sheets
1. Crea una Google Sheet y abre Extensiones > Apps Script.
2. Pega `Code.gs`, cambia `TOKEN` por una clave larga tuya y guarda.
3. Implementar > Nueva implementación > Aplicación web. Ejecutar como: **Yo**. Acceso: **Cualquier usuario**. Autoriza.
4. Copia la URL que termina en `/exec` y pégala en **Ajustes** junto con la clave.

## Publicar en GitHub Pages
1. Crea un repositorio público y sube `index.html`, `Code.gs` (con la clave de ejemplo) y este README.
2. Settings > Pages > Deploy from a branch > `main` / root > Save.
3. La app queda en `https://TU-USUARIO.github.io/NOMBRE-DEL-REPO/`.

Nunca subas tu clave real ni tu URL `/exec`.
