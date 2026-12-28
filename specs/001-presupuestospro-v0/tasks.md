---

description: "Lista de tareas de implementación de PresupuestosPro v0"
---

# Tasks: PresupuestosPro v0

**Input**: Documentos de diseño en `specs/001-presupuestospro-v0/`

**Prerequisites**: [plan.md](plan.md), [spec.md](spec.md), [research.md](research.md), [data-model.md](data-model.md), [contracts/](contracts/), [quickstart.md](quickstart.md)

**Tests**: la spec no pide TDD. Solo se incluye lo que el plan define como forma de probar: `tests/comprobaciones.html` (comprueba `app/js/calculos.js` en verde/rojo) y la verificación guiada de [quickstart.md](quickstart.md).

**Organization**: tareas agrupadas por historia de usuario para poder implementarlas y probarlas por separado.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: se puede hacer en paralelo (archivo distinto, sin depender de tareas pendientes)
- **[Story]**: historia de usuario a la que pertenece (US1…US7)
- Rutas relativas a la raíz del repositorio (`c:\Repositorio\presupuestosPRO\presupuestoPRO`)

## Convenciones para todas las tareas

- **Citas de campos**: `data-model.md Entidad.campo` remite a la tabla de esa entidad en [data-model.md](data-model.md) (Perfil, Servicio, Cliente, Presupuesto, Línea, Contador). Es la fuente canónica de tipos, obligatoriedad, valores permitidos y mensajes de error; no se repiten aquí.
- **Unidades** (data-model.md "Convenciones"): importes en céntimos enteros, cantidades en centésimas enteras, porcentajes enteros, fechas `AAAA-MM-DD`. Los valores calculados nunca se guardan.
- **Sin dependencias**: servidor solo con módulos integrados de Node (`node:http`, `node:sqlite`, `node:fs`, `node:path`), sin `package.json`, sin npm y sin framework. Navegador con scripts clásicos (sin módulos ES ni compilación).
- **Validar en los dos lados**: toda validación vive en `app/js/calculos.js`; las pantallas la usan para avisar al momento y el servidor la vuelve a aplicar antes de guardar (contracts/api.md "Reglas generales").
- **Textos** exactamente como aparecen en spec.md y contracts/, en español de España (FR-020).
- **Cero alcance fantasma** (constitución III): no añadir nada que no esté en spec.md ni en contracts/.

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: entorno de desarrollo y estructura del proyecto

- [X] T001 Actualizar Node.js en el equipo de desarrollo a 24 LTS (hay instalada la v16.17.0, sin soporte) y comprobar que `node --version` muestra v24+ y que `node -e "require('node:sqlite')"` funciona; anotar si muestra aviso de "experimental" (lo resolverá T050) — research.md §2 — Hecho (2026-12-11): Node 24.24.0 instalado con nvm junto a la 16.17.0, sin cambiar la versión activa del equipo (`nvm use 24.24.0` para activarla); `node:sqlite` funciona sin aviso de "experimental"
- [X] T002 Crear la estructura de carpetas `app/js/`, `app/vendor/`, `servidor/` y `tests/` según plan.md "Project Structure", y un `.gitignore` en la raíz que excluya `datos/`
- [X] T003 [P] Descargar pdfmake (build de navegador) a `app/vendor/pdfmake.min.js` y `app/vendor/vfs_fonts.js` (incluye Roboto) y escribir `app/vendor/LEEME.md` con la versión exacta, la URL de origen y la licencia — research.md §8

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: servidor, base de datos, reglas compartidas, armazón de pantallas y alta de clientes (US1 necesita al menos un cliente para crear un presupuesto)

**⚠️ CRITICAL**: ninguna historia puede empezar hasta terminar esta fase

- [X] T004 Crear `app/js/calculos.js` como script clásico con exportación doble (`module.exports` si existe `module`; si no, `window.Calculos`) para que lo carguen el navegador y `servidor/servidor.js` con `require('../app/js/calculos.js')`. Funciones base: `redondear` (medio céntimo hacia arriba, research §5), `parsearImporte` ("1500,50" o "1500.50" → céntimos; `null` si vacío, no numérico o con más de 2 decimales), `parsearCantidad` (texto → centésimas, mismas reglas), `formatearEuros` (formateador propio `1.500,00 €`, negativos `−300,00 €`, research §6), `formatearCantidad` (`1`, `2,5`), `formatearPorcentaje` (`21 %`), `formatearFecha` (`AAAA-MM-DD` → `dd/mm/aaaa`), `parsearFecha` (`dd/mm/aaaa` → `AAAA-MM-DD`; `null` si la fecha no es válida), `sumarDias` (en UTC, research §7), `hoy` (fecha local del ordenador como `AAAA-MM-DD`), `esFechaValida` y `generarId(prefijo)` (formato de data-model.md "Convenciones", p. ej. `c-1733312345678-a1b2`)
- [X] T005 Añadir a `app/js/calculos.js` `validarPerfil` (data-model.md Perfil.irpfHabitual y Perfil.logo; Perfil.nombre y Perfil.nif NO se exigen al guardar, solo al descargar el PDF) y `validarCliente` (data-model.md Cliente.nombre, Cliente.tipo, Cliente.nif). Para Perfil.logo: aceptar vacío o un data URL `data:image/png;base64,` / `data:image/jpeg;base64,` cuyo tamaño decodificado sea ≤ 500 KB; mensaje de error: "El logo debe ser una imagen PNG o JPG de menos de 500 KB" (contracts/pantallas.md). Cada validador devuelve `{ ok, errores: { campo: mensaje } }`
- [X] T006 Crear `servidor/basedatos.js` con `DatabaseSync` de `node:sqlite`: crea la carpeta `datos/` y `datos/presupuestospro.db` si no existen; crea las 5 tablas de data-model.md "Tablas" (`perfil`, `servicios`, `clientes`, `presupuestos` con `numero` UNIQUE, `contadores` con clave `anio`); inserta la fila de perfil id = 1 vacía con data-model.md Perfil.irpfHabitual = 0; ofrece un helper `enTransaccion(fn)` (BEGIN/COMMIT/ROLLBACK) y conversión snake_case ↔ camelCase. Funciones de perfil: `obtenerPerfil()` y `guardarPerfil(perfil)`
- [X] T007 Añadir a `servidor/basedatos.js` las funciones de clientes: `listarClientes()` (ordenada por nombre), `crearCliente(datos)` (asigna data-model.md Cliente.id con `generarId('c')`), `actualizarCliente(id, datos)` y `borrarCliente(id)`; devuelven `null`/`false` si el id no existe
- [X] T008 Crear `servidor/servidor.js` con `node:http` escuchando SOLO en `127.0.0.1:3210`: sirve los archivos de `app/` (`/` → `app/index.html`, tipos MIME de html, css, js, png, jpg, json, impidiendo rutas fuera de `app/`); lee cuerpos JSON UTF-8; enruta `/api/...`; responde errores como `{ "error": "<mensaje>" }` con 400/404/500 y el texto 500 de contracts/api.md; si el puerto está ocupado (`EADDRINUSE`) muestra "PresupuestosPro ya está en marcha o el puerto 3210 está ocupado" y termina; al arrancar muestra "PresupuestosPro está en marcha en http://localhost:3210. No cierres esta ventana mientras lo uses." (quickstart.md §1); rechaza con 403 y `{ "error": "Petición no permitida" }` las peticiones cuya cabecera `Host` no sea `localhost:3210` ni `127.0.0.1:3210` (protege frente a DNS rebinding) y los `POST`/`PUT` a `/api/` cuyo `Content-Type` no sea `application/json` (impide que otras webs creen datos o gasten números); no envía cabeceras CORS (contracts/api.md "Reglas generales")
- [X] T009 Añadir a `servidor/servidor.js` las rutas `GET/PUT /api/perfil` y `GET/POST/PUT/DELETE /api/clientes[/:id]` de contracts/api.md, validando con `validarPerfil`/`validarCliente` de `calculos.js` (400 con el primer mensaje si falla; 404 si el id no existe; `DELETE` → 204)
- [X] T010 [P] Crear `app/js/api.js` (objeto global `Api`): envoltorio de `fetch` para JSON con métodos `get/post/put/delete`; si la respuesta trae `{ error }`, lanza ese mensaje tal cual; si el servidor no responde, lanza y muestra el aviso visible "No se ha podido guardar. Comprueba que PresupuestosPro sigue abierto en tu ordenador." (contracts/pantallas.md "Reglas comunes")
- [X] T011 [P] Crear `app/index.html` (`lang="es"`, título "PresupuestosPro") con menú fijo **Presupuestos · Clientes · Servicios · Mi perfil**, zona de avisos y contenedor de pantalla; carga en este orden `vendor/pdfmake.min.js`, `vendor/vfs_fonts.js`, `js/calculos.js`, `js/api.js`, `js/pdf.js`, `js/app.js`. Crear `app/styles.css` sencillo pensado para portátil que no se rompa en ventanas estrechas (research §10), con estilos para errores junto al campo, avisos y controles desactivados
- [X] T012 Crear `app/js/app.js` con navegación por hash (`#presupuestos` por defecto, `#clientes`, `#servicios`, `#perfil`, `#presupuesto/<id>`) que marca la sección activa del menú y funciona con "atrás"; helpers comunes: `confirmarBorrado(texto)` con "¿Borrar …? Esta acción no se puede deshacer", mostrar aviso, mostrar error junto a un campo, y pantallas vacías provisionales para cada sección
- [X] T013 Implementar en `app/js/app.js` la pantalla **Clientes** (alta y listado): lista con nombre y tipo ("Empresa/autónomo" / "Particular"); botón **Nuevo cliente** con formulario Nombre*, Tipo*, NIF/CIF, Dirección, Email, Teléfono y botones **Guardar**/**Cancelar**; valida con `validarCliente` antes de enviar (data-model.md Cliente.nombre, Cliente.tipo, Cliente.nif) y muestra los errores del servidor
- [X] T014 Crear `tests/comprobaciones.html`: carga `../app/js/calculos.js`, ejecuta una lista de comprobaciones `(nombre, obtenido, esperado)` y pinta cada una en verde o rojo con un resumen "X de Y correctas". Primeras comprobaciones: `formatearEuros(150000)` = `1.500,00 €`, `formatearEuros(-30000)` = `−300,00 €`, `formatearFecha('2026-12-04')` = `04/12/2026`, `parsearFecha('04/12/2026')` = `2026-12-04`, `parsearFecha('31/02/2026')` = null, `sumarDias('2026-12-04', 30)` = `2027-01-03`, `parsearImporte('1500,50')` = 150050, `parsearImporte('1500.50')` = 150050, `parsearImporte('1,234')` = null, `validarCliente` rechaza empresa sin NIF y acepta particular solo con nombre, `validarPerfil` rechaza `irpfHabitual` 10

**Checkpoint**: el servidor arranca, sirve la página con el menú, se pueden dar de alta clientes y `tests/comprobaciones.html` sale en verde

---

## Phase 3: User Story 1 - Crear un presupuesto con los impuestos bien calculados (Priority: P1) 🎯 MVP

**Goal**: crear un presupuesto para un cliente, añadir líneas a mano y ver base, IVA, retención y total recalculados al instante, con numeración AAAA-NNN y validez de 30 días; todo guardado sin botón "Guardar"

**Independent Test**: con un cliente empresa creado, reproducir el ejemplo de referencia escribiendo las dos líneas a mano y comprobar 2.120,00 € / 2.280,00 € / 2.420,00 € / 1.900,00 € / 1.700,00 € en pantalla (quickstart.md §4); crear un segundo presupuesto → 2026-002

### Implementation for User Story 1

- [X] T015 [US1] Añadir a `app/js/calculos.js` `importeLinea(linea)` y `calcularTotales(presupuesto)` → `{ base, iva, retencion, total, retencionAplicable }` exactamente con las fórmulas de data-model.md "Valores calculados" (usa data-model.md Presupuesto.iva, Presupuesto.irpfActivo, Presupuesto.irpfPorcentaje, Presupuesto.cliente y Línea.cantidad/Línea.precio), y `fechaValidez(fechaEmision)` = +30 días (data-model.md Presupuesto.fechaEmision)
- [X] T016 [US1] Añadir a `app/js/calculos.js` `validarLinea(linea)` (data-model.md Línea.descripcion, Línea.cantidad, Línea.precio, con sus mensajes) y `validarPresupuesto(datos)` (data-model.md Presupuesto.fechaEmision, Presupuesto.cliente, Presupuesto.iva, Presupuesto.irpfActivo, Presupuesto.irpfPorcentaje, Presupuesto.lineas; cada línea con `validarLinea` y con data-model.md Línea.id no vacío; la copia del cliente se valida con `validarCliente`)
- [X] T017 [US1] Añadir a `app/js/calculos.js` `formatearNumero(anio, n)` → `AAAA-NNN` con mínimo 3 cifras (2026-001 … 2026-999, 2026-1000) según data-model.md "Contador de numeración" (data-model.md Presupuesto.numero, Contador.anio, Contador.ultimo)
- [X] T018 [US1] Ampliar `tests/comprobaciones.html` con: los 5 totales del ejemplo de referencia de data-model.md (212000, 228000, 242000 con cliente particular, 190000, 170000), redondeo de base 3333 con IVA 21 → IVA 700 y total 4033, cantidad 250 × 150000 → 375000, `fechaValidez('2026-12-04')` = `2027-01-03`, `formatearNumero(2026, 2)` = `2026-002`, `formatearNumero(2027, 1)` = `2027-001`, `formatearNumero(2026, 1000)` = `2026-1000`, y `validarLinea` rechazando cantidad 0, negativa o vacía, precio negativo y descripción vacía
- [X] T019 [US1] Añadir a `servidor/basedatos.js` las funciones de presupuestos: `crearPresupuesto(clienteId)` en UNA transacción (`enTransaccion`) que lee/actualiza `contadores` y asigna data-model.md Presupuesto.id, Presupuesto.numero, Presupuesto.creadoEn, `anio` y `secuencia` (año = año de la fecha del ordenador), copia los datos del cliente en data-model.md Presupuesto.cliente (sin guardar referencia), pone Presupuesto.fechaEmision = hoy, Presupuesto.iva = 21 e inicializa Presupuesto.irpfActivo y Presupuesto.irpfPorcentaje a partir de Perfil.irpfHabitual según data-model.md; Presupuesto.lineas = `[]`. Además `obtenerPresupuesto(id)`, `listarPresupuestos()` (ORDER BY `anio` DESC, `secuencia` DESC) y `actualizarPresupuesto(id, datos)` que nunca modifica `numero` ni `creadoEn`; `cliente` y `lineas` se guardan como JSON
- [X] T020 [US1] Añadir a `servidor/servidor.js` las rutas `GET /api/presupuestos`, `GET /api/presupuestos/:id`, `POST /api/presupuestos` (`{ clienteId }`; 400 si el cliente no existe) y `PUT /api/presupuestos/:id` (valida con `validarPresupuesto`, ignora `numero` y `creadoEn`) de contracts/api.md; 404 con "Este presupuesto ya no existe"
- [X] T021 [US1] Implementar en `app/js/app.js` la sección **Presupuestos** con el botón **Nuevo presupuesto**: si la agenda está vacía muestra "Primero da de alta a un cliente" con un botón que lleva a `#clientes` (FR-005); si no, permite elegir el cliente, hace `POST /api/presupuestos` y navega a `#presupuesto/<id>` (el listado completo llega en US7)
- [X] T022 [US1] Implementar en `app/js/app.js` la pantalla **Presupuesto** (zona cabecera y cliente): número no editable, fecha de emisión editable como campo de texto `dd/mm/aaaa` (por defecto la que asignó el servidor; no usar `<input type="date">`, cuyo formato depende del idioma del navegador; se convierte con `parsearFecha` y, si no es válida, se muestra junto al campo "Escribe la fecha como dd/mm/aaaa", contracts/pantallas.md), "Válido hasta" calculado con `fechaValidez` y formato dd/mm/aaaa; desplegable de cliente con la agenda que muestra los datos de la copia; al cambiar de cliente sustituye la copia (data-model.md Presupuesto.cliente) sin tocar Presupuesto.irpfActivo ni Presupuesto.irpfPorcentaje (data-model.md "Cambio de cliente")
- [X] T023 [US1] Implementar en `app/js/app.js` la zona **Líneas**: tabla con descripción, cantidad y precio unitario editables (coma o punto decimal), importe calculado y botón borrar línea; botón **Añadir línea** que abre una fila nueva que solo se añade si `validarLinea` la acepta (data-model.md Línea.id generado con `generarId('l')`, Línea.descripcion, Línea.cantidad, Línea.precio); errores junto al campo con los mensajes de data-model.md
- [X] T024 [US1] Implementar en `app/js/app.js` las zonas **Impuestos** y **Resumen**: IVA 21 % · 10 % · 4 % · 0 % (data-model.md Presupuesto.iva), retención activada/desactivada + 15 % / 7 % (data-model.md Presupuesto.irpfActivo, Presupuesto.irpfPorcentaje); resumen con Base imponible, IVA (con %), Retención (con %, en negativo, solo si `retencionAplicable`) y **Total**, recalculado con `calcularTotales` en cada `input`/`change` sin esperar al servidor (SC-003)
- [X] T025 [US1] Implementar en `app/js/app.js` el guardado automático del presupuesto: al salir de un campo o cambiar una opción, si todo es válido envía `PUT /api/presupuestos/:id` con `{ fechaEmision, cliente, iva, irpfActivo, irpfPorcentaje, lineas }`; un valor no válido no se envía y se explica junto al campo; si el servidor no responde, se muestra el aviso de `api.js` (research §11)

**Checkpoint**: US1 completa: el ejemplo de referencia cuadra al céntimo en pantalla, la numeración avanza y los datos se conservan al recargar

---

## Phase 4: User Story 2 - Aplicar la retención solo cuando corresponde según el tipo de cliente (Priority: P1)

**Goal**: con cliente particular la retención nunca se aplica, sus controles se desactivan y se muestra el aviso

**Independent Test**: presupuesto del ejemplo para un cliente particular con retención habitual 15 % → total 2.420,00 € y aviso visible; cambiar a empresa → reaparece la retención como estaba (quickstart.md §5)

### Implementation for User Story 2

- [X] T026 [US2] En la pantalla Presupuesto de `app/js/app.js`, cuando data-model.md Presupuesto.cliente tiene `tipo = "particular"`: desactivar los controles de retención (conservando sus valores guardados) y mostrar "A los clientes particulares no se les aplica retención de IRPF"; al volver a un cliente empresa, reactivar los controles con los valores que tenían; el resumen no muestra fila de retención (lo resuelve `calcularTotales`)
- [X] T027 [US2] Ampliar `tests/comprobaciones.html` con: cliente particular con `irpfActivo: true, irpfPorcentaje: 15` → retención 0, total 242000 y `retencionAplicable` false; el mismo presupuesto con cliente empresa → total 212000

**Checkpoint**: US1 y US2 funcionan; ningún presupuesto a particular incluye retención (SC-004)

---

## Phase 5: User Story 3 - Descargar el presupuesto en PDF con su marca (Priority: P1)

**Goal**: descargar `Presupuesto-AAAA-NNN.pdf` con logo, datos del freelancer y del cliente, fechas, tabla y desglose, bloqueando la descarga si falta algo

**Independent Test**: con perfil (nombre, NIF, logo), cliente y el presupuesto del ejemplo, descargar el PDF y revisarlo con un lector (quickstart.md §6). Para rellenar el perfil desde la app hace falta la pantalla de US4 (ver Dependencies)

### Implementation for User Story 3

- [X] T028 [US3] Añadir a `app/js/calculos.js` `motivoBloqueoPdf(perfil, presupuesto)` que devuelve el primer motivo que falle, en el orden y con los textos de data-model.md "Condiciones para descargar el PDF" (data-model.md Perfil.nombre, Perfil.nif, Presupuesto.lineas), o `null` si se puede descargar; y ampliar `tests/comprobaciones.html` con un caso por cada motivo y uno correcto
- [X] T029 [P] [US3] Crear `app/js/pdf.js` (objeto global `Pdf`) con `descargar(perfil, presupuesto)` que construye la definición de pdfmake según contracts/pdf.md: A4 vertical, márgenes 40 pt, Roboto; cabecera con logo si existe (caja máx. 150 × 60 pt con `fit`) y bloque "PRESUPUESTO", `Nº`, `Fecha:`, `Válido hasta:`; emisor y cliente omitiendo campos vacíos (cliente desde la copia data-model.md Presupuesto.cliente); tabla Descripción · Cantidad · Precio unitario · Importe con `headerRows: 1`, descripción en ancho `*` y números a la derecha; desglose a la derecha con la fila de retención solo si `retencionAplicable` y **Total** en negrita; todos los importes y fechas con los formateadores de `calculos.js`; descarga con nombre `Presupuesto-<numero>.pdf`. Nunca usar la palabra "factura"
- [X] T030 [US3] Añadir a la pantalla Presupuesto de `app/js/app.js` el botón **Descargar PDF**: pide `GET /api/perfil`, comprueba `motivoBloqueoPdf` (si hay motivo, lo muestra y no genera nada) y llama a `Pdf.descargar` con los datos actuales en pantalla

**Checkpoint**: el PDF del ejemplo sale completo y sin cortes; sin líneas o sin nombre/NIF no se genera y se explica por qué

---

## Phase 6: User Story 4 - Configurar el perfil con mi marca (Priority: P2)

**Goal**: guardar nombre, NIF, contacto, logo y retención habitual una sola vez

**Independent Test**: rellenar el perfil con logo, recargar la página y cerrar/reabrir la app → todo sigue ahí; con retención habitual 7 %, un presupuesto nuevo para empresa empieza en 7 % (quickstart.md §3)

### Implementation for User Story 4

- [X] T031 [US4] Implementar en `app/js/app.js` la pantalla **Mi perfil**: formulario Nombre*, NIF*, Dirección, Email, Teléfono y Retención IRPF habitual (Ninguna · 15 % · 7 %; data-model.md Perfil.irpfHabitual), nota "Necesarios para descargar presupuestos en PDF" bajo los campos con *, botón **Guardar** que valida con `validarPerfil` y hace `PUT /api/perfil`; se puede guardar sin nombre ni NIF (data-model.md Perfil.nombre, Perfil.nif)
- [X] T032 [US4] Añadir a la pantalla Mi perfil de `app/js/app.js` el logo (data-model.md Perfil.logo): selector de archivo que lee la imagen con `FileReader` como data URL, la valida con `validarPerfil` antes de aceptarla (mensaje de contracts/pantallas.md), muestra vista previa y botón **Quitar logo**; el logo se guarda con **Guardar**

**Checkpoint**: perfil persistente; los PDF usan el logo vigente y los presupuestos nuevos la retención habitual

---

## Phase 7: User Story 5 - Mantener un catálogo de servicios (Priority: P2)

**Goal**: guardar servicios con precio por defecto y añadirlos a un presupuesto con un clic

**Independent Test**: crear "Diseño de página web" a 1500, añadirlo a un presupuesto → línea con esa descripción, cantidad 1 y 1.500,00 €; cambiar o borrar el servicio → la línea no cambia (quickstart.md §3, §7.3)

### Implementation for User Story 5

- [X] T033 [US5] Añadir a `app/js/calculos.js` `validarServicio(datos)` (data-model.md Servicio.nombre, Servicio.precio) y ampliar `tests/comprobaciones.html` con un servicio válido a 0 € y rechazos por nombre vacío y precio negativo
- [X] T034 [US5] Añadir a `servidor/basedatos.js` `listarServicios()` (ordenada por nombre), `crearServicio(datos)` (data-model.md Servicio.id con `generarId('s')`), `actualizarServicio(id, datos)` y `borrarServicio(id)`
- [X] T035 [US5] Añadir a `servidor/servidor.js` las rutas `GET/POST/PUT/DELETE /api/servicios[/:id]` de contracts/api.md, validando con `validarServicio` (400/404; `DELETE` → 204)
- [X] T036 [US5] Implementar en `app/js/app.js` la pantalla **Servicios**: lista con nombre y precio (`1.500,00 €`), botones **Nuevo servicio**, **Editar** y **Borrar** (con `confirmarBorrado`); formulario Nombre*, Precio por defecto* (sin IVA, coma o punto) con **Guardar**/**Cancelar**
- [X] T037 [US5] Añadir a la zona Líneas de la pantalla Presupuesto en `app/js/app.js` el botón **Añadir del catálogo**: muestra la lista de servicios (`GET /api/servicios`) y al elegir uno crea una línea copiando valores según data-model.md "Línea de presupuesto" (Línea.descripcion = Servicio.nombre, Línea.cantidad = 100, Línea.precio = Servicio.precio), sin guardar referencia al servicio, recalcula y guarda

**Checkpoint**: catálogo operativo e independiente de los presupuestos ya hechos

---

## Phase 8: User Story 6 - Mantener una agenda de clientes (Priority: P2)

**Goal**: gestión completa de la agenda (editar y borrar) sin afectar a los presupuestos hechos

**Independent Test**: crear cliente particular solo con nombre; intentar empresa sin NIF → aviso; editar la dirección o borrar un cliente usado → el presupuesto y su PDF conservan los datos (quickstart.md §3, §7.3)

### Implementation for User Story 6

- [X] T038 [US6] Completar la pantalla **Clientes** de `app/js/app.js`: botones **Editar** (abre el formulario con los datos y hace `PUT /api/clientes/:id`) y **Borrar** (con `confirmarBorrado`, `DELETE /api/clientes/:id`); en el formulario, el NIF/CIF se marca con * al elegir Empresa/autónomo y deja de marcarse con Particular (data-model.md Cliente.tipo, Cliente.nif)
- [X] T039 [US6] En la zona Cliente de la pantalla Presupuesto de `app/js/app.js`, si el cliente original ya no está en la agenda (o fue editado), seguir mostrando la copia guardada (data-model.md Presupuesto.cliente) como opción seleccionada del desplegable en lugar de dejarlo vacío o sustituirla

**Checkpoint**: editar o borrar clientes no altera ningún presupuesto existente

---

## Phase 9: User Story 7 - Consultar, reabrir y borrar presupuestos guardados (Priority: P3)

**Goal**: listado de presupuestos, reabrir, volver a descargar y borrar sin reutilizar números; copia de seguridad descargable y restaurable

**Independent Test**: crear 3 presupuestos, borrar el último y crear otro → 2026-004; cerrar y reabrir la app → todo sigue ahí; descargar copia, borrar `datos/presupuestospro.db`, restaurar → todo vuelve y el siguiente es 2026-005 (quickstart.md §7, §8)

### Implementation for User Story 7

- [X] T040 [US7] Añadir `borrarPresupuesto(id)` en `servidor/basedatos.js` (no toca `contadores`; data-model.md Contador.ultimo) y la ruta `DELETE /api/presupuestos/:id` en `servidor/servidor.js` (204; 404 si no existe)
- [X] T041 [US7] Completar la sección **Presupuestos** de `app/js/app.js` con el listado de `GET /api/presupuestos` (ya ordenado del más reciente al más antiguo): número, nombre del cliente (de la copia), fecha de emisión dd/mm/aaaa y total calculado con `calcularTotales`; acciones **Abrir**, **Descargar PDF** (mismo flujo que T030) y **Borrar** (con `confirmarBorrado`); lista vacía: "Aún no tienes presupuestos"
- [X] T042 [US7] Añadir a la pantalla Presupuesto de `app/js/app.js` las acciones **Borrar presupuesto** (con confirmación; al borrar vuelve a `#presupuestos`) y **Volver al listado**; si el presupuesto ya no existe (404), mostrar "Este presupuesto ya no existe" y volver al listado
- [X] T043 [US7] Añadir a `app/js/calculos.js` `validarCopia(objeto)` con las condiciones de rechazo de contracts/copia-de-seguridad.md "Importar" paso 2 y además cada elemento validado con los validadores existentes (data-model.md Perfil.irpfHabitual, Perfil.logo; Servicio.id, Servicio.nombre, Servicio.precio; Cliente.id, Cliente.nombre, Cliente.tipo, Cliente.nif; Presupuesto.id, Presupuesto.numero, Presupuesto.creadoEn y el resto vía `validarPresupuesto`; Contador.anio, Contador.ultimo enteros ≥ 1), y además rechaza si dos presupuestos tienen el mismo data-model.md Presupuesto.numero o si para algún año data-model.md Contador.ultimo es menor que la secuencia más alta de los presupuestos de ese año; devuelve siempre el mensaje "Este archivo no es una copia de seguridad válida de PresupuestosPro"; ampliar `tests/comprobaciones.html` con una copia válida y rechazos por `app` distinto, `version` ≠ 1, `servicios` que no es lista, número repetido y contador menor que la secuencia más alta
- [X] T044 [US7] Añadir a `servidor/basedatos.js` `exportarCopia()` (documento de contracts/copia-de-seguridad.md con `app`, `version: 1`, perfil, servicios, clientes, presupuestos y `contadores` como mapa año → último) y `restaurarCopia(copia)` que en UNA transacción borra todas las tablas y carga la copia (contadores mapa → filas; `anio`/`secuencia` derivados de data-model.md Presupuesto.numero); si algo falla, ROLLBACK y no cambia nada
- [X] T045 [US7] Añadir a `servidor/servidor.js` `GET /api/copia` (cabecera `Content-Disposition: attachment; filename="PresupuestosPro-copia-AAAA-MM-DD.json"` con la fecha de hoy, JSON legible con sangría) y `PUT /api/copia` (valida con `validarCopia`; 400 con su mensaje sin tocar nada; 204 si se restauró)
- [X] T046 [US7] Añadir a la pantalla Mi perfil de `app/js/app.js` la sección **Copia de seguridad** con el texto de contracts/pantallas.md y los botones **Descargar copia de seguridad** (descarga `GET /api/copia`) y **Restaurar copia de seguridad** (elige archivo, lo lee y valida con `validarCopia`; si no vale, muestra el aviso; si vale, pide la confirmación exacta de contracts/copia-de-seguridad.md paso 3; al aceptar hace `PUT /api/copia`, muestra "Copia restaurada" y recarga los datos de pantalla; cancelar no cambia nada)

**Checkpoint**: todas las historias funcionan por separado y juntas

---

## Phase 10: Polish & Cross-Cutting Concerns

**Purpose**: arranque para el freelancer, distribución y verificación final

- [X] T047 [P] Crear `Iniciar PresupuestosPro.bat` (Windows): comprueba que `node` existe y que su versión principal es ≥ 24; si no, muestra un mensaje claro en español con el enlace https://nodejs.org y espera una tecla; si sí, abre `http://localhost:3210` en el navegador predeterminado y arranca `node servidor/servidor.js` desde la carpeta del lanzador, dejando la ventana abierta (research §13)
- [X] T048 [P] Crear `Iniciar PresupuestosPro.command` (macOS) con el mismo comportamiento que T047 (`cd "$(dirname "$0")"`, `open http://localhost:3210`), con permiso de ejecución y finales de línea LF
- [X] T049 [P] Escribir `LEEME.txt` en la raíz: instalación para el freelancer en 5 pasos (instalar Node.js LTS, descomprimir, doble clic en el lanzador, no cerrar la ventana, hacer copias de seguridad desde Mi perfil) y cómo actualizar conservando `datos/` (quickstart.md §9.4)
- [X] T050 Si T001 detectó aviso de "experimental" de `node:sqlite`, ocultarlo en `servidor/servidor.js` (filtrando solo ese aviso de `process.emitWarning`) o con la opción de Node en los lanzadores T047/T048 — research §2 — Hecho (2026-12-11): no aplica; Node 24.24.0 no muestra el aviso, así que no se añade nada
- [X] T051 Revisar todos los textos de `app/index.html`, `app/js/app.js`, `app/js/pdf.js` y `servidor/servidor.js` contra spec.md y contracts/: español de España, formato `1.234,56 €` y dd/mm/aaaa (FR-020), ninguna aparición de "factura" (FR-017), ningún campo ni función fuera de la spec (constitución III)
- [x] T052 [P] (aplicado antes de implementar, 2026-12-10) Actualizar en `specs/001-presupuestospro-v0/spec.md` la redacción de US7-6, SC-010 y la suposición "datos de ese ordenador y navegador" para que digan "borrar el archivo de datos" / "de ese ordenador", según el ajuste recomendado en plan.md (solo redacción, sin cambiar alcance)
- [X] T053 Abrir `tests/comprobaciones.html` y confirmar que todas las comprobaciones salen en verde — Hecho (2026-12-11): 62 de 62 en verde (Edge sin ventana)
- [X] T054 Ejecutar la verificación completa de `specs/001-presupuestospro-v0/quickstart.md` §1 a §8 usando la app y anotar cualquier fallo como tarea nueva — Hecho (2026-12-11): recorrido §1-§8 automatizado sobre la app real en Edge sin ventana, 68 de 68 pasos correctos y sin tareas nuevas. Quedan para una persona: §1.4 abrir desde otro dispositivo de la red (el servidor escucha solo en 127.0.0.1), el doble clic real en los lanzadores y la revisión visual en Mac/Safari
- [X] T055 Preparar el `.zip` de distribución según quickstart.md §9 (`app/`, `servidor/`, los dos lanzadores y `LEEME.txt`; sin `datos/`, `specs/`, `tests/`, `.specify/` ni `.claude/`), descomprimirlo en otra carpeta y repetir quickstart.md §1, §4 y §6 — Hecho (2026-12-11): `PresupuestosPro-v0.zip` en la raíz (ignorado por git), con el .command marcado como ejecutable; descomprimido en otra carpeta, se repitió el recorrido completo (incluidos §1, §4 y §6) sin fallos

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: sin dependencias. T001 (Node 24) bloquea cualquier prueba del servidor
- **Foundational (Phase 2)**: depende de Setup; BLOQUEA todas las historias
- **Historias (Phase 3-9)**: dependen de Foundational
- **Polish (Phase 10)**: depende de las historias que se quieran entregar

### User Story Dependencies

- **US1 (P1)**: tras Foundational. Usa el alta de clientes de T013
- **US2 (P1)**: tras US1 (amplía la pantalla Presupuesto de T022-T024)
- **US3 (P1)**: tras US1 para tener presupuestos. El código no depende de US4 (el perfil ya tiene API desde T009), pero **para probarlo desde la app hace falta la pantalla Mi perfil de US4**
- **US4 (P2)**: tras Foundational; independiente del resto
- **US5 (P2)**: T033-T036 tras Foundational; T037 tras US1 (pantalla Presupuesto)
- **US6 (P2)**: T038 tras Foundational; T039 tras US1
- **US7 (P3)**: T040-T042 tras US1 (T041 reutiliza el flujo de PDF de T030, así que también tras US3); T043-T046 tras US4 (la sección va en Mi perfil) y tras T019 (presupuestos en base de datos)

### Within Each User Story

- `calculos.js` (reglas) → `basedatos.js` → `servidor.js` (rutas) → `app.js` (pantalla)
- Cada historia que toca `calculos.js` amplía `tests/comprobaciones.html` antes de pasar a la pantalla

### Archivos compartidos (limitan el paralelismo)

- `app/js/app.js` lo tocan casi todas las historias: sus tareas se hacen de una en una
- `app/js/calculos.js`, `servidor/basedatos.js` y `servidor/servidor.js` igual dentro de cada historia

### Parallel Opportunities

- Setup: T003 en paralelo con T002
- Foundational: T010 (`api.js`) y T011 (`index.html` + `styles.css`) en paralelo con T004-T009
- US3: T029 (`pdf.js`) en paralelo con T028
- US4 y la parte de servidor de US5 (T033-T035) pueden avanzar en paralelo con US1 por otra persona, porque tocan archivos distintos en distinto momento
- Polish: T047, T048, T049 y T052 en paralelo

---

## Parallel Example: Foundational

```bash
# Mientras una persona hace calculos.js, basedatos.js y servidor.js (T004-T009):
Task: "T010 Crear app/js/api.js (envoltorio de fetch y aviso de servidor caído)"
Task: "T011 Crear app/index.html con el menú y app/styles.css"
```

## Parallel Example: User Story 3

```bash
Task: "T028 Añadir motivoBloqueoPdf a app/js/calculos.js y sus comprobaciones"
Task: "T029 Crear app/js/pdf.js con la definición pdfmake según contracts/pdf.md"
# Después, T030 conecta ambos en app/js/app.js
```

## Parallel Example: Polish

```bash
Task: "T047 Crear Iniciar PresupuestosPro.bat"
Task: "T048 Crear Iniciar PresupuestosPro.command"
Task: "T049 Escribir LEEME.txt"
Task: "T052 Ajustar redacción de US7-6 y SC-010 en spec.md"
```

---

## Implementation Strategy

### MVP First (US1 + US2: el cálculo correcto)

1. Phase 1: Setup (empezando por actualizar Node a 24)
2. Phase 2: Foundational
3. Phase 3: US1 → **PARAR y VALIDAR** con quickstart.md §2 y §4
4. Phase 4: US2 → validar con quickstart.md §5. Ya se puede enseñar: el ejemplo cuadra al céntimo y nunca hay retención a particulares

### Primer entregable útil para un freelancer (orden recomendado)

1. MVP (US1 + US2)
2. **US4 antes de US3**: el perfil es necesario para probar el PDF desde la app
3. US3 → el freelancer ya puede mandar presupuestos (objetivo de negocio)
4. US5 y US6 → más rápido (< 5 minutos, SC-001)
5. US7 → continuidad y copia de seguridad
6. Polish → lanzadores, LEEME y zip para distribuir

### Notas

- [P] = archivos distintos, sin dependencias pendientes
- Hacer commit tras cada tarea o grupo lógico
- Parar en cada checkpoint para validar la historia con quickstart.md
- Ninguna idea nueva se construye: se propone para la spec (constitución III)
