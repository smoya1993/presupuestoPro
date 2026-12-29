/*
 * Creación de archivos .zip sin comprimir (specs/003-exportar-todo-zip/contracts/archivo-zip.md).
 * Objeto global `Zip`. Los PDF ya van comprimidos por dentro, así que comprimirlos otra vez
 * apenas ahorraría espacio.
 */
(function () {
  'use strict';

  var VERSION = 20;         // versión 2.0 del formato
  var NOMBRES_UTF8 = 0x800; // bit 11: los nombres van en UTF-8

  var TABLA_CRC = new Uint32Array(256);
  for (var n = 0; n < 256; n++) {
    var c = n;
    for (var k = 0; k < 8; k++) c = c & 1 ? (c >>> 1) ^ 0xEDB88320 : c >>> 1;
    TABLA_CRC[n] = c;
  }

  /** CRC-32 de un Uint8Array, como entero sin signo. */
  function crc32(datos) {
    var crc = 0xFFFFFFFF;
    for (var i = 0; i < datos.length; i++) crc = TABLA_CRC[(crc ^ datos[i]) & 0xFF] ^ (crc >>> 8);
    return (crc ^ 0xFFFFFFFF) >>> 0;
  }

  /** Lista de [bytes, valor] → Uint8Array con los números seguidos, de menor a mayor peso. */
  function registro(campos) {
    var tamano = campos.reduce(function (suma, campo) { return suma + campo[0]; }, 0);
    var vista = new DataView(new ArrayBuffer(tamano));
    var pos = 0;
    campos.forEach(function (campo) {
      if (campo[0] === 4) vista.setUint32(pos, campo[1], true);
      else vista.setUint16(pos, campo[1], true);
      pos += campo[0];
    });
    return new Uint8Array(vista.buffer);
  }

  /** [{ nombre, datos: Uint8Array }] y fecha (Date) → Blob con el .zip completo. */
  function crear(archivos, fecha) {
    var hora = (fecha.getHours() << 11) | (fecha.getMinutes() << 5) | (fecha.getSeconds() >> 1);
    var dia = ((fecha.getFullYear() - 1980) << 9) | ((fecha.getMonth() + 1) << 5) | fecha.getDate();
    var contenido = [];
    var directorio = [];
    var posicion = 0;
    var tamanoDirectorio = 0;

    archivos.forEach(function (archivo) {
      var nombre = new TextEncoder().encode(archivo.nombre);
      // Parte común a la cabecera local y al directorio central.
      var comun = [
        [2, VERSION], [2, NOMBRES_UTF8], [2, 0], // versión necesaria, opciones y método 0 (sin comprimir)
        [2, hora], [2, dia],
        [4, crc32(archivo.datos)], [4, archivo.datos.length], [4, archivo.datos.length],
        [2, nombre.length], [2, 0]               // largo del nombre y campos extra
      ];
      var local = registro([[4, 0x04034b50]].concat(comun));
      var central = registro([[4, 0x02014b50], [2, VERSION]].concat(comun, [
        [2, 0], [2, 0], [2, 0], [4, 0],          // comentario, disco y atributos
        [4, posicion]
      ]));
      contenido.push(local, nombre, archivo.datos);
      directorio.push(central, nombre);
      posicion += local.length + nombre.length + archivo.datos.length;
      tamanoDirectorio += central.length + nombre.length;
    });

    var final = registro([
      [4, 0x06054b50], [2, 0], [2, 0],
      [2, archivos.length], [2, archivos.length],
      [4, tamanoDirectorio], [4, posicion], [2, 0]
    ]);
    return new Blob(contenido.concat(directorio, [final]), { type: 'application/zip' });
  }

  window.Zip = { crear: crear, crc32: crc32 };
})();
