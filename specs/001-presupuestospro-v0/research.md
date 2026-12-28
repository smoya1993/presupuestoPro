# Research: PresupuestosPro v0

**Fase 0 del plan** · Fecha: 2026-12-10 (revisado el mismo día: backend y base de datos locales) · Spec: [spec.md](spec.md)

Cada decisión sigue el formato **Decisión / Por qué (en lenguaje de negocio) / Alternativas descartadas**. El criterio de desempate es siempre el principio I de la constitución: *ante dos soluciones válidas, la más simple*.

> **Cambio de enfoque (2026-12-10)**: a petición del responsable del producto, la app pasa de "web que funciona sola en el navegador" a **"pequeño programa que el freelancer arranca en su ordenador"**: un backend mínimo y una base de datos en un archivo, ambos en su PC. Se eligió esta opción frente a un servidor online porque un backend online compartido obligaría a añadir cuentas de usuario (excluidas por la spec). Las consecuencias para el negocio se resumen en el punto 1.

---

## 1. Arquitectura: backend y base de datos en el ordenador del freelancer

- **Decisión**: el freelancer arranca en su ordenador un pequeño servidor que:
  1. guarda los datos en una base de datos de **un solo archivo** (SQLite) dentro de la carpeta de la app, y
  2. sirve las pantallas, que se usan desde el navegador en `http://localhost:3210`.

  El servidor **solo acepta conexiones del propio ordenador**: nadie más de la red puede verlo.
- **Por qué**:
  - Cumple FR-021 mejor que antes: los datos están en un archivo del ordenador del freelancer, no dependen del navegador y nada sale a internet.
  - Sin cuentas ni contraseñas: solo hay un freelancer por ordenador.
  - Desaparecen dos riesgos del enfoque anterior: que Safari borre los datos tras 7 días sin uso y que borrar los datos de navegación los elimine.
  - Los datos se ven igual desde cualquier navegador de ese ordenador.
- **Consecuencias para el negocio** (hay que tenerlas claras):
  - **Ya no se "publica online"**: no hay un enlace que el freelancer abra y empiece a usar. Se distribuye como una carpeta comprimida que se descarga, se descomprime y se arranca (punto 13).
  - **El freelancer tiene que instalar Node.js** una vez (un instalador normal de "siguiente, siguiente"). Es la principal barrera para un usuario no técnico.
  - **El móvil queda fuera**: el servidor solo escucha en el propio ordenador. Abrirlo a la red de casa permitiría usar el móvil en la misma wifi, pero cualquiera conectado a esa wifi (por ejemplo, en un coworking o una cafetería) vería los presupuestos, porque no hay contraseña. Esto vuelve a coincidir con la spec ("Solo ordenador"), así que **se retira la discrepancia sobre el móvil** del plan anterior.
  - La app solo funciona mientras el programa está arrancado (si se cierra la ventana del servidor, la página deja de responder).
- **Alternativas descartadas**:
  - *Backend online*: exige cuentas, contraseñas, alojamiento y tratamiento de datos personales en un servidor (RGPD). Rechazada por el responsable.
  - *Sin backend, base de datos del navegador*: era el plan anterior; más simple, pero el responsable prefiere backend y base de datos propios.

## 2. Backend: Node.js 24 LTS sin dependencias externas

- **Decisión**: el servidor se escribe en JavaScript con **Node.js 24 LTS**, usando solo lo que trae Node: su servidor web integrado (`node:http`) y su base de datos integrada (`node:sqlite`). **Cero paquetes de npm** en el servidor y sin framework (sin Express).
- **Por qué**:
  - Mismo lenguaje en pantallas y servidor: **las reglas de cálculo y validación se escriben una sola vez** y las usan los dos (punto 4).
  - Sin paquetes externos no hay `npm install`, ni carpeta `node_modules`, ni actualizaciones de seguridad de terceros. El freelancer solo necesita Node.js.
  - La API tiene unas 15 rutas sencillas; un framework no ahorra trabajo a este tamaño.
- **Requisito**: Node.js **24 LTS o superior** (`node:sqlite` funciona sin opciones especiales desde la 22.13; se fija la 24 por ser la versión de soporte largo actual). **El equipo de desarrollo tiene Node.js 16, que ya no recibe soporte: hay que actualizarlo.** Antes de implementar, comprobar que `node:sqlite` no muestra avisos de "experimental" en la versión elegida; si molestan, se ocultan al arrancar.
- **Alternativas descartadas**:
  - *Express + better-sqlite3*: populares, pero better-sqlite3 se compila al instalar y suele fallar en ordenadores sin herramientas de desarrollo; justo el perfil del freelancer.
  - *Python (sqlite3 + http.server, también sin dependencias)*: igual de simple, pero obliga a usar dos lenguajes y a duplicar las reglas de cálculo.

## 3. Base de datos: SQLite en un archivo, 5 tablas

- **Decisión**: un archivo `datos/presupuestospro.db` con 5 tablas: `perfil` (una fila), `servicios`, `clientes`, `presupuestos` y `contadores`. En cada presupuesto, la copia del cliente y la lista de líneas se guardan como texto JSON dentro del propio presupuesto. Detalle en [data-model.md](data-model.md).
- **Por qué**:
  - SQLite es una base de datos real (fiable ante cortes, con transacciones) que no necesita instalarse ni administrarse: es un archivo.
  - Las líneas siempre se leen y se guardan junto con su presupuesto y nunca se consultan por separado. Guardarlas dentro del presupuesto evita una tabla extra y sus uniones. Lo mismo con la copia del cliente, que por definición no debe enlazarse con la agenda (FR-006).
  - El **contador de numeración** se actualiza en la misma transacción que crea el presupuesto: es imposible repetir un número (FR-014).
- **Alternativas descartadas**:
  - *Tabla `lineas` separada*: más "de libro", pero más código sin ninguna ventaja hoy.
  - *PostgreSQL o MySQL*: hay que instalarlos y administrarlos; desproporcionado para un usuario.
  - *Un archivo JSON a mano*: riesgo de corrupción si se corta la luz mientras se escribe.

## 4. Reglas de cálculo y validación compartidas

- **Decisión**: un único archivo `app/js/calculos.js` con los cálculos (importes, impuestos, totales, fechas, numeración, formato) y las validaciones (línea, cliente, servicio, logo, copia de seguridad). Lo cargan las pantallas (para respuesta inmediata) y el servidor (que es quien decide qué se guarda).
- **Por qué**: las reglas fiscales existen en un solo sitio. Si cambian, se cambian una vez. La pantalla da feedback al instante y el servidor garantiza que nada inválido llega a la base de datos.
- **Alternativas descartadas**: *validar solo en el servidor*: cada error tardaría en mostrarse y los totales no serían instantáneos (SC-003). *Duplicar reglas*: riesgo de que diverjan.

## 5. Cálculo de importes: todo en céntimos enteros

- **Decisión**: los importes se manejan en **céntimos enteros** (1.500,00 € = 150000) y las cantidades en **centésimas enteras** (2,5 horas = 250):
  - Importe de línea = redondear(cantidad × precio / 100).
  - Base = suma de importes de línea ya redondeados.
  - IVA = redondear(base × tipo / 100). Retención = redondear(base × porcentaje / 100) si aplica; si no, 0.
  - Total = base + IVA − retención. Redondeo: medio céntimo hacia arriba (todos los valores son ≥ 0).
- **Por qué**: los ordenadores cometen errores diminutos con decimales (0,1 + 0,2 = 0,30000000000000004). En céntimos enteros el resultado es **exacto al céntimo siempre** (SC-002).
- **Alternativas descartadas**: *librería de decimales*: dependencia innecesaria.

## 6. Formato de euros y fechas: formateador propio

- **Decisión**: función propia que produce `1.500,00 €` y `dd/mm/aaaa`.
- **Por qué**: el formateador estándar para "español de España" **no pone el punto de miles en números de 4 cifras** (`1500,00 €`). La spec exige `1.500,00 €` (FR-020).
- **Alternativas descartadas**: *formateador estándar*: incumple el formato justo en el rango del ejemplo.

## 7. Fechas: solo día, sin horas

- **Decisión**: fechas como texto `AAAA-MM-DD`; validez = +30 días naturales en calendario UTC.
- **Por qué**: evita que el cambio de hora mueva una fecha un día. 04/12/2026 + 30 = 03/01/2027 (US1-7).

## 8. PDF: pdfmake en el navegador

- **Decisión**: el PDF se sigue generando en la pantalla con **pdfmake**, cuyo archivo va incluido en `app/vendor/` (sin cargarlo de otras webs). Nombre: `Presupuesto-AAAA-NNN.pdf` (FR-019).
- **Por qué**: maqueta sola tablas y textos largos (SC-006), incluye tipografía con tildes, ñ y €, y descarga directa con nombre. Generarlo en el navegador evita meter en el servidor librerías de PDF más pesadas.
- **Alternativas descartadas**: *imprimir desde el navegador* (no controla el nombre del archivo: incumple FR-019); *jsPDF* (maquetación manual con coordenadas); *generar el PDF en el servidor* (añade dependencias de npm al servidor).

## 9. Logo: PNG o JPG, máximo 500 KB, guardado en la base de datos

- **Decisión**: solo PNG y JPG de **hasta 500 KB**, guardado como texto dentro del perfil, de modo que viaja con la copia de seguridad. En el PDF, caja máx. 150 × 60 pt.
- **Por qué**: la spec pide rechazar logos "demasiado pesados" sin fijar el límite. 500 KB cubre cualquier logo normal y mantiene ligeros los PDF y las copias de seguridad.

## 10. Pantallas: una sola página con 4 secciones, pensada para ordenador

- **Decisión**: una página con menú **Presupuestos · Clientes · Servicios · Mi perfil** (la copia de seguridad está en "Mi perfil"). La sección activa se refleja en la dirección (`#presupuestos`…) para que funcione "atrás". Diseño para pantallas de portátil en adelante, como dice la spec; con CSS sencillo que no se rompa en ventanas estrechas.
- **Por qué**: mínimo de pantallas que cubre la spec. El móvil queda fuera por el punto 1.

## 11. Guardado: automático en el presupuesto, con botón en los formularios

- **Decisión**: en el presupuesto, cada cambio válido se envía al servidor al salir del campo (no en cada tecla). En perfil, cliente y servicio hay botón **Guardar**. Si el servidor no responde, aviso visible: *"No se ha podido guardar. Comprueba que PresupuestosPro sigue abierto en tu ordenador."*
- **Por qué**: nadie pierde trabajo por olvidar un clic; y si se cerró la ventana del servidor, el freelancer lo sabe al momento.

## 12. Pruebas: página de comprobación + guía manual

- **Decisión**: `tests/comprobaciones.html` comprueba `calculos.js` en el navegador y muestra cada resultado en verde o rojo; el resto se verifica usando la app con [quickstart.md](quickstart.md).
- **Por qué**: cumple el principio IV sin instalar herramientas de pruebas. Como `calculos.js` es el mismo archivo que usa el servidor, probarlo una vez cubre los dos lados.
- **Alternativas descartadas**: *Jest/Vitest/Playwright*: decenas de dependencias; desproporcionado para v0.

## 13. Distribución y arranque

- **Decisión**:
  - Se entrega una **carpeta comprimida (.zip)** con la app, el servidor y dos lanzadores: `Iniciar PresupuestosPro.bat` (Windows) e `Iniciar PresupuestosPro.command` (Mac).
  - Al hacer doble clic en el lanzador: arranca el servidor, crea la base de datos si no existe y abre el navegador en `http://localhost:3210`. Si falta Node.js, el lanzador lo dice con un mensaje claro y el enlace de descarga.
  - El zip se puede colgar donde se quiera (web, Google Drive, GitHub Releases) para que los freelancers lo descarguen.
- **Por qué**: es la forma más simple de que alguien no técnico lo arranque sin escribir comandos.
- **Alternativas descartadas**:
  - *Ejecutable único que incluya Node.js*: evitaría instalar Node, pero requiere herramientas de empaquetado y firma por sistema operativo. Se propone para una versión posterior si la instalación de Node resulta una barrera (no se construye ahora, principio III).
  - *Instalador formal (.msi/.pkg)*: mucho más trabajo para v0.
- **Puerto**: 3210, poco usado. Si está ocupado, el servidor avisa en vez de fallar en silencio.

## 14. Copia de seguridad: mismo archivo JSON que antes

- **Decisión**: la copia sigue siendo un archivo JSON con todos los datos ([contracts/copia-de-seguridad.md](contracts/copia-de-seguridad.md)). El servidor la genera leyendo la base de datos y la restaura **en una sola transacción**: o se restaura todo o no cambia nada.
- **Por qué**: cumple FR-022 tal cual. Es legible, ocupa poco y sirve para pasar los datos a otro ordenador. La transacción garantiza que un archivo erróneo nunca deja la base de datos a medias.
- **Alternativas descartadas**: *copiar el archivo `.db`*: funciona, pero no es lo que pide la spec (descargar y restaurar desde la app) y no permite validar el contenido antes de sustituir.

---

## Resumen de piezas

| Pieza | Uso | Motivo |
|---|---|---|
| Node.js 24 LTS (lo instala el freelancer) | Ejecutar el servidor y la base de datos | Punto 2 |
| SQLite (incluido en Node.js) | Base de datos en un archivo | Punto 3 |
| pdfmake (copiado en `app/vendor/`) | Generar el PDF | Punto 8 |

Ningún paquete de npm, ningún servicio externo, ninguna herramienta de compilación.
