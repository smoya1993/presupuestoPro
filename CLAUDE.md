# PresupuestosPro

Programa local para que un freelancer español cree presupuestos con su marca, IVA e IRPF bien calculados y los descargue en PDF, sin nube ni cuentas.

## Stack y decisiones vigentes
- **Servidor**: Node.js 24 LTS, solo módulos integrados (`node:http`, `node:sqlite`, `node:fs`, `node:path`). **Ningún paquete npm, sin `npm install`.** Escucha solo en `127.0.0.1:3210`; rechaza `Host` no locales y cuerpos que no sean JSON.
- **Datos**: SQLite en `datos/presupuestospro.db` (se crea al arrancar, nunca se versiona ni se reparte). Migraciones al arrancar en `servidor/basedatos.js`.
- **Pantallas**: HTML5 + CSS3 + JS ES2022 en scripts clásicos (sin framework, sin bundler). SPA con rutas hash (`#inicio`, `#servicios`, `#perfil`…; los enlaces antiguos deben seguir funcionando).
- **PDF**: pdfmake 0.2.23 en `app/vendor/`, generado en el navegador. Tipografías de la app y del PDF: Newsreader (se lee: títulos, nombres e importes) e Instrument Sans (se usa: controles y datos), en `app/vendor/fuentes.js`; Roboto, de reserva, en `app/vendor/vfs_fonts.js`.
- **Reglas fiscales en un solo sitio**: `app/js/calculos.js`, compartido por navegador (`window.Calculos`) y servidor (`require`).
- **Unidades**: importes en céntimos enteros, cantidades en centésimas, porcentajes enteros, fechas `AAAA-MM-DD`. Formato propio `1.500,00 €` y `dd/mm/aaaa`.
- **Diseño**: variables de `:root` en `app/styles.css` como fuente única; `pdf.js` repite los mismos valores en un bloque marcado. Mobile-first, contraste AA, estados distinguibles sin color.
- "Caducado" se deduce, no se guarda. Autoguardado sin botón. Copia de seguridad JSON `version: 1`, restauración todo o nada.
- Nada sale a internet (ni fuentes ni iconos externos).
- [002] pdfmake no sustituye las letras que faltan en una tipografía (las deja en blanco) ni parte palabras largas (se salen de la hoja): todo texto del usuario pasa por `Pdf.tramos`.
- [003] Para obtener un PDF sin descargarlo se usa `Pdf.generar`: `getBlob`/`getBuffer` de pdfmake no avisan de los errores y un logo dañado los deja sin responder.
- [003] `#aviso` se borra al cambiar de pantalla; un aviso que deba sobrevivir lleva su propio elemento en `.avisos` (`index.html`) y su estado fuera de las pantallas en `app.js`.

## Arrancar y probar en local
- Arrancar: `node servidor/servidor.js` (o doble clic en `Iniciar PresupuestosPro.bat` / `.command`) → http://localhost:3210
- Pruebas de reglas: abrir `tests/comprobaciones.html` en el navegador; todo en verde.
- Resto: verificación guiada de `specs/*/quickstart.md` (usando la app, sin leer código).
- Requiere Node 24+ (por `node:sqlite`). En este equipo se gestiona con nvm-windows: `nvm use 24.24.0`.

## Convenciones
- Todo en español de España: textos, errores de la API, PDF, nombres de variables, funciones y comentarios.
- Estructura fija: `app/` (pantallas) y `servidor/` (`servidor.js` = HTTP, `basedatos.js` = SQLite). No crear capas ni archivos "por si acaso"; no mover ni renombrar.
- `'use strict'`; módulos del navegador como IIFE que exponen un global (`Calculos`, `Api`, `Pdf`, `Zip`).
- Los mensajes y reglas existentes no cambian salvo que la spec lo pida. Cada regla nueva lleva su caso en `tests/comprobaciones.html`.
- Flujo Spec Kit: spec → plan → tareas → implementación (`/speckit-*`). Cualquier excepción a la simplicidad se justifica en el plan.
- Nunca claves ni secretos en el código.

Las reglas de producto viven en .specify/memory/constitution.md y el estado del producto en specs/README.md

## Spec-kit
* Antes de ejecutar el flujo de `/speckit.specify`, SIEMPRE ejecuta primero el hook `before_specify` (skill `speckit-git-feature`) para crear la rama de la feature, y espera su resultado antes de crear la spec.
* Tras completar `/speckit.specify`, verifica con `git branch --show-current` que estamos en la rama `NNN-nombre-feature` y no en `master` o en `main`. Si no es así, avísame antes de continuar.