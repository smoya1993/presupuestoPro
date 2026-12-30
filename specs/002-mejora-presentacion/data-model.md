# Data Model: Mejora de la presentación de PresupuestosPro

**Fase 1 del plan** · Fecha: 2026-12-23 · Spec: [spec.md](spec.md) · Base: [data-model de la 001](../001-presupuestospro-v0/data-model.md)

Todo el modelo de la 001 sigue vigente sin cambios. Este documento solo describe lo que se añade.

**Rediseño Membrete (2026-12-30)**: no cambia ningún dato, regla ni validación. Todo lo que sigue ya está implementado en la v1 y se mantiene.

## Cambio en la tabla `presupuestos`

| Columna | Tipo | Valor por defecto | Valores admitidos |
|---|---|---|---|
| `estado` | texto, no nulo | `'borrador'` | `borrador`, `enviado`, `aceptado`, `rechazado` |

**Migración al arrancar** (en `basedatos.js`, después del `CREATE TABLE IF NOT EXISTS`): si `PRAGMA table_info(presupuestos)` no incluye `estado`, se ejecuta
`ALTER TABLE presupuestos ADD COLUMN estado TEXT NOT NULL DEFAULT 'borrador'`.
Los presupuestos existentes quedan en Borrador sin tocar ningún otro dato (FR-015). Se puede repetir sin efecto, y una base de datos nueva acaba con la misma columna.

## Presupuesto: campo nuevo

| Campo (API y copia) | Tipo | Descripción y validación |
|---|---|---|
| `estado` | `"borrador"`, `"enviado"`, `"aceptado"` o `"rechazado"` | Estado guardado (FR-009). Al crear: `"borrador"`. Editable siempre (FR-010). Si falta en lo recibido, se toma `"borrador"`. Cualquier otro valor se rechaza con el mensaje existente "Datos no válidos" |

- `Calculos.ESTADOS = ['borrador', 'enviado', 'aceptado', 'rechazado']`.
- `limpiarPresupuesto` conserva `estado` y pone `'borrador'` si no viene. `validarPresupuesto` lo comprueba.
- **Quién asigna qué** (se añade a la regla de la 001): el servidor pone `estado = 'borrador'` al crear. Después se guarda lo que mande la pantalla.
- El estado **no interviene** en ningún cálculo, en la numeración ni en las condiciones del PDF (FR-013).

## Valor calculado nuevo: estado mostrado

| Valor | Regla |
|---|---|
| Estado mostrado | Si `estado = "enviado"` **y** `hoy > fechaValidez(fechaEmision)`: `"caducado"`. Si no: el `estado` guardado |

- `hoy` es la fecha del ordenador (`Calculos.hoy()`), como en la 001.
- El último día de validez todavía no está caducado: con emisión 01/11/2026 y validez hasta 01/12/2026, el 01/12 está vigente y el 02/12 está caducado.
- No se guarda nunca (es un valor calculado, como el total).

**Casos de referencia** (para `tests/comprobaciones.html`):

| Estado guardado | Fecha de emisión | Hoy | Estado mostrado |
|---|---|---|---|
| enviado | 2026-11-01 | 2026-12-01 | enviado |
| enviado | 2026-11-01 | 2026-12-02 | caducado |
| borrador | 2026-11-01 | 2026-12-23 | borrador |
| aceptado | 2026-11-01 | 2026-12-23 | aceptado |
| rechazado | 2026-11-01 | 2026-12-23 | rechazado |
| enviado | 2026-12-23 | 2026-12-23 | enviado |

## Textos de los estados (español de España)

| Valor | Etiqueta |
|---|---|
| `borrador` | Borrador |
| `enviado` | Enviado |
| `aceptado` | Aceptado |
| `rechazado` | Rechazado |
| `caducado` | Caducado |

## Resumen de la página de inicio (no se guarda)

| Dato | Cálculo |
|---|---|
| Presupuestos por estado | Recuento de `estadoMostrado` sobre la lista de presupuestos (los 5 estados, también los que estén a 0) |
| Total de presupuestos | Longitud de la lista (= suma de los 5 recuentos) |
| Clientes | Longitud de la lista de clientes |
| Servicios del catálogo | Longitud de la lista de servicios |
