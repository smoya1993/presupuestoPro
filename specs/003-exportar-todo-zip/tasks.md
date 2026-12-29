---

description: "Lista de tareas de la exportación de todos los presupuestos en un .zip"
---

# Tasks: Exportar todos los presupuestos en un .zip

**Input**: documentos de diseño en `/specs/003-exportar-todo-zip/`

**Prerequisites**: [plan.md](plan.md), [spec.md](spec.md), [research.md](research.md), [data-model.md](data-model.md), [contracts/](contracts/), [quickstart.md](quickstart.md)

**Tests**: el plan pide casos nuevos en `tests/comprobaciones.html` para cada regla y para el .zip; el resto se verifica con [quickstart.md](quickstart.md). No se crean otros tests.

**Organization**: las tareas se agrupan por historia de usuario de la spec (US1 a US3).

## Format: `[ID] [P?] [Story] Description`

- **[P]**: se puede hacer en paralelo (archivo distinto y sin depender de tareas pendientes)
- **[Story]**: historia de usuario a la que pertenece
- Único archivo de código nuevo: `app/js/zip.js`. **No** se tocan `servidor/` ni `app/vendor/`

---

## Phase 1: Setup

**Purpose**: proteger los datos reales y tener un punto de partida

- [X] T001 Hacer lo indicado en [quickstart.md](quickstart.md) §0: descargar la copia de los datos reales como `mis-datos.json`, **fuera del repositorio**. Las verificaciones los sustituyen
- [X] T002 Abrir `tests/comprobaciones.html` y confirmar que todo está en verde antes de empezar

---

## Phase 2: Foundational

Sin tareas: la base necesaria (copia de seguridad, generador de PDF y avisos) ya existe.

---

## Phase 3: User Story 1 - Llevarme todos mis presupuestos de una vez (Priority: P1) 🎯 MVP

**Goal**: un clic descarga un .zip con un PDF por presupuesto con líneas y la copia de seguridad

**Independent Test**: con 3 presupuestos con líneas y el perfil completo, exportar, descomprimir y comparar los PDF con los sueltos ([quickstart.md](quickstart.md) §2 y §3)

### Comprobaciones

- [X] T003 [US1] En `tests/comprobaciones.html`: cargar `../app/js/zip.js` y añadir dos bloques, que deben fallar hasta T004 y T005:
  - **Nombres**: los 6 casos de la tabla de `nombreArchivoPdf` de [data-model.md](data-model.md), más uno con tilde descompuesta (NFD → NFC) y otro con un emoji en la posición 80, que no debe quedar partido.
  - **.zip**: `Zip.crc32` con el valor de control de [contracts/archivo-zip.md](contracts/archivo-zip.md). `Zip.crear` con dos archivos, uno con tildes: tipo `application/zip`, firmas de los tres tipos de registro, bit 11, método 0, número de entradas y contenido intacto. Leer un `Blob` es asíncrono: el resumen se pinta cuando termine esa lectura, y un error en ella cuenta como comprobación fallida

### Implementación

- [X] T004 [P] [US1] En `app/js/calculos.js`: crear y exportar `nombreArchivoPdf(presupuesto)` con los pasos y el orden de [data-model.md](data-model.md) "`nombreArchivoPdf(presupuesto)`" (FR-006, FR-007)
- [X] T005 [P] [US1] Crear `app/js/zip.js`: IIFE con `'use strict'` que expone `window.Zip` con `crear(archivos, fecha)` y `crc32(datos)`, según "Formato técnico" y "Funciones del navegador" de [contracts/archivo-zip.md](contracts/archivo-zip.md). Los tamaños se cuentan en bytes, también los de los nombres en UTF-8
- [X] T006 [P] [US1] En `app/js/pdf.js`: añadir `Pdf.generar(perfil, presupuesto)` según [research.md](research.md) §4: `getStream()` sin función de respuesta, unir los trozos en un `Uint8Array`, terminar con `end()` y rechazar si falla (también si falla de forma síncrona) o a los 30 segundos. Limpiar el temporizador al acabar. Usa `construirDefinicion`; `Pdf.descargar` no se modifica (FR-005, FR-017)
- [X] T007 [US1] En `app/index.html`: cargar `js/zip.js` después de `js/pdf.js` y antes de `js/app.js` (depende de T005)
- [X] T008 [US1] En `app/js/app.js`: extraer de `descargarCopia()` (en `pantallaPerfil`) un ayudante común `descargarBlob(blob, nombre)`. El botón de Perfil debe funcionar igual que antes (FR-017)
- [X] T009 [US1] En `app/js/app.js`: crear `exportarTodo()` fuera de las pantallas (depende de T004 a T008):
  - Guardar la fecha al pulsar y hacer **una sola** petición, `Api.archivo('/api/copia')`. Sus bytes, sin modificar, son el archivo de datos; leídos como JSON dan `perfil` y `presupuestos` (FR-008, FR-019).
  - Generar con `Pdf.generar`, de uno en uno, los presupuestos con líneas, en el orden de la copia y con una pausa mediante `MessageChannel` entre ellos ([research.md](research.md) §5).
  - Crear el .zip con los PDF y el archivo de datos, y descargarlo como `presupuestospro-copia-AAAA-MM-DD.zip` solo cuando esté completo (FR-003, FR-004, FR-014).
  - No comprobar `vigente(t)`: debe seguir al cambiar de pantalla (FR-018). Los errores van de momento a `fallo(e)`
- [X] T010 [US1] En `pantallaPresupuestos` de `app/js/app.js`: añadir a `.barra`, a la derecha de **Nuevo presupuesto**, el botón secundario **Exportar todo (.zip)**, siempre visible (FR-001), que llama a `exportarTodo`
- [X] T011 [US1] Verificar en la app [quickstart.md](quickstart.md) §1, §2 y §3. El aviso "Copia descargada" llega en la US2. Si no hay un Mac disponible, dejar ese paso anotado como pendiente, sin darlo por hecho
  - **Pendiente**: abrir el .zip en un Mac (§3). No había ninguno disponible

**Checkpoint**: el .zip se descarga completo y sus PDF coinciden con los sueltos. MVP listo para enseñar, pero no para publicar sin la US2: aún no avisa de los presupuestos sin PDF

---

## Phase 4: User Story 2 - Saber siempre qué ha pasado (Priority: P2)

**Goal**: avance visible en toda la app y un aviso claro en cada situación

**Independent Test**: exportar sin presupuestos, sin NIF, con un presupuesto sin líneas, con el logo dañado y con 50 presupuestos ([quickstart.md](quickstart.md) §4 y §6)

### Comprobaciones y datos de prueba

- [X] T012 [P] [US2] En `tests/comprobaciones.html`: añadir los 3 casos de `avisoSinPdf` de [data-model.md](data-model.md) y los de `motivoBloqueoPerfil` (sin nombre, sin NIF, completo y `null`). Los casos existentes de `motivoBloqueoPdf` no se tocan y deben seguir en verde
- [X] T013 [P] [US2] Crear `copia-50.json`, `copia-200.json` y `copia-logo-danado.json` en `specs/003-exportar-todo-zip/datos-prueba/` ([research.md](research.md) §8), con un script desechable que **no** se guarda en el repositorio:
  - Datos inventados, sin personas ni empresas reales, con el perfil completo y todos los presupuestos con líneas (unas 10 cada uno en las copias de 50 y 200).
  - `copia-logo-danado.json`: pocos presupuestos y un logo PNG que supera la validación, pero con el contenido dañado.
  - Las tres deben superar `Calculos.validarCopia` y restaurarse desde Perfil

### Implementación

- [X] T014 [US2] En `app/js/calculos.js`: añadir y exportar `motivoBloqueoPerfil(perfil)` y `avisoSinPdf(numeros)` según [data-model.md](data-model.md), y añadir a `MENSAJES` "No hay presupuestos que exportar" y "No se ha podido exportar. Inténtalo de nuevo.". `motivoBloqueoPdf` pasa a usar `motivoBloqueoPerfil` y devuelve lo mismo que hoy
- [X] T015 [P] [US2] En `app/index.html`: añadir dentro de `.avisos`, entre `#aviso-conexion` y `#aviso`, `#progreso-exportacion` (con `aria-live="off"`) y `#aviso-exportacion` (texto y botón **Cerrar**), ocultos al cargar ([contracts/pantallas.md](contracts/pantallas.md) "Zona de avisos")
- [X] T016 [P] [US2] En `app/styles.css`: colocar el texto y el botón **Cerrar** de `#aviso-exportacion`, solo con variables existentes. Una lista larga de números pasa a otra línea a 375 px. El `display` que se use no debe anular el atributo `hidden`
- [X] T017 [US2] En `app/js/app.js`: añadir el estado de la exportación fuera de las pantallas (depende de T014 y T015), según "Estado de la exportación" de [data-model.md](data-model.md):
  - Desactivar el botón nada más pulsar e impedir una segunda exportación. Al volver a pintar el listado, el botón nace desactivado si hay una en marcha; al terminar o fallar, se activa el que esté en pantalla en ese momento (FR-013).
  - Mostrar "Generando N de T…" en `#progreso-exportacion` antes de generar cada PDF, y ocultarlo siempre al acabar. Con T = 0 no se muestra
- [X] T018 [US2] En `exportarTodo()` de `app/js/app.js` (depende de T017): aplicar el "Orden de comprobaciones" de [data-model.md](data-model.md) y los avisos de la tabla de [contracts/pantallas.md](contracts/pantallas.md):
  - Sin presupuestos o con el perfil incompleto: aviso de error y ninguna descarga (FR-009, FR-010).
  - Al terminar: "Copia descargada" en el aviso general, o la lista de los que van sin PDF en `#aviso-exportacion`, que solo se quita con **Cerrar** o al empezar otra exportación (FR-011, FR-012).
  - Servidor detenido (`estado === 0`): solo el aviso de conexión existente. Cualquier otro fallo: el mensaje de FR-014, nunca el error interno
- [X] T019 [US2] Verificar en la app [quickstart.md](quickstart.md) §1, §4 y §6. Si en §6 no se puede trabajar con normalidad durante la exportación, parar y reconsiderar [research.md](research.md) §5 antes de seguir

**Checkpoint**: ninguna exportación termina en silencio ni parece completa sin serlo

---

## Phase 5: User Story 3 - Recuperar mis datos con el archivo del .zip (Priority: P3)

**Goal**: el `.json` del .zip se restaura con el botón que ya existe en Perfil

**Independent Test**: exportar, borrar y restaurar ([quickstart.md](quickstart.md) §5)

No hay nada que construir: lo resuelve T009 al incluir la copia sin modificar.

- [X] T020 [US3] Verificar en la app [quickstart.md](quickstart.md) §5, incluido el presupuesto sin líneas. Si algo no se recupera, corregir `exportarTodo()` en `app/js/app.js`, no la restauración

**Checkpoint**: las tres historias funcionan

---

## Phase 6: Cierre

**Purpose**: pasos finales del [plan.md](plan.md), en este orden

- [X] T021 Abrir `tests/comprobaciones.html`: todo en verde
- [X] T022 Completar [quickstart.md](quickstart.md): §7 (aspecto, teclado, sin internet y regresión de Perfil) y cualquier paso pendiente de §2 a §6. Al acabar, restaurar `mis-datos.json`
  - Hecho el 29/12/2026 de forma automatizada, con Chrome y una copia aislada de la app (los datos reales no se han tocado): §1 a §7, salvo lo que sigue. **Sin probar, aceptado así el 29/12/2026**: §3 en un Mac (los nombres del .zip van en UTF-8 y se descomprimen bien en Windows)
  - Completado después, también de forma automatizada, lo que quedaba de §7: a 1280 y 375 px se llega con Tab a **Exportar todo (.zip)** y a **Cerrar**, se pulsan con el teclado (Intro a 1280 px, Espacio a 375 px) y su foco se ve; la exportación funciona con Chrome sin acceso a nada fuera del ordenador
  - Encontrado de paso, sin corregir (es de la 002, no de la exportación): a 375 px, al llegar con Tab a **Borrar** en el listado, la tabla no se desplaza y el botón queda casi entero fuera de la vista
- [X] T023 Actualizar en `specs/README.md` el estado de la spec 003, su recuento de tareas y lo que quede pendiente
- [X] T024 Actualizar `CLAUDE.md` según el paso 4 de "Fase final" de [plan.md](plan.md): solo decisiones transversales ya comprobadas, una línea por decisión con `[003]`. Si ninguna lo cumple, no se toca

---

## Dependencies & Execution Order

```text
T001, T002
   └─ US1: T003 → (T004 ∥ T005 ∥ T006) → T007 → T008 → T009 → T010 → T011
        ├─ US2: (T012 ∥ T013) → T014 → T017 → T018 → T019
        │       (T015 ∥ T016) ────────┘
        └─ US3: T020
              └─ Cierre: T021 → T022 → T023 → T024
```

- **US1**: no depende de otras historias.
- **US2**: amplía `exportarTodo()`, así que necesita la US1.
- **US3**: solo necesita la US1; se puede verificar antes o después de la US2.
- T008, T009, T010, T017 y T018 tocan `app/js/app.js`: siempre de una en una.

## Parallel Example

```text
US1, tras T003:  T004 (calculos.js) · T005 (zip.js) · T006 (pdf.js)
US2, al empezar: T012 (comprobaciones.html) · T013 (datos-prueba/) · T015 (index.html) · T016 (styles.css)
US3:             una sola tarea
```

## Implementation Strategy

1. **MVP**: fases 1 y 3 (T001 a T011). Parar y comprobar el .zip con presupuestos reales.
2. **Publicable**: añadir la US2 (T012 a T019). Una copia incompleta que parece completa es peor que no tenerla.
3. **Seguro de vida comprobado**: US3 (T020).
4. **Cierre**: T021 a T024.

Conviene hacer un commit al terminar cada fase.
