# Contrato: PDF del presupuesto (cambios sobre la 001)

Sigue vigente [contracts/pdf.md de la 001](../../001-presupuestospro-v0/contracts/pdf.md) en todo lo que es **contenido**: nombre del archivo, requisitos previos, bloques y su orden, textos, formatos y el ejemplo esperado (FR-022). Este documento solo fija la **presentación** nueva. Los valores salen de [sistema-visual.md](sistema-visual.md) (bloque `DISENO` de `pdf.js`).

## Página

- A4 vertical. Márgenes de 48 pt a los lados, 48 pt arriba y 56 pt abajo, para dejar sitio al pie.
- Tipografía Roboto: Regular para el texto y Medium para las negritas. Texto base de 10 pt e interlineado 1,3.
- **Pie en cada página**: a la izquierda, `Presupuesto 2026-001`; a la derecha, `Página 1 de 2`. Ambos en 8 pt y `texto-suave`.

## Presentación por bloque

| Bloque | Presentación |
|---|---|
| Cabecera | Logo a la izquierda (si hay), encajado en una caja de 150 × 60 pt con `fit`: conserva sus proporciones, no se deforma ni se recorta, y se alinea arriba con el bloque del título (pdfmake 0.2 no centra en vertical entre columnas). Un logo muy ancho ocupa los 150 pt de ancho y menos alto; uno muy alto, los 60 pt de alto y menos ancho; en ningún caso empuja el título fuera de su columna. A la derecha, el título "PRESUPUESTO" en 22 pt Medium y color `primario`, con espaciado entre letras; debajo, `Nº`, `Fecha` y `Válido hasta`, cada uno con su etiqueta en `texto-suave` y el valor en `texto`. Debajo de la cabecera, un filete de 1,5 pt en `primario` a todo el ancho |
| Emisor y cliente | Dos columnas iguales. Cada una con un encabezado pequeño en 8 pt Medium, `texto-suave` y espaciado entre letras: "Emisor" (nuevo) y "Cliente" (el texto de la 001, sin pasar a mayúsculas, FR-022); el nombre en 11 pt Medium; el resto en 10 pt. Sin logo, la cabecera alinea el título a la izquierda y no deja hueco |
| Tabla de líneas | Cabecera con fondo `fondo` (#F5F7FA), texto en 9 pt Medium y `texto-suave`, **sin** mayúsculas (mismos textos que la 001); se repite en cada página. Filas con un separador fino (0,5 pt) en `borde` y relleno vertical de 6 pt. Números a la derecha y sin partir; la descripción ocupa el ancho sobrante. Es el mismo tratamiento que las tablas de la aplicación ([sistema-visual.md](sistema-visual.md) §Componentes, "Tabla") |
| Desglose | A la derecha, 220 pt de ancho. Base, IVA y retención en 10 pt. **Total** en un recuadro con fondo `primario-suave` y borde superior de 1,5 pt en `primario`: la etiqueta "Total" y el importe en 14 pt Medium. El desglose no se parte entre páginas |

## Comprobaciones

- El texto y las cifras son idénticos a los de la 001, incluido el ejemplo esperado (SC-006, SC-008).
- En blanco y negro, la jerarquía se mantiene por tamaño, peso, filetes y fondos grises (SC-010).
- 40 líneas: varias páginas, cabecera de tabla repetida, pie numerado y nada cortado ni solapado.
- Logo muy ancho (p. ej. 1000 × 100 px) y muy alto (p. ej. 100 × 1000 px): sin deformar, sin recortar y sin invadir el título.
- El PDF no usa los símbolos ✕, ✓ ni ℹ (Roboto no los contiene). Sí usa `−` y `€`, que Roboto incluye.
- El estado del presupuesto **no** aparece (FR-013).
