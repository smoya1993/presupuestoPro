# Contrato: copia de seguridad (cambios sobre la 001)

Sigue vigente [contracts/copia-de-seguridad.md de la 001](../../001-presupuestospro-v0/contracts/copia-de-seguridad.md): botones, nombre del archivo, mensajes, confirmación y restauración "todo o nada". **El formato sigue siendo `"version": 1`** ([research §6](../research.md)).

## Exportar

Cada elemento de `presupuestos` incluye además `"estado"` (`"borrador"`, `"enviado"`, `"aceptado"` o `"rechazado"`).

## Importar

| Caso | Resultado |
|---|---|
| Presupuesto **sin** `estado` (copia hecha antes de este cambio) | Válido; se restaura como `"borrador"` (FR-014, SC-007) |
| `estado` con uno de los 4 valores | Se restaura tal cual |
| `estado` con cualquier otro valor (p. ej. `"caducado"`, `"pagado"`, `3`) | La copia **no es válida**: aviso *"Este archivo no es una copia de seguridad válida de PresupuestosPro"* y no se toca nada |

La regla de evolución de la 001 se mantiene: un cambio de formato incompatible subiría `version`. Este no lo es.
