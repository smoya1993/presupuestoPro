# Implementation Plan: PresupuestosPro v0

**Branch**: `001-presupuestospro-v0` | **Date**: 2026-12-10 (revisado: backend y base de datos locales) | **Spec**: [spec.md](spec.md)

**Input**: Feature specification from `/specs/001-presupuestospro-v0/spec.md`

## Summary

Herramienta para que un freelancer español cree presupuestos con su marca, IVA e IRPF bien calculados, y los descargue en PDF en menos de 5 minutos.

**Enfoque técnico**, en una frase: **un pequeño programa que el freelancer arranca en su ordenador**. Un servidor mínimo en Node.js guarda los datos en una base de datos SQLite de un solo archivo y sirve las pantallas, que se usan desde el navegador en `http://localhost:3210`. Sin nube, sin cuentas, y nada sale del ordenador.

### Decisiones clave en lenguaje de negocio

1. **Backend y base de datos en el ordenador del freelancer, no en internet.** Un backend online compartido obligaría a crear cuentas y contraseñas y a custodiar datos de clientes en un servidor (RGPD). En local, cada freelancer tiene sus datos en un archivo de su ordenador y no hace falta identificarse.
2. **Lo que se gana frente a guardar en el navegador**: los datos ya no se pierden si se borran los datos de navegación ni por la limpieza automática de Safari; se ven desde cualquier navegador del ordenador; y la base de datos es robusta ante cortes de luz.
3. **Lo que se pierde (hay que asumirlo)**:
   - **No hay "publicar online y listo"**: se reparte un .zip que se descarga, se descomprime y se arranca con doble clic.
   - **El freelancer tiene que instalar Node.js** una vez. Es la mayor barrera para un usuario no técnico; si resulta serlo, la siguiente versión puede empaquetarlo todo en un único ejecutable.
   - **Sin móvil**: abrir el servidor a la wifi expondría los presupuestos a cualquiera de esa red, porque no hay contraseña. Esto coincide con lo que ya dice la spec ("Solo ordenador"), así que **desaparece la discrepancia del plan anterior**.
   - La ventana del servidor debe estar abierta mientras se usa la app; si se cierra, la pantalla lo avisa.
4. **Cero paquetes externos en el servidor**: Node.js ya trae servidor web y SQLite. No hay que ejecutar `npm install` ni mantener actualizaciones de terceros. **Requisito: Node.js 24 LTS. El equipo de desarrollo tiene Node.js 16 (sin soporte) y hay que actualizarlo antes de implementar.**
5. **Las reglas fiscales se escriben una sola vez** (`calculos.js`) y las usan la pantalla (totales al instante) y el servidor (no guarda nada incorrecto).
6. **Importes en céntimos enteros** para que el total cuadre siempre al céntimo, y **formato `1.500,00 €` propio** porque el estándar del navegador no pone el punto de miles en 4 cifras.
7. **El PDF se sigue generando en el navegador con pdfmake**, incluido en el proyecto. Sale con nombre `Presupuesto-2026-001.pdf` y sin textos cortados.
8. **El presupuesto se guarda solo**, sin botón "Guardar".
9. **La copia de seguridad no cambia para el usuario**: un archivo JSON que se descarga y se restaura. El servidor la restaura de una vez (todo o nada).

Detalle y alternativas descartadas: [research.md](research.md).

## Technical Context

**Language/Version**: JavaScript (ES2022). Servidor en Node.js 24 LTS; pantallas en HTML5, CSS3 y JavaScript del navegador (scripts clásicos)

**Primary Dependencies**: servidor: solo módulos integrados de Node (`node:http`, `node:sqlite`, `node:fs`, `node:path`), **ningún paquete npm**. Navegador: pdfmake (copiado en `app/vendor/`)

**Storage**: SQLite en el archivo `datos/presupuestospro.db`, 5 tablas ([data-model.md](data-model.md))

**Testing**: `tests/comprobaciones.html` comprueba en el navegador el archivo de reglas compartido (`calculos.js`); el resto, con la verificación guiada de [quickstart.md](quickstart.md)

**Target Platform**: ordenador Windows o macOS con Node.js 24+; navegadores actuales de escritorio. El servidor escucha solo en `127.0.0.1:3210`

**Project Type**: aplicación web local (servidor local + pantallas web de una sola página)

**Performance Goals**: totales recalculados al instante (< 100 ms) en pantalla; guardado < 200 ms; PDF en < 3 s; arranque < 3 s

**Constraints**: nada sale a internet (FR-021); sin cuentas; servidor inaccesible desde otros equipos; solo acepta peticiones con `Host` local y cuerpo JSON; textos en español de España; formato `1.234,56 €`; logo ≤ 500 KB

**Scale/Scope**: 1 freelancer por ordenador; hasta unos miles de presupuestos; 5 pantallas; ~15 rutas de API

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

| Principio | Evaluación | Estado |
|---|---|---|
| **I. Simplicidad ante todo** | El backend y la base de datos añaden complejidad frente a "solo navegador": es una **decisión explícita del responsable del producto**, justificada en Complexity Tracking. Dentro de esa decisión se elige lo mínimo: sin framework, sin paquetes npm, SQLite en un archivo, líneas dentro del presupuesto, reglas en un solo archivo compartido | ✅ Cumple (excepción justificada) |
| **II. Español de España y euro** | Textos, errores de la API y PDF en español; formateador propio `1.500,00 €`; fechas `dd/mm/aaaa` | ✅ Cumple |
| **III. Cero alcance fantasma** | Solo lo de la spec. Ideas surgidas (ejecutable único sin instalar Node, recordatorio de copia, acceso desde el móvil) se proponen y no se construyen. El backend no añade ninguna función visible | ✅ Cumple |
| **IV. Verificable por persona no técnica** | Arranque con doble clic, cálculos comprobables en una página verde/rojo y guía completa en [quickstart.md](quickstart.md) | ✅ Cumple |
| **V. Respeto por los datos** | Datos solo en el ordenador del freelancer; servidor inaccesible desde la red; sin claves ni secretos (no hay servicios externos); solo los campos de la spec | ✅ Cumple |

**Resultado del gate**: superado.

### Re-evaluación tras el diseño (Fase 1)

Revisados [data-model.md](data-model.md), [contracts/](contracts/) y [quickstart.md](quickstart.md):

- Ninguna pantalla, campo ni función fuera de la spec. La API es interna: solo la usan las pantallas.
- Cada escenario de aceptación y criterio de éxito tiene un paso de verificación en el quickstart.
- **Ajuste recomendado en la spec (redacción, no alcance)**: US7-6 y SC-010 dicen "borrar los datos del navegador". Con base de datos local, el paso equivalente es "borrar el archivo de datos". La spec también dice "datos de ese ordenador y navegador": ahora son solo "de ese ordenador". Se recomienda actualizarla con `/speckit-specify` o a mano.
- **Resultado**: ✅ superado.

## Project Structure

### Documentation (this feature)

```text
specs/001-presupuestospro-v0/
├── spec.md
├── plan.md              # Este archivo
├── research.md          # Fase 0: decisiones y alternativas
├── data-model.md        # Fase 1: tablas, validaciones y cálculos
├── quickstart.md        # Fase 1: verificación y empaquetado
├── contracts/
│   ├── api.md                 # Rutas del servidor local
│   ├── pantallas.md           # Qué hace cada pantalla
│   ├── pdf.md                 # Contenido y formato del PDF
│   └── copia-de-seguridad.md  # Formato del archivo de copia
└── tasks.md             # Fase 2 (/speckit-tasks; no lo crea este comando)
```

### Source Code (repository root)

```text
app/                              # Pantallas (las sirve el servidor)
├── index.html                    # Página única: menú y contenedor de pantallas
├── styles.css
├── js/
│   ├── calculos.js               # Reglas compartidas: céntimos, impuestos, totales, numeración,
│   │                             #   fechas, formato y validaciones. Lo usan navegador y servidor
│   ├── api.js                    # Llamadas al servidor y aviso si no responde
│   ├── pdf.js                    # Construye el PDF con pdfmake
│   └── app.js                    # Navegación y pantallas
└── vendor/
    ├── pdfmake.min.js
    ├── vfs_fonts.js
    └── LEEME.md                  # Versión de pdfmake y origen

servidor/
├── servidor.js                   # Arranque, archivos de app/ y rutas /api (solo 127.0.0.1:3210)
└── basedatos.js                  # Tablas SQLite, lecturas/escrituras, numeración y copia de seguridad

datos/                            # Se crea en el primer arranque; NO se versiona ni se reparte
└── presupuestospro.db

Iniciar PresupuestosPro.bat       # Lanzador Windows: comprueba Node, arranca y abre el navegador
Iniciar PresupuestosPro.command   # Lanzador macOS: ídem
LEEME.txt                         # Instalación para el freelancer en 5 pasos

tests/
└── comprobaciones.html           # Abre en el navegador y comprueba calculos.js
```

**Structure Decision**: un solo proyecto con dos partes pequeñas, `app/` (pantallas) y `servidor/` (API y base de datos), que comparten `app/js/calculos.js` (el servidor lo carga desde ahí). Dos archivos de servidor bastan: uno habla con el navegador y otro con la base de datos. Separar más (controladores, servicios, repositorios) sería complejidad "por si acaso" para ~15 rutas. `datos/` se añade al `.gitignore` y nunca entra en el zip de distribución.

## Complexity Tracking

| Excepción a la simplicidad | Por qué se necesita | Alternativa más simple descartada porque |
|---|---|---|
| Backend local + base de datos SQLite | Requisito recogido en spec.md (Assumptions): datos independientes del navegador, robustos y visibles desde cualquier navegador del ordenador | *Solo navegador (localStorage/IndexedDB)*: más simple y publicable online, pero el responsable lo ha descartado explícitamente |
| Requisito de instalar Node.js | Necesario para ejecutar el backend sin compilar nada | *Ejecutable único con Node incluido*: evita la instalación pero exige empaquetado y firma por sistema; se pospone |
| pdfmake (dependencia del navegador) | PDF con nombre de archivo (FR-019) y maquetación fiable (SC-006) | *Imprimir desde el navegador*: no controla el nombre del archivo y el resultado varía |
