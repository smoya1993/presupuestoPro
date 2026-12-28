# Research: Mejora de la presentación de PresupuestosPro

**Fase 0 del plan** · Fecha: 2026-12-23 · Spec: [spec.md](spec.md) · Base: [research de la 001](../001-presupuestospro-v0/research.md)

No quedaban incógnitas técnicas abiertas: el stack es el de la 001. Este documento recoge las decisiones nuevas.

## 1. Dónde se hacen los cambios

- **Decisión**: `app/` (pantallas y estilos), `app/js/pdf.js` (PDF), `app/js/calculos.js` y `servidor/basedatos.js` (solo para el estado). `servidor/servidor.js` y `app/vendor/` no cambian.
- **Razón**: las rutas indicadas al pedir el plan (`public/`, `public/css/estilos.css`, `src/services/plantillas/presupuesto.html`) no existen. El responsable eligió usar las rutas reales y permitir el cambio mínimo en el servidor para el estado (2026-12-23).
- **Alternativas descartadas**: *mover `app/` a `public/` y crear una plantilla HTML para el PDF*. Rompería la estructura de la 001 y exigiría otro generador de PDF, es decir, una dependencia nueva.

## 2. Tipografía: Roboto en la aplicación y en el PDF

- **Decisión**: la aplicación usa Roboto (Regular y Medium), registrada al arrancar con la API `FontFace` del navegador a partir de `pdfMake.vfs`, que `index.html` ya carga. Mientras se carga, o si falla, se usa la tipografía del sistema (`system-ui, "Segoe UI", Arial, sans-serif`).
- **Razón**: la spec pide la misma tipografía en la aplicación y en el PDF, y nada puede descargarse de internet. Roboto ya está en el proyecto, con licencia Apache 2.0, y cubre tildes, ñ y €. Así no se añaden archivos ni hay que cambiar los tipos de archivo que sirve el servidor.
- **Pesos**: Regular (400) para el texto y Medium (500) para títulos, totales y negritas. Es lo mismo que usa pdfmake para "bold".
- **Cobertura de caracteres (comprobada el 2026-12-23 leyendo la tabla `cmap` de `Roboto-Regular.ttf` y `Roboto-Medium.ttf` de `app/vendor/vfs_fonts.js`)**: incluye tildes, ñ, €, `−` (U+2212), º, · y …; **no** incluye ✕ (U+2715), ✓ (U+2713) ni ℹ (U+2139). Los símbolos de los avisos usan `--fuente-simbolos` (tipografía de símbolos del sistema) y solo aparecen en la aplicación, nunca en el PDF.
- **Si Roboto no se carga**: la aplicación usa la tipografía de reserva y sigue funcionando. No se considera un comportamiento aceptado sino un fallo a corregir (spec FR-021); el PDF no se ve afectado.
- **Alternativas descartadas**: *extraer los `.ttf` a `app/fuentes/`*. Duplica archivos y obliga a tocar `servidor.js` para servir `.ttf`. *Usar la tipografía del sistema también en el PDF*: pdfmake necesita el archivo de la fuente.

## 3. Sistema visual: una sola fuente de valores

- **Decisión**: todas las decisiones visuales se guardan como variables CSS en el `:root` de `app/styles.css`: colores, tipografía y escala de tamaños, espacios, radios y bordes. Ninguna regla usa valores de color sueltos. `pdf.js` tiene un bloque `DISENO` con **los mismos valores** y un comentario que remite a `styles.css` ([contracts/sistema-visual.md](contracts/sistema-visual.md)).
- **Paleta limitada**: lista cerrada de 13 colores: un azul sobrio como color principal (3 tonos), 6 neutros (texto, texto suave, borde, fondo, superficie y neutro suave) y 2 tonos para error y 2 para éxito. El aviso de información y los 5 estados **reutilizan** esos colores. Contraste AA medido con la fórmula de WCAG 2.x (2026-12-23) para cada combinación permitida: todas ≥ 4,5:1 ([contracts/sistema-visual.md](contracts/sistema-visual.md)). El borde gris `#9AA5B1` que se pensó para Borrador se descartó por quedarse en 2,5:1.
- **Escala**: 6 tamaños de letra (13, 15, 17, 20, 24 y 28 px) y 6 espacios en múltiplos de 4 (4, 8, 12, 16, 24 y 32 px).
- **Alternativas descartadas**: *generar `pdf.js` a partir del CSS*. Necesitaría un paso de compilación. *Leer las variables con `getComputedStyle` al generar el PDF*: funcionaría, pero ata el PDF al estado de la pantalla y complica las pruebas. Repetir 15 valores con una nota es más simple.

## 4. Mobile-first

- **Decisión**: los estilos base son los de una ventana estrecha (una columna, menú que pasa a varias filas si no cabe, tablas que se desplazan dentro de su recuadro) y se amplían con `@media (min-width: 640px)` y `@media (min-width: 960px)`. La única prueba en estrecho es una ventana del ordenador de 375 px (zoom al 100 %), más la ampliación al 200 % en una ventana de 1280 px. El servidor sigue escuchando solo en `127.0.0.1`.
- **Razón**: es la aclaración P2 → B de la spec.
- **Alternativas descartadas**: *menú hamburguesa*. Exige JavaScript y oculta la navegación, y la spec pide que esté siempre visible. *Convertir las tablas en tarjetas en móvil*: duplica la maquetación. Basta el desplazamiento dentro del recuadro, que FR-020 admite.

## 5. Estado del presupuesto

- **Decisión**: el estado guardado es uno de `borrador`, `enviado`, `aceptado` o `rechazado`; por defecto, `borrador`. El estado mostrado se obtiene con `Calculos.estadoMostrado(presupuesto, hoy)`: si es `enviado` y `hoy > fechaValidez(fechaEmision)`, devuelve `caducado`; si no, devuelve el estado guardado.
- **Razón**: Caducado depende del día, así que guardarlo obligaría a actualizarlo cada día. Al ponerlo en `calculos.js`, la pantalla, el resumen y las pruebas usan la misma regla. Las fechas son textos `AAAA-MM-DD`, que se comparan bien como texto ([research 001 §7](../001-presupuestospro-v0/research.md)).
- **Edición del estado**: un desplegable en la pantalla del presupuesto, que se guarda al cambiar, como el IVA. El listado solo muestra la etiqueta, para no añadir más acciones a cada fila.
- **Alternativas descartadas**: *tabla de transiciones permitidas*. La spec pide transiciones libres. *Marcar como Enviado al descargar el PDF*: la spec lo excluye.

## 6. Copia de seguridad: sigue en `version: 1`

- **Decisión**: la exportación añade `estado` a cada presupuesto. Al importar, un presupuesto sin `estado` se toma como `borrador`, y uno con un valor desconocido invalida la copia, igual que cualquier otro campo erróneo.
- **Razón**: subir a `version: 2` obligaría a mantener dos lectores. Con el campo opcional, las copias antiguas siguen valiendo (FR-014, SC-007). Una copia nueva restaurada en la v0 también funciona, porque la v0 ignora los campos que no conoce, aunque los estados se perderían.
- **Alternativas descartadas**: *`version: 2`*. No aporta nada que el campo opcional no dé ya.

## 7. Página de inicio y resumen

- **Decisión**: nueva pantalla `#inicio`, que es la que aparece en la raíz sin `#` y con cualquier dirección desconocida. Pide en paralelo `/api/presupuestos`, `/api/clientes` y `/api/servicios` y cuenta en pantalla: cinco contadores de estado, el total de presupuestos, los clientes y los servicios. Tiene cuatro tarjetas de acceso, una por sección.
- **Razón**: las rutas ya existen. Contar unos miles de presupuestos en el navegador lleva milisegundos (SC-012).
- **Bienvenida sin datos**: una sola invitación. Si al perfil le falta el nombre o el NIF (los dos que exige el PDF), se invita a completar el perfil. Con el perfil completo pero sin clientes, a crear el primer cliente.
- **Carga y fallos**: se pinta todo de una vez cuando llegan los cuatro datos (`Promise.all`). Si falla cualquiera, no se muestra ninguna cifra, para que no se contradigan; las tarjetas de acceso se pintan sin recuento.
- **Alternativas descartadas**: *ruta `/api/resumen`*. Es una ruta más para algo que ya se puede calcular. *Archivo HTML aparte para la página de inicio*: rompería la página única de la 001 y su aviso de conexión común.

## 8. Navegación y nombres

- **Decisión**: el menú tiene Inicio, Presupuestos, Clientes, Catálogo y Perfil, con la sección actual resaltada (`aria-current="page"` y un subrayado, que funciona sin color). La marca PresupuestosPro enlaza a `#inicio`. Las direcciones `#servicios` y `#perfil` se mantienen, así que los enlaces antiguos siguen funcionando (FR-007). Cambian los títulos de pantalla ("Catálogo" y "Perfil") y el botón "Ir a Servicios", que pasa a "Ir a Catálogo".
- **Mensajes que no cambian**: "Falta tu nombre en Mi perfil" y "Falta tu NIF en Mi perfil" están en `calculos.js` y en la verificación de la 001. Se mantienen tal cual (FR-024): se siguen entendiendo y cambiarlos rompería la verificación.
- **Alternativas descartadas**: *renombrar las direcciones a `#catalogo`*. Rompería los enlaces guardados.

## 9. PDF

- **Decisión**: mismos datos, orden y textos que el [contrato de la 001](../001-presupuestospro-v0/contracts/pdf.md). Cambia la presentación: color principal en el título y en un filete bajo la cabecera, datos de emisor y cliente con encabezados pequeños en mayúsculas, cabecera de tabla con fondo gris claro (se repite en cada página), filas separadas por líneas finas, total en un recuadro con borde y en Medium más grande, y pie "Página X de Y". Detalle en [contracts/pdf.md](contracts/pdf.md).
- **Blanco y negro**: la jerarquía se apoya en tamaño, peso, bordes y fondos grises, nunca solo en el color.
- **Alternativas descartadas**: *mostrar el estado en el PDF*. La spec lo excluye.

## 10. Avisos y etiquetas de estado sin depender del color

- **Decisión**: cada aviso lleva delante un símbolo de texto Unicode (✕ error, ✓ éxito, ℹ información), decorativo para los lectores de pantalla, y un borde izquierdo grueso. Cada etiqueta de estado tiene su texto y un estilo distinto: Borrador con borde discontinuo, Enviado con contorno, Aceptado con relleno, Rechazado con borde doble sobre relleno claro y Caducado con relleno gris y cursiva. Las etiquetas se imprimen con su relleno (`print-color-adjust: exact`).
- **Razón**: FR-012, FR-018, FR-026 y la impresión en blanco y negro. Sin iconos de terceros.
- **Alternativa descartada**: *Rechazado con texto tachado*. Se podía leer como "borrado" (revisión de la checklist de UX, 2026-12-23).
