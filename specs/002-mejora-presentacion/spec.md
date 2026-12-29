# Feature Specification: Mejora de la presentación de PresupuestosPro

**Feature Branch**: `main` (sin rama específica; la carpeta de la spec es `specs/002-mejora-presentacion`)

**Created**: 2026-12-23

**Status**: Publicada

**Input**: User description: "Mejorar la presentación de PresupuestosPro (aplicación ya implementada en la spec 001) con dos cambios, sin alterar ninguna funcionalidad ni dato existente. Primero: añadir una página de inicio (index) que sea el punto de entrada de la aplicación al acceder a la raíz del servidor, con navegación clara hacia las cuatro secciones existentes (Presupuestos, Clientes, Catálogo y Perfil) y un pequeño resumen de actividad (por ejemplo, número de presupuestos por estado). Además, todas las páginas deben compartir una navegación común visible para moverse entre secciones sin usar el botón atrás. Segundo: rediseñar la apariencia visual de toda la aplicación para que resulte profesional y sobria: tipografía consistente, paleta de colores limitada definida en un único lugar, espaciado uniforme, jerarquía visual clara entre títulos, tablas, formularios y totales, y estados visuales distinguibles para los presupuestos (Borrador, Enviado, Aceptado, Rechazado, Caducado). El rediseño debe aplicarse también a la plantilla del PDF para que el documento que recibe el cliente transmita la misma imagen profesional. Debe mantenerse el enfoque mobile-first ya existente y todos los textos en español de España. La lógica de negocio, los cálculos, la API y el esquema de datos no deben cambiar en absoluto."

## Contexto

PresupuestosPro v0 (spec 001) ya funciona: el freelancer gestiona su perfil, su catálogo de servicios, su agenda de clientes y sus presupuestos, y descarga el PDF. Hoy, al abrir la aplicación, se entra directamente al listado de presupuestos, la apariencia es funcional pero básica y no hay forma de saber qué presupuestos están pendientes, aceptados o rechazados. El PDF es lo que ve el cliente, y su imagen influye en si el presupuesto se acepta.

**Objetivo de negocio**: que la aplicación y, sobre todo, el PDF transmitan una imagen profesional y sobria, y que el freelancer sepa de un vistazo dónde está y cómo van sus presupuestos.

**Usuarios**: los mismos de la spec 001 (freelancer que usa la aplicación; cliente que recibe el PDF).

### Situación de partida comprobada (2026-12-23)

- La aplicación ya tiene un menú común en la cabecera con cuatro secciones: **Presupuestos**, **Clientes**, **Servicios** (el catálogo) y **Mi perfil**. Al abrir la raíz, se redirige al listado de presupuestos.
- Los presupuestos **no tienen estado**: la spec 001 lo dejaba fuera de alcance. Esta spec lo añade (ver Clarifications).
- Los estilos están pensados para portátil y solo "no se rompen" en ventanas estrechas; la spec 001 decidió "solo ordenador".

## Clarifications

### Session 2026-12-23

- Q: Los presupuestos no tienen estado y guardarlo exige cambiar datos, API y pantallas, lo que choca con "no cambiar nada". ¿Qué se hace? → A: **Se añaden los cinco estados como funcionalidad nueva** dentro de esta spec. Es la **única excepción** a "no cambiar datos ni API": todo lo demás (reglas, cálculos, numeración, validaciones) sigue igual. Sustituye la exclusión "sin estados del presupuesto" de la spec 001.
- Q: La descripción habla de "mantener el enfoque mobile-first", pero la spec 001 decidió "solo ordenador". ¿Qué se garantiza en pantallas pequeñas? → A: **Diseño mobile-first, pero el portátil sigue siendo el único dispositivo garantizado.** Los estilos se construyen desde la pantalla estrecha hacia la ancha y deben verse bien en una ventana estrecha; el uso desde un teléfono sigue fuera de alcance (el servidor solo acepta conexiones del propio ordenador).

### Revisión de la checklist de UX (2026-12-23)

Decisiones tomadas al revisar [checklists/ux.md](checklists/ux.md), recogidas en los requisitos de abajo:

- **Avisos "Falta tu nombre / NIF en Mi perfil"**: se mantienen tal cual aunque el menú diga "Perfil" (FR-008, FR-024). Es una excepción consciente para no romper la verificación de la 001 (SC-006); "Mi perfil" se sigue entendiendo como la sección Perfil.
- **Invitación de Inicio**: se muestra **una sola** a la vez: primero la del perfil y, cuando el perfil está completo, la de clientes (FR-004).
- **Rechazado** deja de usar texto tachado (podía leerse como "borrado"): usa un borde doble (FR-012, contracts/sistema-visual.md).
- **Ventana estrecha**: el criterio es exactamente **375 px** de ancho útil con el zoom al 100 % (FR-020).
- **Contadores de estado de Inicio**: son solo informativos y **no** se pueden pulsar, porque filtrar por estado está fuera de alcance (FR-003).

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Entrar por una página de inicio y orientarse (Priority: P1)

Al abrir PresupuestosPro, el freelancer llega a una página de inicio que le muestra un pequeño resumen de su actividad (cuántos presupuestos tiene en cada estado) y le ofrece accesos claros a las cuatro secciones. Desde ahí llega a cualquier sección con un clic.

**Why this priority**: es el primer cambio pedido y la puerta de entrada a todo lo demás.

**Independent Test**: con algunos presupuestos guardados, se abre la dirección raíz y se comprueba que aparece la página de inicio con el resumen correcto y que cada acceso lleva a su sección.

**Acceptance Scenarios**:

1. **Given** la aplicación en marcha, **When** el freelancer abre la dirección raíz, **Then** ve la página de inicio (no el listado de presupuestos). Mientras llegan los datos solo ve el título "Inicio"; el resumen y las tarjetas aparecen a la vez, nunca con cifras provisionales.
2. **Given** la página de inicio, **When** pulsa el acceso a Presupuestos, Clientes, Catálogo o Perfil, **Then** llega a esa sección, que funciona igual que antes.
3. **Given** 6 presupuestos (2 en Borrador, 1 Enviado, 1 Aceptado, 1 Rechazado y 1 Enviado con la validez vencida), 3 clientes y 4 servicios, **When** abre la página de inicio, **Then** el resumen muestra: Borrador 2, Enviado 1, Aceptado 1, Rechazado 1, Caducado 1, total 6; y 3 clientes y 4 servicios.
4. **Given** una instalación nueva sin datos, **When** abre la página de inicio, **Then** el resumen muestra ceros sin errores y la página muestra una sola invitación: *"Empieza completando tu perfil…"* con el botón **Completar perfil**, que lleva a Perfil. Cuando el perfil tiene nombre y NIF pero no hay clientes, la invitación pasa a ser *"Da de alta a tu primer cliente…"* con el botón **Ir a Clientes** (textos exactos en [contracts/pantallas.md](contracts/pantallas.md) §Inicio).
5. **Given** que el freelancer tenía guardado un enlace directo a una sección o a un presupuesto concreto, **When** lo abre, **Then** llega a ese sitio como antes, no a la página de inicio.

---

### User Story 2 - Moverse entre secciones con una navegación común (Priority: P1)

En cualquier pantalla, el freelancer ve siempre la misma navegación, con la sección actual destacada, y puede ir a cualquier otra sección (y volver al inicio) sin usar el botón Atrás del navegador.

**Why this priority**: es parte del mismo cambio que la página de inicio y evita que el freelancer se pierda.

**Independent Test**: desde cada pantalla (inicio, listado, edición de un presupuesto, clientes, catálogo, perfil) se comprueba que la navegación está visible y lleva a las demás sin usar Atrás.

**Acceptance Scenarios**:

1. **Given** cualquier pantalla, **When** el freelancer la mira, **Then** ve la navegación común con Inicio, Presupuestos, Clientes, Catálogo y Perfil.
2. **Given** que está en una sección, **When** mira la navegación, **Then** la sección actual aparece claramente destacada.
3. **Given** que está editando un presupuesto, **When** pulsa otra sección, **Then** llega a ella y los cambios del presupuesto siguen guardados (como ya ocurre hoy con el guardado automático).
4. **Given** cualquier pantalla, **When** pulsa la marca PresupuestosPro, **Then** vuelve a la página de inicio.
5. **Given** una ventana estrecha (375 px de ancho), **When** el freelancer mira cualquier pantalla, **Then** la navegación sigue visible y usable y llega a todas las secciones: si las cinco entradas no caben en una fila, pasan a dos, sin abreviarse ni desplazarse en horizontal.
6. **Given** cualquier pantalla, **When** el freelancer la recorre solo con el teclado (Tab y Mayús+Tab), **Then** el foco pasa por la marca, el menú y después el contenido en el orden en que se ve, y siempre se ve dónde está.

---

### User Story 3 - Llevar el estado de cada presupuesto (Priority: P1)

El freelancer marca cada presupuesto como Borrador, Enviado, Aceptado o Rechazado, y ve en el listado el estado de cada uno con una etiqueta visual distinta. Los presupuestos enviados que han pasado su fecha de validez sin respuesta aparecen como Caducado automáticamente.

**Why this priority**: se pidió expresamente y es lo que da sentido al resumen de la página de inicio.

**Independent Test**: se crean varios presupuestos, se les cambia el estado, se pone a uno una fecha de emisión antigua y se comprueba el listado, el resumen de inicio, la persistencia al reabrir y la copia de seguridad.

**Acceptance Scenarios**:

1. **Given** que el freelancer crea un presupuesto nuevo, **When** lo mira, **Then** está en estado **Borrador**.
2. **Given** un presupuesto en Borrador, **When** lo marca como Enviado, después como Aceptado, o lo vuelve a poner en Borrador, **Then** el cambio se guarda y se ve en el listado; se puede pasar libremente entre Borrador, Enviado, Aceptado y Rechazado.
3. **Given** un presupuesto Enviado con fecha de emisión 01/11/2026 (validez hasta el 01/12/2026), **When** el freelancer lo mira el 23/12/2026, **Then** aparece como **Caducado**.
4. **Given** ese presupuesto Caducado, **When** el freelancer cambia la fecha de emisión a hoy, **Then** vuelve a aparecer como Enviado (la validez se recalcula como hasta ahora).
5. **Given** un presupuesto Aceptado o Rechazado con la validez vencida, **When** el freelancer lo mira, **Then** sigue apareciendo como Aceptado o Rechazado (una respuesta del cliente no caduca).
6. **Given** un presupuesto en cualquier estado, **When** el freelancer lo abre, **Then** puede editarlo, descargarlo y borrarlo igual que antes; el estado no cambia sus importes, su número ni su PDF.
7. **Given** el listado, **When** el freelancer lo mira, **Then** cada presupuesto muestra su estado con una etiqueta que tiene texto y estilo propios, distinguibles entre sí también sin color.
8. **Given** presupuestos con distintos estados, **When** el freelancer hace una copia de seguridad y la restaura, **Then** cada presupuesto conserva su estado.
9. **Given** una copia de seguridad hecha antes de este cambio (sin estados), **When** se restaura, **Then** se restaura completa y todos sus presupuestos quedan en Borrador (un Borrador nunca aparece como Caducado, FR-011).
10. **Given** los presupuestos que ya existían antes de este cambio, **When** se abre la aplicación actualizada, **Then** aparecen en Borrador y no se pierde ningún dato.
11. **Given** un presupuesto abierto, **When** el freelancer cambia el estado y el guardado falla (por ejemplo, el servidor está detenido), **Then** aparece el mismo aviso de error que hoy al fallar cualquier guardado automático, el desplegable conserva el valor elegido y, al reabrir el presupuesto, se ve el último estado que sí se guardó.

---

### User Story 4 - Un PDF con imagen profesional (Priority: P1)

El cliente recibe un PDF con un diseño sobrio y profesional, coherente con la aplicación: jerarquía clara entre cabecera, datos de las partes, tabla de líneas y totales, con el total a pagar bien destacado.

**Why this priority**: el PDF es lo único que ve el cliente; su imagen es el principal motivo del rediseño.

**Independent Test**: se descarga el PDF del ejemplo de referencia de la spec 001 antes y después del cambio y se comparan: mismo contenido y mismas cifras, mejor presentación.

**Acceptance Scenarios**:

1. **Given** el presupuesto del ejemplo de referencia (total 2.120,00 €), **When** el freelancer descarga el PDF, **Then** contiene exactamente los mismos datos y cifras que antes del rediseño (logo, datos del freelancer y del cliente, número, fechas, líneas, base, IVA, retención y total).
2. **Given** el PDF, **When** se abre, **Then** usa la misma tipografía y paleta que la aplicación, y el total a pagar es el elemento más destacado del desglose.
3. **Given** un presupuesto en cualquier estado, **When** se descarga el PDF, **Then** el estado **no** aparece en el PDF (es información interna del freelancer).
4. **Given** un presupuesto de 40 líneas, **When** se descarga el PDF, **Then** ocupa varias páginas sin textos cortados ni solapados, la cabecera de la tabla se repite en cada página y las páginas están numeradas.
5. **Given** el PDF impreso en blanco y negro, **When** se lee, **Then** se entiende perfectamente.
6. **Given** un perfil sin logo, **When** se descarga el PDF, **Then** el diseño sigue equilibrado y sin huecos extraños.

---

### User Story 5 - Una aplicación con aspecto profesional y coherente (Priority: P2)

Todas las pantallas comparten tipografía, colores, espaciado y estilo de botones, tablas y formularios. Los títulos, las tablas, los formularios y los totales se distinguen de un vistazo, y se ven bien desde una ventana estrecha hasta una pantalla grande.

**Why this priority**: mejora la confianza y la comodidad del freelancer, pero la aplicación ya es usable sin ello.

**Independent Test**: se recorren todas las pantallas en una ventana ancha y en una estrecha y se comprueba que se ven coherentes y que el freelancer completa las tareas de la spec 001 igual que antes.

**Acceptance Scenarios**:

1. **Given** cualquier pantalla, **When** el freelancer la recorre, **Then** títulos, botones principales, tablas y formularios tienen el mismo aspecto en todas.
2. **Given** la edición de un presupuesto, **When** el freelancer la mira, **Then** el total a pagar es el importe más destacado y se distingue claramente de la base, el IVA y la retención.
3. **Given** los avisos existentes (errores, confirmaciones, aviso de retención con particulares), **When** aparecen, **Then** se distinguen claramente por tipo (error, éxito, información) y siguen diciendo lo mismo.
4. **Given** una ventana estrecha (375 px), **When** el freelancer crea un presupuesto completo, **Then** puede hacerlo sin que haya contenido cortado ni tenga que desplazar la página entera en horizontal (las tablas largas pueden desplazarse dentro de su propio recuadro).
5. **Given** la verificación guiada de la spec 001, **When** se repite completa tras el rediseño, **Then** todos sus pasos se superan igual que antes.

---

### Edge Cases

- **Raíz sin datos**: la página de inicio se muestra con todos los contadores a cero y sin errores.
- **Servidor detenido**: el aviso actual de "no se puede conectar" se sigue mostrando, también en la página de inicio; el resumen no muestra cifras inventadas.
- **Fallo parcial en Inicio**: si falla cualquiera de los datos que necesita Inicio (perfil, presupuestos, clientes o servicios) y el resto no, se muestra el aviso de error existente y **ninguna** cifra (ni contadores ni recuentos de las tarjetas): todo o nada, para que las cifras nunca se contradigan. Las cuatro tarjetas de acceso se siguen mostrando, sin recuento, para poder navegar.
- **Cambio de día con la aplicación abierta**: el estado mostrado se calcula al pintar cada pantalla. Si pasa la medianoche con un presupuesto abierto, pasará a Caducado al volver a pintarse (al navegar, recargar, o cambiar su fecha o su estado); no se actualiza solo en el momento. Es aceptable porque el dato guardado no cambia.
- **Enlaces antiguos** a secciones o presupuestos concretos siguen funcionando.
- **Caducado y fecha del ordenador**: "Caducado" se calcula con la fecha del ordenador del freelancer; si cambia el día, un presupuesto Enviado puede pasar a Caducado sin que nadie lo toque. El último día de validez todavía está vigente; caduca al día siguiente.
- **Borrador con validez vencida**: sigue apareciendo como Borrador (no se ha enviado, así que no puede caducar).
- **Caducado no se elige a mano**: el freelancer no puede marcar un presupuesto como Caducado; lo decide la fecha. Para "reactivarlo" basta con cambiar la fecha de emisión o marcarlo como Aceptado o Rechazado.
- **Duplicar, filtrar u ordenar por estado**: no se incluye (cero alcance fantasma).
- **Textos largos** (nombre de cliente o descripción de línea muy largos, importes como 1.234.567,89 €): no se cortan ni se solapan, ni en pantalla ni en el PDF. En Inicio solo hay recuentos enteros (nunca importes ni nombres); una cifra de hasta 5 dígitos cabe en su contador a 375 px, y los textos de las tarjetas pasan a otra línea en vez de cortarse.
- **Logo con proporciones extremas** (muy ancho o muy alto): en el PDF se encaja sin deformarse ni recortarse en su caja (ver FR-021).
- **Ampliación del navegador** (Ctrl + hasta 200 %): nada se corta ni se solapa; al estrecharse el ancho útil se aplica el diseño de ventana estrecha. Puede haber desplazamiento vertical, no horizontal de la página entera.
- **Impresión en blanco y negro o daltonismo**: estados, avisos y la sección actual se distinguen también por texto o forma, no solo por color (ver FR-026 para cada superficie).
- **Muchos presupuestos** (unos miles): la página de inicio se abre igual de rápido que hoy el listado.

## Requirements *(mandatory)*

### Functional Requirements

**Página de inicio y navegación**

- **FR-001**: Al abrir la dirección raíz de la aplicación, el sistema DEBE mostrar una página de inicio en lugar del listado de presupuestos.
- **FR-002**: La página de inicio DEBE ofrecer accesos claros a las cuatro secciones existentes: Presupuestos, Clientes, Catálogo y Perfil.
- **FR-003**: La página de inicio DEBE mostrar un resumen de actividad con: número de presupuestos en cada estado (Borrador, Enviado, Aceptado, Rechazado, Caducado), número total de presupuestos, número de clientes y número de servicios del catálogo. Los contadores de estado son **solo informativos**: no se pueden pulsar ni llevan a ningún sitio (filtrar por estado está fuera de alcance). Mientras se cargan los datos solo se muestra el título; resumen y tarjetas aparecen juntos cuando han llegado todos. Si falla cualquier dato, no se muestra ninguna cifra (ver Edge Cases).
- **FR-004**: Si no hay datos, la página de inicio DEBE mostrar los contadores a cero e invitar a empezar con **una sola** invitación: si al perfil le falta el nombre o el NIF, la de completar el perfil (botón **Completar perfil** → Perfil); si el perfil está completo y no hay clientes, la de dar de alta el primer cliente (botón **Ir a Clientes** → Clientes); en cualquier otro caso, ninguna. Los textos exactos están en [contracts/pantallas.md](contracts/pantallas.md) §Inicio.
- **FR-005**: Todas las pantallas DEBEN mostrar la misma navegación común, con Inicio y las cuatro secciones, y con la sección actual destacada **sin depender solo del color**: subrayado grueso, texto en peso destacado y marca accesible de "página actual". La marca PresupuestosPro DEBE llevar a la página de inicio.
- **FR-006**: Desde cualquier pantalla DEBE poder llegarse a cualquier sección y a la página de inicio con un solo clic, sin usar el botón Atrás del navegador.
- **FR-007**: Los enlaces directos que ya funcionan hoy (a cada sección y a cada presupuesto) DEBEN seguir llevando al mismo sitio.
- **FR-008**: En la navegación y los títulos, la sección "Servicios" DEBE llamarse "Catálogo" y "Mi perfil", "Perfil". Los nombres DEBEN coincidir en el menú, los títulos de pantalla, las tarjetas de Inicio y los botones "Ir a…" ([contracts/pantallas.md](contracts/pantallas.md) §Nombres). El contenido de las secciones no cambia. **Excepción**: los avisos existentes "Falta tu nombre en Mi perfil" y "Falta tu NIF en Mi perfil" no cambian (FR-024, SC-006).

**Estados del presupuesto (funcionalidad nueva)**

- **FR-009**: Cada presupuesto DEBE tener un estado guardado: **Borrador**, **Enviado**, **Aceptado** o **Rechazado**. Un presupuesto nuevo empieza en Borrador.
- **FR-010**: El freelancer DEBE poder cambiar el estado guardado de un presupuesto en cualquier momento, a cualquiera de los cuatro, desde la pantalla del presupuesto. El cambio se guarda automáticamente, como el resto del presupuesto. Si el guardado falla, se comporta igual que el resto del guardado automático: aviso de error existente, el desplegable conserva el valor elegido y no se muestra ningún mensaje nuevo.
- **FR-011**: El sistema DEBE mostrar un presupuesto como **Caducado** cuando su estado guardado es Enviado y la fecha de hoy es posterior a su fecha de validez. Caducado no se guarda ni se elige a mano: se deduce cada vez a partir del estado y las fechas.
- **FR-012**: El listado de presupuestos DEBE mostrar, además de lo que ya muestra, el estado de cada presupuesto con una etiqueta visual propia para cada uno de los cinco estados, distinguible también sin color. Cada estado tiene un significado y un rasgo de forma fijos (Borrador: en preparación, borde discontinuo; Enviado: pendiente de respuesta, contorno; Aceptado: cerrado con éxito, relleno; Rechazado: cerrado sin éxito, borde doble; Caducado: vencido sin respuesta, relleno gris y cursiva), definidos en [contracts/sistema-visual.md](contracts/sistema-visual.md) §Estados. Ningún estado usa tachado, para que no se confunda con "borrado". La etiqueta DEBE ser **idéntica** (texto y estilo) en el listado, en Inicio y en la pantalla del presupuesto, y su nombre accesible es su propio texto ("Borrador", "Enviado"…).
- **FR-013**: El estado NO DEBE afectar a los importes, la numeración, la edición, la descarga ni el borrado del presupuesto, y NO DEBE aparecer en el PDF.
- **FR-014**: La copia de seguridad DEBE incluir el estado de cada presupuesto. Las copias hechas antes de este cambio DEBEN seguir restaurándose; sus presupuestos quedan en Borrador.
- **FR-015**: Los presupuestos que ya existían antes de este cambio DEBEN quedar en estado Borrador al actualizar la aplicación, sin perder ningún otro dato.

**Rediseño visual**

- **FR-016**: Toda la aplicación DEBE usar una tipografía consistente, una paleta de colores limitada y un espaciado uniforme, definidos en un único lugar ([contracts/sistema-visual.md](contracts/sistema-visual.md)):
  - **Paleta**: lista cerrada de **13 colores** (3 tonos del color principal, 6 neutros y 2 tonos por cada aviso de error y de éxito; el aviso de información reutiliza el principal). Los estados **no** añaden colores: reutilizan los de la paleta. No se puede usar ningún otro color.
  - **Espaciado**: escala cerrada de 6 pasos (4, 8, 12, 16, 24 y 32 px) con reglas de uso por tipo de separación. No se usan otros valores.
  - **Sobriedad**, con criterios comprobables: una sola tipografía con dos pesos (normal y destacado); solo colores de la paleta; sin degradados, sin imágenes decorativas ni iconos de terceros; una única sombra sutil, solo en tarjetas; como máximo un botón principal por zona; sin animaciones (salvo el cambio de color al pasar el ratón); mayúsculas solo en el título "PRESUPUESTO" del PDF (ya lo estaba en la 001), nunca en frases.
- **FR-017**: Títulos de pantalla, tablas, formularios y totales DEBEN distinguirse claramente; en la edición del presupuesto, el total a pagar DEBE ser el importe más destacado: el de mayor tamaño (24 px frente a 15 px del resto de importes), en peso destacado, sobre fondo propio y con un filete superior, y ningún otro importe de la pantalla puede igualarlo en tamaño. En el PDF, 14 pt Medium frente a 10 pt ([contracts/pdf.md](contracts/pdf.md)).
- **FR-018**: Los avisos (error, éxito, información) DEBEN distinguirse entre sí también por texto o icono y no solo por color. Su texto no cambia. Los símbolos (✕ error, ✓ éxito, ℹ información) son decorativos: los lectores de pantalla no los leen, y el aviso de error se anuncia como alerta.
- **FR-019**: El contraste entre texto y fondo DEBE permitir leer cómodamente todos los textos (nivel AA de accesibilidad: al menos 4,5:1 en texto normal y 3:1 en bordes que distinguen un estado). Las combinaciones permitidas y su contraste medido están en [contracts/sistema-visual.md](contracts/sistema-visual.md); quien verifica sin herramientas solo comprueba que se usan esas combinaciones. Los controles desactivados (p. ej. la retención con un cliente particular) se muestran en texto suave sobre fondo gris claro, sin transparencia, y cumplen también 4,5:1. **Teclado**: todos los elementos interactivos se alcanzan con Tab en el orden en que se ven (marca, menú y contenido de arriba abajo y de izquierda a derecha), y el foco se ve siempre con un contorno de 2 px.
- **FR-020**: El diseño DEBE ser mobile-first: se construye para ventanas estrechas y se amplía para las anchas. Con una ventana de **375 px** de ancho útil y el zoom al 100 %, y también con la ampliación del navegador al 200 % en una ventana de 1280 px, todas las pantallas DEBEN poder usarse sin contenido cortado y sin desplazar la página entera en horizontal (las tablas pueden desplazarse dentro de su recuadro). Botones, enlaces del menú, campos y desplegables tienen al menos **40 px** de alto (32 px los botones pequeños de las filas de tabla) y al menos 8 px de separación entre sí. En la tabla de líneas del presupuesto, la descripción conserva un ancho mínimo cómodo para escribir y el recuadro se desplaza solo hasta el campo que recibe el foco (detalle en [contracts/sistema-visual.md](contracts/sistema-visual.md) §Puntos de corte). El dispositivo garantizado sigue siendo el ordenador (spec 001).

**PDF**

- **FR-021**: El PDF DEBE rediseñarse con la misma tipografía (Roboto) y paleta que la aplicación, y una jerarquía clara: cabecera con logo y título "Presupuesto", datos del freelancer y del cliente, número y fechas, tabla de líneas y desglose de importes con el total a pagar destacado. El logo se encaja en una caja fija conservando sus proporciones, sin deformarse ni recortarse, sea muy ancho o muy alto. La tabla de líneas usa el mismo tratamiento que las tablas de la aplicación (cabecera, separadores y números alineados a la derecha). En el caso excepcional de que el navegador no pueda cargar Roboto, la aplicación sigue funcionando con la tipografía del sistema; el PDF no se ve afectado y se considera un fallo a corregir, no un comportamiento aceptado.
- **FR-022**: El PDF DEBE contener exactamente la misma información, las mismas cifras y el mismo nombre de archivo que antes del rediseño (FR-017 y FR-019 de la spec 001), sin el estado, y seguir sin presentarse como factura.
- **FR-023**: El PDF DEBE leerse bien impreso en blanco y negro y, cuando ocupe varias páginas, repetir la cabecera de la tabla de líneas y numerar las páginas.

**Lo que no cambia**

- **FR-024**: Salvo lo necesario para los estados (FR-009 a FR-015), el cambio NO DEBE alterar ninguna regla de negocio, cálculo, numeración, validación, mensaje existente, campo ni dato guardado, ni la forma en que las pantallas se comunican con el servidor. En particular, los textos de botones, etiquetas, columnas y mensajes que cita la verificación guiada de la 001 NO DEBEN cambiar, salvo los renombres de FR-008, para que esa verificación siga siendo válida (SC-006).
- **FR-025**: Todos los textos nuevos (página de inicio, navegación, resumen, estados) DEBEN estar en español de España, con importes en formato `1.234,56 €` y fechas dd/mm/aaaa, y con singular y plural correctos ("1 presupuesto" / "2 presupuestos", "1 cliente", "1 servicio"). La lista completa de textos nuevos está en [contracts/pantallas.md](contracts/pantallas.md) §Textos nuevos.
- **FR-026**: Estados, avisos y sección actual DEBEN distinguirse sin color en cada superficie donde aparecen: las etiquetas de estado en pantalla y al imprimir el listado (el relleno de las etiquetas se imprime aunque el navegador no imprima fondos por defecto); los avisos y la sección actual en pantalla. En el PDF, que no muestra estados ni avisos, la jerarquía se apoya en tamaño, peso, filetes y fondos grises.

### Key Entities *(include if feature involves data)*

- **Presupuesto** (existente): se añade un único dato, el **estado guardado** (Borrador, Enviado, Aceptado o Rechazado; por defecto, Borrador). El estado **mostrado** puede ser además Caducado, deducido del estado guardado, la fecha de validez y la fecha de hoy. El resto de la entidad no cambia.
- **Copia de seguridad** (existente): incluye el estado guardado de cada presupuesto; las copias antiguas sin estado siguen siendo válidas.
- El resumen de la página de inicio no es una entidad: solo **cuenta** datos existentes.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Al abrir la dirección raíz se ve la página de inicio en el **100 %** de los casos, y desde ella se llega a cada una de las cuatro secciones con **1 clic**.
- **SC-002**: Desde **cualquier** pantalla se llega a cualquier sección o al inicio con **1 clic**, sin usar el botón Atrás.
- **SC-003**: Las cifras del resumen de inicio coinciden con lo que se ve en cada sección: el número de presupuestos de cada estado coincide con las etiquetas del listado, y los totales de clientes y servicios con sus listas.
- **SC-004**: Un presupuesto Enviado cuya validez venció ayer aparece como Caducado en el listado y en el resumen, sin que el freelancer haga nada; uno Aceptado o Rechazado en la misma situación no.
- **SC-005**: Tras cambiar el estado de un presupuesto, cerrar y volver a abrir la aplicación, el estado sigue siendo el elegido en el **100 %** de los casos.
- **SC-006**: La verificación guiada completa de la spec 001 se supera al **100 %** tras el cambio, y los 5 totales del ejemplo de referencia (2.120,00 €, 2.280,00 €, 2.420,00 €, 1.900,00 €, 1.700,00 €) siguen apareciendo exactos al céntimo en pantalla y en el PDF, sea cual sea el estado del presupuesto.
- **SC-007**: Una copia de seguridad hecha **antes** del cambio se restaura después sin errores y con el **100 %** de los datos; una hecha **después** conserva además el estado de cada presupuesto.
- **SC-008**: Comparando el PDF del ejemplo antes y después, contiene los mismos datos y cifras; y de 5 personas que ven ambos, al menos 4 eligen el nuevo como "más profesional". **Procedimiento**: 5 personas que no hayan participado en el diseño; se les enseñan los dos PDF del mismo presupuesto de referencia, a la vez, a página completa y sin decir cuál es el nuevo (se llaman "A" y "B", y a la mitad de las personas se les enseña el nuevo como "A"); la pregunta es literalmente *"¿Cuál de los dos te parece más profesional?"* y se anota la primera respuesta.
- **SC-009**: Una persona que no ha usado la aplicación identifica, en menos de 5 segundos y en cualquier pantalla, en qué sección está, el estado de un presupuesto en el listado y el total a pagar de un presupuesto abierto. **Procedimiento**: 3 personas que no conozcan la aplicación; se les enseñan las 6 pantallas (Inicio, listado, un presupuesto abierto, Clientes, Catálogo y Perfil) y en cada una se pregunta "¿en qué sección estás?"; en el listado, además, "¿qué estado tiene este presupuesto?" (señalando una fila); en el presupuesto abierto, "¿cuánto tiene que pagar el cliente?". Cuenta como acierto la respuesta correcta antes de 5 segundos desde que se ve la pantalla. Se supera si cada persona acierta todas las preguntas salvo, como mucho, una.
- **SC-010**: El PDF de un presupuesto de 40 líneas, impreso en blanco y negro, se lee completo sin textos cortados, solapados ni ilegibles.
- **SC-011**: Con una ventana de 375 px de ancho útil y el zoom al 100 %, el freelancer crea el presupuesto del ejemplo y descarga su PDF sin contenido cortado y sin desplazar la página entera en horizontal.
- **SC-012**: La página de inicio aparece en menos de 1 segundo con unos miles de presupuestos guardados. No cuenta la primera carga tras abrir el navegador (decidido el 29/12/2026: ese retraso aparece incluso sin presupuestos).

## Assumptions

- **Excepción a "no cambiar nada"**: por decisión del 2026-12-23, el estado del presupuesto es funcionalidad nueva y es lo único que cambia los datos, la API y la copia de seguridad. Todo lo demás es solo presentación y navegación. Esta spec sustituye la exclusión "sin estados del presupuesto" de la spec 001.
- **Reglas de estado elegidas por defecto** (las más simples): transiciones libres entre los cuatro estados guardados; Caducado solo para presupuestos Enviados con la validez vencida; descargar el PDF **no** cambia el estado a Enviado (la aplicación no sabe si el freelancer lo ha enviado); el estado no bloquea la edición.
- No se añaden filtros, búsqueda ni orden por estado en el listado, ni historial de cambios de estado, ni fecha de envío o aceptación (principio III, cero alcance fantasma). Si se quieren, se proponen en otra spec.
- El resumen de actividad solo cuenta datos guardados; no se añaden gráficos, importes acumulados ni filtros por fechas.
- **Móvil**: los estilos son mobile-first y se comprueban en una ventana estrecha del ordenador. El uso desde un teléfono sigue fuera de alcance, porque el servidor solo acepta conexiones del propio ordenador (spec 001).
- La navegación común ya existe en la cabecera; este cambio la amplía (añade Inicio y destaca la sección actual) y la rediseña.
- Se usa la tipografía Roboto, ya incluida en la aplicación, y la del sistema como reserva: no se descarga nada de internet (FR-021 de la spec 001). **Comprobado el 2026-12-23**: la Roboto incluida contiene tildes, ñ, €, el signo menos `−`, `º`, `·` y `…`, pero **no** los símbolos ✕, ✓ ni ℹ. Por eso los símbolos de los avisos usan la tipografía de símbolos del sistema (solo aparecen en la aplicación, nunca en el PDF).
- **Contraste**: los valores de contraste del sistema visual se han medido con la fórmula de WCAG 2.x al diseñar; la verificación no técnica no necesita herramientas (FR-019).
- La paleta se define en un único lugar para la aplicación; el PDF usa los mismos valores, aunque por limitaciones técnicas puedan tener que repetirse en su plantilla. Lo decide el plan.
- El logo del freelancer se muestra tal cual lo subió; no se recolorea ni se recorta.
- "Catálogo" y "Perfil" sustituyen a "Servicios" y "Mi perfil" en la navegación, los títulos, las tarjetas de Inicio y el botón "Ir a Catálogo"; los mensajes existentes **no** cambian (ver FR-008 y FR-024).
- **Dependencia con la 001**: la verificación guiada de la 001 (SC-006) cita textos concretos de botones, columnas y mensajes. Cualquier cambio de aspecto los conserva; la [quickstart](quickstart.md) §7 lista los únicos textos que cambian.
- "Caducado" usa la fecha del ordenador del freelancer, igual que la fecha de emisión propuesta en la spec 001.
