# Contrato: pantallas de la aplicación

Qué ve y qué puede hacer el freelancer en cada pantalla. No fija el diseño visual, solo el contenido y el comportamiento verificables. Todos los textos en español de España (FR-020).

## Reglas comunes

> **Actualizado por la spec 002** ([contracts/pantallas.md de la 002](../../002-mejora-presentacion/contracts/pantallas.md)): el menú pasa a ser Inicio · Presupuestos · Clientes · Catálogo · Perfil, la raíz abre la nueva página de **Inicio** en lugar del listado, el listado muestra el estado de cada presupuesto y los estilos son mobile-first. Donde estas reglas choquen con las de la 002, mandan las de la 002. Las direcciones no cambian.

- **Menú** siempre visible: **Presupuestos** · **Clientes** · **Servicios** · **Mi perfil**. Cada sección tiene su dirección (`#presupuestos`, `#clientes`, `#servicios`, `#perfil`, `#presupuesto/<id>`), así el botón "atrás" funciona.
- **Para ordenador** (research §10): pensado para pantallas de portátil en adelante; en ventanas estrechas no se rompe, pero el móvil no está soportado (el servidor solo es accesible desde el propio ordenador).
- Si el servidor no responde (p. ej. se cerró su ventana): aviso visible *"No se ha podido guardar. Comprueba que PresupuestosPro sigue abierto en tu ordenador."* Los errores de validación que devuelva el servidor se muestran tal cual ([api.md](api.md)).
- Los importes se escriben con coma decimal (`1500,50`); también se acepta punto.
- Borrar cualquier cosa pide confirmación ("¿Borrar …? Esta acción no se puede deshacer"). Cancelar no cambia nada.
- Página de inicio: **Presupuestos**.

## Presupuestos (listado) — FR-016, US7

- Botón **"Nuevo presupuesto"**.
  - Si la agenda está vacía: aviso *"Primero da de alta a un cliente"* con botón que lleva a Clientes (FR-005).
  - Si no: se elige el cliente, se crea el presupuesto (con su número) y se abre.
- Lista de presupuestos, del más reciente al más antiguo, cada uno con: **número, nombre del cliente, fecha de emisión, total**. Acciones: **Abrir**, **Descargar PDF**, **Borrar**.
- Lista vacía: *"Aún no tienes presupuestos"*.

## Presupuesto (edición) — US1, US2, US3, FR-006 a FR-015

Sin botón "Guardar": cada cambio válido se envía al servidor al salir del campo o al cambiar una opción (research §11). Los totales se recalculan en pantalla al escribir, sin esperar al servidor.

| Zona | Contenido |
|---|---|
| Cabecera | Número (no editable), fecha de emisión (editable, campo de texto `dd/mm/aaaa`; no se usa el selector de fecha del navegador porque su formato depende del idioma; si no es válida: *"Escribe la fecha como dd/mm/aaaa"*), "Válido hasta" (calculada, no editable) |
| Cliente | Desplegable con la agenda. Muestra los datos copiados en el presupuesto. Si el cliente original se borró de la agenda, se sigue mostrando la copia |
| Líneas | Por cada línea: descripción, cantidad, precio unitario (editables), importe (calculado) y botón borrar |
| Añadir líneas | **"Añadir del catálogo"** (lista de servicios) y **"Añadir línea"** (a mano) |
| Impuestos | IVA: 21 % · 10 % · 4 % · 0 % (por defecto 21 %). Retención IRPF: activada/desactivada + 15 % / 7 % |
| Aviso particular | Si el cliente es particular: los controles de retención quedan desactivados y se muestra *"A los clientes particulares no se les aplica retención de IRPF"* (US2) |
| Resumen | Base imponible, IVA (con %), Retención (con %, en negativo, solo si se aplica), **Total**. Se recalcula al instante con cualquier cambio (SC-003) |
| Acciones | **Descargar PDF** (con los avisos de bloqueo si procede), **Borrar presupuesto**, **Volver al listado** |

Errores de validación de líneas: junto al campo, con los mensajes de [data-model.md](../data-model.md).

## Clientes — US6, FR-004

- Lista con nombre y tipo; botones **Nuevo cliente**, **Editar**, **Borrar**.
- Formulario: Nombre*, Tipo* (Empresa/autónomo · Particular), NIF/CIF (obligatorio solo si empresa/autónomo; se marca con * al elegir ese tipo), Dirección, Email, Teléfono. Botones **Guardar** y **Cancelar**.

## Servicios — US5, FR-003

- Lista con nombre y precio; botones **Nuevo servicio**, **Editar**, **Borrar**.
- Formulario: Nombre*, Precio por defecto* (≥ 0, sin IVA). **Guardar** / **Cancelar**.

## Mi perfil — US4, FR-001, FR-022

- Formulario: Nombre*, NIF*, Dirección, Email, Teléfono, Logo (subir PNG/JPG ≤ 500 KB, vista previa, botón **Quitar logo**), Retención IRPF habitual (Ninguna · 15 % · 7 %). **Guardar**.
  - Logo no válido: *"El logo debe ser una imagen PNG o JPG de menos de 500 KB"*.
  - Nota bajo los campos marcados con *: *"Necesarios para descargar presupuestos en PDF"*.
- Sección **Copia de seguridad**:
  - Texto: *"Tus datos se guardan solo en este ordenador. Descarga una copia de seguridad de vez en cuando y guárdala en un sitio seguro (por ejemplo, un pendrive o tu nube personal)."*
  - Botones **Descargar copia de seguridad** y **Restaurar copia de seguridad** (comportamiento en [copia-de-seguridad.md](copia-de-seguridad.md)).
