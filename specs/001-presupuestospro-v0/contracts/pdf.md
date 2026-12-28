# Contrato: PDF del presupuesto (FR-017 a FR-020)

Lo que recibe el cliente del freelancer. Se genera en el navegador con pdfmake ([research.md §8](../research.md)).

## Archivo

- Nombre: `Presupuesto-AAAA-NNN.pdf` (p. ej. `Presupuesto-2026-001.pdf`).
- Tamaño de página: A4 vertical, márgenes de 40 pt. Tipografía Roboto (incluida en pdfmake; admite tildes, ñ y €).
- Se puede generar varias páginas si hay muchas líneas; la cabecera de la tabla se repite en cada página.

## Requisitos previos

Ver "Condiciones para descargar el PDF" en [data-model.md](../data-model.md). Si alguna falla, no se genera nada y se muestra el motivo.

## Contenido, de arriba abajo

| Bloque | Contenido | Notas |
|---|---|---|
| Cabecera izquierda | Logo (si hay; caja máx. 150 × 60 pt, proporciones conservadas) | Sin logo, el bloque no aparece y no deja hueco extraño |
| Cabecera derecha | Título **"PRESUPUESTO"**, `Nº 2026-001`, `Fecha: 04/12/2026`, `Válido hasta: 03/01/2027` | Nunca dice "factura" |
| Emisor | Nombre, NIF y, si existen, dirección, email y teléfono del freelancer | Los campos vacíos se omiten (sin etiquetas huérfanas) |
| Cliente | Encabezado "Cliente", nombre, NIF/CIF (si hay), dirección, email y teléfono (si hay) | Datos de la **copia** guardada en el presupuesto |
| Tabla de líneas | Columnas: Descripción · Cantidad · Precio unitario · Importe | Descripción ocupa el ancho sobrante y pasa de línea si es larga; números alineados a la derecha |
| Desglose (alineado a la derecha) | `Base imponible` · `IVA (21 %)` · `Retención IRPF (15 %)` con importe en negativo · **`Total`** en negrita | La fila de retención **solo aparece si se aplica** (FR-017, US3-2). Con IVA 0 %: `IVA (0 %)  0,00 €` |

## Formatos (FR-020)

- Importes: `1.500,00 €`, `−300,00 €` (punto de miles, coma decimal, espacio antes de €).
- Cantidades: sin decimales si son enteras (`1`), con coma si no (`2,5`).
- Porcentajes: `21 %` (con espacio).
- Fechas: `dd/mm/aaaa`.

## Ejemplo esperado (presupuesto de referencia, cliente empresa, IVA 21 %, IRPF 15 %)

```
Descripción                     Cantidad   Precio unitario     Importe
Diseño de página web                   1        1.500,00 €  1.500,00 €
Sesión de fotos de producto            1          500,00 €    500,00 €

                                         Base imponible      2.000,00 €
                                         IVA (21 %)            420,00 €
                                         Retención IRPF (15 %) −300,00 €
                                         Total               2.120,00 €
```
