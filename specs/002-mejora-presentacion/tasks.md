---

description: "Lista de tareas del rediseño Membrete"
---

# Tasks: Mejora de la presentación (rediseño Membrete)

**Input**: documentos de diseño en `/specs/002-mejora-presentacion/`

**Prerequisites**: [plan.md](plan.md), [spec.md](spec.md), [research.md](research.md), [data-model.md](data-model.md), [contracts/](contracts/), [quickstart.md](quickstart.md)

**Tests**: el plan pide casos nuevos en `tests/comprobaciones.html` para la reserva tipográfica. El resto se verifica con [quickstart.md](quickstart.md). No se crean otros tests.

**Organization**: las tareas se agrupan por historia de usuario de la spec (US1 a US7), por prioridad.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: se puede hacer en paralelo (archivo distinto y sin depender de tareas pendientes)
- **[Story]**: historia de usuario a la que pertenece
- **No se tocan**: `servidor/`, `app/js/calculos.js`, `app/js/api.js`, `app/js/zip.js`, `app/vendor/pdfmake.min.js` ni `app/vendor/vfs_fonts.js`
- **No cambian** textos ni comportamiento: en `app/js/app.js` solo se tocan la estructura y las clases, no las funciones de guardar, calcular o validar
- Las verificaciones con datos de prueba **sustituyen los datos reales**: se hacen después de T001

---

## Phase 1: Setup

**Purpose**: proteger los datos reales y guardar la v1 para poder comparar

- [X] T001 Hacer lo indicado en [quickstart.md](quickstart.md) §0 con la v1: copia de los datos reales, `copia-v1.json`, `pdf-v1.pdf` y capturas de las 6 pantallas. Todo **fuera del repositorio**
- [X] T002 Abrir `tests/comprobaciones.html` y confirmar que todo está en verde. Con la v1, exportar los presupuestos de `specs/003-exportar-todo-zip/datos-prueba/copia-200.json` y anotar cuánto tarda, para compararlo en T036. **Resultado (30/12/2026): 98 de 98 en verde; 51,6 s**

**Checkpoint**: sin T001 no se puede empezar; SC-007 y SC-008 dependen de esos archivos

---

## Phase 2: Foundational

**Purpose**: tipografías, valores de diseño y piezas comunes que usan todas las historias

- [X] T003 Descargar los tres `.ttf` de los orígenes de [research.md](research.md) §2 en una carpeta temporal, comprobar su SHA-256 y crear `app/vendor/fuentes.js`, que los añade en base64 a la variable global `vfs`. Si una huella no coincide, parar y avisar. Los `.ttf` y el script que los convierte no se guardan en el proyecto
- [X] T004 [P] Copiar el `OFL.txt` de cada proyecto, sin modificar, en `app/vendor/OFL-Newsreader.txt` y `app/vendor/OFL-InstrumentSans.txt`
- [X] T005 Añadir a `app/vendor/LEEME.md` las dos tipografías: origen, licencia, archivos incluidos y huellas de los `.ttf` y de `fuentes.js` (depende de T003 y T004)
- [X] T006 [P] En `app/index.html`: cargar `vendor/fuentes.js` justo después de `vendor/vfs_fonts.js`
- [X] T007 En `app/js/app.js`: cambiar `cargarRoboto()` por `cargarFuentes()`, que registra Roboto (400 y 500), Newsreader (400) e Instrument Sans (400 y 500), y actualizar su comentario (depende de T003 y T006)
- [X] T008 [P] En `app/styles.css`: sustituir el bloque `:root` por las variables de [contracts/sistema-visual.md](contracts/sistema-visual.md) §Variables y reescribir la base común con ellas: página, h1 y h2, hoja y bloques, cabecera de pantalla, botones, acciones de fila, campos, desplegables, opciones, casilla, botón de archivo, tablas, avisos, foco y desactivados. No debe quedar ninguna variable antigua ni ningún valor suelto
- [X] T009 En `app/js/app.js`: sustituir `tarjeta()` por `hoja()` y `bloque()`, y añadir `cabeceraPantalla(titulo, botones)`, con el título antes que los botones ([contracts/pantallas.md](contracts/pantallas.md) §Estructura). Adaptar las llamadas de las 6 pantallas para que sigan funcionando; cada historia termina después la suya. Cambiar las clases de los botones de fila a `accion` y `accion borrar` (depende de T007)
- [X] T010 Abrir las 6 pantallas de `app/index.html` (con el servidor en marcha) y comprobar que cargan sin errores en la consola, con las tipografías nuevas, y que los avisos (incluidos el avance y el aviso con **Cerrar** de la 003) se ven con el aspecto nuevo

**Checkpoint**: base lista. US4 puede avanzar en paralelo con las demás

---

## Phase 3: User Story 1 - Inicio (Priority: P1) 🎯 MVP

**Goal**: Inicio en una sola hoja, con contadores grandes e índice de secciones

**Independent Test**: [quickstart.md](quickstart.md) §2, filas de Inicio, con presupuestos en los cinco estados y con una instalación sin datos

- [X] T011 [US1] En `pantallaInicio` de `app/js/app.js`: una hoja con la invitación (si procede), "Tus presupuestos" y el índice de accesos como bloques. Se mantienen la carga todo o nada y las cuatro filas sin recuento si falla un dato
- [X] T012 [US1] En `app/styles.css`: contadores (2, 3 y 5 columnas según el ancho; solo la cifra de Enviado en `--acento`), índice con toda la fila pulsable e invitación (depende de T011)
- [X] T013 [US1] Verificar en la app las filas de Inicio de [quickstart.md](quickstart.md) §2, también a 375 px y con una cifra de 5 dígitos

**Checkpoint**: Inicio completo

---

## Phase 4: User Story 2 - Navegación común (Priority: P1)

**Goal**: la misma navegación en todas las pantallas, alineada con el contenido y usable con el teclado

**Independent Test**: recorrer las 6 pantallas con el ratón, con Tab y a 375 px

- [X] T014 [US2] En `app/styles.css`: cabecera fija y menú según [contracts/sistema-visual.md](contracts/sistema-visual.md) §Componentes. El subrayado de la sección actual es un borde, no una sombra. La cabecera, los avisos y la pantalla comparten ancho máximo y margen; añadir `scroll-padding-top`
- [X] T015 [US2] Verificar el resto de [quickstart.md](quickstart.md) §2 y el recorrido con Tab de §7: marca, título y hoja en la misma vertical en las 6 pantallas (SC-016), y ningún elemento tapado por la cabecera al retroceder

**Checkpoint**: navegación completa

---

## Phase 5: User Story 3 - Estados (Priority: P1)

**Goal**: una marca y una palabra para cada estado, iguales en los tres sitios

**Independent Test**: presupuestos en los cinco estados, vistos en Inicio, en el listado, en su pantalla e impresos en grises

- [X] T016 [US3] En `app/styles.css`: las cinco marcas como máscara con `currentColor`, con `print-color-adjust: exact`, y la palabra en la misma línea base que el resto de la fila ([contracts/sistema-visual.md](contracts/sistema-visual.md) §Estados). Eliminar las cajas y rellenos antiguos
- [X] T017 [US3] En `pantallaPresupuesto` de `app/js/app.js` y en `app/styles.css`: contenedor del desplegable de Estado con la marca superpuesta (`aria-hidden`, sin recibir clics, en píxeles enteros), que cambia al elegir otro valor. Usa los valores de `Presupuesto.estado` definidos en [data-model.md](data-model.md) (§Presupuesto: campo nuevo), sin cambiarlos. La etiqueta de Caducado y su nota siguen igual (depende de T016)
- [X] T018 [US3] Verificar en la app [quickstart.md](quickstart.md) §3 y §4, incluida la impresión sin "Gráficos de fondo" (basta con la vista previa; el papel es T038)

**Checkpoint**: estados completos y copias compatibles

---

## Phase 6: User Story 4 - PDF (Priority: P1)

**Goal**: un PDF que parece la carta de un estudio, con el mismo contenido que en la v1

**Independent Test**: comparar el PDF de referencia con `pdf-v1.pdf`

### Comprobaciones

- [X] T019 [P] [US4] En `tests/comprobaciones.html`: cargar `../app/js/pdf.js` y añadir el bloque **"Letras de reserva en el PDF"**, que debe fallar hasta T021. Casos de `Pdf.tramos`:
  - "Reforma de baño – 1.500,00 €": todo sin Roboto
  - "Pintar 30 m² de pared": solo "m²" en Roboto
  - "Ольга Примерова": todo en Roboto
  - "Estudio Ελλάδα y Ñandú": solo "Ελλάδα" en Roboto
  - Texto vacío: sin tramos ni errores
  - En todos, la unión de los tramos es idéntica al texto original, con sus espacios

### Implementación

- [X] T020 [US4] En `app/js/pdf.js`: sustituir `DISENO` por los colores y medidas de Membrete, y declarar las tres familias en `pdfMake.fonts` sin que falle si `pdfMake` no está cargado (la página de comprobaciones no lo carga) (depende de T003 y T006)
- [X] T021 [US4] En `app/js/pdf.js`: crear `tramos(texto)` con la lista de comunes de [research.md](research.md) §4 y exponerla como `Pdf.tramos`. T019 pasa a verde
- [X] T022 [US4] En `app/js/pdf.js`: reescribir la presentación de `construirDefinicion` según [contracts/pdf.md](contracts/pdf.md), con cifras de ancho fijo y sin ligaduras. Todo texto del usuario pasa por `tramos`. `generar` y `descargar` no cambian
- [X] T023 [US4] Verificar en la app [quickstart.md](quickstart.md) §5, salvo la impresión en papel (T038). Comprobar además con un nombre de cliente y una descripción muy largos

**Checkpoint**: PDF completo

---

## Phase 7: User Story 6 - Presupuesto sobre una hoja (Priority: P1)

**Goal**: la edición se parece al documento, con el Total junto a los impuestos

**Independent Test**: abrir un presupuesto, cambiar una línea y el IVA, y mirar la hoja y el total

- [X] T024 [US6] En `pantallaPresupuesto` de `app/js/app.js`: una sola hoja con los bloques datos, Cliente, Líneas y un bloque con Impuestos y Resumen en dos columnas; los botones, debajo y fuera de la hoja. "Nueva línea" y "Añadir del catálogo" se abren dentro de Líneas (depende de T017)
- [X] T025 [US6] En `app/styles.css`: campos de línea transparentes, fila alineada por línea base, error sin mover el texto, campo Cliente de 480 px como máximo, Impuestos y Resumen lado a lado desde 960 px, y el Total a 44 px (32 px en estrecho) (depende de T024)
- [X] T026 [US6] Verificar en la app las filas del presupuesto de [quickstart.md](quickstart.md) §6 y el recorrido a 375 px de §7: crear el presupuesto de referencia y descargar su PDF

**Checkpoint**: todas las historias P1 completas

---

## Phase 8: User Story 5 - Listado (Priority: P2)

**Goal**: leer de un vistazo quién, cómo va y cuánto

**Independent Test**: 15 presupuestos a 1280 × 800 px y a 375 px

- [X] T027 [US5] En `pantallaPresupuestos` de `app/js/app.js`: **Nuevo presupuesto** y **Exportar todo (.zip)** en la cabecera de pantalla, y el formulario o el aviso de "Primero da de alta a un cliente" en su propia hoja, encima de la tabla. La exportación debe seguir desactivando su botón mientras trabaja, también al volver al listado
- [X] T028 [US5] En `app/styles.css`: filas de 44 px; número, fecha y total sin partir; `Borrar` a 32 px de la acción anterior y en rojo solo con el ratón o el foco; recuadro de la tabla que no recorte el contorno del foco (depende de T027)
- [X] T029 [US5] Verificar en la app las filas del listado de [quickstart.md](quickstart.md) §6 y el Tab hasta `Borrar` a 375 px de §7. Solo si queda tapado, desplazar la tabla al recibir el foco en `app/js/app.js` ([research.md](research.md) §7)

**Checkpoint**: listado completo

---

## Phase 9: User Story 7 - Clientes, Catálogo y Perfil (Priority: P3)

**Goal**: las tres pantallas comparten hoja, tablas y formularios con el resto

**Independent Test**: crear y editar un cliente y un servicio, cambiar el logo y guardar el perfil

- [X] T030 [US7] En `pantallaClientes` y `pantallaServicios` de `app/js/app.js`: botón en la cabecera de pantalla y formulario en su propia hoja, encima de la lista
- [X] T031 [US7] En `pantallaPerfil` de `app/js/app.js`: una hoja con los bloques de datos y Copia de seguridad (depende de T030)
- [X] T032 [US7] En `app/styles.css`: ajustes propios de estas pantallas (vista del logo, notas y separación entre campos) (depende de T031)
- [X] T033 [US7] Verificar en la app las filas de Clientes, Catálogo y controles de [quickstart.md](quickstart.md) §6, y el cambio de logo en Perfil

**Checkpoint**: todas las historias completas

---

## Phase 10: Polish & verificación final

- [X] T034 Repasar `app/styles.css`, `app/js/app.js` y `app/js/pdf.js`: sin clases ni variables huérfanas, sin colores fuera de la lista cerrada, y colores de `DISENO` iguales a los de `:root`
- [X] T035 Verificar en la app [quickstart.md](quickstart.md) §1, §7 completo (teclado, 200 % y revisión de accesibilidad) y §8 (sin internet), y las dos últimas filas de §6 (aspecto general y textos idénticos a los de la v1)
- [ ] T036 Verificar la regresión de [quickstart.md](quickstart.md) §10: guías de la 001 y la 003, exportación de 200 presupuestos comparada con T002, y Firefox además de Edge o Chrome. **Hecho el 30/12/2026 en Edge y Chrome; falta Firefox**, que no está instalado en el equipo
- [X] T037 [P] Actualizar `CLAUDE.md`: tipografías y su archivo, en lugar de «Tipografía única Roboto»
- [ ] T038 👤 **Requiere a una persona**: imprimir en papel, en blanco y negro, el listado y un PDF ([quickstart.md](quickstart.md) §3 y §5)
- [ ] T039 👤 **Requiere a varias personas**: pruebas de [quickstart.md](quickstart.md) §9, con 5 personas (SC-008) y 3 personas (SC-009). Anotar el resultado
- [X] T040 Restaurar los datos reales guardados en T001 ([quickstart.md](quickstart.md) §0) y comprobar que están todos
- [X] T041 Actualizar `specs/README.md`: estado de la 002, aspecto en «Qué cambia una spec de otra», comprobaciones no hechas y defecto conocido de `Borrar`. Actualizar también el **Status** de `specs/002-mejora-presentacion/spec.md` (depende de T035 a T039). Al completar T036, T038 y T039, retirar lo pendiente

---

## Dependencies & Execution Order

### Entre fases

- **Setup** → **Foundational** → historias → **Polish**
- **US1, US2, US3 y US4** solo dependen de Foundational
- **US6** depende de US3: comparten el desplegable de Estado
- **US5** depende de US3 para mostrar las marcas de estado
- **US7** solo depende de Foundational

### Dentro de `app/js/app.js` y `app/styles.css`

Casi todas las historias tocan estos dos archivos. Aunque no dependan entre sí, **se hacen de una en una**, en el orden de la lista, para no pisarse.

### En paralelo

- T004, T006 y T008 a la vez que T003
- **Todo US4** (T019 a T023) a la vez que cualquier otra historia: solo toca `app/js/pdf.js` y `tests/comprobaciones.html`
- T037 en cualquier momento después de Foundational

```text
Persona o agente A: T011 → T012 → T013 → T014 → … (app.js y styles.css)
Persona o agente B: T019 → T020 → T021 → T022 → T023 (pdf.js y comprobaciones)
```

---

## Implementation Strategy

### Primera entrega para enseñar (MVP)

1. Setup y Foundational
2. US1 (Inicio): primera pantalla completa, para confirmar la dirección visual
3. **Parar y enseñarla** antes de seguir

Es una revisión interna: **no se publica**. La spec exige que la app y el PDF salgan juntos.

### Después

1. US2, US3 y US4: navegación, estados y PDF
2. US6: con ella se completan las historias P1
3. US5 y US7
4. Polish y publicación, con todos los criterios de éxito cumplidos

---

## Notes

- Hacer commit al terminar cada historia, si el responsable lo pide
- Si un valor no está en las listas cerradas de la spec, no se inventa: se consulta
- T038 y T039 no los puede dar por hechos un agente
