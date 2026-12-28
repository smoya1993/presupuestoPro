# Estado del producto

Última revisión: 28/12/2026

| Spec | Qué aporta | Estado |
|---|---|---|
| [001 · PresupuestosPro v0](001-presupuestospro-v0/spec.md) | Perfil, catálogo, clientes y presupuestos con IVA e IRPF; numeración AAAA-NNN; validez de 30 días; PDF; copia de seguridad; servidor local con SQLite | ✅ Implementada y publicada (55/55 tareas) |
| [002 · Mejora de la presentación](002-mejora-presentacion/spec.md) | Página de inicio con resumen, menú común, rediseño visual sobrio y mobile-first de la app y del PDF, estado de cada presupuesto (Borrador, Enviado, Aceptado, Rechazado y Caducado deducido) | 🟡 Implementada; falta la verificación guiada (24/26 tareas) |

## Pendiente

- **002 · T025**: ejecutar [quickstart.md de la 002](002-mejora-presentacion/quickstart.md), §2 a §6 y §8.
- **002 · T026**: repetir la verificación guiada de la [quickstart.md de la 001](001-presupuestospro-v0/quickstart.md), apartados 2 a 8.

## Ideas propuestas, no incluidas en ninguna spec

Las recogen los planes, pero no se construyen sin spec (principio III):

- Ejecutable único que no obligue a instalar Node.js.
- Recordatorio para hacer copia de seguridad.
- Acceso desde el móvil.
- Filtrar u ordenar por estado, historial de estados, gráficos, modo oscuro.

## Ajuste de redacción pendiente en la spec 001

En US7-6 y SC-010, cambiar "borrar los datos del navegador" por "borrar el archivo de datos", y "datos de ese ordenador y navegador" por "datos de ese ordenador" (ver plan de la 001).
