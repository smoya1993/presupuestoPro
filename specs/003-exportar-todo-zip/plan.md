# Implementation Plan: Exportar todos los presupuestos en un .zip

**Branch**: `003-exportar-todo-zip` | **Date**: 2026-12-29 | **Spec**: [spec.md](spec.md)

**Input**: Feature specification from `/specs/003-exportar-todo-zip/spec.md`

## Summary

Un botón **Exportar todo (.zip)** en el listado descarga un único archivo con un PDF por presupuesto y la copia de seguridad que ya existe, con avance visible y avisos claros.

**Enfoque técnico**, en una frase: **el navegador pide la copia de seguridad una sola vez, genera con ella los PDF de uno en uno y los empaqueta en un .zip escrito por la propia app**. El servidor y los datos guardados no cambian, y no se añade ninguna dependencia.

Este plan respeta sin repetir el stack y las convenciones de la [001](../001-presupuestospro-v0/plan.md) y la [002](../002-mejora-presentacion/plan.md).

### Decisiones clave en lenguaje de negocio

1. **Una sola foto de los datos.** Los PDF y el archivo de datos salen de la misma lectura, así que siempre cuadran aunque se cambie algo mientras se exporta ([research §2](research.md)).
2. **El .zip va sin comprimir.** Los PDF ya van comprimidos por dentro. A cambio, no hace falta ninguna biblioteca de terceros ([research §3](research.md)).
3. **Un fallo siempre se ve.** El generador de PDF puede quedarse callado para siempre si el logo está dañado. La exportación lo detecta y avisa, como muy tarde a los 30 segundos ([research §4](research.md)).
4. **Se puede seguir trabajando.** Con un logo grande y transparente la app puede ir a tirones mientras exporta. Se acepta en esta versión y se comprueba en el quickstart §6 ([research §5](research.md)).

## Technical Context

**Language/Version**: sin cambios (JavaScript ES2022 en scripts clásicos; Node.js 24 LTS)

**Primary Dependencies**: ninguna nueva. pdfmake 0.2.23, ya incluido

**Storage**: sin cambios ([data-model.md](data-model.md))

**Testing**: casos nuevos en `tests/comprobaciones.html` y verificación guiada de [quickstart.md](quickstart.md)

**Target Platform**: sin cambios (ordenador, navegadores actuales). El .zip debe abrirse en Windows y macOS sin instalar nada

**Project Type**: sin cambios (aplicación web local)

**Performance Goals**: avance visible en menos de 1 s con 50 presupuestos; con 200, termina y está completo (SC-007). Estimado: unos 20 s sin logo y unos 2 min en el peor caso medido

**Constraints**: solo lectura; nada sale a internet; nunca se descarga un .zip incompleto; no cambian los textos ni las descargas actuales

**Scale/Scope**: 1 botón, 2 zonas de aviso, 0 rutas nuevas, 0 cambios de datos; 1 archivo de código nuevo y 5 modificados, más las pruebas

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

| Principio | Evaluación | Estado |
|---|---|---|
| **I. Simplicidad ante todo** | Sin dependencias, rutas ni cambios de datos. Reutiliza la copia y el generador de PDF. El archivo nuevo se justifica en Complexity Tracking | ✅ Cumple |
| **II. Español de España y euro** | Textos nuevos en español; importes con los formateadores existentes | ✅ Cumple |
| **III. Cero alcance fantasma** | Solo lo de la spec. Sin botón de cancelar, selección de presupuestos ni aviso al cerrar la página | ✅ Cumple |
| **IV. Verificable por persona no técnica** | Cada criterio de éxito tiene su paso en el quickstart, con datos de prueba preparados | ✅ Cumple |
| **V. Respeto por los datos** | Solo lectura, no se pide ningún dato y todo queda en el ordenador. Los datos de prueba son inventados | ✅ Cumple |

**Resultado del gate**: superado.

### Re-evaluación tras el diseño (Fase 1)

- El servidor no cambia y la copia de seguridad entra en el .zip sin tocarla.
- `motivoBloqueoPdf` se divide en dos, pero devuelve lo mismo que hoy; la descarga suelta no cambia.
- El límite de 30 segundos no es un añadido: sin él no se cumple FR-014.
- **Resultado**: ✅ superado.

## Project Structure

### Documentation (this feature)

```text
specs/003-exportar-todo-zip/
├── spec.md
├── plan.md              # Este archivo
├── research.md          # Fase 0: decisiones, mediciones y alternativas
├── data-model.md        # Fase 1: estado en memoria y reglas nuevas
├── quickstart.md        # Fase 1: verificación guiada
├── contracts/
│   ├── archivo-zip.md   # Contenido y formato del .zip; funciones nuevas
│   └── pantallas.md     # Botón y avisos, sobre la 002
├── datos-prueba/        # Copias inventadas (se crean en la implementación)
├── checklists/requirements.md
└── tasks.md             # Fase 2 (/speckit-tasks; no lo crea este comando)
```

### Source Code (repository root)

```text
app/
├── index.html            # + #progreso-exportacion, #aviso-exportacion y la carga de zip.js
├── styles.css            # + disposición del aviso con botón Cerrar, con las variables existentes
└── js/
    ├── calculos.js       # + nombreArchivoPdf, motivoBloqueoPerfil, avisoSinPdf y 2 mensajes
    ├── pdf.js            # + Pdf.generar; Pdf.descargar no cambia
    ├── zip.js            # NUEVO: Zip.crear y Zip.crc32
    └── app.js            # + botón en el listado, exportación y sus avisos

tests/
└── comprobaciones.html   # + casos de nombres, avisos, perfil y .zip
```

**Structure Decision**: se conserva la estructura actual. `servidor/` y `app/vendor/` no cambian.

## Fase final: verificación y mantenimiento

Pasos de cierre, en este orden, cuando todo lo demás esté implementado. `/speckit-tasks` debe recogerlos como últimas tareas.

1. Abrir `tests/comprobaciones.html`: todo en verde.
2. Completar la verificación guiada de [quickstart.md](quickstart.md).
3. Actualizar el estado de la spec 003 en [specs/README.md](../README.md).
4. **Mantenimiento (último paso)**: actualizar [CLAUDE.md](../../CLAUDE.md) con las decisiones de diseño y convenciones nuevas de esta feature, una línea por decisión, con referencia a la spec (p. ej. `[003] ...`).
   - Solo entra información **transversal** y relevante para el proyecto, que puedan aprovechar futuras features. No se incluyen entradas por incluir: si ninguna lo cumple, CLAUDE.md no se toca.
   - Queda fuera lo que solo afecta a la exportación (textos, nombres de archivo, pasos internos): ya está en esta spec.
   - Se escribe lo que haya quedado implementado y comprobado, no lo previsto en este plan. Si una línea existente ya lo cubre o deja de ser cierta, se corrige esa línea en vez de añadir otra.

## Complexity Tracking

| Excepción | Por qué se necesita | Alternativa más simple descartada porque |
|---|---|---|
| Archivo nuevo `app/js/zip.js` | Ni el navegador ni pdfmake crean archivos .zip, y el formato no tiene relación con las reglas, el PDF ni las pantallas | *Meterlo en `pdf.js` o `app.js`*: mezclaría cosas distintas y la página de comprobaciones no podría probarlo por separado. *Usar JSZip*: añade una biblioteca de terceros |
| Dos zonas de aviso además de la general | FR-011 y FR-013 exigen avisos que sobrevivan al cambio de pantalla y a otros avisos | *Reutilizar `#aviso`*: se borra en cada navegación y muestra un solo mensaje |
