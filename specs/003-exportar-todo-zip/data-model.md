# Data model: Exportar todos los presupuestos en un .zip

**No cambia nada de lo que se guarda**: ni tablas, ni columnas, ni migraciones, ni el formato de la copia (`version: 1`). Siguen vigentes el [data-model de la 001](../001-presupuestospro-v0/data-model.md) y el [de la 002](../002-mejora-presentacion/data-model.md). Lo que sigue vive solo en memoria mientras se exporta.

## Instantánea

Resultado de `GET /api/copia` al pulsar el botón. No se vuelve a consultar al servidor.

| Dato | Uso |
|---|---|
| Bytes y nombre del archivo | Archivo de datos del .zip, sin modificar |
| `perfil` | Comprobar nombre y NIF; emisor y logo de los PDF |
| `presupuestos` (del más antiguo al más reciente) | Un PDF por cada uno con líneas; los demás, al aviso |

## Estado de la exportación

| Estado | Qué se ve | Pasa a |
|---|---|---|
| **Parada** | Botón activo | En marcha, al pulsar |
| **En marcha** | Botón desactivado en cualquier visita al listado; "Generando N de T…" en todas las pantallas | Parada, al terminar o fallar |

- Solo puede haber una exportación en marcha por pestaña.
- `T` es el número de presupuestos **con líneas**; `N`, el del PDF que se está generando (de 1 a T). Con T = 0 no se muestra avance.
- Cerrar o recargar la página la cancela sin descargar nada.

## Orden de comprobaciones

1. ¿Responde el servidor? Si no, aviso de conexión existente.
2. ¿Hay presupuestos? Si no, "No hay presupuestos que exportar" (FR-009).
3. ¿Tiene el perfil nombre y NIF? Si no, el mensaje existente (FR-010).
4. Generar los PDF, crear el .zip y descargarlo. Cualquier fallo: "No se ha podido exportar. Inténtalo de nuevo." (FR-014).

## Reglas nuevas en `calculos.js`

Cada una lleva sus casos en `tests/comprobaciones.html`.

### `nombreArchivoPdf(presupuesto)` (FR-006, FR-007)

Se aplica al nombre de cliente guardado en el presupuesto, en este orden:

1. Unificar las tildes (forma NFC).
2. Cambiar por `-` cada carácter `/ \ : * ? " < > |` o de control.
3. Recortar a 80 caracteres, sin partir emojis u otros caracteres dobles.
4. Quitar espacios y puntos del final. Va después del recorte, que puede dejar un espacio al final.
5. Si no queda nada, `número.pdf`; si queda, `número - cliente.pdf`.

| Número | Cliente | Resultado |
|---|---|---|
| 2026-001 | Estudio García | `2026-001 - Estudio García.pdf` |
| 2026-004 | Diseño/Web S.L. | `2026-004 - Diseño-Web S.L.pdf` |
| 2026-001 | ... | `2026-001.pdf` |
| 2026-005 | A:B*C?"D" | `2026-005 - A-B-C--D-.pdf` |
| 2026-006 | 100 letras "a" | `2026-006 - ` + 80 letras "a" + `.pdf` |
| 2026-007 | 79 letras "a", un espacio y "b" | `2026-007 - ` + 79 letras "a" + `.pdf` |

### `motivoBloqueoPerfil(perfil)` (FR-010)

Devuelve "Falta tu nombre en Mi perfil", "Falta tu NIF en Mi perfil" o `null`. `motivoBloqueoPdf` la usa y sigue devolviendo lo mismo que hoy.

### `avisoSinPdf(numeros)` (FR-011, FR-012)

| Números | Texto |
|---|---|
| Ninguno | `Copia descargada` |
| 2026-002 | `Copia descargada. Va sin PDF, porque no tiene líneas: 2026-002` |
| 2026-002 y 2026-005 | `Copia descargada. Van sin PDF, porque no tienen líneas: 2026-002, 2026-005` |
