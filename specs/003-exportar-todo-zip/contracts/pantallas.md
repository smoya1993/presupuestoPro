# Contrato: pantallas (cambios sobre la 002)

Sigue vigente [contracts/pantallas.md de la 002](../../002-mejora-presentacion/contracts/pantallas.md), salvo lo que se indica aquí. El aspecto usa las variables y avisos que ya existen: ningún color ni tamaño nuevo.

## Presupuestos (listado)

- En la barra, a la derecha de **Nuevo presupuesto** (que sigue siendo el principal), el botón secundario **Exportar todo (.zip)**. Está siempre, también con el listado vacío (FR-001).
- Se desactiva en cuanto se pulsa y hasta que la exportación termina o falla, aunque se salga del listado y se vuelva (FR-013).
- En una ventana de 375 px pasa a otra línea, sin cortarse.

## Zona de avisos (todas las pantallas)

Orden de arriba abajo: conexión (existente), progreso, resultado con **Cerrar**, aviso general (existente).

| Situación | Texto | Dónde y tipo | Cuándo desaparece |
|---|---|---|---|
| En marcha | `Generando 12 de 50…` | Progreso, informativo | Al terminar o fallar |
| Terminada, todos con PDF | `Copia descargada` | Aviso general, éxito | Sola, a los 4 segundos o al cambiar de pantalla, como los demás |
| Terminada, alguno sin PDF | `Copia descargada. Va sin PDF, porque no tiene líneas: 2026-002` (o en plural) | Resultado, informativo, con botón **Cerrar** | Solo al pulsar **Cerrar** o al empezar otra exportación |
| Sin presupuestos | `No hay presupuestos que exportar` | Aviso general, error | Como los demás |
| Falta un dato del perfil | `Falta tu nombre en Mi perfil` / `Falta tu NIF en Mi perfil` | Aviso general, error | Como los demás |
| Fallo | `No se ha podido exportar. Inténtalo de nuevo.` | Aviso general, error | Como los demás |
| Servidor detenido | El aviso de conexión existente, y ninguno más | Conexión | Como hoy |

- El progreso y el resultado **no** se borran al cambiar de pantalla ni cuando aparece otro aviso.
- El aviso final se ve en la pantalla en la que esté el freelancer.
- Lectores de pantalla: el progreso no se anuncia en cada cambio; el resultado, sí.
- **Cerrar** se alcanza con Tab y tiene el foco visible.
- Una lista larga de números pasa a otra línea, sin desplazar la página en horizontal.

## Perfil

Sin cambios (FR-017).
