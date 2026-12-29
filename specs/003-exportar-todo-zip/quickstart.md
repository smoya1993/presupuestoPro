# Quickstart: verificar la exportación en .zip

Guía para comprobar la spec 003 **usando la aplicación**, sin leer código (principio IV). Arranque como en la [quickstart de la 001](../001-presupuestospro-v0/quickstart.md), apartado 1: `node servidor/servidor.js` y http://localhost:3210.

## 0. Antes de empezar

> **Importante**: los apartados 4, 5 y 6 restauran datos de prueba, que **sustituyen todos tus datos**.

1. En Perfil, pulsa **Descargar copia de seguridad** y guarda el archivo como `mis-datos.json`.
2. Al acabar toda la guía, restaura `mis-datos.json`.

## 1. Comprobaciones automáticas

Doble clic en `tests/comprobaciones.html`: todo en verde, incluidos los bloques nuevos de nombres de archivo, avisos y .zip ([data-model.md](data-model.md)).

## 2. Exportar (US1, SC-001, SC-002, SC-008)

**Preparación**: perfil con nombre, NIF y logo, y exactamente 3 presupuestos con líneas. Uno es el ejemplo de control: cliente empresa "Estudio García", una línea de 3.400,00 €, IVA 21 %, IRPF 15 %.

| Paso | Resultado esperado |
|---|---|
| Mira el listado | **Exportar todo (.zip)** junto a **Nuevo presupuesto**, que sigue siendo el destacado |
| Anota números, estados, fechas y totales, y pulsa el botón | Se descarga un solo archivo, `presupuestospro-copia-` + fecha de hoy + `.zip`, y aparece "Copia descargada", que se va sola |
| Descomprímelo con doble clic | 3 PDF llamados "número - cliente" y 1 archivo `.json`. Nada más |
| Abre el PDF del ejemplo de control y el que descarga la app con **Descargar PDF** | Iguales; total **3.604,00 €** |
| Compara los otros 2 de la misma forma | Iguales |
| Mira el nombre del PDF suelto | Sigue siendo `Presupuesto-2026-….pdf` |
| Vuelve al listado | Mismos números, estados, fechas y totales |
| Pon estados distintos, con uno caducado, y exporta | Están los PDF de todos |

## 3. Nombres difíciles (SC-006)

| Paso | Resultado esperado |
|---|---|
| Crea un cliente "Diseño/Web S.L." y otro "...", con un presupuesto con líneas cada uno, y exporta | Un PDF acaba en `- Diseño-Web S.L.pdf` y el otro se llama solo con su número |
| Abre todos los PDF | Se abren; dentro, el cliente aparece como "Diseño/Web S.L." |
| Repite la descompresión en un **Mac** | Se abre con doble clic y las tildes y eñes se ven bien |

## 4. Avisos (US2, SC-003, SC-004)

| Paso | Resultado esperado |
|---|---|
| Deja un presupuesto sin líneas y exporta | El aviso nombra ese número. Los PDF más los números del aviso suman el total del listado |
| Cambia de pantalla y guarda el perfil | El aviso sigue ahí, también con "Perfil guardado" a la vista |
| Pulsa **Cerrar** | Desaparece |
| Borra el NIF del perfil, guarda y exporta | "Falta tu NIF en Mi perfil"; no se descarga nada |
| Borra todos los presupuestos y exporta, aún sin NIF | Solo "No hay presupuestos que exportar"; no se descarga nada |
| Restaura `datos-prueba/copia-logo-danado.json` y exporta | "No se ha podido exportar. Inténtalo de nuevo."; no se descarga nada y el botón vuelve a estar activo |
| Quita el logo, guarda y exporta | Ahora sí se descarga |
| Cierra la ventana del servidor y pulsa el botón | Solo el aviso de conexión de siempre; no se descarga nada. Vuelve a arrancar el servidor |

## 5. Recuperar los datos (US3, SC-005)

1. Con un presupuesto sin líneas entre varios, exporta y descomprime el .zip.
2. Borra dos presupuestos, uno de ellos el que no tiene líneas, y cambia el nombre del perfil.
3. En Perfil, restaura el `.json` del .zip.
4. Vuelven los dos presupuestos y están como antes el perfil, el logo, el catálogo, los clientes y los estados.

## 6. Muchos presupuestos y segundo plano (SC-007)

| Paso | Resultado esperado |
|---|---|
| Restaura `datos-prueba/copia-50.json` y exporta | El avance aparece en menos de 1 segundo y cambia hasta el final; el botón está desactivado |
| Repite y, nada más pulsar, ve a Clientes y crea uno | El avance sigue a la vista, puedes escribir con normalidad y el .zip se descarga al terminar con 50 PDF |
| Repite y, mientras exporta, vuelve al listado | El botón sigue desactivado hasta que termina |
| Repite y, mientras exporta, cambia el nombre del perfil y borra el último presupuesto | El .zip lleva los 50 PDF y los datos de antes del cambio |
| Repite y recarga la página a mitad | No se descarga nada y el botón está activo |
| Repite y cambia a otra pestaña del navegador | El .zip se descarga igualmente |
| Restaura `datos-prueba/copia-200.json` y exporta | Termina; el .zip tiene 200 PDF y el `.json` |

## 7. Aspecto y regresión

| Paso | Resultado esperado |
|---|---|
| Pon la ventana a 375 px de ancho y repite una exportación con un presupuesto sin líneas | Botones y avisos completos, sin desplazamiento horizontal |
| Llega con Tab al botón de exportar y a **Cerrar**, y púlsalos con el teclado | Funcionan y el foco se ve siempre |
| Con el servidor en marcha, desconecta internet y exporta | Funciona igual (FR-016) |
| En Perfil, descarga una copia y restáurala | Como siempre, con los mismos textos |
