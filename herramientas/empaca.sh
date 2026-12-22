#!/bin/sh
# Junta todo en la carpeta publico/ (se abre con doble clic o se sube a internet)
cd "$(dirname "$0")/.." && mkdir -p publico/vendor && npx esbuild js/juego.js --bundle --minify --format=iife --target=es2022 --charset=utf8 --alias:three=./vendor/three.module.min.js --outfile=publico/app.js --log-level=warning && cp juego.css publico/ && cp vendor/*.woff2 publico/vendor/ && sed -e 's#<script type="importmap">.*</script></head>#</head>#' -e 's#<script type="module" src="js/juego.js"></script>#<script src="app.js"></script>#' index.html > publico/index.html
