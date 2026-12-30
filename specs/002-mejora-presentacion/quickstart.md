# Quickstart: verificar el rediseño Membrete

Guía para comprobar la spec 002 **usando la aplicación**, sin leer código (principio IV). Requisitos, arranque y preparación de datos: los de la [quickstart de la 001](../001-presupuestospro-v0/quickstart.md), apartados 1 y 3.

Salvo que se diga otra cosa: ventana de **1280 × 800 px** y ampliación al 100 %. Para fijar el tamaño, usa el modo de diseño adaptable del navegador (F12 y luego Ctrl+Mayús+M).

> **Protege tus datos**: varios pasos restauran copias de prueba, y restaurar **sustituye todo**. Descarga antes una copia de tus datos reales y restáurala al terminar.

## 0. Antes de actualizar, con la v1

1. Prepara el presupuesto de referencia (1.500,00 € y 500,00 €, IVA 21 %, IRPF 15 %, cliente empresa: total **2.120,00 €**) y pon algún presupuesto en cada estado.
2. Descarga una copia de seguridad y guárdala como `copia-v1.json`.
3. Descarga el PDF de referencia y guárdalo como `pdf-v1.pdf`.
4. Haz una captura del menú, los textos y los botones de cada pantalla, para comparar.

## 1. Comprobaciones automáticas (SC-004, SC-006)

Doble clic en `tests/comprobaciones.html`: todo en verde, también el bloque nuevo **"Letras de reserva en el PDF"**.

## 2. Inicio y navegación (US1, US2 · SC-001 a SC-003, SC-012, SC-016)

| Paso | Resultado esperado |
|---|---|
| Abre `http://localhost:3210` | Aparece Inicio. Las cifras llegan todas a la vez |
| Mira la hoja | Una sola hoja: contadores con cifra grande y estado debajo; solo la cifra de **Enviado** en berenjena. Debajo, un índice con las cuatro secciones |
| Pulsa cada fila del índice, por el nombre y por el hueco del centro | Llegas a la sección con un clic. Los contadores no se pueden pulsar |
| Compara las cifras con cada sección | Coinciden |
| En las 6 pantallas, mira la marca, el título y el borde izquierdo de la hoja | Empiezan en la misma vertical |
| Mira el menú en cada sección | La actual tiene más peso y un subrayado; se distingue también en grises |
| Desde un presupuesto con cambios, pulsa Clientes y luego la marca | Llegas a Clientes y a Inicio; los cambios siguen guardados |
| Abre `#servicios`, `#perfil` y `#loquesea` | Catálogo, Perfil e Inicio |
| Cierra la ventana del servidor y recarga Inicio | Aviso de conexión, ninguna cifra y las cuatro filas sin recuento |
| Con unos miles de presupuestos, recarga Inicio | Aparece en menos de 1 segundo. No cuenta la primera carga tras abrir el navegador |

**Instalación sin datos**: contadores a 0 y una sola invitación, arriba de la hoja: primero la del perfil y, con el perfil completo, la del primer cliente.

## 3. Estados (US3 · SC-004, SC-005, SC-021)

| Paso | Resultado esperado |
|---|---|
| Crea un presupuesto | Está en Borrador |
| Cambia su estado por los cuatro valores | La marca del desplegable cambia con cada uno, y el listado lo refleja al volver |
| Marca como Enviado uno emitido el 01/11/2026 | Aparece como **Caducado** en el listado, en Inicio y en su pantalla, con la nota de validez vencida |
| Pon su fecha a hoy; luego, 01/11/2026 y Aceptado | Vuelve a Enviado; después queda en Aceptado, sin caducar |
| Compara los 5 estados en Inicio y en el listado | Misma marca y misma palabra: círculo discontinuo, medio relleno, relleno con ✓, aspa, y raya con cursiva |
| Imprime el listado en grises, **sin** la opción "Gráficos de fondo" | Las cinco marcas se ven y se distinguen |
| Con el servidor cerrado, cambia un estado; arráncalo y reabre el presupuesto | Aviso de error y el desplegable conserva lo elegido; al reabrir, el último estado guardado |
| Cierra y abre la aplicación | Cada presupuesto conserva su estado |

## 4. Copia de seguridad (SC-007)

1. Restaura `copia-v1.json`: todos los datos y estados vuelven igual.
2. Restaura una copia anterior a los estados (o quita los `"estado"` de una copia con un editor de texto): se restaura completa, en Borrador.
3. Cambia un `"estado"` por `"pagado"` e intenta restaurarla: *"Este archivo no es una copia de seguridad válida de PresupuestosPro"* y no cambia nada.

## 5. PDF (US4 · SC-006, SC-008, SC-010, SC-013 a SC-015)

| Paso | Resultado esperado |
|---|---|
| Compara el PDF de referencia con `pdf-v1.pdf` | Mismos datos, cifras y nombre de archivo. Solo cambia la escritura del título: "Presupuesto" |
| Míralo entero | El Total es el importe más grande y va en berenjena. Ningún fondo de color. El título y el número no se tocan |
| Comprueba los otros 4 totales (2.280,00 €, 2.420,00 €, 1.900,00 € y 1.700,00 €) | Exactos en pantalla y en el PDF |
| Quita el logo y descárgalo | Fechas a la izquierda y título más arriba, sin hueco |
| Prueba un logo de 1000 × 100 px y otro de 100 × 1000 px | Sin deformar ni recortar; no invaden nada |
| Presupuesto con logo, retención y 10 líneas cortas | 1 página |
| Presupuesto de 40 líneas | Varias páginas numeradas, cabecera repetida, Total junto a su desglose, nada cortado |
| Cliente "Ольга Примерова" y línea "Pintar 30 m² de pared" | Completos en pantalla y en el PDF |
| Una línea de 1.234.589,87 € | El importe y el Total caben en una sola línea |
| Busca "Oficina" en un PDF que la contenga (Ctrl+F) | La encuentra |
| Busca el estado en el PDF | No aparece |
| Imprímelo en blanco y negro | Se lee entero; el Total sigue destacando |

## 6. Listado, presupuesto y resto de pantallas (US5 a US7 · SC-016 a SC-020)

| Paso | Resultado esperado |
|---|---|
| Con 15 presupuestos y clientes de hasta 30 letras, abre el listado | Al menos **12 filas** enteras sin desplazar |
| Con un importe de 1.234.589,87 € en el listado | Número, fecha y total en una sola línea en todas las filas |
| Con el ratón fuera de las filas, busca el rojo | Solo en Rechazado. `Borrar` se pone rojo al pasar el ratón o llegar con Tab |
| Mira una fila | Número, cliente, estado, fecha, total y acciones a la misma altura de texto |
| Abre un presupuesto | Una sola hoja. Impuestos y Resumen lado a lado, sobre el mismo fondo hasta abajo |
| Cambia el IVA | El Total cambia al lado; es el importe más grande de la pantalla |
| Borra la descripción de una línea | Línea roja y mensaje; el texto de la fila no salta |
| Elige un cliente particular | La retención queda desactivada y se lee bien |
| Mira desplegables, opciones, casilla y el botón del logo | Con el diseño de la app, no el del navegador |
| En Clientes y Catálogo, crea y edita; guarda un cliente sin nombre | El formulario se abre en su hoja, encima de la lista; el error sale bajo su campo |
| Recorre las 6 pantallas | Títulos e importes calculados con remates; botones y campos sin ellos. Nada azul, sin sombras ni cajas con borde |
| Compara los textos con las capturas del §0 | Idénticos |

## 7. Teclado, ventana estrecha y ampliación (SC-011, SC-022 a SC-024)

| Paso | Resultado esperado |
|---|---|
| Recorre las 6 pantallas con Tab y Mayús+Tab | Se llega a todo en el orden en que se ve. El contorno se ve entero, también en las tablas y bajo la cabecera fija |
| A **375 px**, crea el presupuesto de referencia y descarga su PDF | Sin nada cortado ni desplazar la página en horizontal |
| A 375 px, en el listado, llega con Tab a `Borrar` | Se ve entero |
| A 1280 px, amplía al **200 %** y recorre las 6 pantallas | Nada cortado ni solapado |
| Pasa la revisión de accesibilidad del navegador (F12 → Lighthouse → Accesibilidad) en las 6 pantallas | 0 avisos de contraste |

## 8. Sin internet (SC-025)

Desconecta el wifi, recarga la app y descarga un PDF: mismas letras en los dos.

## 9. Personas (SC-008, SC-009)

Con los procedimientos exactos de la [spec](spec.md#measurable-outcomes):

- **5 personas** comparan `pdf-v1.pdf` y el nuevo: al menos 4 eligen el nuevo.
- **3 personas** que no conozcan la app responden sobre sección, estado y total: cada una falla como mucho una.

## 10. Regresión (SC-006)

1. [Quickstart de la 001](../001-presupuestospro-v0/quickstart.md), apartados 2 a 8. Diferencias esperadas, ya presentes en la v1: Inicio en la raíz, "Catálogo", "Perfil" e "Ir a Catálogo". Nueva: el título "Presupuesto" del PDF.
2. [Quickstart de la 003](../003-exportar-todo-zip/quickstart.md) completa. Los PDF del .zip salen con el aspecto nuevo, y exportar 200 presupuestos no tarda claramente más que con la v1.
3. Comprueba en Edge o Chrome y, además, en Firefox (y Safari, si hay un Mac): tipografías, marcas de estado, desplegables y casillas.
