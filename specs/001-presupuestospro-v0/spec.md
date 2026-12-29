# Feature Specification: PresupuestosPro v0

**Feature Branch**: `main` (sin rama específica; la carpeta de la spec es `specs/001-presupuestospro-v0`)

**Created**: 2026-12-04

**Status**: Publicada

**Input**: User description: "Especificación: PresupuestosPro v0. Herramienta para que un freelancer español cree presupuestos profesionales con su marca y los descargue en PDF (perfil, catálogo, presupuestos con IVA e IRPF, numeración AAAA-NNN, validez 30 días, PDF, datos guardados en el ordenador del freelancer)."

## Contexto

Son las once de la noche, un cliente ha pedido precio y hay que mandárselo mañana. Hoy el freelancer copia una hoja de cálculo vieja, cambia los conceptos a mano y calcula el IVA con el móvil. Tarda demasiado y el resultado se ve poco profesional.

**Objetivo de negocio**: emitir un presupuesto correcto y con buena imagen en menos de 5 minutos.

**Usuarios**:

- **Freelancer (usa la aplicación)**: autónomo en España (diseñador, programador, fotógrafo, consultor…). Trabaja solo, no es técnico y sabe usar una web normal. No quiere saber de impuestos más de lo justo.
- **Cliente (no usa la aplicación)**: recibe el PDF por email. Es **empresa/autónomo** o **particular**. La distinción decide si se aplica la retención de IRPF.

## Decisiones tomadas en la fase de preguntas (2026-12-04)

| Tema | Decisión |
|---|---|
| Clientes | Hay una **agenda de clientes guardada**; al crear un presupuesto se elige un cliente de ella. |
| Copia de datos del cliente | El presupuesto guarda una **copia** de los datos del cliente al crearlo. Editar o borrar el cliente después no cambia los presupuestos ya hechos. |
| Campos del cliente | Obligatorios: nombre y tipo. NIF/CIF obligatorio **solo** si es empresa/autónomo. Dirección, email y teléfono, opcionales. |
| Tipo de IVA | Se elige en cada presupuesto entre **21 %, 10 %, 4 % y 0 %**; viene puesto el 21 %. |
| Retención de IRPF | El perfil guarda la retención habitual (ninguna, 15 % o 7 %). Cada presupuesto nuevo la trae puesta y se puede cambiar en ese presupuesto. Con un cliente particular no se aplica nunca. |
| Fecha de emisión | Se propone la de hoy y se puede cambiar. La validez se recalcula. El año del número se fija al crear el presupuesto y no cambia. |
| Líneas del catálogo | El catálogo solo **rellena** la línea; después la descripción, la cantidad y el precio se pueden editar. Cambiar el catálogo no altera los presupuestos existentes. |
| Después del PDF | Hay un listado de presupuestos. Cualquiera se puede reabrir, editar, volver a descargar o borrar. El número no cambia al editar y un número borrado no se reutiliza. |

## Clarifications

### Session 2026-12-04

- Q: Como los datos viven solo en el navegador, ¿qué hacemos para no perderlos si se borran los datos de navegación o se cambia de ordenador? → A: Exportar e importar una copia de seguridad. Un archivo descargable con todos los datos, que se puede restaurar sustituyendo los actuales tras pedir confirmación.
- Nota (2026-12-10, plan): los datos se guardan en un archivo de base de datos en el ordenador del freelancer, no en el navegador. La copia de seguridad se mantiene igual.
- Q: ¿La v0 tiene que poder usarse cómodamente desde el móvil, o basta con el ordenador? → A: Solo ordenador. Se diseña y se prueba para escritorio y portátil; el móvil no está garantizado.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Crear un presupuesto con los impuestos bien calculados (Priority: P1)

El freelancer crea un presupuesto, elige un cliente, añade líneas (descripción, cantidad y precio unitario) y ve al momento la base imponible, el IVA, la retención de IRPF (si toca) y el total. Puede editar o borrar líneas y cambiar el tipo de IVA o la retención, y los importes se recalculan solos. El presupuesto recibe su número automáticamente y queda guardado.

**Why this priority**: es el corazón del producto. Sin cálculos correctos no hay presupuesto, aunque tenga buena imagen. Elimina el paso de "calculadora del móvil y cruzar los dedos".

**Independent Test**: con al menos un cliente creado, se reproduce el ejemplo de referencia (ver Reglas de negocio) y se comprueba que los importes cuadran al céntimo en pantalla.

**Acceptance Scenarios**:

1. **Given** un presupuesto para un cliente empresa/autónomo con las líneas "Diseño de página web" (1 × 1.500,00 €) y "Sesión de fotos de producto" (1 × 500,00 €), IVA 21 % y retención 15 %, **When** el freelancer mira el resumen, **Then** ve base imponible 2.000,00 €, IVA 420,00 €, retención −300,00 € y total **2.120,00 €**.
2. **Given** el presupuesto anterior, **When** cambia la retención al 7 %, **Then** la retención pasa a −140,00 € y el total a **2.280,00 €** sin pulsar ningún botón de "calcular".
3. **Given** el presupuesto anterior, **When** desactiva la retención, **Then** desaparece la retención y el total pasa a **2.420,00 €**.
4. **Given** el presupuesto anterior con retención 15 %, **When** cambia el IVA al 10 %, **Then** el IVA pasa a 200,00 € y el total a **1.900,00 €**.
5. **Given** un presupuesto con líneas, **When** el freelancer edita la cantidad o el precio de una línea, o la borra, **Then** la base, el IVA, la retención y el total se actualizan al momento.
6. **Given** que ya existe el presupuesto 2026-001, **When** el freelancer crea otro presupuesto en 2026, **Then** recibe automáticamente el número **2026-002**.
7. **Given** un presupuesto con fecha de emisión 04/12/2026, **When** el freelancer lo mira, **Then** ve la validez hasta el **03/01/2027** (30 días después).

---

### User Story 2 - Aplicar la retención solo cuando corresponde según el tipo de cliente (Priority: P1)

El freelancer no tiene que acordarse de cuándo aplica la retención. Si el cliente es particular, la aplicación no la aplica aunque esté activada por error, y se lo indica.

**Why this priority**: es el error fiscal más probable para alguien que no es experto en impuestos, y la propia descripción del producto lo señala como distinción clave.

**Independent Test**: se crea el mismo presupuesto del ejemplo para un cliente particular y se comprueba que el total es 2.420,00 € aunque la retención esté activada en el perfil.

**Acceptance Scenarios**:

1. **Given** un perfil con retención habitual 15 % y un cliente particular, **When** el freelancer crea el presupuesto del ejemplo para ese cliente, **Then** no se aplica la retención, el total es **2.420,00 €** y se ve un aviso claro: "A los clientes particulares no se les aplica retención de IRPF".
2. **Given** un presupuesto para un cliente empresa/autónomo con retención 15 % (total 2.120,00 €), **When** el freelancer cambia a un cliente particular, **Then** la retención deja de aplicarse y el total **sube** a 2.420,00 €.
3. **Given** un cliente particular, **When** el freelancer intenta activar la retención en el presupuesto, **Then** no puede aplicarse (la opción está desactivada o se ignora con el aviso anterior).

---

### User Story 3 - Descargar el presupuesto en PDF con su marca (Priority: P1)

El freelancer descarga un PDF listo para mandar al cliente, con su logo y sus datos, los del cliente, el número, las fechas, la tabla de líneas y el desglose de importes.

**Why this priority**: el PDF es lo que el cliente recibe. Sin él, la herramienta no cumple su objetivo.

**Independent Test**: con perfil, cliente y un presupuesto con líneas, se descarga el PDF, se abre con cualquier lector y se comprueba su contenido.

**Acceptance Scenarios**:

1. **Given** un perfil completo con logo y el presupuesto del ejemplo, **When** el freelancer descarga el PDF, **Then** el PDF muestra el logo, el nombre, el NIF y el contacto del freelancer, los datos del cliente, el número (p. ej. 2026-001), la fecha de emisión, la fecha de validez, la tabla de líneas (descripción, cantidad, precio unitario, importe) y el desglose: base imponible, IVA con su porcentaje, retención con su porcentaje (solo si se aplica) y total.
2. **Given** un presupuesto sin retención (cliente particular o retención desactivada), **When** descarga el PDF, **Then** el PDF no muestra ninguna línea de retención.
3. **Given** un presupuesto sin ninguna línea, **When** el freelancer intenta descargar el PDF, **Then** no se genera y ve el aviso "Añade al menos una línea para poder descargar el presupuesto".
4. **Given** un perfil sin logo, **When** descarga el PDF, **Then** el PDF se genera correctamente sin logo.
5. **Given** un perfil sin nombre o sin NIF, **When** intenta descargar el PDF, **Then** no se genera y se le indica qué dato falta en su perfil.
6. **Given** que todas las cifras del PDF son importes en euros, **When** se abre el PDF, **Then** aparecen con formato español (p. ej. `1.500,00 €`) y las fechas con formato dd/mm/aaaa.

---

### User Story 4 - Configurar el perfil con mi marca (Priority: P2)

El freelancer guarda una vez su nombre, NIF, datos de contacto, logo y retención habitual, y todos sus presupuestos los usan automáticamente.

**Why this priority**: es imprescindible para el PDF final, pero se hace una sola vez. Mientras no esté, se puede probar el cálculo.

**Independent Test**: se rellena el perfil, se cierra la aplicación, se vuelve a abrir y los datos y el logo siguen ahí.

**Acceptance Scenarios**:

1. **Given** un perfil vacío, **When** el freelancer guarda su nombre, NIF, dirección, email, teléfono y logo, **Then** los ve guardados al volver a la pantalla de perfil.
2. **Given** un perfil guardado, **When** cambia el logo, **Then** los PDF que descargue a partir de ese momento llevan el logo nuevo.
3. **Given** un perfil con retención habitual 7 %, **When** crea un presupuesto nuevo para un cliente empresa/autónomo, **Then** el presupuesto empieza con retención 7 %.

---

### User Story 5 - Mantener un catálogo de servicios (Priority: P2)

El freelancer guarda sus servicios habituales con un precio por defecto y los añade a un presupuesto con un clic, sin reescribirlos.

**Why this priority**: ahorra tiempo (objetivo de menos de 5 minutos), pero se pueden hacer presupuestos sin él escribiendo las líneas a mano.

**Independent Test**: se crea un servicio, se añade a un presupuesto y se comprueba que la línea se rellena con su nombre y precio.

**Acceptance Scenarios**:

1. **Given** el catálogo vacío, **When** el freelancer crea "Diseño de página web" a 1.500,00 €, **Then** aparece en el catálogo.
2. **Given** ese servicio en el catálogo, **When** lo añade a un presupuesto, **Then** se crea una línea con descripción "Diseño de página web", cantidad 1 y precio unitario 1.500,00 €, que puede editar.
3. **Given** un presupuesto con una línea que vino del catálogo, **When** el freelancer cambia el precio del servicio en el catálogo o lo borra, **Then** la línea del presupuesto no cambia.
4. **Given** un presupuesto, **When** el freelancer añade una línea escrita a mano que no está en el catálogo, **Then** se permite y cuenta en los totales igual que cualquier otra.

---

### User Story 6 - Mantener una agenda de clientes (Priority: P2)

El freelancer guarda a sus clientes (nombre, tipo, NIF y contacto) y los elige al crear un presupuesto, sin volver a escribir sus datos.

**Why this priority**: es necesaria para crear presupuestos (US1), pero su gestión completa (editar, borrar) es secundaria.

**Independent Test**: se crea un cliente, se elige en un presupuesto y se comprueba que sus datos aparecen; se edita el cliente y se comprueba que el presupuesto ya hecho no cambia.

**Acceptance Scenarios**:

1. **Given** la agenda vacía, **When** el freelancer crea un cliente particular solo con nombre, **Then** se guarda.
2. **Given** la agenda, **When** intenta crear un cliente empresa/autónomo sin NIF/CIF, **Then** no se guarda y se le indica que el NIF/CIF es obligatorio para este tipo de cliente.
3. **Given** un presupuesto hecho para un cliente, **When** el freelancer cambia la dirección de ese cliente o lo borra de la agenda, **Then** el presupuesto (y su PDF) siguen mostrando los datos que tenía.

---

### User Story 7 - Consultar, reabrir y borrar presupuestos guardados (Priority: P3)

El freelancer ve un listado de sus presupuestos (número, cliente, fecha y total), puede reabrir cualquiera para editarlo o volver a descargarlo, y puede borrarlo. Todo sigue ahí al cerrar y volver a abrir la aplicación.

**Why this priority**: aporta continuidad (CA7), pero el valor principal ya está en crear y descargar.

**Independent Test**: se crean dos presupuestos, se cierra la aplicación, se reabre y se comprueba el listado; se borra uno y se crea otro para comprobar la numeración.

**Acceptance Scenarios**:

1. **Given** varios presupuestos creados, **When** el freelancer abre el listado, **Then** ve cada uno con su número, el nombre del cliente, la fecha de emisión y el total, ordenados del más reciente al más antiguo.
2. **Given** un presupuesto guardado, **When** lo reabre, cambia una línea y vuelve a descargar el PDF, **Then** el PDF refleja el cambio y conserva el mismo número.
3. **Given** los presupuestos 2026-001, 2026-002 y 2026-003, **When** borra el 2026-003 y crea uno nuevo, **Then** el nuevo recibe el número **2026-004** (no se reutiliza el borrado).
4. **Given** que el freelancer pulsa borrar un presupuesto, **When** se le pide confirmación y la acepta, **Then** el presupuesto desaparece del listado. Si cancela, no cambia nada.
5. **Given** un perfil, un catálogo, una agenda y presupuestos guardados, **When** cierra la aplicación y la vuelve a abrir en el mismo ordenador, **Then** todo sigue ahí.
6. **Given** un perfil, un catálogo, una agenda y presupuestos guardados, **When** el freelancer descarga la copia de seguridad, borra el archivo de datos de la aplicación e importa esa copia, **Then** recupera exactamente el mismo perfil (con logo), catálogo, agenda y presupuestos, y el siguiente presupuesto continúa la numeración.

---

### Edge Cases

- **Presupuesto sin líneas**: se puede guardar, pero no se genera el PDF; se avisa al freelancer (CL1).
- **Línea escrita a mano fuera del catálogo**: permitida (CL2).
- **Cliente particular con retención activada (en el perfil o por error)**: la retención no se aplica; manda el tipo de cliente (CL3).
- **Cantidad cero, negativa o vacía**: no se acepta; la cantidad debe ser mayor que 0 y admite hasta 2 decimales (p. ej. 2,5 horas).
- **Precio unitario negativo o vacío**: no se acepta; el precio debe ser 0 o mayor (no hay descuentos en v0). Se admite 0,00 € (p. ej. un concepto de cortesía).
- **Línea sin descripción**: no se acepta.
- **Importes con céntimos que no cuadran exactos** (p. ej. base 33,33 € con IVA 21 % = 6,9993 €): cada importe (importe de línea, IVA, retención) se redondea a céntimos (0,005 se redondea hacia arriba) y el total se calcula con los importes ya redondeados, para que lo que se ve sume exactamente.
- **Cambio de año**: el primer presupuesto creado en 2027 recibe 2027-001, aunque en 2026 se llegara a 2026-087.
- **Fecha de emisión cambiada a otro año**: el número no cambia (el año del número es el de creación); la validez se recalcula desde la nueva fecha.
- **Más de 999 presupuestos en un año**: el contador sigue (2026-1000); no se espera que ocurra.
- **Logo con formato no válido o demasiado pesado**: se rechaza con un aviso claro; solo se aceptan imágenes PNG o JPG.
- **IVA al 0 %**: el PDF muestra "IVA (0 %): 0,00 €"; el freelancer es responsable de saber cuándo procede.
- **Borrar un servicio del catálogo o un cliente usados en presupuestos**: se permite; los presupuestos conservan su copia de los datos.
- **Importar una copia de seguridad no válida** (archivo dañado o que no es una copia de PresupuestosPro): se rechaza con un aviso claro y los datos actuales no se tocan.
- **Importar una copia cuando ya hay datos**: se avisa de que los datos actuales se sustituirán por completo (no se mezclan) y se pide confirmación. Si se cancela, no cambia nada.

## Requirements *(mandatory)*

### Functional Requirements

**Perfil del freelancer**

- **FR-001**: El sistema DEBE permitir guardar y editar el perfil del freelancer: nombre (obligatorio), NIF (obligatorio), dirección, email, teléfono (opcionales), logo (opcional, PNG o JPG) y retención de IRPF habitual (ninguna, 15 % o 7 %; por defecto, ninguna).
- **FR-002**: El sistema DEBE impedir descargar un PDF si el perfil no tiene nombre o NIF, e indicar qué dato falta.

**Catálogo de servicios**

- **FR-003**: El sistema DEBE permitir crear, editar y eliminar servicios del catálogo, cada uno con nombre (obligatorio) y precio por defecto (obligatorio, 0 o mayor).

**Agenda de clientes**

- **FR-004**: El sistema DEBE permitir crear, editar y eliminar clientes con: nombre (obligatorio), tipo (obligatorio: empresa/autónomo o particular), NIF/CIF (obligatorio solo para empresa/autónomo), dirección, email y teléfono (opcionales).
- **FR-005**: El sistema DEBE avisar al freelancer, al crear un presupuesto, si la agenda está vacía, y llevarle a dar de alta un cliente.

**Presupuestos**

- **FR-006**: El sistema DEBE permitir crear un presupuesto eligiendo un cliente de la agenda. Al elegirlo, el presupuesto guarda una copia de sus datos, que no cambia si después se edita o borra el cliente.
- **FR-007**: Cada línea DEBE tener descripción (obligatoria), cantidad (mayor que 0, hasta 2 decimales) y precio unitario (0 o mayor, en euros con céntimos). Su importe es cantidad × precio unitario.
- **FR-008**: El sistema DEBE permitir añadir líneas desde el catálogo, que se rellenan con el nombre del servicio, cantidad 1 y su precio por defecto, y también líneas escritas a mano. Todas las líneas se pueden editar libremente, y cambiar el catálogo después no las altera.
- **FR-009**: El sistema DEBE permitir editar y eliminar cualquier línea del presupuesto en cualquier momento.
- **FR-010**: El sistema DEBE permitir elegir el tipo de IVA de cada presupuesto entre 21 %, 10 %, 4 % y 0 %, con 21 % preseleccionado.
- **FR-011**: El sistema DEBE permitir activar o desactivar la retención de IRPF de cada presupuesto y elegir entre 15 % y 7 %. Un presupuesto nuevo empieza con la retención habitual del perfil.
- **FR-012**: Si el cliente del presupuesto es particular, el sistema NO DEBE aplicar la retención de IRPF en ningún caso, y DEBE mostrar un aviso que lo explique.
- **FR-013**: El sistema DEBE calcular y mostrar automáticamente, y recalcular ante cualquier cambio (líneas, IVA, retención o cliente):
  - Base imponible = suma de los importes de todas las líneas.
  - IVA = base imponible × tipo de IVA elegido.
  - Retención de IRPF = base imponible × porcentaje elegido (solo si está activada y el cliente es empresa/autónomo; si no, 0).
  - Total = base imponible + IVA − retención de IRPF.
  - Cada importe se redondea a céntimos (0,005 hacia arriba) y el total se obtiene a partir de los importes redondeados.
- **FR-014**: El sistema DEBE numerar cada presupuesto automáticamente al crearlo con el formato AAAA-NNN (año de creación y contador de 3 cifras que empieza en 001 cada año). El número no cambia al editar el presupuesto y un número borrado no se vuelve a usar.
- **FR-015**: El sistema DEBE proponer como fecha de emisión la del día de creación, permitir cambiarla y mostrar como validez la fecha de emisión + 30 días naturales.
- **FR-016**: El sistema DEBE mostrar un listado de presupuestos con número, cliente, fecha de emisión y total, del más reciente al más antiguo, desde el que se puede abrir, editar, volver a descargar y borrar cada uno (borrar pide confirmación).

**PDF**

- **FR-017**: El sistema DEBE generar y descargar un PDF del presupuesto con: logo (si hay), nombre, NIF y contacto del freelancer, datos del cliente, número, fecha de emisión, fecha de validez, tabla de líneas (descripción, cantidad, precio unitario, importe) y desglose (base imponible, IVA con su %, retención con su % solo si se aplica, total). El documento DEBE titularse "Presupuesto" y no presentarse como factura.
- **FR-018**: El sistema NO DEBE generar el PDF de un presupuesto sin líneas, y DEBE avisar al freelancer.
- **FR-019**: El nombre del archivo PDF descargado DEBE incluir el número del presupuesto (p. ej. `Presupuesto-2026-001.pdf`).

**General**

- **FR-020**: Todos los textos de la aplicación y del PDF DEBEN estar en español de España. Los importes DEBEN mostrarse en euros con formato español (`1.234,56 €`) y las fechas como dd/mm/aaaa.
- **FR-021**: El perfil, el catálogo, la agenda de clientes y los presupuestos DEBEN guardarse en el ordenador del freelancer y seguir disponibles al cerrar y volver a abrir la aplicación, sin cuentas, sin contraseña y sin enviar nada a internet.
- **FR-022**: El sistema DEBE permitir descargar una copia de seguridad en un único archivo con todos los datos (perfil con logo, catálogo, agenda, presupuestos y contador de numeración), y restaurarla después. Restaurar sustituye por completo los datos actuales, tras pedir confirmación. Un archivo no válido se rechaza sin modificar nada.

### Key Entities *(include if feature involves data)*

- **Perfil del freelancer**: único. Nombre, NIF, dirección, email, teléfono, logo y retención habitual.
- **Servicio (catálogo)**: nombre y precio por defecto. Solo sirve para rellenar líneas; no queda vinculado a ellas.
- **Cliente (agenda)**: nombre, tipo (empresa/autónomo o particular), NIF/CIF, dirección, email y teléfono.
- **Presupuesto**: número (AAAA-NNN), fecha de emisión, fecha de validez (calculada), copia de los datos del cliente (incluido el tipo), tipo de IVA, retención (activada/desactivada y porcentaje), líneas e importes calculados (base, IVA, retención, total).
- **Línea de presupuesto**: pertenece a un presupuesto. Descripción, cantidad, precio unitario e importe calculado.
- **Contador de numeración**: último número usado en cada año, para no reutilizar números borrados.

## Reglas de negocio y ejemplo de referencia

- **IVA**: 21 % por defecto (tipo general de servicios profesionales); se puede elegir 10 %, 4 % o 0 %.
- **Retención de IRPF**: 15 % (general) o 7 % (nuevos autónomos). Es opcional y **solo se aplica a clientes empresa/autónomo, nunca a particulares**.
- **Total** = base imponible + IVA − retención de IRPF.
- **Numeración**: AAAA-NNN (2026-001, 2026-002…), vuelve a 001 cada año y no reutiliza números.
- **Validez**: 30 días naturales desde la fecha de emisión.

**Ejemplo de referencia (debe cuadrar al céntimo):**

| Concepto | Importe |
|---|---|
| Diseño de página web | 1.500,00 € |
| Sesión de fotos de producto | 500,00 € |
| **Base imponible** | **2.000,00 €** |
| IVA (21 %) | 420,00 € |
| Retención de IRPF (−15 %) | −300,00 € |
| **Total a pagar** | **2.120,00 €** |

| Variante del mismo presupuesto | Total |
|---|---|
| Retención 7 % (−140,00 €) | **2.280,00 €** |
| Cliente particular (sin retención) | **2.420,00 €** |
| IVA 10 % y retención 15 % | **1.900,00 €** |
| IVA 0 % y retención 15 % | **1.700,00 €** |

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Con el perfil, el cliente y los servicios ya guardados, un freelancer crea el presupuesto del ejemplo y descarga su PDF en **menos de 5 minutos** la primera vez que usa la aplicación (ya instalada y en marcha) (objetivo de negocio).
- **SC-002**: Los 5 totales del ejemplo de referencia (2.120,00 €, 2.280,00 €, 2.420,00 €, 1.900,00 € y 1.700,00 €) se muestran **exactos al céntimo** en pantalla y en el PDF (CA1).
- **SC-003**: Al activar o desactivar la retención, cambiar entre 15 % y 7 %, cambiar el IVA o cambiar el tipo de cliente, el total se actualiza en pantalla **sin pulsar ningún botón** (CA2, CA3).
- **SC-004**: En el **100 %** de los presupuestos para clientes particulares, el total no incluye retención, aunque esté activada en el perfil o en el presupuesto (CA3, CL3).
- **SC-005**: El segundo presupuesto creado en un año recibe el número siguiente (p. ej. 2026-002), y tras borrar el último, el siguiente no repite número (CA4).
- **SC-006**: El PDF descargado, abierto en cualquier lector de PDF, muestra logo, número, fecha de emisión, validez, tabla de líneas y desglose completo, sin textos cortados ni solapados (CA5).
- **SC-007**: Tras editar o borrar una línea, los totales en pantalla y en el siguiente PDF descargado reflejan el cambio (CA6).
- **SC-008**: Tras cerrar y volver a abrir la aplicación, el **100 %** del perfil, catálogo, agenda y presupuestos sigue disponible (CA7).
- **SC-009**: Un freelancer no técnico entiende sin ayuda por qué no se aplica la retención a un particular, gracias al aviso en pantalla.
- **SC-010**: Tras descargar la copia de seguridad, borrar el archivo de datos de la aplicación e importar la copia, el **100 %** de los datos vuelve a estar disponible y el siguiente presupuesto continúa la numeración.

## Assumptions

- **Fuera de alcance (v0)**: no es una factura (sin facturación electrónica ni VeriFactu); sin cuentas de usuario ni contraseña; sin nube (los datos viven en el ordenador del freelancer); solo euros; sin envío por email desde la aplicación; sin descuentos por línea ni globales; sin estados del presupuesto (enviado, aceptado, rechazado); sin duplicar presupuestos; sin importar datos de otras aplicaciones (solo la copia de seguridad propia); sin otros impuestos (recargo de equivalencia, IGIC, IPSI); sin versión adaptada al móvil.
- Hay un solo freelancer por instalación; los datos son de ese ordenador. Para no perderlos si se borra el archivo de datos o se cambia de ordenador, el freelancer usa la copia de seguridad (FR-022); hacerla es responsabilidad suya, no hay copias automáticas.
- Los datos se guardan fuera del navegador, en un archivo del ordenador, para que no se pierdan al borrar los datos de navegación y se vean desde cualquier navegador del mismo ordenador. Lo decidió el responsable del producto el 2026-12-10.
- **Instalación**: la v0 se reparte como un .zip que se arranca en el ordenador del freelancer. Hay que instalar Node.js una sola vez (lo explica LEEME.txt) y dejar abierta la ventana de PresupuestosPro mientras se usa.
- El freelancer es responsable de elegir el tipo de IVA y la retención correctos; la aplicación solo garantiza que el cálculo es correcto y que no aplica retención a particulares.
- Los precios se introducen **sin IVA**: el IVA se añade encima.
- El IVA y la retención se calculan sobre la base imponible total (no línea a línea), como indica la fórmula de referencia.
- La fecha de emisión propuesta es la fecha del ordenador del freelancer.
- La aplicación se diseña y se prueba solo para ordenador (navegador de escritorio actual, pantallas de portátil en adelante). El uso desde el móvil queda fuera de alcance en v0: puede abrirse, pero no se garantiza que sea cómodo.
- Se pide solo la información imprescindible (principio V de la constitución): por eso dirección, email y teléfono son opcionales.
