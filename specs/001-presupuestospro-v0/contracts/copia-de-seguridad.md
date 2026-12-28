# Contrato: archivo de copia de seguridad (FR-022)

Junto con el PDF, es lo único que sale de la app. El servidor lo genera a partir de la base de datos y lo restaura en una sola transacción ([api.md](api.md), [data-model.md](../data-model.md)).

## Exportar

- Botón en **Mi perfil → Copia de seguridad → "Descargar copia de seguridad"**.
- Nombre del archivo: `PresupuestosPro-copia-AAAA-MM-DD.json` (fecha de hoy).
- Contenido: el documento completo (perfil con logo, servicios, clientes, presupuestos y contadores), en texto JSON legible.

Ejemplo abreviado:

```json
{
  "app": "PresupuestosPro",
  "version": 1,
  "perfil": { "nombre": "Ana López", "nif": "12345678Z", "direccion": "", "email": "", "telefono": "", "logo": "data:image/png;base64,...", "irpfHabitual": 15 },
  "servicios": [ { "id": "s-...", "nombre": "Diseño de página web", "precio": 150000 } ],
  "clientes":  [ { "id": "c-...", "nombre": "Estudio Norte SL", "tipo": "empresa", "nif": "B12345678", "direccion": "", "email": "", "telefono": "" } ],
  "presupuestos": [
    {
      "id": "p-...", "numero": "2026-001", "creadoEn": "2026-12-04", "fechaEmision": "2026-12-04",
      "cliente": { "nombre": "Estudio Norte SL", "tipo": "empresa", "nif": "B12345678", "direccion": "", "email": "", "telefono": "" },
      "iva": 21, "irpfActivo": true, "irpfPorcentaje": 15,
      "lineas": [ { "id": "l-...", "descripcion": "Diseño de página web", "cantidad": 100, "precio": 150000 } ]
    }
  ],
  "contadores": { "2026": 1 }
}
```

En la copia, `contadores` es un mapa año → último número usado; en la base de datos son filas de la tabla `contadores`.
## Importar

1. Botón **"Restaurar copia de seguridad"** → el freelancer elige un archivo.
2. Se lee y se valida. Se **rechaza** (sin tocar nada) con el aviso *"Este archivo no es una copia de seguridad válida de PresupuestosPro"* si:
   - no es JSON legible, o
   - `app` no es `"PresupuestosPro"` o `version` no es `1`, o
   - falta `perfil`, o `servicios`, `clientes` o `presupuestos` no son listas, o `contadores` no es un objeto, o
   - algún elemento no cumple las reglas de [data-model.md](../data-model.md), o
   - hay dos presupuestos con el mismo `numero`, o
   - para algún año, `contadores[año]` es menor que la secuencia más alta de los presupuestos de ese año (se reutilizarían números).
3. Si es válido, se pide confirmación: *"Se sustituirán todos tus datos actuales (perfil, servicios, clientes y presupuestos) por los de la copia. ¿Continuar?"*
   - **Cancelar** → no cambia nada.
   - **Aceptar** → el servidor borra todos los datos y carga los de la copia en una sola transacción (no se mezcla; si algo falla, no cambia nada) y se muestra *"Copia restaurada"*.
4. Tras restaurar, el siguiente presupuesto continúa la numeración de la copia (por `contadores`).

## Compatibilidad futura

Si una versión posterior cambia el formato, subirá `version` y deberá saber leer las copias `version: 1`. La v0 solo acepta `version: 1`.
