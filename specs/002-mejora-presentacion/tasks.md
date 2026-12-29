---

description: "Lista de tareas de la mejora de la presentación de PresupuestosPro"
---

# Tasks: Mejora de la presentación de PresupuestosPro

**Input**: documentos de diseño en `/specs/002-mejora-presentacion/`

**Prerequisites**: [plan.md](plan.md), [spec.md](spec.md), [research.md](research.md), [data-model.md](data-model.md), [contracts/](contracts/), [quickstart.md](quickstart.md)

**Tests**: el plan amplía la página de comprobaciones existente (`tests/comprobaciones.html`) con el estado y la caducidad; el resto se verifica con [quickstart.md](quickstart.md). No se crean otros tests.

**Organization**: las tareas se agrupan por historia de usuario de la spec (US1 a US5) para poder implementar y comprobar cada una por separado.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: se puede hacer en paralelo (archivo distinto y sin depender de tareas pendientes)
- **[Story]**: historia de usuario a la que pertenece (US1 a US5)
- Rutas reales del proyecto (plan.md, "Decisiones tomadas"): `app/`, `app/styles.css`, `app/js/*.js`, `servidor/basedatos.js`, `tests/comprobaciones.html`. **No** se crean archivos de código ni se toca `servidor/servidor.js` ni `app/vendor/`

---

## Phase 1: Setup

**Purpose**: dejar una referencia del estado actual para poder comparar después

- [X] T001 Con la versión actual en marcha, guardar `copia-antes.json` (copia de seguridad) y `pdf-antes.pdf` (PDF del presupuesto de referencia) fuera del repositorio, y tener un presupuesto con fecha de emisión 01/11/2026 o anterior, según [quickstart.md](quickstart.md) §0
- [X] T002 Abrir `tests/comprobaciones.html` y anotar que todas las comprobaciones actuales están en verde (punto de partida de la regresión)

---

## Phase 2: Foundational (requisitos previos que bloquean las historias)

**Purpose**: el dato `estado` de punta a punta, las variables de diseño y la tipografía, que usan todas las historias

**⚠️ CRITICAL**: ninguna historia puede empezar hasta terminar esta fase

- [X] T003 [P] En `app/js/calculos.js`: añadir y exportar `ESTADOS` y `ETIQUETAS_ESTADO` (textos de [data-model.md](data-model.md) "Textos de los estados") y `estadoMostrado(presupuesto, hoy)` según el valor calculado "Estado mostrado" de data-model.md. `limpiarPresupuesto` debe conservar `estado`, y `validarPresupuesto` validarlo, según [data-model.md](data-model.md) `Presupuesto.estado`. Los mensajes existentes (`MENSAJES`) no se tocan
- [X] T004 [P] En `tests/comprobaciones.html`: añadir el bloque "Estado mostrado" con los 6 casos de referencia de [data-model.md](data-model.md). Añadir también estos casos de `Presupuesto.estado`: `limpiarPresupuesto` sin `estado` → `'borrador'`; `validarPresupuesto` con `'pagado'` → no válido; `validarCopia` con una copia sin `estado` → válida; `validarCopia` con `"estado": "caducado"` → no válida ([contracts/copia-de-seguridad.md](contracts/copia-de-seguridad.md))
- [X] T005 En `servidor/basedatos.js` (depende de T003): migración al arrancar con `PRAGMA table_info` + `ALTER TABLE ... ADD COLUMN estado` según [data-model.md](data-model.md) "Cambio en la tabla `presupuestos`" (`Presupuesto.estado`). Añadir `estado` a `CAMPOS_PRESUPUESTO`, `insertarPresupuesto`, `actualizarPresupuesto` y `crearPresupuesto` (este último con `'borrador'`). La exportación y `restaurarCopia` lo incluyen automáticamente vía `limpiarPresupuesto`
- [X] T006 [P] En `app/styles.css`: sustituir el bloque `:root` por todas las variables de [contracts/sistema-visual.md](contracts/sistema-visual.md) (color, estados, tipografía, espacio, bordes, sombra y ancho máximo). Aplicar `--fuente`, `--texto-s`, `--interlineado` y los colores base a `body`, y el foco visible común (`:focus-visible`). Mientras T019 no esté hecha, mantener temporalmente como alias los nombres antiguos que usen las reglas actuales (`--texto`, `--primario`…), para no romper nada
- [X] T007 En `app/js/app.js` (sección "Arranque"): registrar Roboto 400 y 500 con `FontFace` a partir de `window.pdfMake.vfs['Roboto-Regular.ttf']` y `['Roboto-Medium.ttf']` (base64 → ArrayBuffer) y `document.fonts.add`. Si falla, no se muestra nada y se usa la tipografía de reserva ([research.md](research.md) §2)
- [X] T008 En `app/js/app.js`: incluir `estado: p.estado` en el cuerpo del `Api.put` de `guardar()` dentro de `pantallaPresupuesto`. Sin esto, cualquier edición devolvería el presupuesto a Borrador ([contracts/api.md](contracts/api.md), `Presupuesto.estado` de [data-model.md](data-model.md)). Añadir también el ayudante `etiquetaEstado(estadoMostrado)`, que devuelve `el('span', { className: 'estado estado-' + valor }, C.ETIQUETAS_ESTADO[valor])`

**Checkpoint**: `tests/comprobaciones.html` en verde (bloque nuevo incluido); al arrancar, los presupuestos existentes tienen `estado: "borrador"` en `GET /api/presupuestos`; editar un presupuesto no cambia su estado

---

## Phase 3: User Story 1 - Entrar por una página de inicio y orientarse (Priority: P1) 🎯 MVP

**Goal**: la raíz muestra Inicio, con el resumen de actividad y los accesos a las cuatro secciones

**Independent Test**: abrir `http://localhost:3210` con datos y sin datos, y comprobar el resumen y los accesos ([quickstart.md](quickstart.md) §2)

- [X] T009 [US1] En `render()` de `app/js/app.js`: el hash vacío y cualquier hash desconocido llevan a `#inicio` (con `history.replaceState` o `location.replace`, como ahora con `#presupuestos`). Añadir `inicio: pantallaInicio` a `pantallas` y `marcarMenu('inicio')`. `#presupuesto/<id>` sigue destacando Presupuestos
- [X] T010 [US1] En `app/js/app.js`, crear `pantallaInicio(t)` según [contracts/pantallas.md](contracts/pantallas.md) §Inicio:
  - Pintar primero solo el título "Inicio". Pedir con `Promise.all` `/api/perfil`, `/api/presupuestos`, `/api/clientes` y `/api/servicios` y pintar el resto de una vez. Si algo falla, `fallo(e)`, ninguna cifra ni invitación, y las 4 tarjetas de acceso **sin** recuento.
  - Mostrar **una sola** invitación: la del perfil si falta el nombre o el NIF; si no, la de clientes si no hay ninguno; si no, ninguna (textos de [contracts/pantallas.md](contracts/pantallas.md) §Inicio).
  - Mostrar los 5 contadores con `etiquetaEstado`, calculados con `C.estadoMostrado(p, C.hoy())` según el "Resumen de la página de inicio" de [data-model.md](data-model.md), y debajo "Total: N presupuestos", en singular cuando N = 1.
  - Mostrar las 4 tarjetas de acceso como enlaces (`<a href="#presupuestos">`…) con sus textos y recuentos, en singular cuando N = 1 ("1 cliente", "1 servicio"). Los contadores de estado son texto, no enlaces ni botones.
  - Comprobar `vigente(t)` antes de pintar.
- [X] T011 [US1] En `app/styles.css`, añadir los estilos de Inicio según [contracts/sistema-visual.md](contracts/sistema-visual.md) (componentes y puntos de corte):
  - Rejilla de contadores: cifra en `--texto-xxl` y peso destacado; en una fila desde 960 px.
  - Rejilla de tarjetas de acceso: 1, 2 o 4 columnas según el ancho, con los estados normal, al pasar el ratón, con el foco y al pulsar de [contracts/sistema-visual.md](contracts/sistema-visual.md) §Componentes "Tarjeta de acceso". Contadores sin cursor de mano ni efecto al pasar el ratón.
  - Bloque de invitación.
  - Solo con `var(--…)`.

**Checkpoint**: US1 se puede comprobar sola; las secciones siguen funcionando como antes

---

## Phase 4: User Story 2 - Moverse entre secciones con una navegación común (Priority: P1)

**Goal**: el mismo menú en todas las pantallas, con Inicio, la sección actual destacada y la marca enlazada a Inicio

**Independent Test**: desde cada pantalla, llegar a todas las demás con 1 clic, también en una ventana de 375 px ([quickstart.md](quickstart.md) §2)

- [X] T012 [P] [US2] En `app/index.html`: convertir la marca en `<a class="marca" href="#inicio">PresupuestosPro</a>`. El menú queda Inicio (`#inicio`, `data-seccion="inicio"`), Presupuestos, Clientes, **Catálogo** (`href="#servicios"`, `data-seccion="servicios"`) y **Perfil** (`href="#perfil"`). Las direcciones no cambian ([research.md](research.md) §8)
- [X] T013 [US2] En `app/js/app.js`: los títulos `h1` pasan de "Servicios" a "Catálogo" y de "Mi perfil" a "Perfil", y el botón "Ir a Servicios" pasa a "Ir a Catálogo". **No** cambiar `MENSAJES` de `app/js/calculos.js` (FR-024; [contracts/pantallas.md](contracts/pantallas.md) §Catálogo y Perfil)
- [X] T014 [US2] En `app/styles.css`: cabecera y menú mobile-first según [contracts/sistema-visual.md](contracts/sistema-visual.md) §Componentes. La marca va como enlace sin subrayado. En estrecho, la marca en una fila y el menú debajo; si no cabe, pasa a una segunda fila (sin abreviar ni desplazar). Enlaces de alto mínimo `--alto-control` y separación `--espacio-2`. El enlace con `[aria-current="page"]` va en `--color-primario`, con peso destacado y subrayado inferior de 3 px. Se mantiene pegada arriba (`sticky`)

**Checkpoint**: US1 y US2 funcionan; los enlaces antiguos `#servicios` y `#perfil` abren Catálogo y Perfil

---

## Phase 5: User Story 3 - Llevar el estado de cada presupuesto (Priority: P1)

**Goal**: elegir el estado en el presupuesto y verlo en el listado; Caducado aparece solo cuando toca

**Independent Test**: [quickstart.md](quickstart.md) §3 y §4 (estados, caducidad, persistencia y copia de seguridad)

- [X] T015 [US3] En `pantallaPresupuestos` de `app/js/app.js`: añadir la columna **Estado** entre Cliente y Fecha de emisión, con `etiquetaEstado(C.estadoMostrado(p, C.hoy()))` ([contracts/pantallas.md](contracts/pantallas.md) §Presupuestos; valor "Estado mostrado" de [data-model.md](data-model.md))
- [X] T016 [US3] En la cabecera de `pantallaPresupuesto` de `app/js/app.js`, añadir `campo('Estado', select)` con las 4 opciones de `C.ESTADOS` y sus etiquetas, según [data-model.md](data-model.md) `Presupuesto.estado`:
  - Al cambiar, `p.estado = select.value; guardar();` y repintar la zona de caducidad. Si el guardado falla, se usa el tratamiento existente de `guardar()` (aviso de error); el desplegable no se revierte.
  - La zona de caducidad muestra la etiqueta Caducado y la nota *"La validez venció el dd/mm/aaaa. Cambia la fecha de emisión o marca la respuesta del cliente."* cuando `C.estadoMostrado(p, C.hoy()) === 'caducado'`. Se repinta también al cambiar la fecha de emisión (en `pintarValidez` o en el `onchange` de la fecha).
- [X] T017 [US3] En `app/styles.css`: clases `.estado` y `.estado-borrador`, `-enviado`, `-aceptado`, `-rechazado` y `-caducado` con las variables `--estado-*` y los rasgos que no dependen del color de [contracts/sistema-visual.md](contracts/sistema-visual.md) §Estados (discontinuo, contorno, relleno, **borde doble** y cursiva; ningún tachado). `.estado` con `print-color-adjust: exact` y `-webkit-print-color-adjust: exact` (FR-026). Estilo de la nota de caducidad

**Checkpoint**: US3 completa; el resumen de Inicio (US1) cuenta ya todos los estados reales

---

## Phase 6: User Story 4 - Un PDF con imagen profesional (Priority: P1)

**Goal**: mismo contenido y mismas cifras, con la presentación nueva

**Independent Test**: comparar con `pdf-antes.pdf` y probar 40 líneas, sin logo y en blanco y negro ([quickstart.md](quickstart.md) §5)

- [X] T018 [P] [US4] En `app/js/pdf.js`: crear el bloque `DISENO` con los valores de [contracts/sistema-visual.md](contracts/sistema-visual.md), con un comentario que remita a `app/styles.css`, y quitar la constante `GRIS`. Rediseñar `construirDefinicion` según [contracts/pdf.md](contracts/pdf.md):
  - Márgenes `[48, 48, 48, 56]`.
  - Cabecera con el título en color primario y espaciado entre letras, y etiquetas en `texto-suave`. Logo con `fit: [150, 60]` (sin deformar ni recortar) alineado arriba con el título. Sin logo, alineada a la izquierda.
  - Filete de 1,5 pt bajo la cabecera (`canvas` con una línea).
  - Encabezados "Emisor" y "Cliente" (este último con el texto exacto de la 001).
  - Tabla con un `layout` propio: fondo en la cabecera (sin pasar los textos a mayúsculas), líneas de 0,5 pt y relleno de 6 pt. Mantener `headerRows: 1`.
  - Desglose de 220 pt con el total en un recuadro `primario-suave` y borde superior, en 14 pt, con `unbreakable: true`.
  - `footer(paginaActual, totalPaginas)` con "Presupuesto AAAA-NNN" y "Página X de Y".

  No cambian los textos, el orden, los formatos, `info` ni el nombre del archivo (FR-022). El estado no aparece.

**Checkpoint**: US4 completa sin depender de US1 a US3

---

## Phase 7: User Story 5 - Una aplicación con aspecto profesional y coherente (Priority: P2)

**Goal**: todas las pantallas con los mismos componentes, mobile-first y accesibles

**Independent Test**: recorrer las 6 pantallas en ancho y a 375 px y repetir la verificación de la 001 ([quickstart.md](quickstart.md) §6 y §7)

- [X] T019 [US5] En `app/styles.css`, reescribir mobile-first todas las reglas de componentes según [contracts/sistema-visual.md](contracts/sistema-visual.md):
  - Pantalla, títulos, tarjeta, barra, botones (principal, secundario, peligro, pequeño), campos y errores, opciones, tablas y `.tabla-envoltorio`, resumen con `.total` destacado (FR-017), lista del catálogo y vista del logo.
  - Estilos base para pantalla estrecha y `@media (min-width: 640px)` y `(min-width: 960px)`. Eliminar el `@media (max-width: 640px)` antiguo y los alias temporales de T006.
  - Ningún color, tamaño ni espacio suelto fuera de `:root`; espacios según las "Reglas de espaciado" del contrato.
  - Botones, campos y desplegables con alto mínimo `--alto-control` (`--alto-control-pequeno` en filas de tabla) (FR-020).
  - Cabecera de tabla en `xs`, peso destacado, `--color-texto-suave` y fondo `--color-fondo`, sin mayúsculas (igual que el PDF).
  - Tabla de líneas: descripción con `min-width: 180px` y campos numéricos de 88 px; "Añadir línea" y totales fuera de `.tabla-envoltorio`. Ningún alto fijo (zoom al 200 %).
  - Los controles desactivados usan `--color-texto-suave` sobre `--color-fondo` en vez de `opacity`, para cumplir el contraste (FR-019).
- [X] T020 [US5] En `app/styles.css`: avisos `.aviso`, `.aviso-error`, `.aviso-ok` y el aviso de información, con un borde izquierdo de 4 px y el símbolo con `::before` en `--fuente-simbolos` (✕, ✓ y ℹ, con texto alternativo vacío: `content: "✕" / ""`), sin cambiar sus textos (FR-018; [research.md](research.md) §2 y §10)
- [X] T021 [US5] En `app/js/app.js`: sustituir los `style:` en línea (márgenes `12px` en `.barra` y `.campo`, y `margin: 0`) por clases utilitarias (p. ej. `.barra-pie`, `.campo-separado`), definidas en `app/styles.css` con variables de espacio (FR-016). En `mostrarAviso`, poner `role="alert"` cuando el tipo es error y quitarlo en los demás (FR-018)

**Checkpoint**: todas las historias funcionan; aspecto coherente en todas las pantallas

---

## Phase 8: Polish & Cross-Cutting Concerns

- [X] T022 [P] Revisar `app/styles.css` y `app/js/pdf.js`: en `styles.css` no puede quedar ningún color hexadecimal ni tamaño suelto fuera de `:root`; solo los 13 colores de la paleta y las combinaciones de texto y fondo de la tabla de contraste; ningún `tabindex` positivo ni `outline: none` sin sustituto; se cumplen los criterios de sobriedad de FR-016 (sin degradados, una sola sombra, sin animaciones). El bloque `DISENO` de `pdf.js` debe coincidir con [contracts/sistema-visual.md](contracts/sistema-visual.md)
- [X] T023 [P] Actualizar la sección "Reglas comunes" de `specs/001-presupuestospro-v0/contracts/pantallas.md` con una nota que remita a [contracts/pantallas.md](contracts/pantallas.md) de la 002 (el menú y la página de inicio han cambiado)
- [X] T024 Abrir `tests/comprobaciones.html`: todo en verde ([quickstart.md](quickstart.md) §1)
- [X] T025 Ejecutar [quickstart.md](quickstart.md) §2 a §6 y §8 completos (inicio, navegación, estados, copia de seguridad con `copia-antes.json`, PDF frente a `pdf-antes.pdf`, ventana de 375 px y rendimiento)
  - Hecho el 29/12/2026 de forma automatizada, con Chrome y una copia aislada de la app (los datos reales no se han tocado): §2 a §6 y §8, salvo lo que sigue. **Sin probar, aceptado así el 29/12/2026**: las pruebas con personas de SC-008 y SC-009, y ver en papel el listado y el PDF en blanco y negro (comprobado solo en pantalla: listado en escala de grises y con estilos de impresión)
  - §8 (SC-012), superado: con 1.000 a 5.000 presupuestos de 10 líneas, Inicio tarda entre 0,6 y 1 s, pero la primera carga con el navegador recién abierto tarda entre 1,2 y 1,5 s. También pasa sin ningún presupuesto (2 s), así que no depende de la cantidad de datos. Decidido el 29/12/2026: esa primera carga no cuenta
- [X] T026 Repetir entera la verificación guiada de `specs/001-presupuestospro-v0/quickstart.md`, apartados 2 a 8 ([quickstart.md](quickstart.md) §7)
  - Hecho el 29/12/2026 de forma automatizada, con Chrome (y Edge como segundo navegador) y una copia aislada de la app: todo correcto. Los 5 minutos de SC-001 no se han cronometrado con una persona

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (fase 1)**: sin dependencias. T001 debe hacerse **antes** de cambiar ningún archivo
- **Foundational (fase 2)**: depende de Setup y **bloquea** todas las historias. T005 depende de T003; T008 debe terminarse antes que cualquier tarea de `app.js` posterior
- **Historias (fases 3 a 7)**: dependen de la fase 2. Pueden hacerse en orden de prioridad o en paralelo, salvo por los archivos compartidos (ver más abajo)
- **Polish (fase 8)**: depende de las historias que se quieran entregar

### User Story Dependencies

- **US1 (P1)**: solo de la fase 2. Sin US3 muestra todos los presupuestos en Borrador, que es correcto
- **US2 (P1)**: solo de la fase 2. Sin US1, la entrada Inicio del menú existe, pero la ruta `#inicio` cae en la pantalla por defecto hasta T009
- **US3 (P1)**: solo de la fase 2
- **US4 (P1)**: solo de la fase 2; en la práctica, únicamente de que las variables de [contracts/sistema-visual.md](contracts/sistema-visual.md) estén cerradas
- **US5 (P2)**: de la fase 2; conviene hacerla después de US1 a US3, porque reescribe los estilos que esas historias añaden

### Archivos compartidos (limitan el paralelismo)

- `app/js/app.js`: T007, T008, T009, T010, T013, T015, T016 y T021, **en secuencia**
- `app/styles.css`: T006, T011, T014, T017, T019 y T020, **en secuencia**
- Archivos con una sola tarea, que se pueden hacer en paralelo: `app/js/calculos.js` (T003), `tests/comprobaciones.html` (T004), `servidor/basedatos.js` (T005), `app/index.html` (T012) y `app/js/pdf.js` (T018)

### Parallel Opportunities

- Fase 2: T003, T004 y T006 a la vez; después, T005 en paralelo con T007 y T008
- Con la fase 2 terminada: T012 (index.html) y T018 (pdf.js) en paralelo con cualquier tarea de `app.js` o `styles.css`
- Fase 8: T022 y T023 en paralelo

---

## Parallel Example: fase 2 y US4

```text
# Fase 2, a la vez (archivos distintos):
Task: "T003 ESTADOS, ETIQUETAS_ESTADO y estadoMostrado en app/js/calculos.js"
Task: "T004 casos de estado y caducidad en tests/comprobaciones.html"
Task: "T006 variables de diseño en :root de app/styles.css"

# Con la fase 2 terminada, a la vez que se trabaja en app.js:
Task: "T012 menú y marca en app/index.html"
Task: "T018 rediseño del PDF en app/js/pdf.js"
```

---

## Implementation Strategy

### MVP First (US1)

1. Fase 1 (T001 a T002) y fase 2 (T003 a T008)
2. Fase 3: US1 (T009 a T011)
3. **Parar y validar**: [quickstart.md](quickstart.md) §2 (Inicio y resumen)

### Incremental Delivery

1. Base → US1 (Inicio) → US2 (menú común) → US3 (estados) → US4 (PDF) → US5 (aspecto completo)
2. Tras cada historia, repasar su "Independent Test" y abrir `tests/comprobaciones.html`
3. Al final, fase 8 con la regresión completa de la 001

---

## Notes

- [P] = archivo distinto y sin dependencias pendientes
- Ningún mensaje, cálculo ni regla de la 001 cambia (FR-024): ante la duda, se deja el texto como está
- Hacer un commit tras cada tarea o grupo lógico
- Los puntos de la [checklist de UX](checklists/ux.md) están resueltos en la spec y los contratos (2026-12-23; ver spec §Clarifications "Revisión de la checklist de UX"). En particular: los avisos "… en Mi perfil" no cambian (CHK018) y US3-9 y US3-10 ya no mencionan Caducado (CHK019)
