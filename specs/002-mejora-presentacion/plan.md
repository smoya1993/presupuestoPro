# Implementation Plan: Mejora de la presentación de PresupuestosPro

**Branch**: `002-mejora-presentacion` (se trabaja en `main`) | **Date**: 2026-12-23 | **Spec**: [spec.md](spec.md)

**Input**: Feature specification from `/specs/002-mejora-presentacion/spec.md`

## Summary

Página de inicio con resumen de actividad, navegación común con la sección actual destacada, rediseño visual sobrio y mobile-first de toda la aplicación y del PDF, y estado de cada presupuesto (Borrador, Enviado, Aceptado, Rechazado y Caducado deducido).

**Enfoque técnico**, en una frase: **se cambian las pantallas, los estilos y el PDF que ya existen, y se añade al servidor lo mínimo para guardar el estado**: una columna, una validación y su paso por la copia de seguridad. No se añade ninguna dependencia, archivo de terceros ni ruta de API.

Este plan **respeta sin repetir** el stack, las convenciones y la estructura de [plan.md de la 001](../001-presupuestospro-v0/plan.md) y de su [data-model.md](../001-presupuestospro-v0/data-model.md). Solo documenta lo que cambia.

### Decisiones tomadas con el responsable del producto (2026-12-23)

1. **Rutas reales en lugar de las indicadas.** Las rutas `public/`, `public/css/estilos.css` y `src/services/plantillas/presupuesto.html` no existen. Equivalencias: pantallas en `app/`, sistema visual en las variables CSS de `app/styles.css` y PDF en `app/js/pdf.js`, que lo construye con pdfmake y no usa ninguna plantilla HTML. No se mueve ni se renombra ningún archivo.
2. **Se permite tocar el servidor solo para el estado.** La spec exige guardar el estado: cambian `servidor/basedatos.js` y, en `app/js/calculos.js`, la limpieza y validación del presupuesto. `servidor/servidor.js` **no cambia**.

### Decisiones clave en lenguaje de negocio

1. **Una sola tipografía en la aplicación y en el PDF**: Roboto, la que ya trae el PDF. La aplicación la toma del mismo archivo que ya se carga para el PDF, sin descargar nada ni añadir archivos ([research §2](research.md)).
2. **Una sola paleta**: colores, tamaños y espacios definidos una vez en `app/styles.css`. El PDF no puede leer CSS, así que repite **los mismos valores** en un bloque claramente marcado de `pdf.js` ([research §3](research.md)).
3. **"Caducado" no se guarda: se deduce** del estado guardado, la fecha de validez y la fecha de hoy. Nunca puede quedar desactualizado ([research §5](research.md)).
4. **Copias de seguridad compatibles en ambos sentidos**: el formato sigue siendo `version: 1` y el estado es un campo más. Las copias antiguas se restauran con todo en Borrador ([research §6](research.md)).
5. **Los enlaces antiguos siguen funcionando**: `#servicios` y `#perfil` no cambian; solo cambian los textos del menú, que pasan a ser "Catálogo" y "Perfil" ([research §8](research.md)).
6. **El resumen de inicio se calcula en pantalla** con las listas que la API ya devuelve. No se crea ninguna ruta nueva ([research §7](research.md)).

## Technical Context

**Language/Version**: sin cambios respecto a la 001 (JavaScript ES2022; Node.js 24 LTS; HTML5, CSS3 y scripts clásicos del navegador)

**Primary Dependencies**: sin cambios. Ninguna nueva; pdfmake 0.2.23 y su Roboto ya están en `app/vendor/`

**Storage**: sin cambios de motor. Se añade una columna `estado` a la tabla `presupuestos` ([data-model.md](data-model.md))

**Testing**: se amplía `tests/comprobaciones.html` con el estado y la caducidad; el resto, con la verificación guiada de [quickstart.md](quickstart.md) más la completa de la 001

**Target Platform**: sin cambios (ordenador; navegadores actuales de escritorio). Los estilos se comprueban también en una ventana de 375 px y con la ampliación del navegador al 200 %

**Project Type**: sin cambios (aplicación web local)

**Performance Goals**: página de inicio en < 1 s con unos miles de presupuestos (SC-012); el resto, igual que en la 001

**Constraints**: nada sale a internet (ni tipografías ni iconos externos); contraste AA; estados y avisos distinguibles sin color; ningún mensaje, cálculo ni regla existente cambia (FR-024)

**Scale/Scope**: 6 pantallas (se añade Inicio); 0 rutas nuevas; 1 columna nueva; 6 archivos de código tocados

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

| Principio | Evaluación | Estado |
|---|---|---|
| **I. Simplicidad ante todo** | Sin dependencias, archivos ni rutas nuevas. Caducado se deduce en vez de guardarse. El resumen reutiliza las listas existentes. La copia de seguridad no cambia de versión | ✅ Cumple |
| **II. Español de España y euro** | Textos nuevos (Inicio, estados, resumen) en español de España; importes y fechas con los formateadores existentes | ✅ Cumple |
| **III. Cero alcance fantasma** | Solo lo de la spec 002. Descartadas: filtros u orden por estado, historial de estados, gráficos, modo oscuro, iconos de terceros y estado en el PDF | ✅ Cumple |
| **IV. Verificable por persona no técnica** | Cada escenario y criterio tiene un paso en [quickstart.md](quickstart.md); la página verde/rojo comprueba la caducidad | ✅ Cumple |
| **V. Respeto por los datos** | Se añade un único dato (el estado) pedido en la spec; los presupuestos existentes se conservan; sin secretos | ✅ Cumple |

**Resultado del gate**: superado.

### Re-evaluación tras el diseño (Fase 1)

Revisados [data-model.md](data-model.md), [contracts/](contracts/) y [quickstart.md](quickstart.md):

- El único cambio de datos y API es el campo `estado`, como permite la spec (FR-009 a FR-015, FR-024).
- Ningún mensaje existente cambia. Los avisos "Falta tu nombre en Mi perfil" y "Falta tu NIF en Mi perfil" se mantienen tal cual, aunque el menú pase a decir "Perfil" ([research §8](research.md)).
- Cada escenario de aceptación y criterio de éxito tiene un paso en el quickstart.
- **Resultado**: ✅ superado.

## Project Structure

### Documentation (this feature)

```text
specs/002-mejora-presentacion/
├── spec.md
├── plan.md              # Este archivo
├── research.md          # Fase 0: decisiones y alternativas
├── data-model.md        # Fase 1: estado del presupuesto y migración
├── quickstart.md        # Fase 1: verificación guiada
├── contracts/
│   ├── sistema-visual.md      # Variables de diseño (fuente única) y componentes
│   ├── pantallas.md           # Cambios sobre contracts/pantallas.md de la 001
│   ├── api.md                 # Cambios sobre contracts/api.md de la 001
│   ├── pdf.md                 # Cambios sobre contracts/pdf.md de la 001
│   └── copia-de-seguridad.md  # Cambios sobre contracts/copia-de-seguridad.md de la 001
├── checklists/requirements.md
└── tasks.md             # Fase 2 (/speckit-tasks; no lo crea este comando)
```

### Source Code (repository root)

Misma estructura que la 001. Solo se tocan estos archivos:

```text
app/
├── index.html            # Menú: Inicio, Presupuestos, Clientes, Catálogo, Perfil; marca enlazada a #inicio
├── styles.css            # Reescrito: variables de diseño en :root (fuente única) + estilos mobile-first
└── js/
    ├── calculos.js       # + ESTADOS, estadoMostrado(); limpiar/validarPresupuesto admiten `estado`
    ├── app.js            # + pantalla Inicio, ruta #inicio, selector de estado, etiquetas de estado,
    │                     #   carga de Roboto desde pdfMake.vfs, textos del menú y títulos
    └── pdf.js            # Rediseño: mismos datos, paleta y tipografía comunes, pie con nº de página

servidor/
└── basedatos.js          # + columna `estado` (migración al arrancar), lectura, escritura y copia

tests/
└── comprobaciones.html   # + casos de estado y caducidad
```

**Structure Decision**: se conserva la estructura de la 001 sin mover ni crear archivos de código. `servidor/servidor.js` no cambia: las rutas ya pasan el presupuesto completo a `calculos.js` y `basedatos.js`. `app/vendor/` no cambia.

## Complexity Tracking

| Excepción | Por qué se necesita | Alternativa más simple descartada porque |
|---|---|---|
| Cambio de datos y API (columna `estado`) en una feature de presentación | La spec 002 (aclaración P1 → C) pide guardar el estado; el responsable autorizó tocar el servidor solo para esto | *Solo Caducado deducido*: no cubre Borrador, Enviado, Aceptado ni Rechazado |
| Valores de la paleta repetidos en `pdf.js` | pdfmake no lee CSS | *Generar el PDF desde HTML/CSS*: exigiría otra biblioteca o imprimir desde el navegador, descartado en la 001 (research §8) |
