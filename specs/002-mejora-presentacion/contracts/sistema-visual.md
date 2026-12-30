# Contrato: sistema visual Membrete (FR-005, FR-012, FR-016 a FR-020, FR-026 a FR-032)

**Fuente única**: el bloque `:root` de `app/styles.css`. Ninguna otra regla escribe colores, tamaños de letra ni espacios sueltos: siempre usa `var(--…)`. `app/js/pdf.js` repite los colores en su bloque `DISENO` ([research §3](../research.md)).

Los valores y los contrastes medidos son los de la [spec, §Reglas de diseño](../spec.md#reglas-de-diseño-listas-cerradas). Aquí se les da nombre y se fija cómo se aplican. Si algo no coincide, manda la spec.

## Variables

### Color

| Variable | Valor | | Variable | Valor |
|---|---|---|---|---|
| `--acento` | `#5A1E4B` | | `--fondo` | `#F4F1F4` |
| `--acento-oscuro` | `#431438` | | `--hoja` | `#FFFFFF` |
| `--acento-suave` | `#EFE3EC` | | `--error` | `#B3261E` |
| `--tinta` | `#2B1726` | | `--error-fondo` | `#FBEBEA` |
| `--tinta-suave` | `#6F5F6B` | | `--exito` | `#1F6B45` |
| `--renglon` | `#8E7C89` | | `--exito-fondo` | `#E7F3EC` |
| `--filete` | `#D9CFD6` | | | |

### Tipografía

| Variable | Valor |
|---|---|
| `--fuente-lectura` | `Newsreader, Roboto, Georgia, serif` |
| `--fuente-uso` | `"Instrument Sans", Roboto, system-ui, "Segoe UI", sans-serif` |
| `--fuente-simbolos` | `"Segoe UI Symbol", "Apple Symbols", "Noto Sans Symbols 2", sans-serif` (solo ✕, ✓ y ℹ de los avisos) |
| `--texto-1` … `--texto-6` | `13px` · `15px` · `18px` · `22px` · `32px` · `44px` |

- Peso 400 en todo. Peso 500 solo en el botón principal y la sección actual del menú.
- Cifras de ancho fijo en toda la página: `font-variant-numeric: tabular-nums`, también en los campos.
- `--fuente-lectura`: marca, h1, h2, nombres del índice, cifras de Inicio e importes calculados (`.importe`). Lo demás, `--fuente-uso`.
- Interlineado: 1,5 en el texto; entre 1,1 y 1,3 en títulos e importes.

### Espacio, forma y tamaño

| Variable | Valor |
|---|---|
| `--espacio-1` … `--espacio-8` | `4` · `8` · `12` · `16` · `24` · `32` · `48` · `72` px |
| `--ancho-max` | `1080px`, incluido el margen lateral |
| `--margen` | `12px`; `24px` desde 640 px |
| `--margen-hoja` | `20px`; `48px` desde 640 px (32 px arriba y abajo siempre) |
| `--ancho-cliente` | `480px` |
| `--alto-control` / `--alto-accion` / `--alto-fila` | `40px` / `32px` / `44px` |
| `--radio` | `2px` |
| `--tamano-marca` / `--tamano-opcion` | `12px` / `20px` |
| `--linea` / `--linea-gruesa` | `1px` / `2px` |

Las medidas propias de un componente que no son espacios (ancho mínimo de una columna, caja de la vista del logo) también van en `:root`, con nombre.

## Cortes de ancho (mobile-first)

| Ancho | Cambios |
|---|---|
| Base (< 640 px) | Una columna. Título y Total a 32 px. Botones debajo del título. Marca en una fila y menú en la siguiente; el menú puede pasar a dos filas. Contadores en 2 columnas |
| ≥ 640 px | Título y Total a 44 px. Botones a la derecha del título. Formularios en 2 columnas. Contadores en 3 columnas |
| ≥ 960 px | Contadores en una fila. Impuestos y Resumen lado a lado, con el mismo alto |

- La marca, el título y el borde de la hoja comparten vertical en todos los anchos: la cabecera usa el mismo ancho máximo y margen que el contenido.
- Las tablas se desplazan dentro de `.tabla-envoltorio`. La página nunca se desplaza en horizontal.
- En la tabla de líneas, Descripción tiene un mínimo de 180 px, y cantidad y precio, de 88 px.

## Estados del presupuesto

- Un único componente, `etiquetaEstado(valor)`: `<span class="estado estado-<valor>">Palabra</span>`. Sin caja ni relleno.
- La marca es un `::before` de 12 px, a 8 px de la palabra de 15 px. El dibujo es una máscara y el color, `currentColor`.

| Estado | Dibujo | Color |
|---|---|---|
| Borrador | Círculo de trazo discontinuo | `--tinta-suave` |
| Enviado | Círculo con la mitad derecha rellena | `--acento` |
| Aceptado | Círculo relleno con ✓ en hueco | `--exito` |
| Rechazado | Aspa | `--error` |
| Caducado | Raya horizontal; palabra en cursiva | `--tinta-suave` |

- `print-color-adjust: exact` en la marca, para que se imprima sin fondos (FR-026).
- **La palabra comparte línea base con el resto de la fila.** En el prototipo quedaba 2 px más alta, porque la marca marcaba la línea base: el dibujo no debe intervenir en ella.
- **Desplegable de Estado**: un contenedor con el `select` y una marca superpuesta con la misma clase `estado-<valor>` (`aria-hidden="true"`, sin recibir clics). La clase cambia con el valor. La marca cae en píxeles enteros.

## Componentes

Aspecto en reposo, con el ratón y desactivado: [spec, §Componentes y sus estados](../spec.md#componentes-y-sus-estados). Reglas de construcción:

| Componente | Regla |
|---|---|
| Cabecera | Fija arriba, sobre `--fondo`, con una línea `--filete` debajo |
| Menú | Enlaces de 40 px de alto, en `--tinta-suave`. El actual: `aria-current="page"`, `--tinta`, peso 500 y borde inferior de 2 px `--acento` (borde, no sombra: se imprime bien) |
| Cabecera de pantalla | `.cabecera-pantalla`: título y barra de botones. h1 en `--acento` |
| Hoja y bloque | `.hoja` sobre `--hoja`, esquinas rectas, sin borde ni sombra. `.bloque + .bloque`: 32 px, línea `--filete` y 32 px. Entre dos hojas, 24 px |
| Botón | Principal, uno por zona. Secundario con borde `--renglon`. El de borrar un presupuesto es secundario en `--tinta-suave`; con ratón o foco, `--error` |
| Acción de fila | `.accion`: es un `button` sin caja, texto subrayado en `--renglon`, 15 px y 32 px de alto. 16 px entre acciones y 32 px antes de Borrar. `.accion.borrar` en `--tinta-suave`; con ratón o foco, `--error` |
| Campo y desplegable | Fondo `--fondo`, línea inferior `--renglon`, esquinas rectas. Flecha del desplegable propia, en `--tinta-suave` |
| Campo de línea | Fondo transparente y línea inferior; con el ratón, `--fondo`. Con error, línea de 2 px sin mover el texto |
| Opción y casilla | Controles nativos con `appearance: none`, de 20 px |
| Archivo | `::file-selector-button` igual que el botón secundario |
| Tabla | Cabecera de 13 px en `--tinta-suave`, sin fondo, con línea `--tinta`. Filas de 44 px con línea `--filete`. Primera y última celda sin relleno exterior. Todo alineado por línea base. Número, fecha e importes no se parten |
| Resumen | Conceptos a 15 px e importes a 18 px. Encima del Total, línea `--tinta`. Total en `--acento`, a 44 px (32 px en estrecho) |
| Contador | Cifra de 44 px y etiqueta debajo; solo Enviado en `--acento`. No es interactivo |
| Índice de Inicio | Filas separadas por `--filete`; nombre a 22 px y texto a la derecha en `--tinta-suave`. Con el ratón, el nombre en `--acento` |
| Aviso | Fondo de su tipo, `--radio` y símbolo decorativo (`content: "✕" / ""`). Información: `--acento-suave` y texto `--tinta`. Sin barra lateral |
| Foco | `outline: 2px solid var(--acento)` con separación de 2 px, en todo lo interactivo |

**Foco siempre entero** (FR-019, [research §7](../research.md)): `.tabla-envoltorio` lleva 4 px de relleno compensados con margen negativo, y la página, `scroll-padding-top` con el alto de la cabecera.

**Desactivado**: sin `opacity`. Fondo `--fondo` y texto `--tinta-suave` (5,3:1).

**Prohibido**: sombras, degradados decorativos, animaciones, mayúsculas de estilo (`text-transform`), iconos de terceros y colores fuera de la lista.
