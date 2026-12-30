# Feature Specification: Mejora de la presentación de PresupuestosPro

**Feature Branch**: `002-mejora-presentacion`

**Created**: 2026-12-23 · **Reescrita**: 2026-12-30

**Status**: Implementada en su rama, sin publicar. Faltan la impresión en papel, las pruebas con personas (SC-008 y SC-009) y la comprobación en Firefox. La v1 publicada lleva la versión anterior de esta spec.

**Input**:

- Descripción original (2026-12-23), resumida: añadir una página de inicio con resumen de actividad y una navegación común; dar a la app y al PDF un aspecto profesional y sobrio, con estados del presupuesto distinguibles; mantener el enfoque mobile-first y el español de España, sin cambiar cálculos ni datos.
- Reescritura (2026-12-30): "Ajusta la spec 002 por completo para que refleje todos los cambios de mi documento pre-spec". El documento es [pre-especificacion-membrete.md](../pre-especificacion-membrete.md).

## Contexto

PresupuestosPro v1 ya funciona: el freelancer gestiona perfil, catálogo, clientes y presupuestos con estado, descarga cada PDF y exporta todo en un .zip. Su aspecto es correcto, pero anónimo: el PDF parece salido de un programa de gestión y la app, una plantilla administrativa. El PDF es lo único que ve el cliente, y su imagen influye en si el presupuesto se acepta.

**Objetivo de negocio**: que el presupuesto parezca la carta de un estudio con oficio. En concreto:

1. **El cliente** recibe un documento en el que lo primero que ve es el logo del freelancer y lo que más destaca es el total.
2. **El freelancer** redacta sus presupuestos en una pantalla que se parece al documento que va a enviar, y sabe de un vistazo dónde está y cómo van.
3. **App y PDF** se reconocen como la misma cosa.

**Usuarios**:

| Usuario | Qué hace | Qué necesita |
|---|---|---|
| **Freelancer** | Usa la app en su ordenador. No es técnico | Encontrar lo mismo donde estaba, con los mismos textos, y ver claro el total y el estado |
| **Cliente** | Recibe el PDF por su cuenta. No usa la app | Saber quién le escribe, qué le ofrece, cuánto cuesta y hasta cuándo vale, en pantalla o en papel |

### Situación de partida comprobada (2026-12-30, v1)

- **Ya existen y se conservan**: la página de inicio, la navegación común y los cinco estados (FR-001 a FR-015). De ellos solo cambia el aspecto.
- **Se sustituye**: todo el aspecto visual de la app y del PDF (FR-016 a FR-023 y FR-026).

| Problema de hoy | Qué cambia |
|---|---|
| El dinero no destaca | Importes con tipografía propia; el Total es el mayor de la pantalla y del PDF |
| Controles con el aspecto del navegador | Archivo, desplegables, casillas y opciones con diseño propio |
| Tres botones con caja en cada fila | Acciones de texto, sin caja, con «Borrar» apartado |
| Cinco etiquetas de estado que no parecen familia | Una sola forma: marca y palabra |
| Una sola tipografía con tamaños muy parecidos | Dos tipografías con papeles distintos y saltos de tamaño claros |
| Azul corporativo; el rojo significa «Rechazado» y «Borrar» | Un acento berenjena; en reposo, el rojo solo indica rechazo o error |
| Tarjetas apiladas y menú sin alinear con el contenido | Una hoja continua, con marca, título y hoja en el mismo eje |

## Clarifications

### Session 2026-12-23

- Q: Los presupuestos no tienen estado y guardarlo exige cambiar datos, API y pantallas. ¿Qué se hace? → A: **Se añaden los cinco estados como funcionalidad nueva**, única excepción a "no cambiar datos ni API". Ya está implementado en la v1. Sustituye la exclusión "sin estados del presupuesto" de la spec 001.
- Q: ¿Qué se garantiza en pantallas pequeñas? → A: **Diseño mobile-first, pero el ordenador sigue siendo el único dispositivo garantizado.** Debe verse bien en una ventana estrecha; el uso desde un teléfono sigue fuera de alcance.

### Revisión de la checklist de UX (2026-12-23), decisiones que siguen vigentes

- Los avisos "Falta tu nombre / NIF en Mi perfil" se mantienen tal cual aunque el menú diga "Perfil" (FR-008, FR-024).
- Inicio muestra **una sola** invitación a la vez (FR-004).
- Ningún estado usa texto tachado, que podría leerse como "borrado" (FR-012).
- El criterio de ventana estrecha es exactamente **375 px** de ancho útil con el zoom al 100 % (FR-020).
- Los contadores de estado de Inicio no se pueden pulsar (FR-003).

### Session 2026-12-30 (rediseño Membrete)

- Q: ¿Qué dirección visual se elige? → A: **Membrete**. Se descartan «Ficha técnica» y «Rótulo», y no se mezclan rasgos suyos.
- Q: ¿Se crea una spec nueva? → A: **No.** Se reescribe la 002.
- Q: ¿Sigue Roboto como tipografía única? → A: **No.** Pasan a ser Newsreader e Instrument Sans; Roboto queda como reserva (FR-028).
- Q: ¿Cambia algún texto? → A: **Solo el título del PDF**, de "PRESUPUESTO" a "Presupuesto".

## Dirección visual: Membrete

**Idea**: la app es la mesa donde se redacta una carta; el presupuesto es la carta. Hay papel, tinta, líneas finas y un solo color.

**Referencias de tono** (no modelos que copiar): Wealthsimple, por tratar el dinero con letra de libro; Aesop, por la sobriedad de sus etiquetas.

**Principios**:

1. **Una hoja, no cajas.** El contenido va en una hoja blanca, y sus partes se separan con espacio y líneas finas.
2. **La letra con remates se lee; la letra sin remates se usa.** Newsreader para títulos e importes; Instrument Sans para etiquetas, textos, campos y botones.
3. **Un solo acento.** El berenjena aparece únicamente en: título de pantalla o de documento, Total, botón principal, sección actual, estado Enviado, opción o casilla marcada, foco y elemento bajo el ratón.
4. **El total manda.** Ningún otro importe iguala su tamaño.
5. **El logo es del freelancer.** En el PDF nada compite con él: sin bandas ni fondos de color cerca.

## User Scenarios & Testing *(mandatory)*

La app y el PDF se publican juntos: no se entrega una parte con Membrete y otra con el aspecto anterior.

### User Story 1 - Entrar por una página de inicio y orientarse (Priority: P1)

Al abrir PresupuestosPro, el freelancer llega a una página de inicio con el recuento de sus presupuestos por estado y accesos a las cuatro secciones, todo en una misma hoja. Distingue enseguida cuántos esperan respuesta.

**Why this priority**: es la puerta de entrada a todo lo demás.

**Independent Test**: con presupuestos en los cinco estados, se abre la dirección raíz y se comprueba el resumen, el contador destacado y que cada acceso lleva a su sección.

**Acceptance Scenarios**:

1. **Given** la aplicación en marcha, **When** el freelancer abre la dirección raíz, **Then** ve la página de inicio. Mientras llegan los datos solo ve el título "Inicio"; el resumen y los accesos aparecen a la vez, nunca con cifras provisionales.
2. **Given** la página de inicio, **When** pulsa en cualquier punto de la fila de Presupuestos, Clientes, Catálogo o Perfil, **Then** llega a esa sección.
3. **Given** 6 presupuestos (2 en Borrador, 1 Enviado, 1 Aceptado, 1 Rechazado y 1 Enviado con la validez vencida), 3 clientes y 4 servicios, **When** abre la página de inicio, **Then** el resumen muestra: Borrador 2, Enviado 1, Aceptado 1, Rechazado 1, Caducado 1, total 6; y 3 clientes y 4 servicios.
4. **Given** el resumen, **When** lo mira, **Then** cada contador es una cifra grande con su estado debajo, y solo la cifra de Enviado va en berenjena.
5. **Given** una instalación nueva sin datos, **When** abre la página de inicio, **Then** ve ceros sin errores y, en la parte superior de la hoja, una sola invitación: *"Empieza completando tu perfil…"* con **Completar perfil**. Con el perfil completo y sin clientes, la invitación es *"Da de alta a tu primer cliente…"* con **Ir a Clientes** (textos exactos en [contracts/pantallas.md](contracts/pantallas.md) §Inicio).
6. **Given** un enlace guardado a una sección o a un presupuesto, **When** lo abre, **Then** llega a ese sitio, no a la página de inicio.

---

### User Story 2 - Moverse entre secciones con una navegación común (Priority: P1)

En cualquier pantalla, el freelancer ve la misma navegación, con la sección actual destacada, y llega a cualquier otra sin usar el botón Atrás.

**Why this priority**: evita que el freelancer se pierda.

**Independent Test**: desde cada una de las seis pantallas (Inicio, listado, un presupuesto, Clientes, Catálogo y Perfil) se comprueba que la navegación está visible, alineada con el contenido y lleva a las demás.

**Acceptance Scenarios**:

1. **Given** cualquier pantalla, **When** el freelancer la mira, **Then** ve la navegación común con Inicio, Presupuestos, Clientes, Catálogo y Perfil, fija arriba.
2. **Given** que está en una sección, **When** mira la navegación, **Then** la sección actual se distingue por su peso y su subrayado, no solo por el color.
3. **Given** que está editando un presupuesto, **When** pulsa otra sección, **Then** llega a ella y sus cambios siguen guardados.
4. **Given** cualquier pantalla, **When** pulsa la marca PresupuestosPro, **Then** vuelve a la página de inicio.
5. **Given** una ventana de 375 px, **When** mira cualquier pantalla, **Then** la navegación sigue visible y usable: si las cinco entradas no caben en una fila, pasan a dos, sin abreviarse ni desplazarse en horizontal.
6. **Given** cualquier pantalla, **When** la recorre con Tab y Mayús+Tab, **Then** el foco sigue el orden en que se ve (marca, menú y contenido) y siempre se ve dónde está.
7. **Given** cualquiera de las seis pantallas, **When** la mira, **Then** la marca, el título y el borde izquierdo de la hoja empiezan en la misma vertical.

---

### User Story 3 - Llevar el estado de cada presupuesto (Priority: P1)

El freelancer marca cada presupuesto como Borrador, Enviado, Aceptado o Rechazado, y ve su estado en el listado. Los enviados que han pasado su fecha de validez sin respuesta aparecen como Caducado automáticamente. Los cinco estados tienen la misma forma: una marca y su palabra.

**Why this priority**: da sentido al resumen de la página de inicio.

**Independent Test**: se crean presupuestos en los cinco estados y se comprueban el listado, Inicio, la persistencia al reabrir, la impresión en grises y la copia de seguridad.

**Acceptance Scenarios**:

1. **Given** que el freelancer crea un presupuesto nuevo, **When** lo mira, **Then** está en estado **Borrador**.
2. **Given** un presupuesto, **When** cambia su estado a cualquiera de los cuatro, **Then** el cambio se guarda y se ve en el listado.
3. **Given** un presupuesto Enviado con fecha de emisión 01/11/2026 (validez hasta el 01/12/2026), **When** lo mira el 23/12/2026, **Then** aparece como **Caducado**.
4. **Given** ese presupuesto Caducado, **When** cambia la fecha de emisión a hoy, **Then** vuelve a aparecer como Enviado.
5. **Given** un presupuesto Aceptado o Rechazado con la validez vencida, **When** lo mira, **Then** sigue apareciendo como Aceptado o Rechazado.
6. **Given** un presupuesto en cualquier estado, **When** lo abre, **Then** puede editarlo, descargarlo y borrarlo; el estado no cambia sus importes, su número ni su PDF.
7. **Given** un presupuesto en cada estado, **When** mira Inicio y el listado, **Then** cada estado se ve igual en los dos sitios, con marca y palabra, y los cinco se distinguen también sin color.
8. **Given** un presupuesto abierto, **When** elige otro estado en el desplegable, **Then** la marca que aparece delante cambia a la del estado elegido.
9. **Given** presupuestos con distintos estados, **When** hace una copia de seguridad y la restaura, **Then** cada uno conserva su estado.
10. **Given** una copia de seguridad antigua sin estados, **When** se restaura, **Then** se restaura completa y todos sus presupuestos quedan en Borrador.
11. **Given** datos de una versión sin estados, **When** se abre la aplicación actualizada, **Then** sus presupuestos aparecen en Borrador y no se pierde ningún dato.
12. **Given** un presupuesto abierto, **When** cambia el estado y el guardado falla, **Then** aparece el aviso de error de siempre, el desplegable conserva el valor elegido y, al reabrirlo, se ve el último estado que sí se guardó.

---

### User Story 4 - Un PDF que parece la carta de un estudio (Priority: P1)

El cliente recibe un documento sobrio y con oficio: primero el logo, después el título, las partes, las líneas y el desglose, con el total como importe más destacado.

**Why this priority**: el PDF es lo único que ve el cliente; es el principal motivo del rediseño.

**Independent Test**: se descarga el mismo presupuesto con la v1 y con la versión nueva y se comparan: mismo contenido, nueva presentación.

**Acceptance Scenarios**:

1. **Given** el presupuesto de referencia (líneas de 1.500,00 € y 500,00 €, IVA 21 %, IRPF 15 %, cliente empresa), **When** el freelancer descarga el PDF, **Then** contiene los mismos datos, cifras y nombre de archivo que en la v1, con total 2.120,00 €.
2. **Given** el PDF, **When** se abre, **Then** usa las tipografías y la paleta de la aplicación, y el Total es el importe más grande y va en berenjena.
3. **Given** un perfil con logo, **When** se abre el PDF, **Then** el logo no tiene alrededor ningún fondo ni banda de color de la aplicación.
4. **Given** un perfil sin logo, **When** se descarga el PDF, **Then** la fecha y la validez pasan a la izquierda y el título sube, sin dejar hueco.
5. **Given** un presupuesto en cualquier estado, **When** se descarga el PDF, **Then** el estado **no** aparece.
6. **Given** un presupuesto con logo, retención y 10 líneas cortas, **When** se descarga el PDF, **Then** cabe en una página.
7. **Given** un presupuesto de 40 líneas, **When** se descarga el PDF, **Then** ocupa varias páginas numeradas, repite la cabecera de la tabla, no separa el Total de su desglose y no tiene textos cortados ni solapados.
8. **Given** el PDF impreso en blanco y negro, **When** se lee, **Then** se entiende todo.
9. **Given** un cliente llamado "Ольга Примерова", **When** se descarga su PDF, **Then** el nombre aparece completo.

---

### User Story 5 - Consultar los presupuestos de un vistazo (Priority: P2)

En el listado, el freelancer lee sin esfuerzo quién, cómo va y cuánto. Los botones dejan de pesar más que los datos.

**Why this priority**: mejora la comodidad diaria, pero la aplicación ya es usable sin ello.

**Independent Test**: con 15 presupuestos se abre el listado a 1280 × 800 px y a 375 px, y se comprueba qué se ve y cómo se llega a cada acción.

**Acceptance Scenarios**:

1. **Given** 15 presupuestos con nombres de cliente de hasta 30 letras, **When** abre el listado a 1280 × 800 px, **Then** ve enteras al menos 12 filas sin desplazar.
2. **Given** un importe de 1.234.589,87 €, **When** mira el listado, **Then** número, fecha y total ocupan una sola línea en todas las filas.
3. **Given** una fila, **When** la mira, **Then** Abrir y Descargar PDF son textos subrayados, y Borrar aparece apartado y en tono suave.
4. **Given** el ratón fuera de las filas, **When** mira el listado, **Then** el rojo solo aparece en Rechazado. Al pasar por Borrar o llegar a él con Tab, Borrar se pone rojo.
5. **Given** una ventana de 375 px, **When** llega con Tab a Borrar, **Then** el botón se ve entero.
6. **Given** el listado a 640 px o más, **When** lo abre, **Then** **Nuevo presupuesto** y **Exportar todo (.zip)** están a la derecha del título; en ventanas más estrechas, debajo.

---

### User Story 6 - Redactar el presupuesto sobre una hoja (Priority: P1)

Al editar un presupuesto, el freelancer ve una hoja continua que recuerda al documento final: las líneas parecen renglones, y los impuestos y el total están uno junto al otro.

**Why this priority**: es la pantalla donde más tiempo pasa y la que une la app con el PDF.

**Independent Test**: se abre un presupuesto, se cambia una línea y el IVA, y se comprueba la hoja y el total.

**Acceptance Scenarios**:

1. **Given** un presupuesto abierto, **When** lo mira, **Then** datos, Cliente, Líneas, Impuestos y Resumen forman una sola hoja, separados por espacio y líneas finas.
2. **Given** una ventana de 960 px o más, **When** cambia el IVA, **Then** ve cambiar el Total justo al lado, sin desplazarse entre un bloque y otro.
3. **Given** el Resumen, **When** lo mira, **Then** el Total es el importe más grande de la pantalla, va en berenjena y se distingue de la base, el IVA y la retención.
4. **Given** una línea, **When** la mira, **Then** descripción, cantidad, precio, importe y Borrar comparten la misma línea de texto.
5. **Given** un cliente particular, **When** mira la retención desactivada, **Then** se lee bien.
6. **Given** un presupuesto Caducado, **When** lo abre, **Then** ve el estado Caducado y la nota de validez vencida, como hasta ahora.
7. **Given** una ventana de 375 px, **When** crea un presupuesto completo, **Then** puede hacerlo sin contenido cortado ni desplazar la página entera en horizontal.

---

### User Story 7 - Mantener clientes, catálogo y perfil (Priority: P3)

Clientes, Catálogo y Perfil comparten la misma hoja, tablas, formularios y botones que el resto.

**Why this priority**: se usan menos, pero una pantalla con otro aspecto rompería la coherencia.

**Independent Test**: se crea y edita un cliente y un servicio, se cambia el logo y se guarda el perfil.

**Acceptance Scenarios**:

1. **Given** Clientes o Catálogo, **When** pulsa **Nuevo cliente** o **Nuevo servicio**, **Then** el formulario se abre en su propia hoja, encima de la lista.
2. **Given** un formulario con errores, **When** lo guarda, **Then** cada campo erróneo muestra su línea en rojo y su mensaje debajo.
3. **Given** Perfil, **When** mira el selector de logo, **Then** el botón de elegir archivo es igual que los demás botones secundarios.
4. **Given** los avisos existentes, **When** aparecen, **Then** se distinguen por su símbolo y dicen lo mismo que hoy.

---

### Edge Cases

- **Raíz sin datos**: contadores a cero, sin errores. Los mensajes de lista vacía se ven dentro de la hoja.
- **Servidor detenido**: se muestra el aviso actual, también en Inicio, sin cifras inventadas.
- **Fallo parcial en Inicio**: si falla cualquiera de los datos (perfil, presupuestos, clientes o servicios), se muestra el aviso existente y **ninguna** cifra. Los cuatro accesos siguen, sin recuento.
- **Cambio de día con la aplicación abierta**: el estado se calcula al pintar cada pantalla; no se actualiza solo a medianoche.
- **Enlaces antiguos** a secciones o presupuestos siguen funcionando.
- **Caducado y fecha del ordenador**: se calcula con la fecha del ordenador. El último día de validez todavía está vigente.
- **Borrador con validez vencida**: sigue siendo Borrador.
- **Caducado no se elige a mano**: lo decide la fecha.
- **Nombre de cliente o descripción muy largos**: ocupan varias líneas; no se cortan ni invaden la columna siguiente, ni en pantalla ni en el PDF.
- **Importe muy grande** (1.234.589,87 €): cabe en una línea en el listado, el Total y el PDF. Una cifra de hasta 5 dígitos cabe en su contador de Inicio a 375 px.
- **Letras que faltan en las tipografías nuevas** (cirílico, griego): el texto se lee completo en pantalla y en el PDF (FR-028).
- **Logo muy ancho o muy alto**: se encaja sin deformarse ni recortarse.
- **Ampliación del navegador** hasta 200 %: nada se corta ni se solapa, y se aplica el diseño de ventana estrecha.
- **Impresión en blanco y negro o daltonismo**: estados, avisos y sección actual se distinguen también por texto o forma.
- **Exportación en curso** (spec 003): el avance y el aviso con **Cerrar** se ven en todas las pantallas, con el aspecto nuevo.
- **Tipografías que no se cargan**: la app sigue siendo usable con las de reserva; es un fallo que hay que corregir, no un comportamiento aceptado.
- **Muchos presupuestos** (unos miles): Inicio se abre igual de rápido que hoy.

## Requirements *(mandatory)*

### Functional Requirements

**Página de inicio y navegación**

- **FR-001**: Al abrir la dirección raíz, el sistema DEBE mostrar una página de inicio en lugar del listado de presupuestos.
- **FR-002**: La página de inicio DEBE ofrecer accesos a Presupuestos, Clientes, Catálogo y Perfil en forma de índice: una fila por sección, con el nombre a la izquierda y el recuento (o la descripción, en Perfil) a la derecha. Toda la fila se puede pulsar.
- **FR-003**: La página de inicio DEBE mostrar, en la misma hoja, el número de presupuestos en cada estado, el total de presupuestos, de clientes y de servicios. Cada contador de estado es una cifra grande con el estado debajo. La cifra de Enviado va en berenjena, porque espera respuesta; las demás, en tinta. Los contadores son **solo informativos**: no se pueden pulsar. Mientras cargan los datos solo se muestra el título; si falla cualquiera, no se muestra ninguna cifra.
- **FR-004**: La página de inicio DEBE mostrar **como máximo una** invitación, en la parte superior de la hoja: si falta el nombre o el NIF, completar el perfil (**Completar perfil**); si el perfil está completo y no hay clientes, dar de alta el primero (**Ir a Clientes**); en otro caso, ninguna. Textos exactos en [contracts/pantallas.md](contracts/pantallas.md) §Inicio.
- **FR-005**: Todas las pantallas DEBEN mostrar la misma navegación, fija arriba, sobre el fondo de la página y con una línea fina debajo. La sección actual se destaca **sin depender solo del color**: subrayado de 2 px en berenjena, texto en tinta con peso medio y marca accesible de "página actual". La marca PresupuestosPro DEBE llevar a Inicio.
- **FR-006**: Desde cualquier pantalla DEBE poder llegarse a cualquier sección y a Inicio con un solo clic.
- **FR-007**: Los enlaces directos que ya funcionan DEBEN seguir llevando al mismo sitio.
- **FR-008**: Las secciones DEBEN llamarse "Catálogo" y "Perfil" en el menú, los títulos, los accesos de Inicio y los botones "Ir a…" ([contracts/pantallas.md](contracts/pantallas.md) §Nombres). **Excepción**: los avisos "Falta tu nombre en Mi perfil" y "Falta tu NIF en Mi perfil" no cambian.

**Estados del presupuesto**

- **FR-009**: Cada presupuesto DEBE tener un estado guardado: **Borrador**, **Enviado**, **Aceptado** o **Rechazado**. Uno nuevo empieza en Borrador.
- **FR-010**: El freelancer DEBE poder cambiar el estado guardado en cualquier momento, a cualquiera de los cuatro, desde la pantalla del presupuesto. Se guarda automáticamente; si falla, se comporta como cualquier otro guardado automático y el desplegable conserva el valor elegido.
- **FR-011**: El sistema DEBE mostrar un presupuesto como **Caducado** cuando su estado guardado es Enviado y hoy es posterior a su fecha de validez. Caducado no se guarda ni se elige a mano.
- **FR-012**: Los cinco estados DEBEN tener una única forma, sin caja ni relleno: una marca de 12 px, un espacio de 8 px y la palabra en 15 px. La etiqueta DEBE ser **idéntica** en el listado, en Inicio y en la pantalla del presupuesto, donde el desplegable de Estado muestra delante la marca del estado elegido. La palabra es el nombre accesible y la marca es decorativa. Ningún estado usa tachado.

  | Estado | Significado | Marca | Color |
  |---|---|---|---|
  | Borrador | En preparación | Círculo de trazo discontinuo | tinta suave |
  | Enviado | Pendiente de respuesta | Círculo con la mitad rellena | acento |
  | Aceptado | Cerrado con éxito | Círculo relleno con ✓ | éxito |
  | Rechazado | Cerrado sin éxito | Aspa | error |
  | Caducado | Vencido sin respuesta | Raya horizontal, y la palabra en cursiva | tinta suave |

- **FR-013**: El estado NO DEBE afectar a los importes, la numeración, la edición, la descarga ni el borrado, y NO DEBE aparecer en el PDF.
- **FR-014**: La copia de seguridad DEBE incluir el estado de cada presupuesto. Las copias anteriores a los estados DEBEN seguir restaurándose, con sus presupuestos en Borrador.
- **FR-015**: Los presupuestos creados antes de que existieran los estados DEBEN quedar en Borrador al actualizar, sin perder ningún otro dato.

**Reglas visuales**

- **FR-016**: Toda la aplicación y el PDF DEBEN usar solo los colores, tamaños y espacios definidos en [Reglas de diseño](#reglas-de-diseño-listas-cerradas), con un único origen para esos valores. Sin sombras, degradados, animaciones (salvo el cambio de color bajo el ratón), imágenes decorativas ni iconos de terceros; como máximo un botón principal por zona; sin frases ni títulos en mayúsculas.
- **FR-017**: El Total DEBE ser el importe más destacado: 44 px en la aplicación (32 px por debajo de 640 px) y 28 pt en el PDF, en Newsreader y berenjena, sin recuadro y bajo una línea de tinta. Ningún otro importe de la misma pantalla o del PDF puede igualarlo en tamaño.
- **FR-018**: Los avisos DEBEN distinguirse por su símbolo (✕ error, ✓ éxito, ℹ información) y no solo por el color, con el fondo de su tipo y sin barra lateral. Su texto y su duración no cambian. Los símbolos son decorativos y el aviso de error se anuncia como alerta.
- **FR-019**: Todos los textos DEBEN tener un contraste mínimo de 4,5:1 con su fondo, incluidos los controles desactivados, y los bordes que permiten reconocer un control activo, de 3:1. Todo lo interactivo DEBE alcanzarse con Tab en el orden en que se ve, con un contorno de foco de 2 px en acento siempre visible. El elemento que recibe el foco DEBE verse entero, también dentro de una tabla que se desplaza.
- **FR-020**: El diseño DEBE ser mobile-first. A **375 px** de ancho útil con zoom al 100 %, y al 200 % en una ventana de 1280 px, todas las pantallas DEBEN poder usarse sin contenido cortado y sin desplazar la página entera en horizontal; las tablas pueden desplazarse dentro de su recuadro. Botones, campos y menú tienen al menos **40 px** de alto (32 px las acciones de fila), con al menos 8 px entre sí. El dispositivo garantizado sigue siendo el ordenador.

**PDF**

- **FR-021**: El PDF DEBE tener esta disposición, en A4 vertical, con las medidas de [Reglas de diseño](#medidas-del-pdf):
  1. Logo a la izquierda, encajado en una caja de 150 × 60 pt sin deformarse ni recortarse; a la derecha, `Fecha:` y `Válido hasta:`.
  2. Título "Presupuesto" y, debajo, `Nº 2026-015`, sin que las letras de una línea toquen la otra.
  3. Emisor y Cliente en dos columnas, con el nombre en Newsreader.
  4. Líneas: cabecera sin fondo con una línea de tinta debajo, filas separadas por líneas finas y números a la derecha.
  5. Desglose a la derecha: base, IVA, retención si se aplica, línea de tinta y Total.
  6. Pie con el número de presupuesto y la página.

  Sin logo, fecha y validez pasan a la izquierda y el título sube, sin dejar hueco.
- **FR-022**: El PDF DEBE contener la misma información, cifras y nombre de archivo que en la v1, sin el estado, y seguir sin presentarse como factura. El único texto cuya escritura cambia es el título, de "PRESUPUESTO" a "Presupuesto".
- **FR-023**: El PDF DEBE leerse bien en blanco y negro y, cuando ocupe varias páginas, repetir la cabecera de la tabla, numerar las páginas y no separar el Total de su desglose. Un presupuesto con logo, retención y 10 líneas cortas DEBE caber en una página.

**Lo que no cambia**

- **FR-024**: El rediseño NO DEBE alterar datos, reglas, cálculos, numeración, validaciones, copias de seguridad, exportación, direcciones de las pantallas ni textos, salvo el título del PDF (FR-022). El contenido y el orden de cada pantalla son los actuales. Los estados (FR-009 a FR-015) ya se añadieron en la versión anterior de esta spec y no cambian de comportamiento.
- **FR-025**: Todos los textos DEBEN estar en español de España, con importes en formato `1.234,56 €`, fechas dd/mm/aaaa y singular y plural correctos. La lista está en [contracts/pantallas.md](contracts/pantallas.md) §Textos nuevos.
- **FR-026**: Estados, avisos y sección actual DEBEN distinguirse sin color. Las marcas de estado DEBEN imprimirse aunque el navegador no imprima fondos. En el PDF, la jerarquía se apoya en tamaño, tipografía y líneas, no en fondos.

**Composición y tipografía (nuevos)**

- **FR-027**: El contenido de cada pantalla DEBE ir en una hoja blanca continua, sin tarjetas, bordes ni sombras, y sus bloques separados por espacio y líneas finas. Los formularios de alta y edición se abren en su propia hoja, encima de la lista. La marca, el título y el borde izquierdo de la hoja DEBEN compartir la misma vertical en las seis pantallas.
- **FR-028**: La aplicación y el PDF DEBEN usar **Newsreader** (peso normal) para la marca, los títulos, las cifras de Inicio y los importes calculados, y en el PDF también para número, cantidades y nombres de las partes; e **Instrument Sans** (normal y medio) para todo lo demás, incluidos los importes que se escriben en un campo. El peso medio solo se usa en el botón principal y la sección actual. Las cifras tienen todas el mismo ancho. Un texto con letras que falten en estas tipografías DEBE mostrarse entero en **Roboto**: no puede perderse ninguna letra que hoy sí se vea.
- **FR-029**: El listado de presupuestos DEBE mostrar número, fecha y total siempre en una sola línea; el nombre del cliente puede ocupar varias. Los botones de la pantalla van a la derecha del título desde 640 px y debajo en ventanas más estrechas, también en Clientes y Catálogo.
- **FR-030**: Las acciones de fila (Abrir, Editar, Descargar PDF, Borrar) DEBEN ser textos subrayados, sin caja. Borrar va en tinta suave, separado 32 px de la acción anterior, y se pone rojo solo bajo el ratón o con el foco. En reposo, el rojo solo indica Rechazado o error.
- **FR-031**: En la pantalla del presupuesto, los campos de las líneas DEBEN ser transparentes, con solo su línea inferior. Desde 960 px, Impuestos y Resumen van lado a lado con el mismo alto; en ventanas más estrechas, uno debajo del otro.
- **FR-032**: Los desplegables cerrados, las opciones, la casilla y el botón de elegir archivo DEBEN tener el diseño de la aplicación, no el del navegador. Todos los componentes siguen la tabla de [Componentes](#componentes-y-sus-estados). Todos los textos de una fila comparten línea base, también estado e importe.
- **FR-033**: La aplicación y el PDF DEBEN funcionar y verse con las mismas tipografías sin conexión a internet.

### Reglas de diseño (listas cerradas)

Son decisiones de producto: no se usa ningún valor que no esté aquí. Medidas probadas el 29 y el 30/12/2026 sobre una copia de la app con datos ficticios.

#### Color (13)

| Nombre | Valor | Uso |
|---|---|---|
| acento | `#5A1E4B` | Los usos del principio 3 |
| acento oscuro | `#431438` | Botón principal bajo el ratón |
| acento suave | `#EFE3EC` | Fondo de los avisos informativos, con símbolo y texto en tinta |
| tinta | `#2B1726` | Texto, importes y líneas fuertes |
| tinta suave | `#6F5F6B` | Etiquetas, notas, cabeceras de tabla, Borrar, desactivados, Borrador y Caducado |
| renglón | `#8E7C89` | Línea de los campos, borde de botones, opciones y casillas, subrayado de acciones |
| filete | `#D9CFD6` | Separadores, solo decorativos |
| fondo | `#F4F1F4` | Página y relleno de los campos |
| hoja | `#FFFFFF` | Hoja y texto sobre acento |
| error / error fondo | `#B3261E` / `#FBEBEA` | Rechazado, errores y Borrar activo / fondo del aviso |
| éxito / éxito fondo | `#1F6B45` / `#E7F3EC` | Aceptado y confirmaciones / fondo del aviso |

**Combinaciones permitidas y contraste medido**:

| Color | Sobre | Contraste |
|---|---|---|
| tinta | hoja / fondo / acento suave | 16,8 / 15,0 / 13,5 |
| tinta suave | hoja / fondo / acento suave | 6,0 / 5,3 / 4,8 |
| acento | hoja / fondo / acento suave | 12,2 / 10,9 / 9,8 |
| hoja | acento / acento oscuro | 12,2 / 15,0 |
| error | hoja / fondo / error fondo | 6,5 / 5,8 / 5,7 |
| éxito | hoja / fondo / éxito fondo | 6,5 / 5,8 / 5,7 |
| renglón (borde) | hoja / fondo | 3,9 / 3,5 |

#### Tamaños de letra en la aplicación

| Tamaño | Uso |
|---|---|
| 13 px | Etiquetas, notas, errores y cabeceras de tabla |
| 15 px | Texto, campos, botones y estados |
| 18 px | Importes de tablas y desglose |
| 22 px | Marca, títulos de sección e índice de Inicio |
| 32 px | Título de pantalla y Total por debajo de 640 px |
| 44 px | Título de pantalla y Total desde 640 px; cifras de Inicio siempre |

#### Espacio, forma y tamaño

| Regla | Valor |
|---|---|
| Escala de espacio | 4 · 8 · 12 · 16 · 24 · 32 · 48 · 72 px |
| Ancho máximo del contenido | 1080 px, incluido el margen lateral |
| Margen lateral de página | 12 px; 24 px desde 640 px |
| Margen interior de la hoja | 32 px arriba y abajo; a los lados, 20 px, y 48 px desde 640 px |
| Entre campos, y entre campos y botones | 24 px |
| Ancho máximo del campo Cliente del presupuesto | 480 px |
| Alto mínimo de botones, campos y menú / acciones de fila | 40 px / 32 px |
| Alto de fila de tabla (una línea de texto) | 44 px |
| Esquinas | 2 px en botones, casillas y avisos; rectas en hoja y campos |
| Cortes de ancho | 640 y 960 px |

#### Componentes y sus estados

| Componente | Reposo | Ratón encima | Otros |
|---|---|---|---|
| Botón principal | Fondo acento, texto hoja | Fondo acento oscuro | Desactivado: fondo «fondo» y texto tinta suave, sin transparencia |
| Botón secundario | Fondo hoja, borde renglón | Borde y texto acento | Desactivado: igual que el principal |
| Acción de fila | Texto subrayado en renglón | Acento; Borrar, error | Con foco, igual que bajo el ratón |
| Campo y desplegable | Fondo «fondo», línea inferior renglón | Sin cambio | Error: línea de 2 px en error y mensaje debajo |
| Campo de línea | Transparente, línea inferior renglón | Fondo «fondo» | Error: igual que el campo |
| Opción y casilla | 20 px, borde renglón | Sin cambio | Marcada: acento. Desactivada: borde filete y texto tinta suave |
| Aviso | Fondo de su tipo y símbolo | — | Mismos textos y duración que hoy |

#### Medidas del PDF

| Elemento | Valor |
|---|---|
| Márgenes | 56 pt a los lados y abajo; 48 pt arriba |
| Título / número | 34 pt / 18 pt, con 6 pt entre ambos, en berenjena |
| Total / su etiqueta | 28 pt / 11 pt |
| Nombres de emisor y cliente | 13 pt |
| Importes y cantidades | 11,5 pt |
| Descripción y conceptos del desglose | 10 pt |
| Datos de contacto y fechas | 9,5 pt |
| Encabezados pequeños / pie | 8,5 pt / 8 pt |
| Líneas | 0,75 pt en tinta (cabecera de tabla y Total); 0,5 pt en filete (filas) |

### Key Entities *(include if feature involves data)*

- **Presupuesto** (existente): tiene un **estado guardado** (Borrador, Enviado, Aceptado o Rechazado). El estado **mostrado** puede ser además Caducado, deducido de las fechas. El rediseño no lo cambia.
- **Copia de seguridad** (existente): incluye el estado guardado de cada presupuesto; las copias sin estado siguen siendo válidas. El rediseño no la cambia.
- El resumen de Inicio no es una entidad: solo **cuenta** datos existentes.

## Success Criteria *(mandatory)*

### Measurable Outcomes

Se comprueban usando la aplicación, sin leer código, y **todos deben cumplirse**. Salvo que se indique otra cosa, en una ventana de 1280 × 800 px útiles y zoom al 100 %. Entre paréntesis, el criterio correspondiente de la pre-especificación.

**Navegación, estados y datos**

- **SC-001**: Al abrir la dirección raíz se ve Inicio en el **100 %** de los casos, y desde ella se llega a cada sección con **1 clic**.
- **SC-002**: Desde **cualquier** pantalla se llega a cualquier sección o a Inicio con **1 clic**.
- **SC-003**: Las cifras de Inicio coinciden con lo que se ve en cada sección.
- **SC-004**: Un presupuesto Enviado cuya validez venció ayer aparece como Caducado en el listado y en Inicio; uno Aceptado o Rechazado en la misma situación, no.
- **SC-005**: Tras cambiar un estado, cerrar y volver a abrir la aplicación, el estado sigue siendo el elegido en el **100 %** de los casos.
- **SC-006**: Las verificaciones guiadas de las specs 001, 002 y 003 se superan al **100 %**, salvo lo que esta reescritura sustituye en la de la 002 (CA-26). Los 5 totales de referencia (2.120,00 €, 2.280,00 €, 2.420,00 €, 1.900,00 € y 1.700,00 €) aparecen exactos en pantalla y en el PDF (CA-02).
- **SC-007**: Una copia de seguridad hecha con la v1 se restaura con el **100 %** de sus datos y estados (CA-27); una anterior a los estados se restaura completa, en Borrador.

**PDF**

- **SC-008**: Comparado con el PDF de la v1, el nuevo contiene los mismos datos, cifras y nombre de archivo (CA-01). Además, de **5 personas** que ven ambos, al menos **4** eligen el nuevo (CA-29). **Procedimiento**: personas que no hayan participado en el diseño; los dos PDF del mismo presupuesto a la vez, como "A" y "B", alternando el orden; pregunta literal: *"¿Cuál te parece de un profesional con más oficio?"*; se anota la primera respuesta.
- **SC-010**: El PDF de 40 líneas repite la cabecera, numera las páginas y no tiene nada cortado ni solapado (CA-07). Impreso en grises se lee entero (CA-08).
- **SC-013**: En el PDF, el Total es el importe más grande y va en berenjena (CA-03), y el logo no tiene alrededor fondos ni bandas de color de la aplicación (CA-04).
- **SC-014**: Sin logo, el PDF no deja huecos (CA-05). Con logo, retención y 10 líneas cortas, ocupa **1 página** (CA-06).
- **SC-015**: El nombre "Ольга Примерова" aparece completo en pantalla y en el PDF (CA-09).

**Aspecto de la aplicación**

- **SC-009**: Una persona que no conoce la aplicación identifica en menos de **5 segundos** en qué sección está, el estado de un presupuesto del listado y el total de uno abierto. **Procedimiento**: 3 personas; en cada una de las seis pantallas, "¿en qué sección estás?"; en el listado, "¿qué estado tiene este presupuesto?"; en el presupuesto, "¿cuánto tiene que pagar el cliente?". Se supera si cada persona acierta todas salvo, como mucho, una.
- **SC-016**: En las **6 pantallas**, la marca, el título y la hoja empiezan en la misma vertical (CA-10); títulos e importes calculados llevan la letra con remates, y botones y campos la letra sin ellos (CA-11); y no queda nada azul, ni sombras, ni tarjetas con borde (CA-12).
- **SC-017**: Con el ratón fuera, el rojo solo aparece en Rechazado y en errores (CA-13).
- **SC-018**: En el presupuesto, el Total es el importe más grande (CA-14), e Impuestos y Resumen están lado a lado y el Total cambia al cambiar el IVA (CA-15).
- **SC-019**: Con 15 presupuestos y nombres de hasta 30 letras, se ven enteras al menos **12 filas** del listado sin desplazar (CA-16). Con un importe de 1.234.589,87 €, número, fecha y total siguen en una sola línea (CA-17).
- **SC-020**: Los desplegables cerrados, las opciones, la casilla y el botón de archivo tienen diseño propio (CA-18).
- **SC-021**: Los **5 estados** se ven con marca y palabra, iguales en Inicio y en el listado (CA-19), y se distinguen al imprimir el listado en grises (CA-20).

**Uso y accesibilidad**

- **SC-011**: A 375 px, el freelancer crea el presupuesto de referencia y descarga su PDF sin contenido cortado ni desplazar la página entera en horizontal (CA-22).
- **SC-012**: Inicio aparece en menos de **1 segundo** con unos miles de presupuestos, sin contar la primera carga tras abrir el navegador.
- **SC-022**: En las 6 pantallas se llega con Tab a todo, en el orden en que se ve y con el foco siempre visible (CA-21). A 375 px, Borrar se ve entero al llegar a él con Tab (CA-23).
- **SC-023**: Con zoom al 200 %, en las 6 pantallas no hay nada cortado ni solapado (CA-24).
- **SC-024**: La revisión de accesibilidad del navegador da **0 avisos** de contraste en las 6 pantallas (CA-25).
- **SC-025**: Sin conexión a internet, la app se recarga y el PDF se descarga con las mismas letras (CA-28).

## Assumptions

- **Qué se rehace**: solo la presentación. Inicio, la navegación y los estados ya están en la v1 y conservan su comportamiento.
- **Reglas de estado**: transiciones libres entre los cuatro estados guardados; descargar el PDF **no** cambia el estado a Enviado; el estado no bloquea la edición.
- **Decisiones visuales tomadas por defecto**: Enviado como único contador destacado; Impuestos y Resumen lado a lado; Borrar en tono suave, porque ya pide confirmación; título del PDF sin mayúsculas y con el número en el mismo color.
- **Pruebas con personas** (SC-008 y SC-009): se consideran obligatorias. En la versión anterior se aceptaron sin hacer; si se quiere repetir esa excepción, hay que decidirlo expresamente.
- **El PDF admite algo menos por página**: en la prueba cupieron 11 líneas, frente a las 12 de la v1. Con 40 líneas ocupa 3 páginas, igual que antes.
- **El berenjena puede no combinar con todos los logos.** Se limita a textos y no se ofrece cambiarlo. El logo se muestra tal cual se subió.
- **Uso desde el móvil**: fuera de alcance; la ventana estrecha se comprueba en el ordenador.
- **Defecto conocido de la v1**: a 375 px, Borrar quedaba casi oculto al llegar con Tab. Esta reescritura exige corregirlo (FR-019, SC-022).
- **Dependencia con la 003**: el botón **Exportar todo (.zip)**, el avance y el aviso con **Cerrar** se rediseñan aquí, pero su comportamiento lo sigue fijando la 003. Los PDF del .zip salen con el aspecto nuevo.
- **Documentos de esta carpeta**: el plan, las tareas, la guía de verificación y los contratos visuales ([sistema-visual.md](contracts/sistema-visual.md) y [pdf.md](contracts/pdf.md)) describen el diseño de la v1 hasta que se rehagan. Donde choquen con esta spec, manda esta spec. En [pantallas.md](contracts/pantallas.md) siguen vigentes los textos y el comportamiento; no el aspecto.

### Fuera de alcance

- Modo oscuro, selector de temas o varias plantillas de PDF.
- Color elegido por el freelancer o tomado de su logo.
- Las ventanas de confirmación y la lista abierta de los desplegables, que dibuja el navegador.
- Iconos de terceros, ilustraciones y animaciones.

**Problemas detectados que este rediseño no resuelve**, porque exigen funciones o contenidos nuevos. Se pueden proponer en otra spec:

- Importes en Inicio (por ejemplo, cuánto dinero está pendiente de respuesta).
- El total de presupuestos aparece dos veces en Inicio.
- Búsqueda, filtros y orden en el listado, y búsqueda de cliente en el desplegable.
- Total siempre a la vista mientras se editan las líneas.
- Aviso de "guardado" en la edición del presupuesto.
- Calendario para elegir la fecha.
- Logo del freelancer en la cabecera de la app.
- Historial de estados, gráficos y duplicar presupuestos.
