# Data Model: PresupuestosPro v0

**Fase 1 del plan** · Fecha: 2026-12-10 · Spec: [spec.md](spec.md) · Decisiones: [research.md](research.md)

Los datos se guardan en una base de datos SQLite de un solo archivo, `datos/presupuestospro.db`, en el ordenador del freelancer (research §3). Las entidades y reglas de este documento valen igual para la base de datos, la API ([contracts/api.md](contracts/api.md)) y la copia de seguridad ([contracts/copia-de-seguridad.md](contracts/copia-de-seguridad.md)).

## Tablas

| Tabla | Filas | Columnas |
|---|---|---|
| `perfil` | Siempre 1 (id = 1) | `nombre`, `nif`, `direccion`, `email`, `telefono`, `logo`, `irpf_habitual` |
| `servicios` | 1 por servicio | `id`, `nombre`, `precio` |
| `clientes` | 1 por cliente | `id`, `nombre`, `tipo`, `nif`, `direccion`, `email`, `telefono` |
| `presupuestos` | 1 por presupuesto | `id`, `numero` (único), `anio`, `secuencia`, `creado_en`, `fecha_emision`, `cliente` (JSON), `iva`, `irpf_activo`, `irpf_porcentaje`, `lineas` (JSON) |
| `contadores` | 1 por año usado | `anio` (clave), `ultimo` |

- `cliente` y `lineas` se guardan como JSON dentro del presupuesto: siempre se leen y escriben juntos, y la copia del cliente no debe enlazarse con la agenda (research §3).
- `anio` y `secuencia` existen solo para ordenar el listado correctamente (2026-1000 va después de 2026-999).
- El servidor crea las tablas y la fila de perfil vacía en el primer arranque.
- En la API y en la copia de seguridad los nombres de campo van en el formato de abajo (`irpfHabitual`, `fechaEmision`…); el servidor convierte.

## Convenciones

| Tipo de dato | Cómo se guarda | Ejemplo |
|---|---|---|
| Importe en euros | Entero en **céntimos** | 1.500,00 € → `150000` |
| Cantidad | Entero en **centésimas** | 2,5 → `250`; 1 → `100` |
| Porcentaje (IVA, IRPF) | Entero | 21 % → `21` |
| Fecha | Texto `AAAA-MM-DD`, sin hora | `"2026-12-04"` |
| Identificador | Texto único generado al crear | `"c-1733312345678-a1b2"` |

Los valores **calculados** (importe de línea, base, IVA, retención, total, validez) **no se guardan**: se calculan siempre a partir de los datos. Así nunca pueden quedar desactualizados.

Estado inicial (primer arranque): perfil vacío con `irpfHabitual: 0`, sin servicios, clientes, presupuestos ni contadores.

---

## Perfil del freelancer (FR-001, FR-002)

| Campo | Tipo | Obligatorio | Validación |
|---|---|---|---|
| `nombre` | texto | Sí, para descargar PDF | No vacío (tras quitar espacios) |
| `nif` | texto | Sí, para descargar PDF | No vacío. No se valida el formato del NIF (spec no lo pide) |
| `direccion` | texto | No | — |
| `email` | texto | No | — |
| `telefono` | texto | No | — |
| `logo` | texto (imagen codificada) o vacío | No | Solo PNG o JPG, máximo 500 KB (research §9) |
| `irpfHabitual` | `0`, `15` o `7` | Sí (por defecto `0` = ninguna) | Solo esos tres valores |

- El perfil se puede guardar incompleto. La falta de nombre o NIF solo bloquea la descarga del PDF, indicando qué falta (FR-002).

## Servicio — catálogo (FR-003)

| Campo | Tipo | Obligatorio | Validación |
|---|---|---|---|
| `id` | texto | Sí | Generado |
| `nombre` | texto | Sí | No vacío |
| `precio` | céntimos | Sí | ≥ 0 |

- No tiene vínculo con las líneas: añadirlo a un presupuesto **copia** nombre y precio (FR-008).
- Se puede borrar siempre.

## Cliente — agenda (FR-004)

| Campo | Tipo | Obligatorio | Validación |
|---|---|---|---|
| `id` | texto | Sí | Generado |
| `nombre` | texto | Sí | No vacío |
| `tipo` | `"empresa"` o `"particular"` | Sí | "empresa" significa empresa/autónomo |
| `nif` | texto | Solo si `tipo = "empresa"` | No vacío si empresa. Mensaje: "El NIF/CIF es obligatorio para empresas y autónomos" |
| `direccion`, `email`, `telefono` | texto | No | — |

- Se puede borrar siempre; los presupuestos conservan su copia (FR-006).

## Presupuesto (FR-006 a FR-016)

| Campo | Tipo | Descripción / validación |
|---|---|---|
| `id` | texto | Generado |
| `numero` | texto `AAAA-NNN` | Asignado al crear; **nunca cambia** (FR-014) |
| `creadoEn` | fecha | Fecha de creación (informativa; el año ya está en `numero`) |
| `fechaEmision` | fecha | Por defecto, hoy; editable (FR-015) |
| `cliente` | Copia de cliente | Copia de `nombre`, `tipo`, `nif`, `direccion`, `email`, `telefono` en el momento de elegirlo. No guarda referencia al cliente de la agenda |
| `iva` | `21`, `10`, `4` o `0` | Por defecto `21` (FR-010) |
| `irpfActivo` | sí/no | Al crear: sí si `perfil.irpfHabitual ≠ 0` |
| `irpfPorcentaje` | `15` o `7` | Al crear: `perfil.irpfHabitual` si ≠ 0; si no, `15` (valor que se usará si se activa) |
| `lineas` | lista de Línea | Puede estar vacía (se guarda, pero no se genera PDF: FR-018) |

**Orden en el listado**: por año y secuencia del número, de mayor a menor, que equivale a "del más reciente al más antiguo" (FR-016).

**Quién asigna qué**: el servidor asigna `id`, `numero` y `creadoEn` al crear el presupuesto, y pone `iva`, `irpfActivo` e `irpfPorcentaje` iniciales a partir del perfil. Después no permite cambiar `numero` ni `creadoEn`.

**Cambio de cliente**: se sustituye la copia por la del nuevo cliente. `irpfActivo` e `irpfPorcentaje` **no se tocan**: si se pasa de empresa a particular y luego se vuelve a empresa, la retención reaparece como estaba.

## Línea de presupuesto (FR-007 a FR-009)

| Campo | Tipo | Validación (si falla, el valor no se acepta y se muestra el motivo) |
|---|---|---|
| `id` | texto | Generado |
| `descripcion` | texto | No vacía: "Escribe una descripción" |
| `cantidad` | centésimas | > 0, máximo 2 decimales: "La cantidad debe ser mayor que 0 (hasta 2 decimales)" |
| `precio` | céntimos | ≥ 0, máximo 2 decimales: "El precio no puede ser negativo" |

Línea nueva desde catálogo: `descripcion = servicio.nombre`, `cantidad = 100` (1), `precio = servicio.precio`.
Línea nueva a mano: se rellena primero y solo se añade si es válida.

## Contador de numeración (FR-014)

- Fila `anio = 2026, ultimo = 3` significa que el último número usado en 2026 es 2026-003.
- **Crear presupuesto** (lo hace el servidor, **en una sola transacción** con la inserción del presupuesto): año = año de la fecha del ordenador en ese momento; `n = ultimo + 1` (o 1 si no hay fila); se guarda `ultimo = n`; número = `año + "-" + n con 3 cifras mínimo` (2026-001 … 2026-999, 2026-1000).
- **Borrar presupuesto**: no toca el contador → los números borrados no se reutilizan.
- **Cambiar la fecha de emisión**: no toca el número.

---

## Valores calculados (FR-013, FR-015)

Todos en céntimos enteros; `redondear` = medio céntimo hacia arriba (research §5).

| Valor | Fórmula |
|---|---|
| Importe de línea | `redondear(cantidad × precio / 100)` |
| Base imponible | suma de importes de línea |
| Retención aplicable | `irpfActivo` **y** `cliente.tipo = "empresa"` |
| IVA | `redondear(base × iva / 100)` |
| Retención | si aplicable: `redondear(base × irpfPorcentaje / 100)`; si no: `0` |
| Total | `base + IVA − retención` |
| Fecha de validez | `fechaEmision + 30 días naturales` |

**Comprobación con el ejemplo de referencia** (base 200000):

| Caso | IVA | Retención | Total |
|---|---|---|---|
| IVA 21, IRPF 15, empresa | 42000 | 30000 | **212000** (2.120,00 €) |
| IVA 21, IRPF 7, empresa | 42000 | 14000 | **228000** (2.280,00 €) |
| IVA 21, particular | 42000 | 0 | **242000** (2.420,00 €) |
| IVA 10, IRPF 15, empresa | 20000 | 30000 | **190000** (1.900,00 €) |
| IVA 0, IRPF 15, empresa | 0 | 30000 | **170000** (1.700,00 €) |

Redondeo (edge case de la spec): base 3333 céntimos (33,33 €) × 21 / 100 = 699,93 → IVA **700** (7,00 €); total 4033 (40,33 €).

## Condiciones para descargar el PDF (FR-002, FR-018)

Se comprueban en este orden y se muestra el primer motivo que falle:

1. `perfil.nombre` vacío → "Falta tu nombre en Mi perfil".
2. `perfil.nif` vacío → "Falta tu NIF en Mi perfil".
3. `lineas` vacía → "Añade al menos una línea para poder descargar el presupuesto".
