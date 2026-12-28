# Contrato: sistema visual (FR-016 a FR-020, FR-026)

**Fuente única**: el bloque `:root` de `app/styles.css`. Ninguna otra regla CSS escribe colores, tamaños de letra ni espacios sueltos: siempre usa `var(--…)`. `app/js/pdf.js` repite estos valores en su bloque `DISENO`, con un comentario que remite aquí ([research §3](../research.md)). Si se cambia un valor, se cambia en los dos sitios.

## Variables

### Color (paleta limitada: lista cerrada de 13 colores)

No se puede usar ningún color que no esté en esta tabla. Los avisos de información y los estados **reutilizan** colores de la lista; no añaden ninguno.

| # | Variable | Valor | Uso |
|---|---|---|---|
| 1 | `--color-primario` | `#1F4E79` | Botón principal, menú activo, títulos del PDF, aviso de información, estado Enviado |
| 2 | `--color-primario-oscuro` | `#163A5C` | Botón principal al pasar el ratón |
| 3 | `--color-primario-suave` | `#E8EEF5` | Fondo del aviso de información, recuadro del total, tarjeta de Inicio al pulsar |
| 4 | `--color-texto` | `#1F2933` | Texto normal |
| 5 | `--color-texto-suave` | `#52606D` | Etiquetas, notas, cabeceras de tabla, controles desactivados, estados Borrador y Caducado |
| 6 | `--color-borde` | `#D3D8DE` | Bordes y separadores decorativos |
| 7 | `--color-fondo` | `#F5F7FA` | Fondo de la página, cabecera de tabla, controles desactivados |
| 8 | `--color-superficie` | `#FFFFFF` | Tarjetas, cabecera, campos |
| 9 | `--color-neutro-suave` | `#E4E7EB` | Fondo del estado Caducado |
| 10–11 | `--color-error` / `--color-error-fondo` | `#B42318` / `#FDECEA` | Avisos de error, botón Borrar, campo con error, estado Rechazado |
| 12–13 | `--color-exito` / `--color-exito-fondo` | `#1E6B3A` / `#E7F4EC` | Avisos de éxito, estado Aceptado |

Alias sin valor propio: `--color-info: var(--color-primario)` y `--color-info-fondo: var(--color-primario-suave)`.

### Combinaciones permitidas de texto y fondo (contraste medido, WCAG 2.x)

Solo se pueden usar estas combinaciones para texto. Quien verifica sin herramientas comprueba que no hay otras (FR-019).

| Texto | Fondo | Contraste | Dónde |
|---|---|---|---|
| texto | superficie / fondo / primario-suave | 14,8 / 13,8 / 12,6 : 1 | Texto normal, total |
| texto-suave | superficie / fondo / neutro-suave | 6,5 / 6,0 / 5,2 : 1 | Etiquetas, desactivados, Borrador, Caducado |
| primario | superficie / fondo / primario-suave | 8,7 / 8,1 / 7,4 : 1 | Menú activo, Enviado, aviso de información |
| superficie (blanco) | primario / primario-oscuro | 8,7 / 11,7 : 1 | Botón principal |
| error | error-fondo / superficie | 5,8 / 6,6 : 1 | Aviso de error, Rechazado, botón Borrar |
| exito | exito-fondo | 5,8 : 1 | Aviso de éxito |
| superficie (blanco) | exito | 6,5 : 1 | Aceptado |

Todas superan 4,5:1. Los bordes que distinguen un estado usan el color de su texto (≥ 5,2:1, por encima del 3:1 exigido). `--color-borde` (#D3D8DE) solo se usa en separadores decorativos.

### Estados del presupuesto

| Estado | Significado | Texto / fondo / borde | Rasgo que no depende del color |
|---|---|---|---|
| Borrador | En preparación, aún no enviado | texto-suave / transparente / `1px dashed` texto-suave | Borde discontinuo |
| Enviado | Pendiente de respuesta del cliente | primario / superficie / `1px solid` primario | Contorno continuo fino |
| Aceptado | Cerrado con éxito | superficie / exito / igual que el fondo | Relleno oscuro, texto blanco |
| Rechazado | Cerrado sin éxito | error / error-fondo / `3px double` error | Borde doble |
| Caducado | Enviado, validez vencida y sin respuesta | texto-suave / neutro-suave / igual que el fondo | Relleno gris claro y cursiva |

- Ningún estado usa tachado (se confundiría con "borrado").
- Variables: `--estado-<nombre>-texto`, `--estado-<nombre>-fondo` y `--estado-<nombre>-borde`, todas con `var()` de la paleta.
- Todas las etiquetas muestran siempre su texto, que es también su nombre accesible. No llevan símbolos ni `aria-label` propio.
- **Misma etiqueta en todas partes**: listado, contadores de Inicio y pantalla del presupuesto usan el mismo componente (`etiquetaEstado`), con el mismo texto y estilo.
- **Impresión**: `.estado` lleva `print-color-adjust: exact` (y `-webkit-print-color-adjust: exact`) para que el relleno de Aceptado y Caducado se imprima aunque el navegador no imprima fondos (FR-026).

### Tipografía

| Variable | Valor |
|---|---|
| `--fuente` | `"Roboto", system-ui, "Segoe UI", Arial, sans-serif` |
| `--fuente-simbolos` | `"Segoe UI Symbol", "Apple Symbols", "Noto Sans Symbols 2", sans-serif` (solo para ✕, ✓ y ℹ, que Roboto no contiene) |
| `--peso-normal` / `--peso-destacado` | `400` / `500` |
| `--texto-xs` / `--texto-s` / `--texto-m` / `--texto-l` / `--texto-xl` / `--texto-xxl` | `13px` / `15px` / `17px` / `20px` / `24px` / `28px` |
| `--interlineado` | `1.5` |

Uso: cuerpo `s`; etiquetas, notas y cabeceras de tabla `xs`; título de tarjeta (h2) `m`; título de pantalla (h1) `l` en estrecho y `xl` desde 640 px; total a pagar `xl`; cifras del resumen de inicio `xxl`. **Total a pagar**: es el único importe en `xl`; el resto de importes de la pantalla van en `s` (FR-017).

### Espacio, bordes, tamaños y sombra

| Variable | Valor |
|---|---|
| `--espacio-1` … `--espacio-6` | `4px` · `8px` · `12px` · `16px` · `24px` · `32px` |
| `--radio` | `6px` |
| `--radio-etiqueta` | `999px` |
| `--sombra` | `0 1px 2px rgba(31, 41, 51, 0.06)` (la única sombra; solo en tarjetas) |
| `--ancho-max` | `1040px` |
| `--alto-control` | `40px` (botones, enlaces del menú, campos y desplegables) |
| `--alto-control-pequeno` | `32px` (botones pequeños dentro de filas de tabla) |

**Reglas de espaciado** (no se usan otros valores):

| Separación | Valor |
|---|---|
| Dentro de un componente (etiqueta y su campo, icono y texto, botones contiguos) | `--espacio-2` |
| Entre campos de un formulario; entre filas de contadores | `--espacio-4` |
| Relleno de tarjetas | `--espacio-4` (`--espacio-5` desde 640 px) |
| Entre tarjetas o bloques de una pantalla | `--espacio-5` |
| Bajo el título de pantalla (h1) | `--espacio-4` |
| Margen lateral de la pantalla | `--espacio-3` (`--espacio-5` desde 640 px) |
| Relleno de celdas de tabla | `--espacio-2` vertical, `--espacio-3` horizontal |

## Puntos de corte (mobile-first)

| Ancho | Cambios |
|---|---|
| Base (< 640 px) | Una columna; márgenes `--espacio-3`; formularios en una columna; el resumen de totales a todo el ancho; tablas que se desplazan dentro de `.tabla-envoltorio` |
| ≥ 640 px | Formularios en rejilla de 2 columnas; tarjetas de inicio en 2 columnas; h1 en `xl` |
| ≥ 960 px | Tarjetas de inicio en 4 columnas; contadores de estado en una fila; el resumen de totales alineado a la derecha (máx. 380 px) |

**Menú en ventana estrecha**: la marca ocupa la primera fila y el menú la siguiente. Si las cinco entradas no caben en una fila, pasan a una segunda fila (`flex-wrap`), sin abreviar textos, sin desplazamiento horizontal y sin menú desplegable. La cabecera sigue pegada arriba.

**Tabla de líneas del presupuesto en ventana estrecha**: sigue siendo una tabla dentro de `.tabla-envoltorio`. La columna Descripción tiene un ancho mínimo de 180 px y los campos numéricos (cantidad y precio) de 88 px; el importe de la línea y el botón de quitar van al final. Al pasar con Tab a un campo oculto, el recuadro se desplaza hasta él (comportamiento normal del navegador; no se impide con `overflow: hidden`). El botón "Añadir línea" y el resumen de totales quedan fuera del recuadro, siempre visibles sin desplazar.

**Ampliación del navegador**: todos los tamaños escalan con el zoom; con 200 % en una ventana de 1280 px se aplica el diseño < 640 px y nada se corta ni se solapa. Ningún contenedor tiene alto fijo.

## Componentes (aspecto común en todas las pantallas)

| Componente | Regla |
|---|---|
| Cabecera | Superficie blanca, borde inferior y pegada arriba. Marca a la izquierda (enlace a Inicio) y menú |
| Menú | Enlaces de alto mínimo `--alto-control`, relleno `--espacio-2 --espacio-3` y separación `--espacio-2`. El activo lleva `aria-current="page"`, texto `--color-primario`, peso destacado y subrayado inferior de 3 px (rasgos que no dependen del color: peso y subrayado). Al pasar el ratón: fondo `--color-fondo` |
| Título de pantalla (h1) | Una vez por pantalla, peso destacado, margen inferior `--espacio-4` |
| Tarjeta | Superficie, borde, `--radio`, `--sombra` y relleno `--espacio-4` (`--espacio-5` desde 640 px) |
| Tarjeta de acceso (Inicio) | Es un enlace que ocupa la tarjeta entera. **Normal**: como Tarjeta, título en `m` y peso destacado, texto en `texto-suave`. **Al pasar el ratón**: borde `--color-primario`. **Con el foco**: el contorno de foco común. **Al pulsar**: fondo `--color-primario-suave`. Sin subrayado en ningún estado |
| Contador de estado (Inicio) | Cifra en `xxl` y peso destacado, con la etiqueta de estado debajo. **No es interactivo**: sin cursor de mano ni cambios al pasar el ratón, y no recibe el foco |
| Botón principal | Relleno `--color-primario`, texto blanco, alto mínimo `--alto-control`. Al pasar el ratón: `--color-primario-oscuro`. Uno por zona como máximo |
| Botón secundario | Superficie y borde, alto mínimo `--alto-control`. Botón de borrar: texto `--color-error`. Botón pequeño (en filas de tabla): alto `--alto-control-pequeno` |
| Campo y desplegable | Etiqueta encima en `xs` y `--color-texto-suave`. Alto mínimo `--alto-control`. Borde de 1 px; al recibir el foco, contorno de 2 px `--color-primario`; con error, borde y mensaje `--color-error` |
| Control desactivado | Texto `--color-texto-suave` sobre `--color-fondo`, borde `--color-borde`, cursor `not-allowed`. **Sin** `opacity` (mantiene el contraste de 6,0:1) |
| Tabla | Cabecera en `xs`, peso destacado, `--color-texto-suave`, fondo `--color-fondo` y borde inferior de 1 px `--color-borde`; **sin** mayúsculas. Filas separadas por 1 px `--color-borde`. Números alineados a la derecha y sin partir. Es el mismo tratamiento que la tabla del PDF ([pdf.md](pdf.md)) |
| Resumen de totales | Base, IVA y retención en `s`; el **total** en `xl`, peso destacado, sobre `--color-primario-suave` y con borde superior de 2 px `--color-primario` |
| Aviso | Borde izquierdo de 4 px del color del tipo, fondo del tipo y símbolo delante con `::before` en `--fuente-simbolos`: ✕ error, ✓ éxito, ℹ información. El símbolo es decorativo: `content: "✕" / ""` para que los lectores de pantalla no lo lean. El aviso de error lleva `role="alert"`; el contenedor de avisos ya es `aria-live="polite"` |
| Etiqueta de estado | `.estado .estado-<nombre>`, `xs`, peso destacado, `--radio-etiqueta`, relleno `2px --espacio-2` |
| Foco de teclado | Siempre visible: `outline: 2px solid var(--color-primario)` con separación de 2 px. Nunca `outline: none` sin sustituto |
| Orden del foco | El del documento: marca, menú y contenido de arriba abajo y de izquierda a derecha. No se usa `tabindex` positivo |
