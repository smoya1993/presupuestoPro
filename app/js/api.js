/*
 * Llamadas al servidor local (contracts/api.md). Objeto global `Api`.
 * Si el servidor devuelve { error }, se lanza ese mensaje tal cual.
 * Si el servidor no responde, se muestra el aviso de conexión y se lanza el mismo mensaje.
 */
(function () {
  'use strict';

  var SIN_CONEXION = 'No se ha podido guardar. Comprueba que PresupuestosPro sigue abierto en tu ordenador.';

  function avisoConexion(visible) {
    var aviso = document.getElementById('aviso-conexion');
    if (!aviso) return;
    aviso.textContent = SIN_CONEXION;
    aviso.hidden = !visible;
  }

  function errorConEstado(mensaje, estado) {
    var e = new Error(mensaje);
    e.estado = estado;
    return e;
  }

  function pedir(metodo, url, cuerpo) {
    var opciones = { method: metodo, headers: {} };
    if (cuerpo !== undefined) {
      opciones.headers['Content-Type'] = 'application/json';
      opciones.body = JSON.stringify(cuerpo);
    }
    return fetch(url, opciones).then(function (res) {
      avisoConexion(false);
      return res;
    }, function () {
      avisoConexion(true);
      throw errorConEstado(SIN_CONEXION, 0);
    });
  }

  function leerRespuesta(res) {
    if (res.status === 204) return null;
    return res.json().then(function (datos) {
      if (!res.ok) {
        throw errorConEstado(datos && datos.error ? datos.error : SIN_CONEXION, res.status);
      }
      return datos;
    }, function () {
      throw errorConEstado(SIN_CONEXION, res.status);
    });
  }

  function json(metodo, url, cuerpo) {
    return pedir(metodo, url, cuerpo).then(leerRespuesta);
  }

  /** Descarga un archivo del servidor y devuelve { blob, nombre } (nombre de Content-Disposition). */
  function archivo(url) {
    return pedir('GET', url).then(function (res) {
      if (!res.ok) return leerRespuesta(res);
      var disp = res.headers.get('Content-Disposition') || '';
      var m = /filename="([^"]+)"/.exec(disp);
      return res.blob().then(function (blob) {
        return { blob: blob, nombre: m ? m[1] : 'descarga' };
      });
    });
  }

  window.Api = {
    SIN_CONEXION: SIN_CONEXION,
    get: function (url) { return json('GET', url); },
    post: function (url, cuerpo) { return json('POST', url, cuerpo); },
    put: function (url, cuerpo) { return json('PUT', url, cuerpo); },
    delete: function (url) { return json('DELETE', url); },
    archivo: archivo
  };
})();
