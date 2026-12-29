# Research: Exportar todos los presupuestos en un .zip

**Fase 0 del plan** · Fecha: 2026-12-29 · Spec: [spec.md](spec.md) · Base: [research de la 001](../001-presupuestospro-v0/research.md) y [de la 002](../002-mejora-presentacion/research.md)

Las mediciones se hicieron el 2026-12-29 en Node 24.24.0 con un prototipo desechable que usa los archivos reales de `app/vendor/` y `app/js/pdf.js`. **No sustituyen a la prueba en el navegador** ([quickstart.md](quickstart.md) §6).

## 1. Dónde se crea el .zip

- **Decisión**: en el navegador.
- **Razón**: los PDF ya se generan ahí. El servidor no cambia.
- **Alternativas descartadas**: *generar los PDF en el servidor* (duplicaría el generador y arriesgaría FR-005); *enviar los PDF al servidor para comprimirlos* (ruta nueva y tráfico sin ventaja).

## 2. Una sola lectura de datos

- **Decisión**: al pulsar el botón se hace una única petición, `GET /api/copia`. Los bytes recibidos entran tal cual en el .zip y, leídos como JSON, dan el perfil y los presupuestos para los PDF.
- **Razón**: cumple a la vez FR-008 (misma copia que Perfil) y FR-019 (PDF y datos del mismo instante). `exportarCopia()` usa las mismas lecturas que el listado y el perfil, así que los PDF salen de los mismos datos que la descarga suelta.
- **Alternativas descartadas**: *pedir perfil, presupuestos y copia por separado*. Un cambio entre peticiones dejaría PDF y datos distintos.

## 3. Cómo se crea el archivo .zip

- **Decisión**: un archivo nuevo, `app/js/zip.js`, que escribe el formato ZIP **sin comprimir** (método 0), con CRC-32 y nombres en UTF-8 (bit 11). Detalle en [contracts/archivo-zip.md](contracts/archivo-zip.md).
- **Razón**: el proyecto no admite paquetes npm y el navegador no trae una función para crear .zip. Sin compresión, el formato son tres tipos de registro. Los PDF ya van comprimidos por dentro, así que comprimirlos otra vez apenas ahorra.
- **Comprobado**: un .zip hecho así, con "Estudio García" y "Diseño-Web S.L", se descomprime en Windows con `Expand-Archive`, y el Explorador lista sus archivos. Los nombres conservan tildes y eñes. **Sin comprobar en macOS**: queda en el quickstart §3.
- **Límites aceptados**: 65.535 archivos y 4 GB, los del formato sin extensiones. Muy por encima del uso previsto.
- **Alternativas descartadas**: *añadir JSZip a `app/vendor/`* (biblioteca de terceros para algo que cabe en un archivo corto); *`CompressionStream`* (comprime, pero no crea el .zip).

## 4. Obtener cada PDF sin quedarse colgado

- **Decisión**: `Pdf.generar(perfil, presupuesto)` devuelve una promesa con los bytes. Usa `createPdf(...).getStream()` sin función de respuesta, recoge los trozos y termina con `end()`. Además, cada PDF tiene un **límite de 30 segundos**; si se supera, cuenta como fallo.
- **Razón**: medido con pdfmake 0.2.23:

| Caso | `getBuffer` / `getBlob` | `getStream()` |
|---|---|---|
| PDF correcto | Funciona | Mismo contenido (idéntico salvo fecha de creación e identificador) |
| Logo que no se puede leer | **No responde nunca** | Falla al momento |
| Logo PNG con el contenido dañado | No probado | **No responde nunca** |

  Sin esto, FR-014 no se cumpliría: el avance se quedaría parado y el botón desactivado para siempre. `getStream()` cubre el caso habitual y el límite, el resto.
- **Es un caso alcanzable**: la validación del logo solo mira el tipo y el principio del archivo, no si la imagen está completa.
- **Lo que no cambia**: `Pdf.descargar` sigue como está (FR-017). Comparte `construirDefinicion`, así que el contenido es el mismo (FR-005).
- **Alternativas descartadas**: *solo el límite con `getBlob`* (30 segundos de espera ante cualquier logo ilegible); *escuchar los errores globales de la página* (mezclaría errores ajenos a la exportación).

## 5. Seguir en segundo plano y ver el avance

- **Decisión**: los PDF se generan de uno en uno en la propia página, con una pausa entre ellos mediante `MessageChannel`. El estado vive en `app.js`, fuera de las pantallas.
- **Razón**: la app es una sola página, así que cambiar de pantalla no interrumpe nada. La pausa deja al navegador pintar y atender clics. `setTimeout` no sirve bien: los navegadores lo ralentizan mucho en pestañas que no se ven.
- **Medido**:

| Presupuesto de 10 líneas | Por PDF | 200 PDF (estimado) |
|---|---|---|
| Sin logo | 0,1 s (21 KB) | unos 20 s |
| Logo PNG de 1200 × 1200 px con transparencia, 639 KB (peor que el máximo admitido, 500 KB) | 0,56 s (647 KB) | unos 2 min, unos 130 MB |

- **Ajuste en la implementación**: `MessageChannel` solo no garantiza que el navegador pinte, y el primer avance podía esperar a que acabara el primer PDF. Con la pestaña a la vista, la pausa espera antes a `requestAnimationFrame` (100 ms como máximo); con la pestaña oculta se usa solo `MessageChannel`.
- **Consecuencia aceptada**: con un logo así, la app puede ir a tirones de medio segundo mientras exporta.
- **Alternativas descartadas**: *Web Worker*. Evitaría los tirones, pero obliga a cargar pdfmake y las reglas por segunda vez y a adaptar scripts pensados para `window`. Si la prueba de quickstart §6 muestra que no se puede trabajar con normalidad, se reconsidera.

## 6. Avance y aviso que no se pierden al navegar

- **Decisión**: dos elementos propios en `index.html`, dentro de `.avisos`: `#progreso-exportacion` y `#aviso-exportacion` (con botón **Cerrar**). `render()` no los toca.
- **Razón**: el aviso general `#aviso` se borra en cada cambio de pantalla y lo sustituye cualquier otro. FR-011 y FR-013 exigen lo contrario.
- **Accesibilidad**: `.avisos` anuncia sus cambios a los lectores de pantalla. El progreso lleva `aria-live="off"` para no leer 200 avisos seguidos; el resultado final sí se anuncia.
- **Alternativas descartadas**: *hacer que `render()` conserve `#aviso` a veces*. Cambiaría el comportamiento de todos los avisos.

## 7. Dónde van las reglas

- **Decisión**: el nombre de los PDF, los textos nuevos y la comprobación del perfil van en `calculos.js`. De `motivoBloqueoPdf` se extrae `motivoBloqueoPerfil(perfil)`, que la primera pasa a usar.
- **Razón**: es el archivo que ya comprueba `tests/comprobaciones.html`, y evita repetir "Falta tu NIF en Mi perfil" con otra condición.

## 8. Datos para las pruebas de 50 y 200 presupuestos

- **Decisión**: tres copias de seguridad inventadas en `specs/003-exportar-todo-zip/datos-prueba/`: `copia-50.json`, `copia-200.json` y `copia-logo-danado.json`. Se cargan con el botón de restaurar de Perfil.
- **Razón**: nadie va a crear 200 presupuestos a mano, y el fallo a mitad necesita un logo dañado. Así todo se verifica usando la app (principio IV).
