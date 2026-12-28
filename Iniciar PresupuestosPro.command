#!/bin/bash
# Lanzador de PresupuestosPro para macOS: doble clic en este archivo.
cd "$(dirname "$0")" || exit 1

esperar_tecla() {
  echo
  read -n 1 -s -r -p "Pulsa una tecla para cerrar esta ventana"
  echo
}

if ! command -v node >/dev/null 2>&1; then
  echo
  echo "  Para usar PresupuestosPro necesitas instalar Node.js (versión 24 o superior)."
  echo "  Descárgalo de https://nodejs.org (elige la versión LTS), instálalo con las"
  echo "  opciones por defecto y vuelve a hacer doble clic en este archivo."
  esperar_tecla
  exit 1
fi

NODE_MAYOR=$(node -p "process.versions.node.split('.')[0]")
if [ "$NODE_MAYOR" -lt 24 ]; then
  echo
  echo "  Tienes instalada una versión antigua de Node.js ($NODE_MAYOR)."
  echo "  PresupuestosPro necesita la versión 24 o superior."
  echo "  Descarga la versión LTS de https://nodejs.org, instálala y vuelve a hacer"
  echo "  doble clic en este archivo."
  esperar_tecla
  exit 1
fi

# Abre el navegador cuando el servidor ya está escuchando (unos segundos después).
( sleep 2; open "http://localhost:3210" ) &

node servidor/servidor.js
esperar_tecla
