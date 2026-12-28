# Bibliotecas de terceros incluidas

## pdfmake

- **Versión**: 0.2.23
- **Origen**: paquete npm `pdfmake@0.2.23`, descargado de https://registry.npmjs.org/pdfmake/-/pdfmake-0.2.23.tgz (carpeta `build/` del paquete). Proyecto: https://github.com/bpampuch/pdfmake
- **Licencia**: MIT (https://github.com/bpampuch/pdfmake/blob/master/LICENSE)
- **Archivos**:
  - `pdfmake.min.js` (SHA-256 `4410187C36ED6DD8CBFBAEEA5B6FAB6244238B3479C6DE1CFE125D2C61FC2BA0`)
  - `vfs_fonts.js`, con la tipografía Roboto (licencia Apache 2.0), que admite tildes, ñ y € (SHA-256 `23E7C970FA9E75D296EA565939502A69AB2184CF40756C7D4670B6DABF470B58`)

Se usa la rama 0.2.x porque su API `pdfMake.createPdf(def).download(nombre)` es síncrona y estable. Se sirven desde la propia app; nunca se cargan de internet.
