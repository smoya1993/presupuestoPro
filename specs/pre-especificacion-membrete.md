# Pre-especificación: rediseño visual «Membrete»

**Fecha**: 30/12/2026 · **Estado**: lista para `/speckit-specify` · **Punto de partida**: v1 publicada (specs 001, 002 y 003)

**Cómo usar este documento**: es la entrada de `/speckit-specify`. En el campo *Input* de la spec basta con enlazarlo. El apartado «Notas para el plan» contiene detalles técnicos y no debe pasar a la spec.

**En una frase**: cambiar el aspecto de toda la app y del PDF para que el presupuesto parezca la carta de un estudio con oficio, sin tocar datos, cálculos ni funciones.

## Objetivo

El PDF es lo único que ve el cliente. Hoy es correcto, pero anónimo: parece salido de un programa de gestión. La app da la misma impresión de plantilla administrativa.

Se busca que:

1. **El cliente** reciba un documento con oficio y criterio, en el que lo primero que vea sea el logo del freelancer y lo que más destaque sea el total.
2. **El freelancer** redacte sus presupuestos en una pantalla que se parezca al documento que va a enviar.
3. **App y PDF** se reconozcan como la misma cosa.

### Problemas de hoy y qué hace Membrete

| Problema | Qué cambia |
|---|---|
| El dinero no destaca | Importes con tipografía propia; el Total es el mayor de la pantalla y del PDF |
| Controles con el aspecto del navegador | Archivo, desplegables, casillas y opciones con diseño propio |
| Tres botones con caja en cada fila | Acciones de texto, sin caja, con «Borrar» apartado |
| Cinco etiquetas de estado que no parecen familia | Una sola forma: marca de 12 px y palabra |
| Roboto con tamaños muy parecidos | Dos tipografías con papeles distintos y saltos de tamaño claros |
| Azul corporativo; el rojo significa «Rechazado» y «Borrar» | Un acento berenjena; en reposo, el rojo solo indica rechazo o error |
| Tarjetas apiladas y menú sin alinear con el contenido | Una hoja continua, y marca, título y hoja en el mismo eje |

## Usuarios

| Usuario | Qué hace | Qué necesita |
|---|---|---|
| **Freelancer** | Usa la app en su ordenador. No es técnico | Encontrar lo mismo donde estaba, con los mismos textos, y ver claro el total y el estado |
| **Cliente** | Recibe el PDF por su cuenta. No usa la app | Saber quién le escribe, qué le ofrece, cuánto cuesta y hasta cuándo vale, en pantalla o en papel |

### Recorridos, por prioridad

1. **P1 · El cliente recibe el PDF.** Se prueba descargando un presupuesto y mirando el PDF.
2. **P1 · El freelancer edita un presupuesto.** Se prueba abriendo uno, cambiando una línea y el IVA, y viendo el total.
3. **P2 · El freelancer consulta cómo van sus presupuestos.** Se prueba en Inicio y en el listado, con los cinco estados.
4. **P3 · El freelancer mantiene clientes, catálogo y perfil.** Se prueba creando y editando un elemento de cada sección.

La app y el PDF se publican juntos: no se entrega una parte con Membrete y otra con el aspecto anterior.

## Dirección visual elegida (decisión de producto: Membrete)

**Idea**: la app es la mesa donde se redacta una carta; el presupuesto es la carta. Hay papel, tinta, líneas finas y un solo color.

**Referencias**: Wealthsimple, por tratar el dinero con letra de libro; Aesop, por la sobriedad de sus etiquetas. Son referencias de tono, no modelos que copiar.

**Descartadas**: «Ficha técnica» (neutra y compacta) y «Rótulo» (amarilla y expresiva). No se mezclan rasgos suyos.

### Principios

1. **Una hoja, no cajas.** El contenido va en una hoja blanca, y sus partes se separan con espacio y líneas finas.
2. **La serif se lee; la sans se usa.** Newsreader para títulos e importes; Instrument Sans para etiquetas, textos, campos y botones.
3. **Un solo acento.** El berenjena aparece únicamente en: título de pantalla o de documento, Total, botón principal, sección actual, estado Enviado, opción o casilla marcada, foco y elemento bajo el ratón.
4. **El total manda.** Ningún otro importe iguala su tamaño.
5. **El logo es del freelancer.** En el PDF nada compite con él: sin bandas ni fondos de color cerca.

### Pantallas

Los contenidos, los textos y el orden de cada pantalla son los actuales.

**Cabecera (todas)**
- Sobre el fondo de la página, con una línea fina debajo, y fija arriba como hoy.
- Marca en Newsreader. Sección actual en tinta, con peso medio y subrayado de 2 px.
- La marca, el título de pantalla y el borde izquierdo de la hoja comparten la misma vertical.

**Inicio**
- Una hoja con los cinco contadores: cifra grande y, debajo, el estado. La cifra de Enviado va en berenjena, porque es lo que espera respuesta; las demás, en tinta.
- Los cuatro accesos son un índice: una fila por sección, con el nombre a la izquierda y el recuento a la derecha. Toda la fila se puede pulsar.
- La invitación, cuando toca, va en la parte superior de la hoja.

**Presupuestos (listado)**
- «Nuevo presupuesto» y «Exportar todo (.zip)», a la derecha del título desde 640 px; debajo de él en ventanas más estrechas.
- Número, fecha e importe nunca se parten en dos líneas. El nombre del cliente sí puede ocupar varias.
- «Abrir» y «Descargar PDF» son textos subrayados. «Borrar», en tono suave y separado 32 px, se pone rojo solo con el ratón encima o con el foco.

**Presupuesto (edición)**
- Una hoja continua con los bloques actuales: datos, Cliente, Líneas, Impuestos y Resumen.
- Las líneas parecen renglones: el campo es transparente y solo muestra su línea inferior.
- Desde 960 px, Impuestos y Resumen van lado a lado, con el mismo alto; en ventanas más estrechas, uno debajo del otro.
- El Total va en berenjena, sin recuadro, bajo una línea de tinta.
- El desplegable de Estado muestra delante la marca del estado elegido.

**Clientes, Catálogo y Perfil**
- Mismo título con su botón a la derecha, misma hoja y mismas tablas.
- Los formularios de alta y edición se abren en su propia hoja, encima de la lista.
- En Perfil, el botón de elegir archivo es igual que los demás botones secundarios.

### PDF

De arriba abajo, en A4 vertical:

1. **Logo** a la izquierda, en su caja actual de 150 × 60 pt. A la derecha, `Fecha:` y `Válido hasta:`.
2. **Título** «Presupuesto» en Newsreader y berenjena. Debajo, `Nº 2026-015`, sin que las letras de una línea toquen la otra.
3. **Emisor y Cliente** en dos columnas, con el nombre en Newsreader.
4. **Líneas**: cabecera sin fondo, con una línea de tinta debajo; filas separadas por líneas finas.
5. **Desglose** a la derecha: base, IVA, retención si se aplica, línea de tinta y Total en berenjena.
6. **Pie** con número de presupuesto y página, como hoy.

Sin logo, fecha y validez pasan a la izquierda y el título sube, sin dejar hueco.

## Reglas de diseño (tokens)

Son listas cerradas: no se usa ningún valor que no esté aquí. Medidas probadas el 29 y el 30/12/2026 sobre una copia de la app con datos ficticios.

### Color

| Token | Valor | Uso |
|---|---|---|
| `acento` | `#5A1E4B` | Los usos del principio 3 |
| `acento-oscuro` | `#431438` | Botón principal bajo el ratón |
| `acento-suave` | `#EFE3EC` | Fondo de los avisos informativos |
| `tinta` | `#2B1726` | Texto, importes y líneas fuertes |
| `tinta-suave` | `#6F5F6B` | Etiquetas, notas, cabeceras de tabla, «Borrar», desactivados, Borrador y Caducado |
| `renglon` | `#8E7C89` | Línea de los campos, borde de botones, opciones y casillas, subrayado de acciones |
| `filete` | `#D9CFD6` | Separadores, solo decorativos |
| `fondo` | `#F4F1F4` | Página y relleno de los campos |
| `hoja` | `#FFFFFF` | Hoja y texto sobre acento |
| `error` / `error-fondo` | `#B3261E` / `#FBEBEA` | Rechazado, errores y «Borrar» activo / fondo del aviso |
| `exito` / `exito-fondo` | `#1F6B45` / `#E7F3EC` | Aceptado y confirmaciones / fondo del aviso |

**Contraste medido** (mínimo exigido: 4,5 en texto y 3 en bordes de controles):

| Color | Sobre | Contraste |
|---|---|---|
| `tinta` | hoja / fondo / acento-suave | 16,8 / 15,0 / 13,5 |
| `tinta-suave` | hoja / fondo / acento-suave | 6,0 / 5,3 / 4,8 |
| `acento` | hoja / fondo / acento-suave | 12,2 / 10,9 / 9,8 |
| `hoja` | acento / acento-oscuro | 12,2 / 15,0 |
| `error` | hoja / fondo / error-fondo | 6,5 / 5,8 / 5,7 |
| `exito` | hoja / fondo / exito-fondo | 6,5 / 5,8 / 5,7 |
| `renglon` (borde) | hoja / fondo | 3,9 / 3,5 |

### Tipografía

- **Newsreader**, normal (400): marca, títulos, cifras de Inicio e importes calculados.
- **Instrument Sans**, normal (400) y media (500): todo lo demás, incluidos los importes que se escriben en un campo. Media solo en el botón principal y la sección actual.
- Las cifras tienen todas el mismo ancho, para que los importes se alineen en columna.
- **Reserva**: un texto con letras que falten en estas tipografías (por ejemplo, cirílico o griego) se muestra entero en Roboto. No puede perderse ninguna letra que hoy sí se vea.

| Token | App | Uso |
|---|---|---|
| `texto-xs` | 13 px | Etiquetas, notas, errores y cabeceras de tabla |
| `texto-s` | 15 px | Texto, campos, botones y estados |
| `texto-m` | 18 px | Importes de tablas y desglose |
| `texto-l` | 22 px | Marca, títulos de sección e índice de Inicio |
| `texto-xl` | 32 px | Título de pantalla y Total por debajo de 640 px |
| `texto-xxl` | 44 px | Título de pantalla y Total desde 640 px; cifras de Inicio siempre |

### Espacio, forma y tamaño

| Regla | Valor |
|---|---|
| Escala de espacio | 4 · 8 · 12 · 16 · 24 · 32 · 48 · 72 px |
| Ancho máximo del contenido | 1080 px, incluido el margen lateral |
| Margen lateral de página | 12 px; 24 px desde 640 px |
| Margen interior de la hoja | 32 px arriba y abajo; a los lados, 20 px, y 48 px desde 640 px |
| Entre campos, y entre campos y botones | 24 px |
| Ancho máximo del campo Cliente del presupuesto | 480 px |
| Alto mínimo de botones, campos y menú | 40 px |
| Alto mínimo de acciones de fila | 32 px |
| Alto de fila de tabla (una línea de texto) | 44 px |
| Esquinas | 2 px en botones, casillas y avisos; rectas en hoja y campos |
| Sombras, degradados y animaciones | Ninguno, salvo el cambio de color bajo el ratón |
| Alineación en filas | Todos los textos de una fila comparten línea base, también estado e importe |
| Cortes de ancho | 640 y 960 px, los actuales |

### Componentes y sus estados

| Componente | Reposo | Ratón encima | Otros |
|---|---|---|---|
| Botón principal | Fondo acento, texto blanco | Acento oscuro | Desactivado: fondo gris claro (`fondo`) y texto `tinta-suave`, sin transparencia |
| Botón secundario | Fondo hoja, borde `renglon` | Borde y texto acento | Desactivado: igual que el principal |
| Acción de fila | Texto subrayado con `renglon` | Acento; «Borrar», error | Con foco, igual que bajo el ratón |
| Campo y desplegable | Fondo `fondo`, línea inferior `renglon` | Sin cambio | Error: línea de 2 px en error y mensaje debajo |
| Campo de línea | Transparente, línea inferior `renglon` | Fondo `fondo` | Error: igual que el campo |
| Opción y casilla | 20 px, borde `renglon` | Sin cambio | Marcada: acento. Desactivada: borde `filete` y texto `tinta-suave` |
| Aviso | Fondo de su tipo y símbolo ✕, ✓ o ℹ, sin barra lateral | — | Los mismos textos y duración que hoy |

**Foco de teclado**: contorno de 2 px en acento, siempre visible, en todos los componentes.

### Estados del presupuesto

Misma forma para todos, sin caja ni relleno: marca de 12 px, espacio de 8 px y palabra en `texto-s`.

| Estado | Marca | Color |
|---|---|---|
| Borrador | Círculo de trazo discontinuo | `tinta-suave` |
| Enviado | Círculo con la mitad rellena | `acento` |
| Aceptado | Círculo relleno con ✓ | `exito` |
| Rechazado | Aspa | `error` |
| Caducado | Raya horizontal; palabra en cursiva | `tinta-suave` |

Las marcas se imprimen aunque el navegador no imprima fondos. La palabra es siempre el nombre accesible; la marca es decorativa.

### Medidas del PDF

| Elemento | Valor |
|---|---|
| Márgenes | 56 pt a los lados y abajo; 48 pt arriba |
| Título / número | 34 pt / 18 pt, con 6 pt entre ambos |
| Total | 28 pt; su etiqueta, 11 pt |
| Nombres de emisor y cliente | 13 pt |
| Importes y cantidades | 11,5 pt |
| Descripción y conceptos del desglose / datos de contacto y fechas | 10 pt / 9,5 pt |
| Encabezados pequeños / pie | 8,5 pt / 8 pt |
| Líneas | 0,75 pt en tinta (cabecera de tabla y total); 0,5 pt en `filete` (filas) |

## Casos límite

- **Nombre de cliente muy largo**: ocupa varias líneas; no invade la columna siguiente ni se corta.
- **Importe muy grande** (1.234.589,87 €): cabe en una línea en el listado, el Total y el PDF.
- **Cliente en cirílico o griego**: su nombre se lee completo en pantalla y en el PDF.
- **Logo ausente, muy ancho o muy alto**: el PDF sigue equilibrado; el logo ni se deforma ni se recorta.
- **40 líneas**: varias páginas, con cabecera repetida y sin separar el Total de su desglose.
- **Sin datos**: los mensajes de lista vacía y las invitaciones actuales se ven dentro de la hoja.
- **Cliente particular**: la retención desactivada se sigue leyendo bien.
- **Presupuesto caducado**: el aviso de validez vencida se ve junto al estado, como hoy.
- **Exportación en curso**: el avance y el aviso con «Cerrar» se ven en todas las pantallas.
- **Si no se cargan las tipografías**: la app sigue siendo usable con las de reserva; se considera un fallo que hay que corregir.

## Criterios de aceptación verificables (sí/no)

Se comprueban usando la app, sin leer código. **Todos deben dar «sí».** Salvo que se indique otra cosa, con una ventana de 1280 × 800 px útiles y zoom al 100 %.

### PDF

| Nº | Pregunta | Cómo se comprueba |
|---|---|---|
| CA-01 | ¿Tiene los mismos datos, cifras y nombre de archivo que antes? | Descarga el mismo presupuesto con la v1 y con la versión nueva, y compáralos |
| CA-02 | ¿Da 2.120,00 € el presupuesto de referencia? | Líneas de 1.500,00 € y 500,00 €, IVA 21 %, IRPF 15 %, cliente empresa |
| CA-03 | ¿Es el Total el texto de importe más grande, y está en berenjena? | Mira el PDF |
| CA-04 | ¿Está el logo sin ningún fondo ni banda de color de la app alrededor? | Mira la cabecera |
| CA-05 | ¿Se ve sin huecos cuando no hay logo? | Quita el logo en Perfil y descarga |
| CA-06 | ¿Cabe en una página un presupuesto con logo, retención y 10 líneas cortas? | Créalo y descárgalo |
| CA-07 | Con 40 líneas, ¿se repite la cabecera, se numeran las páginas y no hay nada cortado? | Créalo y descárgalo |
| CA-08 | ¿Se lee todo en blanco y negro? | Imprímelo en escala de grises |
| CA-09 | ¿Aparece completo un cliente llamado «Ольга Примерова»? | Crea el cliente y un presupuesto, y descarga el PDF |

### Aspecto de la app

| Nº | Pregunta | Cómo se comprueba |
|---|---|---|
| CA-10 | ¿Empiezan en la misma vertical la marca, el título y la hoja en las seis pantallas? | Inicio, listado, un presupuesto, Clientes, Catálogo y Perfil |
| CA-11 | ¿Llevan títulos e importes calculados la letra con remates, y botones y campos la letra sin ellos? | Recorre las seis pantallas |
| CA-12 | ¿No queda nada azul, ni sombras, ni tarjetas con borde? | Recorre las seis pantallas |
| CA-13 | ¿Aparece el rojo, con el ratón fuera, solo en Rechazado y en errores? | Mira el listado y un presupuesto |
| CA-14 | ¿Es el Total el importe más grande de la pantalla del presupuesto? | Abre un presupuesto |
| CA-15 | ¿Están Impuestos y Resumen lado a lado? ¿Y cambia el Total al cambiar el IVA? | Abre un presupuesto y cambia el IVA |
| CA-16 | ¿Se ven enteras al menos 12 filas del listado sin desplazar? | Con 15 presupuestos y nombres de hasta 30 letras |
| CA-17 | ¿Están número, fecha y total de cada fila en una sola línea? | Listado, con un importe de 1.234.589,87 € |
| CA-18 | ¿Tienen diseño propio los desplegables cerrados, opciones, casilla y botón de archivo? | Un presupuesto y Perfil |
| CA-19 | ¿Se ven los cinco estados con marca y palabra, iguales en Inicio y en el listado? | Con un presupuesto en cada estado |
| CA-20 | ¿Se distinguen los cinco estados sin color? | Imprime el listado en escala de grises |

### Uso y accesibilidad

| Nº | Pregunta | Cómo se comprueba |
|---|---|---|
| CA-21 | ¿Se llega con Tab a todo, en el orden en que se ve y con el foco siempre visible? | Recorre las seis pantallas con el teclado |
| CA-22 | A 375 px, ¿se usa todo sin desplazar la página entera en horizontal? | Modo de diseño adaptable del navegador; crea un presupuesto completo |
| CA-23 | A 375 px, ¿se ve entero el botón «Borrar» del listado al llegar a él con Tab? | Listado, solo con el teclado |
| CA-24 | Con zoom al 200 %, ¿no hay nada cortado ni solapado? | Seis pantallas |
| CA-25 | ¿Da cero avisos de contraste la revisión de accesibilidad del navegador? | F12 → Lighthouse → Accesibilidad, en las seis pantallas |

### Lo que no cambia

| Nº | Pregunta | Cómo se comprueba |
|---|---|---|
| CA-26 | ¿Se superan las guías de verificación de las specs 001, 002 y 003, salvo lo que este documento sustituye? | Repite sus `quickstart.md` |
| CA-27 | ¿Se restaura en la versión nueva una copia de seguridad hecha con la v1, con todos sus datos? | Perfil → Restaurar copia de seguridad |
| CA-28 | ¿Funciona todo igual, con las mismas letras, sin conexión a internet? | Desconecta la red, recarga la app y descarga un PDF |

### Impresión que causa

| Nº | Pregunta | Cómo se comprueba |
|---|---|---|
| CA-29 | ¿Eligen el PDF nuevo al menos 4 de 5 personas? | Enseña el PDF de la v1 y el nuevo como «A» y «B», alternando el orden, y pregunta: «¿Cuál te parece de un profesional con más oficio?» |

## Qué sustituye de las specs anteriores

| Tema | Hasta ahora (002) | Con Membrete |
|---|---|---|
| Tipografía | Solo Roboto (FR-016, FR-021) | Newsreader e Instrument Sans; Roboto queda como reserva |
| Paleta | 13 colores con azul principal (FR-016) | 13 colores con berenjena como acento |
| Espacio | 6 pasos, hasta 32 px (FR-016) | 8 pasos, hasta 72 px |
| Sombra | Una, en tarjetas (FR-016) | Ninguna |
| Estados | Cinco etiquetas con borde o relleno distinto (FR-012) | Marca y palabra, una sola familia |
| Total | 24 px sobre fondo propio (FR-017) | 44 px (32 px en estrecho), sin fondo |
| Título del PDF | «PRESUPUESTO», en mayúsculas | «Presupuesto». Es el único texto cuya escritura cambia |
| Disposición del PDF | Título y número a la derecha del logo | Título y número debajo del logo |

Todo lo demás de las specs 001, 002 y 003 sigue vigente.

## Fuera de alcance

**No se toca**: datos, cálculos, numeración, copias de seguridad, exportación, direcciones de las pantallas ni textos, salvo el título del PDF.

**No se incluye en este rediseño**:

- Modo oscuro, selector de temas o varias plantillas de PDF.
- Color elegido por el freelancer o tomado de su logo.
- Uso desde el móvil: el ordenador sigue siendo el único dispositivo garantizado.
- Cambiar las ventanas de confirmación o la lista abierta de los desplegables, que dibuja el navegador.
- Iconos de terceros, ilustraciones y animaciones.

**Problemas detectados que este rediseño no resuelve**, porque exigen funciones o contenidos nuevos. Se pueden proponer en otra spec:

- Importes en Inicio (por ejemplo, cuánto dinero está pendiente de respuesta).
- El total de presupuestos aparece dos veces en Inicio.
- Búsqueda, filtros y orden en el listado, y búsqueda de cliente en el desplegable.
- Total siempre a la vista mientras se editan las líneas.
- Aviso de «guardado» en la edición del presupuesto.
- Calendario para elegir la fecha.
- Logo del freelancer en la cabecera de la app.

## Supuestos y riesgos

- **Decisiones tomadas por defecto**, que se pueden cambiar antes de la spec: Enviado como único contador destacado; Impuestos y Resumen lado a lado; «Borrar» en tono suave, porque ya pide confirmación; título del PDF sin mayúsculas.
- **El PDF admite algo menos por página**: en la prueba cupieron 11 líneas, frente a las 12 de hoy. Con 40 líneas ocupa 3 páginas, igual que ahora.
- **El berenjena puede no combinar con todos los logos.** Se limita a texto, lejos del logo; no se ofrece cambiarlo.
- **CA-29 necesita a cinco personas.** Las pruebas con personas de la 002 no se hicieron; conviene decidir en la spec si esta es obligatoria.

## Notas para el plan (no pasan a la spec)

- La paleta, los tamaños y los espacios siguen definidos en un único sitio (`app/styles.css`) y repetidos en `app/js/pdf.js`.
- Tipografías: Newsreader Regular (corte 16pt), Instrument Sans Regular y Medium, en archivos TTF completos. Son de licencia SIL OFL 1.1, que obliga a incluir su texto al repartir la app.
- Se comprobó que pdfmake 0.2.23 genera el PDF con estas tipografías. No sustituye por sí solo las letras que faltan: la reserva en Roboto debe elegirse para cada texto.
- El servidor no declara hoy el tipo de archivo `.ttf`. El plan decide entre añadirlo o incrustar las fuentes como ya se hace con Roboto.
- Las marcas de estado se dibujan en el propio proyecto. Los símbolos ✕, ✓ y ℹ de los avisos no están en las tipografías nuevas: siguen con la de símbolos del sistema.
- `CLAUDE.md` fija «Tipografía única Roboto»: hay que actualizarlo al implementar, junto con `specs/README.md`.
