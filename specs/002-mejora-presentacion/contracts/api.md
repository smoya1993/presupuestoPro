# Contrato: API del servidor local (cambios sobre la 001)

Sigue vigente [contracts/api.md de la 001](../../001-presupuestospro-v0/contracts/api.md). **No hay rutas nuevas ni cambia ninguna regla general.** El único cambio es el campo `estado` del presupuesto ([data-model.md](../data-model.md)).

| Ruta | Cambio |
|---|---|
| `GET /api/presupuestos`, `GET /api/presupuestos/:id` | Cada presupuesto incluye `"estado": "borrador" \| "enviado" \| "aceptado" \| "rechazado"` |
| `POST /api/presupuestos` | El presupuesto creado tiene `"estado": "borrador"` |
| `PUT /api/presupuestos/:id` | Admite `estado` entre los campos editables. Si falta, se guarda `"borrador"`. Un valor desconocido devuelve `400` con `{ "error": "Datos no válidos" }` |
| `GET /api/copia`, `PUT /api/copia` | Ver [copia-de-seguridad.md](copia-de-seguridad.md) |

- "Caducado" **no** existe en la API: lo deduce la pantalla con `Calculos.estadoMostrado`.
- Como la pantalla siempre envía el presupuesto completo, que trae `estado`, un `PUT` normal nunca lo restablece.
- `servidor/servidor.js` no cambia: los cambios están en `calculos.js` (limpiar y validar) y en `basedatos.js` (guardar y leer).
