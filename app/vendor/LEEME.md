# Bibliotecas de terceros incluidas

## pdfmake

- **Versión**: 0.2.23
- **Origen**: paquete npm `pdfmake@0.2.23`, descargado de https://registry.npmjs.org/pdfmake/-/pdfmake-0.2.23.tgz (carpeta `build/` del paquete). Proyecto: https://github.com/bpampuch/pdfmake
- **Licencia**: MIT (https://github.com/bpampuch/pdfmake/blob/master/LICENSE)
- **Archivos**:
  - `pdfmake.min.js` (SHA-256 `4410187C36ED6DD8CBFBAEEA5B6FAB6244238B3479C6DE1CFE125D2C61FC2BA0`)
  - `vfs_fonts.js`, con la tipografía Roboto (licencia Apache 2.0), que admite tildes, ñ y € (SHA-256 `23E7C970FA9E75D296EA565939502A69AB2184CF40756C7D4670B6DABF470B58`)

Se usa la rama 0.2.x porque su API `pdfMake.createPdf(def).download(nombre)` es síncrona y estable. Se sirven desde la propia app; nunca se cargan de internet.

## Newsreader e Instrument Sans

Las tipografías de la aplicación y del PDF. Roboto queda como reserva para las letras que no tienen.

- **Archivo**: `fuentes.js`, con los tres `.ttf` originales en base64, sin modificar (SHA-256 `A5E1D1FE92631671D465C67FD40994D266551BF479876F386F893A95414A9F41`). Se carga después de `vfs_fonts.js`
- **Licencia**: SIL Open Font License 1.1. Su texto debe acompañar siempre a las tipografías: `OFL-Newsreader.txt` y `OFL-InstrumentSans.txt`
- **Origen y huella de cada `.ttf`** (descargados el 30/12/2026):

| Archivo | Origen | SHA-256 |
|---|---|---|
| `Newsreader16pt-Regular.ttf` | https://github.com/productiontype/Newsreader (carpeta `fonts/static/ttf`) | `0636887C9F72F77CE188F0B31029BE58E65ADAE5A47E6D2887AD5020C2C75036` |
| `InstrumentSans-Regular.ttf` | https://github.com/Instrument/instrument-sans (carpeta `fonts/ttf`) | `69FD3F7C467C70C1F73B232812407F688F3D87DD7A801EA7281AA97D29CF53D5` |
| `InstrumentSans-Medium.ttf` | la misma carpeta | `56BA599D12B7CF2FFF4EEBF46D29253231B6F49BC5B6CE7733DFBF3D7940BFAE` |
