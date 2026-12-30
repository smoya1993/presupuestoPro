# Estado del producto

Última revisión: 30/12/2026

| Nº | Spec | Qué aporta | Estado | Rama |
|---|---|---|---|---|
| 001 | [PresupuestosPro v0](001-presupuestospro-v0/spec.md) | Perfil, catálogo, clientes y presupuestos con IVA e IRPF; numeración AAAA-NNN; validez de 30 días; PDF; copia de seguridad; servidor local con SQLite | ✅ Implementada y publicada (55/55 tareas).<br>**Modificada en parte por la 002**: estados, página de entrada, nombres de secciones y aspecto | `main` |
| 002 | [Mejora de la presentación](002-mejora-presentacion/spec.md) | Página de inicio con resumen, menú común, rediseño «Membrete» mobile-first de la app y del PDF, estado de cada presupuesto (Borrador, Enviado, Aceptado, Rechazado y Caducado deducido) | 🔶 **Reescrita el 30/12/2026** con el rediseño «Membrete»: implementada en su rama, sin publicar (38/41 tareas). La versión anterior está publicada en la v1.<br>**Modifica la 001**: estados, página de entrada, nombres de secciones y aspecto.<br>**Ampliada por la 003**: listado y zona de avisos | `002-mejora-presentacion` |
| 003 | [Exportar todo en un .zip](003-exportar-todo-zip/spec.md) | Botón **Exportar todo (.zip)** en el listado: un PDF por presupuesto y la copia de seguridad en un único archivo, con avance y avisos en toda la app | ✅ Implementada y publicada (24/24 tareas).<br>**Amplía la 002**: listado y zona de avisos | `main` |

## Qué cambia una spec de otra

Donde dos specs no coinciden, vale la más reciente. Lo que no aparece aquí sigue vigente como se escribió.

| Tema | Antes | Ahora |
|---|---|---|
| Estado del presupuesto | 001: fuera de alcance | 002 (FR-009 a FR-015): cada presupuesto tiene estado, se ve en el listado y va en la copia de seguridad. Las copias antiguas siguen valiendo |
| Página de entrada | 001: el listado de presupuestos | 002 (FR-001): Inicio |
| Nombres de secciones | 001: "Servicios" y "Mi perfil" | 002 (FR-008): "Catálogo" y "Perfil". Los avisos "Falta tu … en Mi perfil" no cambian |
| Aspecto de la app y del PDF | 001: estilos básicos, pensados para portátil | 002, reescrita: rediseño «Membrete», mobile-first, con las tipografías Newsreader e Instrument Sans. El contenido del PDF no cambia, salvo el título ("Presupuesto" en vez de "PRESUPUESTO"), y solo se garantiza el ordenador |
| Listado de presupuestos | 002: **Nuevo presupuesto** es el único botón de la barra | 003 (FR-001): se añade **Exportar todo (.zip)** |
| Zona de avisos | 002: aviso de conexión y aviso general | 003 (FR-011 y FR-013): se añaden el avance y un aviso con **Cerrar**, que siguen a la vista al cambiar de pantalla |

La 003 usa la copia de seguridad y el PDF de la 001 y la 002 sin cambiarlos (FR-008 y FR-017).

## Versiones publicadas

| Versión | Fecha | Specs | Etiqueta | Paquete |
|---|---|---|---|---|
| v0 | 28/12/2026 | 001 y 002 | `v0-publicada` | `PresupuestosPro-v0.zip` |
| v1 | 29/12/2026 | 001, 002 y 003 | `v1-publicada` | `PresupuestosPro-v1.zip` |

Los paquetes no se guardan en git.

## Pendiente antes de publicar la 002 reescrita

- Imprimir en papel, en blanco y negro, el listado y un PDF (T038).
- Pruebas con 5 y con 3 personas (T039: SC-008 y SC-009).
- Comprobarla en Firefox y, si hay un Mac, en Safari (T036). En Edge y Chrome está comprobada.

## Aceptado sin probar

Las specs de la v1 se dieron por válidas el 29/12/2026 sin estas comprobaciones:

- **002**: las pruebas con personas (SC-008 y SC-009) y la impresión en papel en blanco y negro.
- **003**: abrir el .zip en un Mac (SC-006).

## Defectos conocidos

- **002, solo en la v1**: a 375 px, al llegar con Tab a **Borrar** en el listado, el botón queda casi entero fuera de la vista. En la 002 reescrita se ve entero.
- **001 a 003, solo en la v1**: un correo o una palabra muy larga ensancha la tabla del PDF y los importes se salen de la hoja. Corregido en la 002 reescrita.

## Ideas propuestas, no incluidas en ninguna spec

Las recogen los planes, pero no se construyen sin spec (principio III):

- Ejecutable único que no obligue a instalar Node.js.
- Recordatorio para hacer copia de seguridad.
- Acceso desde el móvil.
- Filtrar u ordenar por estado, historial de estados, gráficos.

## Fuera de alcance acumulado (la lista de "todavía no")
- Cuentas de usuario y datos en la nube (decidido en 001)
- Importar directamente el .zip de la exportación (decidido en 003)
- Modo oscuro (idea del Módulo 5 — esperando su momento y su spec)