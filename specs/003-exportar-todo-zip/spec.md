# Feature Specification: Exportar todos los presupuestos en un .zip

**Feature Branch**: `003-exportar-todo-zip`

**Created**: 2026-12-28

**Status**: Publicada

**Input**: User description: "Exportar todos mis presupuestos en un .zip: un botón 'Exportar todo (.zip)' en la lista de presupuestos que descarga un único archivo con un PDF por cada presupuesto y un archivo de datos con toda la información, como copia de seguridad y para archivar. Solo lectura; importar, Excel/CSV, copias automáticas y envío por email o a la nube quedan fuera de alcance."

## Contexto

Hoy el freelancer descarga los PDF de uno en uno desde el listado y, por separado, una copia de seguridad de sus datos desde Perfil. No puede llevarse todo su trabajo de una vez.

**Objetivo de negocio**: que con un solo botón el freelancer se lleve todos sus presupuestos en un único archivo que pueda guardar donde quiera. Sus datos están solo en su ordenador: si se formatea, se avería o se pierde, este archivo es su seguro de vida.

**Usuario**: el mismo de las specs 001 y 002, un autónomo no técnico. Sabe descargar un archivo y descomprimir un .zip con doble clic. No tiene por qué saber qué hay dentro del archivo de datos.

### Situación de partida comprobada (2026-12-28)

- Los datos se guardan en el ordenador del freelancer, **no en el navegador**: borrar el historial o cambiar de navegador no los pierde.
- Perfil ya ofrece **Descargar copia de seguridad** y **Restaurar copia de seguridad**. Esa copia contiene el perfil con su logo, los servicios, los clientes, los presupuestos y la numeración.
- La app no genera el PDF de un presupuesto sin líneas, ni ningún PDF si en el perfil falta el nombre o el NIF.

## Clarifications

### Session 2026-12-28

- Q: ¿Qué archivo de datos va dentro del .zip, si ya existe una copia de seguridad en Perfil? → A: **La misma copia que descarga Perfil.** Así se puede restaurar desde hoy con el botón que ya existe. Los botones de Perfil no cambian.
- Q: ¿Qué se hace con los presupuestos sin líneas, que no pueden tener PDF? → A: **Se exporta el resto y se avisa de cuáles van sin PDF.** Sus datos sí van en el archivo de datos.
- Q: ¿Y si falta el nombre o el NIF en el perfil? → A: **No se exporta y se avisa de qué dato falta**, con el mismo mensaje que al descargar un PDF suelto.
- Q: ¿Cuál es el ejemplo de control de 3.604,00 €, que no aparece en las specs anteriores? → A: Base 3.400,00 € + IVA 21 % − IRPF 15 % (ver Ejemplo de control).
- Q: Si el freelancer se va a otra pantalla de la app antes de que termine la exportación, ¿qué pasa? → A: **Sigue en segundo plano** y el .zip se descarga al terminar, esté en la pantalla que esté. El avance se ve en toda la app.
- Q: ¿Cuánto tiempo se queda visible el aviso que dice qué presupuestos van sin PDF? → A: **Hasta que el freelancer lo cierra**, aunque cambie de pantalla.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Llevarme todos mis presupuestos de una vez (Priority: P1)

Desde el listado de presupuestos, el freelancer pulsa **Exportar todo (.zip)** y descarga un único archivo. Al descomprimirlo encuentra un PDF por presupuesto, con un nombre que reconoce, y un archivo de datos.

**Why this priority**: es la razón de ser de la funcionalidad; por sí sola ya aporta todo el valor.

**Independent Test**: con 3 presupuestos con líneas y el perfil completo, se pulsa el botón, se descomprime el .zip y se comparan los PDF con los que descarga la app uno a uno.

**Acceptance Scenarios**:

1. **Given** 3 presupuestos con líneas y el perfil completo, **When** pulsa **Exportar todo (.zip)**, **Then** se descarga un único .zip que contiene exactamente 3 PDF y 1 archivo de datos.
2. **Given** que hoy es 15/03/2026, **When** exporta, **Then** el archivo se llama `presupuestospro-copia-2026-03-15.zip`.
3. **Given** el presupuesto 2026-001 del cliente "Estudio García", **When** descomprime el .zip, **Then** su PDF se llama `2026-001 - Estudio García.pdf`.
4. **Given** el presupuesto del ejemplo de control, **When** abre su PDF del .zip y el que descarga la app para ese presupuesto, **Then** ambos muestran el mismo contenido, aspecto y cifras, con total 3.604,00 €.
5. **Given** presupuestos en Borrador, Enviado, Aceptado, Rechazado y Caducado, todos con líneas, **When** exporta, **Then** el .zip incluye el PDF de todos.
6. **Given** una exportación terminada, **When** vuelve al listado y a cualquier presupuesto, **Then** números, estados, fechas e importes son los mismos que antes.

---

### User Story 2 - Saber siempre qué ha pasado (Priority: P2)

El freelancer recibe un aviso claro cuando no hay nada que exportar, cuando falta un dato, cuando algún presupuesto va sin PDF o cuando algo falla. Si la exportación tarda, ve que avanza.

**Why this priority**: una copia incompleta que parece completa es peor que no tenerla.

**Independent Test**: se pulsa el botón sin presupuestos, con el perfil sin NIF, con un presupuesto sin líneas y con 50 presupuestos, y se comprueba lo que se ve en cada caso.

**Acceptance Scenarios**:

1. **Given** ningún presupuesto, **When** pulsa el botón, **Then** ve "No hay presupuestos que exportar" y no se descarga nada.
2. **Given** presupuestos y un perfil sin NIF, **When** pulsa el botón, **Then** ve "Falta tu NIF en Mi perfil" y no se descarga nada.
3. **Given** 3 presupuestos, de los que 2026-002 no tiene líneas, **When** exporta, **Then** el .zip contiene 2 PDF y el archivo de datos, y un aviso indica que 2026-002 va sin PDF porque no tiene líneas. El aviso sigue ahí al cambiar de pantalla y desaparece al pulsar **Cerrar**.
4. **Given** 50 presupuestos, **When** exporta, **Then** ve el avance (por ejemplo, "Generando 12 de 50…") y no puede volver a pulsar el botón hasta que termina.
5. **Given** que la exportación falla a mitad, **When** se produce el fallo, **Then** ve "No se ha podido exportar. Inténtalo de nuevo.", no se descarga ningún .zip y puede volver a intentarlo.
6. **Given** una exportación de 50 presupuestos en marcha, **When** se va a Clientes, **Then** sigue viendo el avance, puede trabajar con normalidad y el .zip se descarga completo al terminar.

---

### User Story 3 - Recuperar mis datos con el archivo del .zip (Priority: P3)

Si pierde su ordenador, el freelancer descomprime el .zip y restaura el archivo de datos con el botón **Restaurar copia de seguridad** que ya existe en Perfil.

**Why this priority**: es lo que convierte el .zip en un seguro real. No exige construir nada nuevo, solo que el archivo sea el correcto.

**Independent Test**: se exporta, se borra un presupuesto y se restaura el archivo de datos del .zip desde Perfil.

**Acceptance Scenarios**:

1. **Given** un .zip exportado y un presupuesto borrado después, **When** restaura desde Perfil el archivo de datos del .zip, **Then** vuelven el presupuesto borrado y todos los datos que había al exportar: perfil, logo, servicios, clientes, presupuestos y sus estados.
2. **Given** un presupuesto sin líneas que fue sin PDF, **When** restaura el archivo de datos, **Then** ese presupuesto también se recupera.

---

### Edge Cases

- **Caracteres conflictivos en el cliente**: "Diseño/Web S.L." en el presupuesto 2026-004 da `2026-004 - Diseño-Web S.L.pdf`; el .zip se abre con normalidad. En el PDF y en los datos, el nombre no cambia.
- **Nombre de cliente muy largo**: se recorta solo en el nombre del archivo.
- **Nombre de cliente que queda vacío al limpiarlo**: el cliente "..." en el presupuesto 2026-001 da `2026-001.pdf`.
- **Mismo cliente en varios presupuestos**: no hay choque, porque el número es único.
- **Ningún presupuesto tiene líneas**: se descarga el .zip solo con el archivo de datos y el aviso enumera todos los que van sin PDF.
- **Sin presupuestos y con el perfil incompleto**: se avisa solo de que no hay nada que exportar.
- **Sin presupuestos, pero con servicios o clientes**: no se descarga nada; esos datos se guardan con la copia de Perfil.
- **Dos exportaciones el mismo día**: ambas tienen el mismo nombre; el navegador decide cómo distinguirlas, como con cualquier descarga.
- **Cambiar de pantalla durante la exportación**: la exportación sigue, el avance se ve en todas las pantallas y el .zip se descarga al terminar.
- **Cerrar o recargar la app durante la exportación**: se cancela y no se descarga nada.
- **Cambiar datos durante la exportación**: el .zip refleja los datos que había al pulsar el botón, tanto en los PDF como en el archivo de datos.
- **La app deja de responder**: se muestra el aviso de conexión existente y no se descarga nada.

## Requirements *(mandatory)*

### Functional Requirements

**Botón y descarga**

- **FR-001**: El listado de presupuestos DEBE mostrar siempre, junto a **Nuevo presupuesto**, el botón **Exportar todo (.zip)**, también cuando no hay presupuestos. **Nuevo presupuesto** sigue siendo el botón principal.
- **FR-002**: Al pulsarlo, el sistema DEBE descargar un único archivo .zip, que se abra con las herramientas habituales de Windows y macOS sin instalar nada.
- **FR-003**: El .zip DEBE llamarse `presupuestospro-copia-AAAA-MM-DD.zip`, con la fecha del ordenador el día de la exportación.

**Contenido**

- **FR-004**: El .zip DEBE contener un PDF por cada presupuesto con al menos una línea, sea cual sea su estado, y un único archivo de datos. Nada más.
- **FR-005**: Cada PDF DEBE tener el mismo contenido, aspecto y cifras que el que la app descarga en ese momento para ese presupuesto.
- **FR-006**: Cada PDF del .zip DEBE llamarse `número - cliente.pdf`, con el nombre de cliente guardado en el presupuesto. La descarga suelta conserva su nombre actual (`Presupuesto-2026-001.pdf`).
- **FR-007**: En el nombre del archivo, cada carácter no permitido en Windows o macOS (`/ \ : * ? " < > |` y los de control) DEBE sustituirse por un guion. Se conservan tildes, eñes y demás letras; se quitan los espacios y puntos del final del nombre del cliente, y este se recorta a 80 caracteres. Si el nombre queda vacío, el PDF se llama solo con el número (`2026-001.pdf`).
- **FR-008**: El archivo de datos DEBE ser la misma copia de seguridad que descarga Perfil, con el mismo contenido y nombre, y DEBE poder restaurarse con el botón que ya existe allí.

**Avisos y avance**

- **FR-009**: Sin presupuestos, el sistema DEBE mostrar "No hay presupuestos que exportar" y no descargar nada. Esta comprobación va antes que la del perfil.
- **FR-010**: Si en el perfil falta el nombre o el NIF, el sistema DEBE mostrar el mensaje que ya existe para ese caso y no descargar nada.
- **FR-011**: Si hay presupuestos sin líneas, el sistema DEBE exportar el resto y, al terminar, avisar de los números que van sin PDF y del motivo. Con uno: "Copia descargada. Va sin PDF, porque no tiene líneas: 2026-002". Con varios: "Copia descargada. Van sin PDF, porque no tienen líneas: 2026-002, 2026-005". Este aviso DEBE seguir visible hasta que el freelancer lo cierre con su botón **Cerrar**, aunque cambie de pantalla o aparezcan otros avisos.
- **FR-012**: Si todos los presupuestos tienen PDF, el sistema DEBE confirmarlo al terminar con "Copia descargada", que desaparece solo como los demás avisos de éxito.
- **FR-013**: Durante la exportación, el sistema DEBE mostrar cuántos PDF lleva y cuántos son en total ("Generando 12 de 50…"), y mantener el botón desactivado hasta que termine o falle. El avance DEBE verse en todas las pantallas de la app, y el botón DEBE seguir desactivado si el freelancer sale del listado y vuelve.
- **FR-014**: Si falla cualquier parte de la exportación, el sistema NO DEBE descargar nada, DEBE mostrar el aviso de error "No se ha podido exportar. Inténtalo de nuevo." y DEBE permitir intentarlo de nuevo.
- **FR-018**: Si el freelancer cambia de pantalla dentro de la app, la exportación DEBE continuar y el .zip DEBE descargarse al terminar. El aviso final, de éxito o de error, DEBE verse en la pantalla en la que esté.
- **FR-019**: Los PDF y el archivo de datos DEBEN reflejar los datos que había al pulsar el botón, aunque se cambien mientras se exporta.

**Lo que no cambia**

- **FR-015**: La exportación DEBE ser de solo lectura: no cambia ningún dato, estado, fecha ni numeración.
- **FR-016**: La exportación DEBE hacerse por completo en el ordenador del freelancer, sin enviar nada a internet.
- **FR-017**: La descarga de PDF sueltos y la copia de seguridad de Perfil DEBEN seguir funcionando igual, con los mismos textos.

### Ejemplo de control

Cliente empresa o autónomo, para que se aplique la retención. Debe cuadrar al céntimo:

| Concepto | Importe |
|---|---|
| **Base imponible** | **3.400,00 €** |
| IVA (21 %) | 714,00 € |
| Retención de IRPF (−15 %) | −510,00 € |
| **Total** | **3.604,00 €** |

### Key Entities

- **Archivo de exportación (.zip)**: reúne los PDF y el archivo de datos de un día concreto. La app no lo guarda ni lleva un registro de exportaciones.
- **Copia de seguridad** (existente): es el archivo de datos del .zip. Su contenido no cambia.
- **Presupuesto** y **Perfil** (existentes): solo se leen.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Con 3 presupuestos con líneas, **1 clic** descarga un único .zip con exactamente 3 PDF llamados "número - cliente" y 1 archivo de datos.
- **SC-002**: Los PDF del .zip coinciden en contenido, aspecto y cifras con los descargados uno a uno en el **100 %** de los presupuestos comparados; el del ejemplo de control muestra 3.604,00 €.
- **SC-003**: Con 0 presupuestos se ve el aviso y se descargan **0** archivos.
- **SC-004**: Con un presupuesto sin líneas entre varios, el aviso nombra **todos** los que van sin PDF, y la suma de PDF y presupuestos nombrados coincide con el total del listado.
- **SC-005**: El archivo de datos del .zip, restaurado desde Perfil, recupera el **100 %** de los datos que había al exportar.
- **SC-006**: Un .zip con el cliente "Diseño/Web S.L." se descomprime con doble clic sin errores y todos sus PDF se abren.
- **SC-007**: Con 50 presupuestos, el avance se ve en menos de **1 segundo** tras pulsar y sigue cambiando hasta el final. Con 200, la exportación termina y el .zip está completo.
- **SC-008**: Tras exportar, el listado muestra los mismos números, clientes, estados, fechas y totales que antes.

## Assumptions

- "PDF idéntico" significa idéntico para quien lo abre. Los datos internos del archivo, como la hora en que se creó, pueden variar.
- Los PDF se generan con los datos actuales del perfil, igual que la descarga suelta de hoy.
- El .zip no lleva contraseña. Contiene datos personales de clientes, igual que la copia actual, y el freelancer decide dónde guardarlo.
- No hay botón para cancelar la exportación.
- Para restaurar hay que descomprimir primero: Perfil sigue sin aceptar un .zip.
- Se mantiene el dispositivo garantizado de la spec 002: el ordenador, con un diseño que también se ve bien en ventana estrecha.

### Fuera de alcance

- Importar el .zip directamente o cambiar la restauración actual.
- Exportar a Excel o CSV.
- Copias automáticas, programadas o recordatorios.
- Enviar el .zip por email o subirlo a una nube.
- Elegir qué presupuestos se exportan.
