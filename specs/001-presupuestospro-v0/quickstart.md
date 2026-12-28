# Quickstart: probar y distribuir PresupuestosPro v0

Guía para comprobar, **usando la app y sin leer código** (principio IV), que la v0 cumple la spec. Detalle de pantallas, API, PDF y copia en [contracts/](contracts/); reglas de cálculo en [data-model.md](data-model.md).

## Requisitos

- **Node.js 24 LTS o superior** instalado (nodejs.org → descargar la versión LTS → instalar con las opciones por defecto). Para comprobarlo: en una terminal, `node --version` debe mostrar `v24` o mayor.
- Un navegador actual (Chrome, Edge, Firefox o Safari) en el ordenador.

## 1. Arrancar la app

1. Doble clic en `Iniciar PresupuestosPro.bat` (Windows) o `Iniciar PresupuestosPro.command` (Mac).
2. **Esperado**: se abre una ventana del servidor con el mensaje "PresupuestosPro está en marcha en http://localhost:3210. No cierres esta ventana mientras lo uses." y el navegador se abre solo en la sección **Presupuestos**.
3. La primera vez se crea el archivo `datos/presupuestospro.db`.
4. Comprobaciones de arranque:
   - Sin Node.js instalado (o con una versión antigua) → el lanzador muestra un mensaje claro con el enlace de descarga.
   - Lanzar la app dos veces → la segunda avisa de que ya está en marcha (o de que el puerto 3210 está ocupado), sin fallar en silencio.
   - Desde otro dispositivo de la misma red, abrir `http://<IP del ordenador>:3210` → **no** conecta (solo es accesible desde el propio ordenador).
   - Abrir `http://127.0.0.1:3210` en lugar de `localhost` → la app funciona igual.

## 2. Comprobar los cálculos automáticamente (SC-002)

- Doble clic en `tests/comprobaciones.html`.
- **Esperado**: todas las comprobaciones en verde, incluidos los 5 totales del ejemplo (2.120,00 €, 2.280,00 €, 2.420,00 €, 1.900,00 €, 1.700,00 €), el redondeo de 33,33 € (IVA 7,00 €), la validez 04/12/2026 → 03/01/2027, la numeración (2026-002 tras 2026-001; 2027-001 al cambiar de año) y el formato `1.500,00 €`.

## 3. Preparar datos (US4, US5, US6)

1. **Mi perfil**: nombre, NIF, un logo PNG, retención habitual 15 %. Guardar. Recargar la página → todo sigue ahí.
2. Subir un logo de más de 500 KB o un PDF como logo → se rechaza con aviso.
3. **Servicios**: "Diseño de página web" 1500 y "Sesión de fotos de producto" 500.
4. **Clientes**: "Estudio Norte SL", Empresa/autónomo, NIF B12345678. Intentar crear otro empresa sin NIF → no se guarda y avisa. Crear "Laura Gómez", Particular, solo con nombre → se guarda.

## 4. Presupuesto de referencia (US1, SC-001, SC-003)

Cronometrar desde "Nuevo presupuesto" hasta tener el PDF: **menos de 5 minutos**.

1. Nuevo presupuesto → cliente Estudio Norte SL → número **2026-001** (año actual), validez = emisión + 30 días.
2. Añadir del catálogo los dos servicios.
3. **Esperado** sin pulsar ningún botón de calcular: base 2.000,00 €, IVA (21 %) 420,00 €, retención (15 %) −300,00 €, **total 2.120,00 €**.
4. Retención 7 % → **2.280,00 €**. Desactivar retención → **2.420,00 €**. Volver a 15 % y IVA 10 % → **1.900,00 €**. IVA 0 % → **1.700,00 €**.
5. Cambiar la fecha de emisión a 04/12/2026 → validez **03/01/2027**; el número no cambia.
6. Editar la cantidad de una línea a 2,5 → totales al instante. Probar cantidad 0, negativa o vacía, precio negativo y descripción vacía → no se aceptan y se explica.

## 5. Cliente particular (US2, SC-004, SC-009)

1. En el mismo presupuesto (IVA 21 %, retención 15 %, total 2.120,00 €), cambiar a Laura Gómez.
2. **Esperado**: total **2.420,00 €**, controles de retención desactivados y aviso "A los clientes particulares no se les aplica retención de IRPF".
3. Volver a Estudio Norte SL → la retención reaparece como estaba.

## 6. PDF (US3, SC-006)

1. Descargar PDF → archivo `Presupuesto-2026-001.pdf`. Abrirlo: logo, datos del freelancer y del cliente, número, fechas, tabla, desglose, todo en formato español; título "Presupuesto"; nada cortado ni solapado.
2. Con cliente particular → el PDF no tiene fila de retención.
3. Presupuesto nuevo sin líneas → no descarga; aviso "Añade al menos una línea…".
4. Quitar el logo del perfil → el PDF sale bien, sin logo.
5. Borrar el NIF del perfil → no descarga y dice qué falta. Volver a ponerlo.
6. Añadir una línea con una descripción muy larga (3-4 frases) → en el PDF pasa de línea sin cortarse.

## 7. Listado, numeración y copias de datos (US5-3, US6-3, US7, SC-005, SC-007, SC-008)

1. Crear dos presupuestos más (2026-002, 2026-003). Listado ordenado del más reciente al más antiguo, con número, cliente, fecha y total.
2. Borrar 2026-003 (cancelar primero: no cambia nada; luego aceptar). Crear otro → **2026-004**.
3. Cambiar el precio de "Diseño de página web" en el catálogo y la dirección de Estudio Norte SL; borrar a Laura Gómez → los presupuestos existentes y sus PDF no cambian.
4. Reabrir 2026-001, cambiar una línea, descargar → el PDF refleja el cambio y sigue siendo 2026-001.
5. Cerrar el navegador **y la ventana del servidor**, apagar el ordenador si se quiere, volver a arrancar con el lanzador → todo sigue ahí.
6. Abrir `http://localhost:3210` en otro navegador del mismo ordenador → se ven los mismos datos.
7. Con la app abierta, cerrar la ventana del servidor y editar una línea → aviso "No se ha podido guardar. Comprueba que PresupuestosPro sigue abierto en tu ordenador."

## 8. Copia de seguridad (FR-022, SC-010)

1. Mi perfil → **Descargar copia de seguridad** → archivo `PresupuestosPro-copia-AAAA-MM-DD.json`.
2. Cerrar la app y **borrar (o mover a otra carpeta) el archivo `datos/presupuestospro.db`**. Volver a arrancar → la app aparece vacía. (Equivale a estrenar ordenador.)
3. **Restaurar copia de seguridad** con ese archivo → confirmar.
4. **Esperado**: mismo perfil (con logo), catálogo, agenda y presupuestos. El siguiente presupuesto es **2026-005**.
5. Intentar restaurar un archivo cualquiera (p. ej. una foto o un .txt) → se rechaza y los datos no cambian. Restaurar una copia válida y pulsar Cancelar → nada cambia.

> Nota para la spec: US7-6 y SC-010 hablan de "borrar los datos del navegador". Con la base de datos local el paso equivalente es el 2 de este apartado.

## 9. Preparar el paquete para los freelancers

1. Comprimir en un `.zip` la carpeta del producto con: `app/`, `servidor/`, los dos lanzadores y `LEEME.txt` (instrucciones de instalación en 5 pasos). **Sin** la carpeta `datos/` (cada freelancer crea la suya) ni `specs/`, `tests/`, `.specify/` o `.claude/`.
2. Descomprimir el zip en otro ordenador (o en otra carpeta), seguir el `LEEME.txt` como lo haría un freelancer y repetir los apartados 1, 4 y 6.
3. Colgar el zip donde se quiera compartir (web, Google Drive, GitHub Releases).
4. **Actualizar a una versión nueva**: el freelancer descarga la copia de seguridad, sustituye las carpetas `app/` y `servidor/` y conserva `datos/`.
