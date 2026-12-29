# Contrato: archivo .zip de la exportación

## Lo que ve el freelancer

- **Nombre**: `presupuestospro-copia-AAAA-MM-DD.zip`, con la fecha del ordenador al pulsar el botón (FR-003).
- **Contenido**, sin carpetas y sin nada más (FR-004):

```text
presupuestospro-copia-2026-03-15.zip
├── 2026-001 - Estudio García.pdf
├── 2026-004 - Diseño-Web S.L.pdf
└── PresupuestosPro-copia-2026-03-15.json
```

- **PDF**: uno por presupuesto con líneas, del más antiguo al más reciente. Nombres según [data-model.md](../data-model.md).
- **Archivo de datos**: los mismos bytes y el mismo nombre que da `GET /api/copia`. Formato sin cambios: [copia de seguridad de la 001](../../001-presupuestospro-v0/contracts/copia-de-seguridad.md) y [de la 002](../../002-mejora-presentacion/contracts/copia-de-seguridad.md).

## Formato técnico

| Elemento | Valor |
|---|---|
| Compresión | Ninguna (método 0) |
| Versión necesaria | 2.0 |
| Nombres | UTF-8, con el bit 11 activado |
| Integridad | CRC-32 y tamaños en la cabecera de cada archivo |
| Fecha de cada archivo | Hora local de la exportación |
| Estructura | Cabeceras locales con su contenido, directorio central y registro final |
| Sin usar | ZIP64, cifrado, comentarios y campos extra |

## Funciones del navegador

| Función | Entrada | Salida |
|---|---|---|
| `Zip.crear(archivos, fecha)` | Lista de `{ nombre, datos }`, con `datos` en `Uint8Array`, y un `Date` | `Blob` de tipo `application/zip` |
| `Zip.crc32(datos)` | `Uint8Array` | Entero sin signo. Control: los bytes de "123456789" dan `0xCBF43926` |
| `Pdf.generar(perfil, presupuesto)` | Los mismos datos que `Pdf.descargar` | Promesa con un `Uint8Array`. Se rechaza si pdfmake falla o tarda más de 30 segundos |

## API del servidor

**Sin cambios**: ni rutas nuevas ni modificadas. La exportación solo hace un `GET /api/copia`.
