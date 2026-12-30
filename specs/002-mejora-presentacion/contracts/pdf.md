# Contrato: PDF del presupuesto (cambios sobre la 001)

Sigue vigente [contracts/pdf.md de la 001](../../001-presupuestospro-v0/contracts/pdf.md) en todo lo que es **contenido**: nombre del archivo, requisitos previos, bloques, textos, formatos y ejemplo esperado (FR-022). Única excepción: el título pasa de "PRESUPUESTO" a "Presupuesto". Este documento fija la **presentación** Membrete, con las medidas de la [spec, §Medidas del PDF](../spec.md#medidas-del-pdf).

## Tipografías

| Nombre en pdfmake | Archivos | Uso |
|---|---|---|
| `Newsreader` | Regular | Título, número, nombres de las partes, cantidades e importes |
| `InstrumentSans` | Regular y Medium | Texto base y todo lo demás |
| `Roboto` | Regular y Medium | Reserva, por palabras |

- `tramos(texto)`: devuelve el texto partido en trozos, con `font: 'Roboto'` en las palabras que tengan algún carácter fuera de la lista de comunes ([research §4](../research.md)). Las palabras de más de 25 caracteres llevan además `wordBreak: 'break-all'`: si no caben en su columna, pdfmake la ensancha y el texto se sale de la hoja. Se expone como `Pdf.tramos` para probarla.
- Pasa por `tramos` **todo texto escrito por el usuario**: nombre, NIF, dirección, email y teléfono de las dos partes, y las descripciones.
- Ajustes comunes: cifras de ancho fijo y ligaduras desactivadas ([research §9](../research.md)).

## Página

- A4 vertical. Márgenes: 56 pt a los lados y abajo, 48 pt arriba. Texto base de 10 pt, interlineado 1,3, en `tinta`.
- **Pie en cada página**, 8 pt en `tinta-suave`: a la izquierda, `Presupuesto 2026-001`; a la derecha, `Página 1 de 2`.

## Bloques, en orden

| Bloque | Presentación |
|---|---|
| Logo y fechas | Logo a la izquierda en una caja de 150 × 60 pt (`fit`: sin deformar ni recortar). A la derecha, `Fecha:` y `Válido hasta:` en 9,5 pt, con la etiqueta en `tinta-suave`. **Sin logo**, las fechas van a la izquierda y no queda hueco |
| Título | "Presupuesto", 34 pt. Debajo, a 6 pt, `Nº 2026-001`, 18 pt. Los dos en Newsreader y `acento` |
| Emisor y Cliente | Dos columnas iguales. Encabezado de 8,5 pt en `tinta-suave`; nombre de 13 pt en Newsreader; datos en 9,5 pt |
| Líneas | Cabecera de 8,5 pt en `tinta-suave`, **sin fondo**, con línea de 0,75 pt en `tinta`; se repite en cada página. Descripción en 10 pt; cantidades e importes en 11,5 pt, Newsreader, a la derecha y sin partir. Entre filas, línea de 0,5 pt en `filete`. Una fila no se parte entre páginas |
| Desglose | A la derecha, 250 pt de ancho. Conceptos en 10 pt e importes en 11,5 pt. Línea de 0,75 pt en `tinta` y, debajo, "Total" en 11 pt y el importe en 28 pt, Newsreader y `acento`. Sin recuadro. No se parte entre páginas |

- Ningún fondo de color en todo el documento.
- `DISENO` repite solo los colores que usa: `acento`, `tinta`, `tinta-suave` y `filete`.
- `generar` y `descargar` no cambian: los usa la exportación de la 003.

## Comprobaciones

- Mismos textos y cifras que la v1, salvo la escritura del título (SC-006, SC-008).
- El Total es el importe más grande y nada compite con el logo (SC-013).
- 10 líneas cortas, con logo y retención: 1 página. 40 líneas: varias páginas, sin nada cortado (SC-010, SC-014).
- "Ольга Примерова" y "Pintar 30 m²" salen completos (SC-015).
- 1.234.589,87 € cabe en una línea en la tabla y en el Total.
- Logo muy ancho (1000 × 100 px) y muy alto (100 × 1000 px): sin deformar y sin invadir las fechas ni el título.
- El estado **no** aparece (FR-013).
