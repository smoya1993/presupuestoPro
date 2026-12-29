# Quickstart: verificar la mejora de la presentación

Guía para comprobar la spec 002 **usando la aplicación**, sin leer código (principio IV). Requisitos, arranque y preparación de datos: los mismos de la [quickstart de la 001](../001-presupuestospro-v0/quickstart.md), apartados 1 y 3.

## 0. Antes de actualizar

1. Con la versión anterior en marcha y algunos datos, descarga una **copia de seguridad** (Mi perfil → Copia de seguridad) y guárdala como `copia-antes.json`.
2. Descarga el PDF del presupuesto de referencia y guárdalo como `pdf-antes.pdf`.
3. Para el paso 3 necesitas también un presupuesto con fecha de emisión **01/11/2026** o anterior.

## 1. Comprobaciones automáticas (SC-004, SC-006)

Doble clic en `tests/comprobaciones.html`, como en el apartado 2 de la 001. Todo debe salir en verde, también el bloque nuevo **"Estado mostrado"**, con los 6 casos de [data-model.md](data-model.md).

## 2. Inicio y navegación (US1, US2, SC-001, SC-002, SC-003)

| Paso | Resultado esperado |
|---|---|
| Abre `http://localhost:3210` | Aparece **Inicio**, no el listado. Las cifras aparecen todas a la vez, sin ceros provisionales |
| Mira el menú | Inicio · Presupuestos · Clientes · Catálogo · Perfil; Inicio destacado |
| Pulsa cada tarjeta de acceso | Llegas a su sección con 1 clic; la sección queda destacada en el menú |
| Desde un presupuesto abierto, pulsa Clientes y luego la marca PresupuestosPro | Llegas a Clientes y luego a Inicio sin usar Atrás; lo que cambiaste en el presupuesto sigue guardado |
| Compara las cifras de Inicio con el listado, Clientes y Catálogo | Coinciden (presupuestos por estado, total, clientes y servicios) |
| Abre `http://localhost:3210/#servicios` y `#perfil` | Abren Catálogo y Perfil (los enlaces antiguos funcionan) |
| Abre `http://localhost:3210/#loquesea` | Aparece Inicio |
| Pasa el ratón por las tarjetas de acceso y recórrelas con Tab | El borde se oscurece al pasar el ratón y el foco se ve; los contadores de estado no reaccionan ni reciben el foco |
| Cierra la ventana del servidor y recarga Inicio | Aparece el aviso de conexión; no se muestra ninguna cifra; las cuatro tarjetas siguen ahí, sin recuento |

**Sin datos** (opcional, con una instalación nueva): Inicio muestra todos los contadores a 0 y **solo** la invitación a completar el perfil. Rellena nombre y NIF y vuelve a Inicio: ahora aparece solo la invitación a dar de alta el primer cliente. Crea un cliente: ya no aparece ninguna.

## 3. Estados (US3, SC-004, SC-005)

| Paso | Resultado esperado |
|---|---|
| Mira el listado tras actualizar | Todos los presupuestos que ya existían están en **Borrador** (US3-10) |
| Crea un presupuesto nuevo | Está en **Borrador** |
| En el presupuesto, cambia Estado a Enviado → Aceptado → Rechazado → Borrador | Cada cambio se ve en el listado al volver |
| Marca como **Enviado** el presupuesto de fecha 01/11/2026 | En el listado y en Inicio aparece como **Caducado**; en la pantalla del presupuesto se ve la misma etiqueta y la nota de validez vencida |
| Con un presupuesto abierto, cierra la ventana del servidor y cambia el estado | Aparece el aviso de error de siempre; el desplegable conserva lo elegido. Arranca el servidor y reabre el presupuesto: se ve el último estado guardado |
| Cambia su fecha de emisión a hoy | Vuelve a aparecer como **Enviado** |
| Pon de nuevo la fecha 01/11/2026 y márcalo como **Aceptado** | Aparece como **Aceptado** (no caduca) |
| Cierra la aplicación, vuelve a abrirla y mira el listado | Cada presupuesto conserva su estado |
| Mira las etiquetas con el filtro de escala de grises del sistema e imprime el listado en blanco y negro | Los 5 estados se distinguen por su texto y su forma (discontinuo, contorno, relleno, borde doble, cursiva); en papel, Aceptado y Caducado conservan su relleno |
| En cualquier estado, edita una línea, descarga el PDF y borra un presupuesto de prueba | Todo funciona igual que antes; los totales no cambian |

## 4. Copia de seguridad (FR-014, SC-007)

1. Restaura `copia-antes.json`: se restaura sin errores, con todos los datos, y todos los presupuestos quedan en Borrador.
2. Pon estados distintos a varios presupuestos, descarga una copia nueva y restáurala: los estados se conservan.
3. Edita la copia nueva con un editor de texto, cambia un `"estado"` a `"pagado"` e intenta restaurarla: aparece *"Este archivo no es una copia de seguridad válida de PresupuestosPro"* y no cambia nada.

## 5. PDF (US4, SC-006, SC-008, SC-010)

| Paso | Resultado esperado |
|---|---|
| Descarga el PDF del presupuesto de referencia y compáralo con `pdf-antes.pdf` | Mismos datos, cifras (total **2.120,00 €**) y nombre de archivo; diseño nuevo según [contracts/pdf.md](contracts/pdf.md) |
| Comprueba los otros 4 totales de referencia (2.280,00 €, 2.420,00 €, 1.900,00 € y 1.700,00 €) | Exactos al céntimo en pantalla y en el PDF, sea cual sea el estado |
| Busca el estado en el PDF | No aparece |
| Crea un presupuesto con 40 líneas y descarga el PDF | Varias páginas, cabecera de tabla repetida, pie "Página X de Y", nada cortado |
| Imprímelo en blanco y negro (o en escala de grises) | Se lee completo; el total sigue siendo lo más destacado |
| Quita el logo del perfil y descarga el PDF | Diseño equilibrado, sin hueco |
| Sube un logo muy ancho (p. ej. 1000 × 100 px) y luego uno muy alto (100 × 1000 px), y descarga el PDF con cada uno | El logo no se deforma ni se recorta y no invade el título |
| Mira el título "PRESUPUESTO" del PDF y el título de la pantalla del presupuesto | La forma de las letras es la misma (Roboto) |
| Enseña `pdf-antes.pdf` y el nuevo a 5 personas con el procedimiento de SC-008 (sin decir cuál es cuál, "A" y "B" alternados, pregunta *"¿Cuál de los dos te parece más profesional?"*) | Al menos 4 eligen el nuevo |

## 6. Aspecto y ventana estrecha (US5, SC-009, SC-011)

| Paso | Resultado esperado |
|---|---|
| Recorre las 6 pantallas | Mismos títulos, botones, tablas y formularios en todas; avisos con su símbolo (✕, ✓, ℹ) |
| Abre un presupuesto | El total a pagar es lo más destacado |
| Navega solo con el teclado (Tab y Mayús+Tab) | El foco se ve siempre y sigue el orden visual: marca, menú y contenido |
| Con un cliente particular, mira la retención desactivada | Se lee bien (texto gris oscuro sobre gris claro, sin transparencia) |
| Pon el modo de diseño adaptable del navegador a **375 px** de ancho (zoom 100 %) y crea el presupuesto de referencia hasta descargar el PDF | Sin contenido cortado y sin desplazar la página entera en horizontal; el menú ocupa dos filas como mucho y sin abreviar; en la tabla de líneas puedes escribir la descripción con comodidad y Tab lleva a cada campo; botones y campos se pulsan sin dificultad |
| Con la ventana a 1280 px, amplía al 200 % (Ctrl +) y recorre las 6 pantallas | Nada cortado ni solapado; sin desplazamiento horizontal de la página |
| Haz la prueba de SC-009 con 3 personas que no conozcan la aplicación (6 pantallas; sección, estado de una fila y total, con cronómetro) | Cada persona acierta todas las preguntas en menos de 5 segundos, salvo como mucho una |

## 7. Regresión completa (SC-006)

Repite **entera** la verificación guiada de la [quickstart de la 001](../001-presupuestospro-v0/quickstart.md), apartados 2 a 8. Todo debe superarse igual que antes. **Únicos textos que cambian** respecto a aquella guía: en el menú y en los títulos, "Servicios" → "Catálogo" y "Mi perfil" → "Perfil"; el botón "Ir a Servicios" → "Ir a Catálogo"; y al abrir la raíz aparece Inicio en vez del listado. Todo lo demás (botones, columnas, etiquetas y mensajes, incluidos "Falta tu nombre en Mi perfil" y "Falta tu NIF en Mi perfil") debe decir exactamente lo mismo.

## 8. Rendimiento (SC-012)

Con una copia de seguridad de unos miles de presupuestos restaurada, abre Inicio y recárgalo: a partir de la segunda carga aparece en menos de 1 segundo. La primera tras abrir el navegador no cuenta (SC-012).
