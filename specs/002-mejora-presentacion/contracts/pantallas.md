# Contrato: pantallas (cambios sobre la 001)

Sigue vigente [contracts/pantallas.md de la 001](../../001-presupuestospro-v0/contracts/pantallas.md), salvo lo que se indica aquí. El aspecto visual lo fija [sistema-visual.md](sistema-visual.md).

## Reglas comunes (sustituyen a las de la 001 donde choquen)

- **Menú** siempre visible: **Inicio** · **Presupuestos** · **Clientes** · **Catálogo** · **Perfil**. Direcciones: `#inicio`, `#presupuestos`, `#clientes`, `#servicios`, `#perfil` y `#presupuesto/<id>`. Las direcciones de la 001 no cambian; solo cambian los textos del menú.
- La sección actual se destaca con color, peso y subrayado, y lleva `aria-current="page"`: se distingue también sin color. En `#presupuesto/<id>` se destaca **Presupuestos**.
- La marca **PresupuestosPro** es un enlace a `#inicio`.
- **Página de inicio**: la raíz (sin `#`) y cualquier dirección desconocida muestran **Inicio**. Sustituye a "Página de inicio: Presupuestos" de la 001.
- **Mobile-first**: en una ventana de 375 px (zoom al 100 %) y con la ampliación del navegador al 200 %, todo se puede usar sin desplazar la página entera en horizontal. Las tablas pueden desplazarse dentro de su recuadro. Detalle del menú y de la tabla de líneas en [sistema-visual.md](sistema-visual.md) §Puntos de corte.
- **Teclado**: todo se alcanza con Tab en el orden en que se ve (marca, menú, contenido) y el foco se ve siempre.
- Avisos y mensajes: **mismos textos** que en la 001; solo cambia su aspecto.

## Inicio (nueva) — US1, FR-001 a FR-004

| Zona | Contenido |
|---|---|
| Título | "Inicio" |
| Mientras carga | Solo el título. El resto aparece de una vez cuando han llegado los cuatro datos (perfil, presupuestos, clientes y servicios). Nunca se muestran cifras ni ceros provisionales |
| Invitación | Como mucho **una**, en este orden de prioridad: 1) si al perfil le falta el nombre o el NIF: *"Empieza completando tu perfil: tu nombre y tu NIF aparecen en cada presupuesto."* con el botón principal **"Completar perfil"** (→ `#perfil`); 2) si no, y no hay ningún cliente: *"Da de alta a tu primer cliente para crear presupuestos."* con el botón principal **"Ir a Clientes"** (→ `#clientes`); 3) si no, no aparece. Va encima del resumen |
| Resumen de presupuestos | Título "Tus presupuestos". Cinco contadores con la cifra grande y la etiqueta de estado debajo: Borrador, Enviado, Aceptado, Rechazado y Caducado. Todos aparecen, aunque estén a 0. Los contadores **no** se pueden pulsar. Debajo: *"Total: N presupuestos"* (con N = 1, "Total: 1 presupuesto") |
| Accesos | Cuatro tarjetas que se pulsan enteras (son enlaces): **Presupuestos** (*"N presupuestos"*), **Clientes** (*"N clientes"*), **Catálogo** (*"N servicios"*) y **Perfil** (*"Tus datos, logo y copia de seguridad"*). Singular con N = 1 ("1 presupuesto", "1 cliente", "1 servicio"). Los textos largos pasan a otra línea; no se cortan |
| Servidor detenido | Se muestra el aviso de conexión de la 001; no se muestra ninguna cifra |
| Fallo de cualquier dato | Todo o nada: si falla uno de los cuatro, aviso de error existente (`fallo`), sin invitación ni resumen. Las cuatro tarjetas de acceso se muestran **sin** recuento, para poder navegar |

## Presupuestos (listado) — cambios

- Columna nueva **Estado**, entre Cliente y Fecha de emisión, con la etiqueta del estado mostrado (FR-012).
- El resto sigue igual: columnas, orden, acciones y mensajes.

## Presupuesto (edición) — cambios

- En la cabecera, junto al número y las fechas: desplegable **"Estado"** con Borrador, Enviado, Aceptado y Rechazado. Al cambiarlo se guarda, como el IVA (FR-010).
- Si el guardado del estado falla: el mismo aviso de error que cualquier otro guardado automático; el desplegable conserva el valor elegido. No hay mensaje nuevo.
- Si el estado mostrado es Caducado, junto al desplegable aparece la etiqueta **Caducado** (la misma que en el listado) con la nota *"La validez venció el dd/mm/aaaa. Cambia la fecha de emisión o marca la respuesta del cliente."* La zona se recalcula al pintar la pantalla y al cambiar la fecha de emisión o el estado; no se actualiza sola si cambia el día con la pantalla abierta.
- El total a pagar es el importe más destacado (FR-017).
- El botón "Volver al listado" se mantiene.

## Catálogo (antes "Servicios") y Perfil (antes "Mi perfil")

- Solo cambian los títulos de pantalla: "Catálogo" y "Perfil". El botón "Ir a Servicios" pasa a "Ir a Catálogo". El contenido, los mensajes y las direcciones no cambian.

## Nombres de las secciones (FR-008)

Mismo nombre en todos los sitios:

| Sección | Menú | Título de pantalla (h1) | Tarjeta de Inicio | Botones que llevan a ella | Dirección |
|---|---|---|---|---|---|
| Inicio | Inicio | Inicio | — | (la marca PresupuestosPro) | `#inicio` |
| Presupuestos | Presupuestos | Presupuestos (listado); "Presupuesto 2026-001" (edición) | Presupuestos | "Volver al listado" (sin cambios) | `#presupuestos` |
| Clientes | Clientes | Clientes | Clientes | "Ir a Clientes" | `#clientes` |
| Catálogo | Catálogo | Catálogo | Catálogo | "Ir a Catálogo" | `#servicios` |
| Perfil | Perfil | Perfil | Perfil | "Completar perfil" | `#perfil` |

**Excepción consciente**: los avisos "Falta tu nombre en Mi perfil" y "Falta tu NIF en Mi perfil" no cambian (FR-024; los cita la verificación de la 001).

## Textos nuevos (FR-025, para revisar el español de España)

| Dónde | Texto |
|---|---|
| Menú | Inicio · Presupuestos · Clientes · Catálogo · Perfil |
| Títulos | "Inicio", "Catálogo", "Perfil" |
| Inicio, invitaciones | "Empieza completando tu perfil: tu nombre y tu NIF aparecen en cada presupuesto." · "Completar perfil" · "Da de alta a tu primer cliente para crear presupuestos." · "Ir a Clientes" (ya existía) |
| Inicio, resumen | "Tus presupuestos" · "Total: 1 presupuesto" / "Total: N presupuestos" |
| Inicio, tarjetas | "1 presupuesto" / "N presupuestos" · "1 cliente" / "N clientes" · "1 servicio" / "N servicios" · "Tus datos, logo y copia de seguridad" |
| Estados | Borrador · Enviado · Aceptado · Rechazado · Caducado |
| Listado | Columna "Estado" |
| Presupuesto | Campo "Estado" · nota "La validez venció el dd/mm/aaaa. Cambia la fecha de emisión o marca la respuesta del cliente." |
| Botón renombrado | "Ir a Catálogo" (antes "Ir a Servicios") |
| PDF | "Emisor" (encabezado nuevo; "Cliente" ya existía) · "Presupuesto 2026-001" (pie) · "Página 1 de 2" |

Las cifras usan los formateadores existentes (miles con punto). Ningún otro texto cambia.
