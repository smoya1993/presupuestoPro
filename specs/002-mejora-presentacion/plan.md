# Implementation Plan: Mejora de la presentación (rediseño Membrete)

**Branch**: `002-mejora-presentacion` | **Date**: 2026-12-30 | **Spec**: [spec.md](spec.md)

**Input**: Feature specification from `/specs/002-mejora-presentacion/spec.md`

**Nota**: sustituye al plan del 2026-12-23, ya implementado y publicado en la v1. Se puede consultar en git: `git show 5d84523:specs/002-mejora-presentacion/plan.md`.

## Summary

Cambiar el aspecto de toda la app y del PDF para que el presupuesto parezca la carta de un estudio: hoja continua, dos tipografías, un acento berenjena y el Total como importe dominante. Inicio, la navegación, los estados y las copias ya funcionan y conservan su comportamiento.

**Enfoque técnico**: se reescriben los estilos y la presentación del PDF, y se retoca en `app.js` la estructura de las pantallas, sin tocar su lógica. Se añade un archivo con las dos tipografías. **El servidor, los datos, la API y las reglas de cálculo no cambian.**

### Decisiones clave en lenguaje de negocio

1. **Las letras nuevas viajan dentro de la app**, igual que Roboto hoy. Funcionan sin internet y no hay que tocar el servidor ([research §2](research.md)).
2. **Ninguna letra se pierde.** A Instrument Sans le faltan el cirílico, el griego y signos corrientes como el `²` de «30 m²». En el PDF, las palabras que los llevan se escriben en Roboto; en pantalla lo resuelve el navegador ([research §4](research.md)).
3. **Una sola lista de valores**, en `app/styles.css`. El PDF no puede leerla, así que repite los suyos en un bloque marcado ([research §3](research.md)).
4. **Las marcas de estado las dibuja la propia app** y se imprimen aunque el navegador no imprima fondos ([research §5](research.md)).
5. **App y PDF se entregan juntos**, como pide la spec: no se publica una mitad con cada aspecto.

## Technical Context

**Language/Version**: sin cambios (JavaScript ES2022; Node.js 24 LTS; HTML5, CSS3 y scripts clásicos)

**Primary Dependencies**: ningún paquete nuevo. pdfmake 0.2.23 y Roboto siguen en `app/vendor/`. Se añaden dos tipografías de licencia SIL OFL 1.1: Newsreader Regular (corte 16pt) e Instrument Sans Regular y Medium

**Storage**: sin cambios ([data-model.md](data-model.md))

**Testing**: `tests/comprobaciones.html`, con casos nuevos para la reserva tipográfica; el resto, con la verificación guiada de [quickstart.md](quickstart.md)

**Target Platform**: sin cambios (ordenador, navegadores de escritorio actuales). Se comprueba también a 375 px y con ampliación del 200 %

**Project Type**: aplicación web local

**Performance Goals**: Inicio en menos de 1 s con unos miles de presupuestos (SC-012)

**Constraints**: nada sale a internet; contraste AA; estados y avisos distinguibles sin color; ningún texto cambia, salvo el título del PDF

**Scale/Scope**: 6 pantallas y el PDF; 0 cambios de datos, API o servidor; unos 390 KB más de tipografías

No queda ningún NEEDS CLARIFICATION.

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

| Principio | Evaluación | Estado |
|---|---|---|
| **I. Simplicidad ante todo** | Sin paquetes, compilación ni cambios de servidor. Se reutiliza el mecanismo con el que ya se carga Roboto. Una excepción justificada abajo | ✅ Cumple |
| **II. Español de España y euro** | Mismos textos y formatos; solo cambia "PRESUPUESTO" por "Presupuesto" en el PDF | ✅ Cumple |
| **III. Cero alcance fantasma** | Solo lo que pide la spec. Fuera: modo oscuro, temas, filtros, importes en Inicio y total siempre a la vista | ✅ Cumple |
| **IV. Verificable por persona no técnica** | Los 25 criterios de éxito tienen su paso en [quickstart.md](quickstart.md) | ✅ Cumple |
| **V. Respeto por los datos** | No se pide ni se guarda ningún dato nuevo; sin secretos | ✅ Cumple |

**Resultado del gate**: superado.

### Re-evaluación tras el diseño (Fase 1)

- Los contratos no añaden datos, rutas ni textos nuevos.
- Los valores de los contratos coinciden con las listas cerradas de la spec.
- **Resultado**: ✅ superado.

## Project Structure

### Documentation (this feature)

```text
specs/002-mejora-presentacion/
├── spec.md
├── plan.md                    # Este archivo
├── research.md                # Fase 0: decisiones, pruebas y alternativas
├── data-model.md              # Sin cambios de datos; se conserva el de la v1
├── quickstart.md              # Verificación guiada
├── contracts/
│   ├── sistema-visual.md      # Reescrito: variables, componentes y cortes de ancho
│   ├── pdf.md                 # Reescrito: presentación del PDF
│   ├── pantallas.md           # Actualizado: estructura de cada pantalla
│   ├── api.md                 # Sin cambios
│   └── copia-de-seguridad.md  # Sin cambios
├── checklists/
└── tasks.md                   # Fase 2 (/speckit-tasks; no lo crea este comando)
```

### Source Code (repository root)

```text
app/
├── index.html               # + <script src="vendor/fuentes.js">, después de vfs_fonts.js
├── styles.css               # Reescrito con los valores de Membrete
├── js/
│   ├── app.js               # Hoja y bloques, cabecera de pantalla, índice de Inicio, marca en el
│   │                        #   desplegable de Estado, botón de logo, carga de las tres tipografías
│   └── pdf.js               # Bloque DISENO y presentación nuevos; reserva en Roboto por palabras
└── vendor/
    ├── fuentes.js           # NUEVO: Newsreader e Instrument Sans incrustadas
    ├── OFL-Newsreader.txt   # NUEVO: licencia, obligatoria al repartir la fuente
    ├── OFL-InstrumentSans.txt  # NUEVO: licencia
    └── LEEME.md             # + origen, versión, licencia y huella de las tipografías

tests/
└── comprobaciones.html      # + casos de la reserva tipográfica

CLAUDE.md                    # «Tipografía única Roboto» → las tipografías nuevas
specs/README.md              # Estado de la 002 y defecto conocido, al terminar
```

**No cambian**: `servidor/`, `app/js/calculos.js`, `app/js/api.js`, `app/js/zip.js`, `pdfmake.min.js` ni `vfs_fonts.js`.

**Structure Decision**: se conserva la estructura actual. Los únicos archivos nuevos son las tipografías y sus licencias, dentro de la carpeta que ya existe para material de terceros.

## Orden de trabajo recomendado

1. **Antes de tocar nada**: guardar de la v1 una copia de seguridad y el PDF de referencia (quickstart §0). Sin ellos no se pueden comprobar SC-007 ni SC-008.
2. **Base común**: tipografías, variables de `styles.css` y componentes.
3. **PDF** (US4): solo depende de las tipografías.
4. **Pantallas**: presupuesto (US6), listado (US5), Inicio (US1) y navegación (US2); después, clientes, catálogo y perfil (US7). Los estados (US3) van con la base común, porque aparecen en tres pantallas.
5. **Verificación completa** y actualización de `CLAUDE.md` y `specs/README.md`.

## Riesgos

| Riesgo | Cómo se controla |
|---|---|
| Perder letras en el PDF sin ningún aviso | Reserva por palabras, con casos automáticos y el caso «Ольга Примерова» en el quickstart |
| Romper el comportamiento al reordenar las pantallas | No se tocan las funciones de guardar, calcular o validar; se repiten las guías de la 001 y la 003 |
| La exportación .zip genera muchos PDF seguidos con fuentes nuevas | Se repite la prueba de 200 presupuestos de la 003 y se compara con la v1 |
| `Borrar` tapado al llegar con Tab a 375 px (defecto conocido de la v1) | No se ha podido reproducir. Se comprueba a mano y solo se corrige con código si aparece ([research §7](research.md)) |

## Precisiones sobre la spec

- **Ampliación al 200 %**: una ventana de 1280 px equivale entonces a 640 px, justo el corte en el que empieza el diseño ancho. La spec dice que se aplica el de ventana estrecha. Se mantiene el corte de 640 px que fijan sus listas cerradas y se exige lo importante: que no haya nada cortado, solapado ni desplazado. El prototipo no desborda a ese ancho en ninguna de las 6 pantallas.
- **SC-008 y SC-009** necesitan personas (5 y 3). La spec las considera obligatorias; no bloquean la implementación, pero sí dar la spec por terminada.

## Complexity Tracking

| Excepción | Por qué se necesita | Alternativa más simple descartada porque |
|---|---|---|
| Valores de diseño repetidos en `pdf.js` | pdfmake no lee CSS | *Leer las variables desde la pantalla al generar el PDF*: ata el PDF al estado de la pantalla y complica las pruebas |
| Reserva en Roboto por palabras en `pdf.js` | pdfmake no sustituye las letras que faltan, y FR-028 prohíbe perderlas | *Todo el texto en Roboto si falta una letra*: «Pintar 30 m²» saldría con otra letra que las líneas vecinas |
