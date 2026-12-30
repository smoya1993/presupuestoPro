# Research: rediseño Membrete

**Fase 0 del plan** · Fecha: 2026-12-30 · Spec: [spec.md](spec.md) · Base: [research de la 001](../001-presupuestospro-v0/research.md)

Las pruebas se hicieron el 29 y el 30/12/2026 en Microsoft Edge y con pdfmake 0.2.23, sobre una copia temporal de la app con datos ficticios. El código del prototipo no forma parte del proyecto.

Las decisiones de la v1 que siguen vigentes se conservan en los §6 y §8. El documento original está en git: `git show 5d84523:specs/002-mejora-presentacion/research.md`.

## 1. Dónde se hacen los cambios

- **Decisión**: `styles.css`, `app.js`, `pdf.js`, `index.html` y `app/vendor/`. El servidor y `calculos.js` no se tocan.
- **Razón**: el rediseño es solo presentación (FR-024).
- **Alternativa descartada**: *cambiar solo el CSS*. El prototipo se hizo así, pero necesitaba elementos flotantes y selectores frágiles para juntar título y botones, o Impuestos y Resumen, y el fondo de estos dos quedaba con distinto alto. Es más simple crear los contenedores en `app.js`.

## 2. Cómo se cargan las tipografías

- **Decisión**: un archivo `app/vendor/fuentes.js` añade las tres fuentes, en base64, a la variable global `vfs` que ya usa pdfmake. `cargarRoboto()` pasa a llamarse `cargarFuentes()` y registra Roboto, Newsreader e Instrument Sans con `FontFace`. `pdf.js` las declara en `pdfMake.fonts`.
- **Razón**: es el mecanismo actual de Roboto. Un solo archivo sirve a la app y al PDF, sin cambios en el servidor.
- **Comprobado**: las cinco variantes (tres nuevas y dos de Roboto) se cargan en Edge sin declarar `.ttf` en el servidor. El archivo ocupa 393 KB.
- **Procedencia** (archivos estáticos completos, sin modificar):

  | Archivo | Origen | SHA-256 |
  |---|---|---|
  | `Newsreader16pt-Regular.ttf` | `github.com/productiontype/Newsreader`, `fonts/static/ttf` | `0636887c9f72f77ce188f0b31029be58e65adae5a47e6d2887ad5020c2c75036` |
  | `InstrumentSans-Regular.ttf` | `github.com/Instrument/instrument-sans`, `fonts/ttf` | `69fd3f7c467c70c1f73b232812407f688f3d87dd7a801ea7281aa97d29cf53d5` |
  | `InstrumentSans-Medium.ttf` | el mismo | `56ba599d12b7cf2fff4eebf46d29253231b6f49bc5b6ce7733dfbf3d7940bfae` |

- **Licencia**: SIL OFL 1.1. Permite incluirlas y repartirlas, pero obliga a acompañarlas de su texto. Se copia el `OFL.txt` de cada proyecto.
- **Alternativas descartadas**: *archivos `.ttf` en `app/`*. Obliga a tocar el servidor, y el PDF seguiría necesitando una copia o una descarga aparte. *Versión recortada de Google Fonts*: ocupa menos, pero cubre menos letras.

## 3. Una sola fuente de valores

- **Decisión**: todos los valores viven en `:root` de `styles.css`, y `DISENO` en `pdf.js` repite los que necesita ([sistema-visual.md](contracts/sistema-visual.md)). Las variables se renombran con las palabras de la spec (`--acento`, `--tinta`, `--renglon`…).
- **Razón**: se mantiene lo decidido en la v1. Los nombres viejos (`primario`, `tarjeta`) ya no describen lo que hay.
- **Marcas sin color propio**: los dibujos se usan como máscara y toman el color del texto (`currentColor`), así que ningún color se escribe fuera de `:root`.

## 4. Letras que faltan en las tipografías nuevas

- **Medido** leyendo la tabla de caracteres de cada archivo: Roboto tiene 927; Newsreader, 564; Instrument Sans, 343. Ambas cubren el español, el catalán, el gallego, el euskera, `€`, `–`, `−`, `º` y `ª`. No tienen cirílico ni griego. Instrument Sans tampoco tiene `²`, `³`, `±`, `µ`, `½` ni las letras propias del vietnamita.
- **En pantalla**: basta con poner Roboto detrás en la lista de fuentes; el navegador sustituye letra a letra.
- **En el PDF, decisión**: una función `tramos(texto)` separa el texto en palabras. Las que contengan algún carácter fuera de la lista de comunes van en Roboto; el resto, en la fuente que toque. Se aplica a **todo texto que escriba el usuario**: nombres, NIF, direcciones, email, teléfono y descripciones.
- **Lista de comunes**: caracteres presentes en las dos fuentes. Una sola lista para ambas; en caso de duda, Roboto:
  `0020-007E 00A0-00A3 00A5 00A7-00AB 00AE-00B0 00B4 00B6-00B8 00BA-00BB 00BF-0107 010A-0113 0116-011B 011E-0123 0126-0127 012A-012B 012E-0131 0136-0137 0139-013E 0141-0148 014A-014D 0150-015B 015E-0161 0164-0165 016A-017E 0218-021B 2013-2014 2018-201A 201C-201E 2022 2026 2030 2039-203A 20AC 2122 2212`
- **Comprobado** en Edge con «Pintar 30 m² de pared», «Ольга Примерова» y «Estudio Ελλάδα y Ñandú», en ambas fuentes: el texto sale completo, alineado y con los saltos de línea correctos.
- **Límite**: un carácter que tampoco tenga Roboto (un emoji, por ejemplo) sigue sin verse en el PDF, igual que en la v1.
- **Alternativas descartadas**: *letra a letra*. Mezcla dos letras dentro de una palabra. *Texto entero en Roboto*: ver «Complexity Tracking» del plan.

## 5. Marcas de estado y controles propios

- **Etiqueta de estado**: `::before` de 12 px con el dibujo como máscara, y `print-color-adjust: exact`. **Comprobado**: al imprimir desde Edge **sin** la opción de fondos, las cinco marcas aparecen.
- **Desplegable de Estado**: un elemento no admite `::before` si es un `select`. Se envuelve en un contenedor con una marca superpuesta, decorativa (`aria-hidden`) y que no recibe clics; al cambiar el valor se cambia su clase. **Comprobado** en Edge. La marca debe caer en píxeles enteros: en la prueba, el círculo discontinuo se veía emborronado.
- **Lista abierta del desplegable**: la dibuja el navegador (fuera de alcance).
- **Botón de archivo**: `::file-selector-button` con el estilo del botón secundario. El texto «Ningún archivo seleccionado» sigue siendo del navegador.
- **Opciones y casilla**: `appearance: none` y dibujo propio. Siguen siendo controles nativos, con su teclado y sus lectores de pantalla.
- **Alternativa descartada**: *desplegables hechos a mano*. Mucho código y accesibilidad peor.

## 6. Copia de seguridad: sigue en `version: 1`

- **Decisión (v1, vigente)**: el estado es un campo opcional; si falta, es Borrador, y un valor desconocido invalida la copia. No se sube la versión porque obligaría a mantener dos lectores.
- El rediseño no cambia nada de esto.

## 7. Foco, tablas y ventana estrecha

- **Foco recortado**: las tablas van en un recuadro con desplazamiento, que corta el contorno de los elementos pegados al borde (`Borrar` y el primer campo de cada línea). El recuadro lleva 4 px de relleno, compensados con margen negativo.
- **Cabecera fija**: al retroceder con Mayús+Tab, la cabecera puede tapar el elemento. Se evita con `scroll-padding-top` en la página.
- **`Borrar` a 375 px**: el defecto anotado en la v1 no se reprodujo en Edge, ni en la app actual ni en el prototipo (100 % visible). No se añade código por si acaso: se comprueba y, solo si aparece, se desplaza la tabla al recibir el foco. **Resultado (T029)**: apareció en `Editar`, en Clientes y Catálogo a 375 px, con el contorno cortado 6 px. La tabla se desplaza al recibir el foco.
- **200 %**: a 640 px, ninguna de las 6 pantallas del prototipo desborda en horizontal.
- **Impresión**: el subrayado del menú se hace con borde y no con sombra interior, que al imprimir salía como un recuadro. En papel, el listado se imprime sin acciones y sin el margen de la hoja, para que la columna Total no se corte.

## 8. Navegación y nombres

- **Decisión (v1, vigente)**: menú con Inicio, Presupuestos, Clientes, Catálogo y Perfil; direcciones `#servicios` y `#perfil` sin cambios; los avisos «Falta tu … en Mi perfil» se mantienen (FR-008, FR-024). Solo cambia el aspecto.

## 9. PDF

- **Decisión**: misma función `construirDefinicion` y mismos datos, con la presentación de [contracts/pdf.md](contracts/pdf.md). `generar` y `descargar` no cambian.
- **Comprobado** con pdfmake: referencia, 7 líneas, 40 líneas (3 páginas), sin logo, cirílico e importe de 1.234.589,87 €. Con logo y retención caben 11 líneas cortas en una página (12 en la v1; la spec exige 10).
- **Cifras de ancho fijo**: Newsreader las trae de serie; en Instrument Sans hay que activar `tnum`. Comprobado en el PDF.
- **Ligaduras desactivadas** (`liga: false`): con ellas, algunos lectores copian «Ofcina» en vez de «Oficina». Ya ocurría en la v1 con Roboto. Desactivarlas es un ajuste de una línea y ayuda a que el texto se conserve al copiarlo o buscarlo.

## 10. Qué queda por comprobar

El prototipo no cubre: impresión en papel, revisión de accesibilidad del navegador (SC-024), Firefox y Safari, ni la exportación .zip con las fuentes nuevas. Todo está en el [quickstart](quickstart.md).
