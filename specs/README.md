# Estado del producto

Última revisión: 29/12/2026

| Nº | Spec | Qué aporta | Estado | Rama |
|---|---|---|---|---|
| 001 | [PresupuestosPro v0](001-presupuestospro-v0/spec.md) | Perfil, catálogo, clientes y presupuestos con IVA e IRPF; numeración AAAA-NNN; validez de 30 días; PDF; copia de seguridad; servidor local con SQLite | ✅ Implementada y publicada (55/55 tareas).<br>**Modificada en parte por la 002**: estados, página de entrada, nombres de secciones y aspecto | `main` |
| 002 | [Mejora de la presentación](002-mejora-presentacion/spec.md) | Página de inicio con resumen, menú común, rediseño visual sobrio y mobile-first de la app y del PDF, estado de cada presupuesto (Borrador, Enviado, Aceptado, Rechazado y Caducado deducido) | 🟡 Implementada y publicada; falta la verificación guiada (24/26 tareas).<br>**Modifica la 001**: estados, página de entrada, nombres de secciones y aspecto.<br>**Ampliada por la 003**: listado y zona de avisos | `main` |
| 003 | [Exportar todo en un .zip](003-exportar-todo-zip/spec.md) | Botón **Exportar todo (.zip)** en el listado: un PDF por presupuesto y la copia de seguridad en un único archivo, con avance y avisos en toda la app | 🟡 Implementada y fusionada en `main`, sin publicar; falta parte de la verificación guiada (23/24 tareas).<br>**Amplía la 002**: listado y zona de avisos | `003-exportar-todo-zip` |

## Qué cambia una spec de otra

Donde dos specs no coinciden, vale la más reciente. Lo que no aparece aquí sigue vigente como se escribió.

| Tema | Antes | Ahora |
|---|---|---|
| Estado del presupuesto | 001: fuera de alcance | 002 (FR-009 a FR-015): cada presupuesto tiene estado, se ve en el listado y va en la copia de seguridad. Las copias antiguas siguen valiendo |
| Página de entrada | 001: el listado de presupuestos | 002 (FR-001): Inicio |
| Nombres de secciones | 001: "Servicios" y "Mi perfil" | 002 (FR-008): "Catálogo" y "Perfil". Los avisos "Falta tu … en Mi perfil" no cambian |
| Aspecto de la app y del PDF | 001: estilos básicos, pensados para portátil | 002 (FR-016 a FR-023): rediseño mobile-first. El contenido del PDF no cambia y solo se garantiza el ordenador |
| Listado de presupuestos | 002: **Nuevo presupuesto** es el único botón de la barra | 003 (FR-001): se añade **Exportar todo (.zip)** |
| Zona de avisos | 002: aviso de conexión y aviso general | 003 (FR-011 y FR-013): se añaden el avance y un aviso con **Cerrar**, que siguen a la vista al cambiar de pantalla |

La 003 usa la copia de seguridad y el PDF de la 001 y la 002 sin cambiarlos (FR-008 y FR-017).

## Pendiente

- **002 · T025**: ejecutar [quickstart.md de la 002](002-mejora-presentacion/quickstart.md), §2 a §6 y §8.
- **002 · T026**: repetir la verificación guiada de la [quickstart.md de la 001](001-presupuestospro-v0/quickstart.md), apartados 2 a 8.
- **003 · T022**: abrir el .zip en un Mac y repasar a mano el teclado y la exportación sin internet ([quickstart.md de la 003](003-exportar-todo-zip/quickstart.md), §3 y §7).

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