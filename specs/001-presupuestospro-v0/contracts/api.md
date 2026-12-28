# Contrato: API del servidor local

Interfaz entre las pantallas (navegador) y el servidor que corre en el ordenador del freelancer ([research.md §1-2](../research.md)). Campos y validaciones en [data-model.md](../data-model.md).

## Reglas generales

- Dirección: `http://localhost:3210`. El servidor **solo acepta conexiones del propio ordenador** (escucha en `127.0.0.1`).
- `GET /` y cualquier archivo bajo `/` sirven las pantallas de la carpeta `app/`.
- Todas las rutas de datos empiezan por `/api/`. Cuerpos y respuestas en JSON (UTF-8).
- Importes en céntimos, cantidades en centésimas, fechas `AAAA-MM-DD`.
- El servidor **vuelve a validar todo** con las mismas reglas que la pantalla (`calculos.js`) y no guarda nada inválido.
- Respuestas de error: `{ "error": "<mensaje en español para mostrar al freelancer>" }` con código:
  - `400` datos no válidos (p. ej. `"El NIF/CIF es obligatorio para empresas y autónomos"`)
  - `404` no existe (p. ej. `"Este presupuesto ya no existe"`)
  - `500` error inesperado (`"Ha ocurrido un error al guardar. Inténtalo de nuevo."`)
- Se rechazan con `403` y `{ "error": "Petición no permitida" }` las peticiones que cumplan cualquiera de estas condiciones:
  - la cabecera `Host` no es `localhost:3210` ni `127.0.0.1:3210` (protege frente a DNS rebinding);
  - es un `POST`/`PUT` a `/api/` cuyo `Content-Type` no es `application/json` (impide que otras webs creen datos o gasten números).
- El servidor no envía cabeceras CORS.
- Sin autenticación: solo hay un usuario y solo se puede acceder desde su ordenador.

## Perfil

| Método y ruta | Cuerpo | Respuesta |
|---|---|---|
| `GET /api/perfil` | — | Perfil |
| `PUT /api/perfil` | Perfil completo | Perfil guardado |

## Servicios (catálogo)

| Método y ruta | Cuerpo | Respuesta |
|---|---|---|
| `GET /api/servicios` | — | Lista ordenada por nombre |
| `POST /api/servicios` | `{ nombre, precio }` | Servicio creado (con `id`) |
| `PUT /api/servicios/:id` | `{ nombre, precio }` | Servicio guardado |
| `DELETE /api/servicios/:id` | — | `204` sin contenido |

## Clientes (agenda)

| Método y ruta | Cuerpo | Respuesta |
|---|---|---|
| `GET /api/clientes` | — | Lista ordenada por nombre |
| `POST /api/clientes` | `{ nombre, tipo, nif, direccion, email, telefono }` | Cliente creado |
| `PUT /api/clientes/:id` | ídem | Cliente guardado (no modifica presupuestos existentes) |
| `DELETE /api/clientes/:id` | — | `204` (no modifica presupuestos existentes) |

## Presupuestos

| Método y ruta | Cuerpo | Respuesta |
|---|---|---|
| `GET /api/presupuestos` | — | Lista completa, de más reciente a más antiguo (la pantalla calcula los totales) |
| `GET /api/presupuestos/:id` | — | Presupuesto |
| `POST /api/presupuestos` | `{ clienteId }` | Presupuesto creado: el servidor copia los datos del cliente, asigna número (en una transacción con el contador), `fechaEmision` = hoy, `iva` = 21 y la retención según el perfil |
| `PUT /api/presupuestos/:id` | `{ fechaEmision, cliente, iva, irpfActivo, irpfPorcentaje, lineas }` | Presupuesto guardado. `numero` y `creadoEn` se ignoran si vienen |
| `DELETE /api/presupuestos/:id` | — | `204`. No toca el contador |

Para cambiar el cliente de un presupuesto, la pantalla envía en `PUT` la copia de los datos del nuevo cliente, que ya tiene de `GET /api/clientes`.

## Copia de seguridad

| Método y ruta | Cuerpo | Respuesta |
|---|---|---|
| `GET /api/copia` | — | Archivo de copia ([copia-de-seguridad.md](copia-de-seguridad.md)), con cabecera de descarga `PresupuestosPro-copia-AAAA-MM-DD.json` |
| `PUT /api/copia` | Contenido del archivo de copia | `204` si se restauró. `400` con `"Este archivo no es una copia de seguridad válida de PresupuestosPro"` si no es válido; en ese caso **no cambia nada** |

La confirmación ("Se sustituirán todos tus datos…") la pide la pantalla **antes** de llamar a `PUT /api/copia`.
