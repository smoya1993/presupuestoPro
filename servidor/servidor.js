'use strict';
/*
 * Servidor local de PresupuestosPro (contracts/api.md).
 * Escucha SOLO en 127.0.0.1:3210, sirve las pantallas de app/ y las rutas /api/.
 * Solo usa módulos integrados de Node: arrancar con `node servidor/servidor.js`.
 */
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const Calculos = require('../app/js/calculos.js');

const PUERTO = 3210;
const IP = '127.0.0.1';
const HOSTS_PERMITIDOS = ['localhost:' + PUERTO, '127.0.0.1:' + PUERTO];
const CARPETA_APP = path.join(__dirname, '..', 'app');
const MAX_CUERPO = 50 * 1024 * 1024;

const MSG_500 = 'Ha ocurrido un error al guardar. Inténtalo de nuevo.';
const MSG_403 = 'Petición no permitida';
const MSG_NO_PRESUPUESTO = 'Este presupuesto ya no existe';
const MSG_NO_CLIENTE = 'Este cliente ya no existe';
const MSG_NO_SERVICIO = 'Este servicio ya no existe';
const MSG_NO_ENCONTRADO = 'No encontrado';
const MSG_DATOS = 'Datos no válidos';

const TIPOS_MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.md': 'text/plain; charset=utf-8'
};

let bd; // se abre al arrancar, después de comprobar que el puerto está libre

/** Error con código HTTP y mensaje para el freelancer. */
class ErrorApi extends Error {
  constructor(estado, mensaje) {
    super(mensaje);
    this.estado = estado;
  }
}

// ---------------------------------------------------------------------------
// Respuestas
// ---------------------------------------------------------------------------

function enviarJson(res, estado, datos, cabeceras) {
  const cuerpo = datos === undefined ? '' : JSON.stringify(datos);
  res.writeHead(estado, Object.assign({
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
    'X-Content-Type-Options': 'nosniff'
  }, cabeceras || {}));
  res.end(cuerpo);
}

function enviarError(res, estado, mensaje) {
  enviarJson(res, estado, { error: mensaje });
}

function sinContenido(res) {
  res.writeHead(204, { 'Cache-Control': 'no-store' });
  res.end();
}

// ---------------------------------------------------------------------------
// Archivos de app/
// ---------------------------------------------------------------------------

function servirArchivo(req, res, ruta) {
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    return enviarError(res, 404, MSG_NO_ENCONTRADO);
  }
  let relativa;
  try {
    relativa = decodeURIComponent(ruta);
  } catch (err) {
    return enviarError(res, 404, MSG_NO_ENCONTRADO);
  }
  if (relativa === '/' || relativa === '') relativa = '/index.html';
  const archivo = path.resolve(CARPETA_APP, '.' + relativa);
  // Impide salir de la carpeta app/ (p. ej. /../datos/presupuestospro.db).
  if (archivo !== CARPETA_APP && !archivo.startsWith(CARPETA_APP + path.sep)) {
    return enviarError(res, 404, MSG_NO_ENCONTRADO);
  }
  const tipo = TIPOS_MIME[path.extname(archivo).toLowerCase()];
  if (!tipo) return enviarError(res, 404, MSG_NO_ENCONTRADO);
  fs.readFile(archivo, (err, contenido) => {
    if (err) return enviarError(res, 404, MSG_NO_ENCONTRADO);
    res.writeHead(200, {
      'Content-Type': tipo,
      'Cache-Control': 'no-cache',
      'X-Content-Type-Options': 'nosniff'
    });
    res.end(req.method === 'HEAD' ? undefined : contenido);
  });
}

// ---------------------------------------------------------------------------
// Peticiones a /api/
// ---------------------------------------------------------------------------

function leerCuerpo(req) {
  return new Promise((resolve, reject) => {
    const trozos = [];
    let tamano = 0;
    req.on('data', (t) => {
      tamano += t.length;
      if (tamano > MAX_CUERPO) {
        reject(new ErrorApi(400, MSG_DATOS));
        req.destroy();
        return;
      }
      trozos.push(t);
    });
    req.on('end', () => resolve(Buffer.concat(trozos).toString('utf8')));
    req.on('error', reject);
  });
}

async function leerJson(req, mensajeSiNoEsJson) {
  const texto = await leerCuerpo(req);
  try {
    return JSON.parse(texto);
  } catch (err) {
    throw new ErrorApi(400, mensajeSiNoEsJson || MSG_DATOS);
  }
}

/** Lanza 400 con el primer mensaje de error de una validación. */
function exigir(validacion) {
  if (!validacion.ok) {
    const errores = validacion.errores;
    throw new ErrorApi(400, errores[Object.keys(errores)[0]]);
  }
}

function hoyIso() {
  return Calculos.hoy();
}

/** Tabla de rutas: [método, patrón, manejador(req, res, ...parámetros)]. */
const RUTAS = [
  // Perfil
  ['GET', /^\/api\/perfil$/, (req, res) => enviarJson(res, 200, bd.obtenerPerfil())],
  ['PUT', /^\/api\/perfil$/, async (req, res) => {
    const perfil = Calculos.limpiarPerfil(await leerJson(req));
    exigir(Calculos.validarPerfil(perfil));
    enviarJson(res, 200, bd.guardarPerfil(perfil));
  }],

  // Servicios
  ['GET', /^\/api\/servicios$/, (req, res) => enviarJson(res, 200, bd.listarServicios())],
  ['POST', /^\/api\/servicios$/, async (req, res) => {
    const s = Calculos.limpiarServicio(await leerJson(req));
    exigir(Calculos.validarServicio(s));
    enviarJson(res, 201, bd.crearServicio(s));
  }],
  ['PUT', /^\/api\/servicios\/([^/]+)$/, async (req, res, id) => {
    const s = Calculos.limpiarServicio(await leerJson(req));
    exigir(Calculos.validarServicio(s));
    const guardado = bd.actualizarServicio(id, s);
    if (!guardado) throw new ErrorApi(404, MSG_NO_SERVICIO);
    enviarJson(res, 200, guardado);
  }],
  ['DELETE', /^\/api\/servicios\/([^/]+)$/, (req, res, id) => {
    if (!bd.borrarServicio(id)) throw new ErrorApi(404, MSG_NO_SERVICIO);
    sinContenido(res);
  }],

  // Clientes
  ['GET', /^\/api\/clientes$/, (req, res) => enviarJson(res, 200, bd.listarClientes())],
  ['POST', /^\/api\/clientes$/, async (req, res) => {
    const c = Calculos.limpiarCliente(await leerJson(req));
    exigir(Calculos.validarCliente(c));
    enviarJson(res, 201, bd.crearCliente(c));
  }],
  ['PUT', /^\/api\/clientes\/([^/]+)$/, async (req, res, id) => {
    const c = Calculos.limpiarCliente(await leerJson(req));
    exigir(Calculos.validarCliente(c));
    const guardado = bd.actualizarCliente(id, c);
    if (!guardado) throw new ErrorApi(404, MSG_NO_CLIENTE);
    enviarJson(res, 200, guardado);
  }],
  ['DELETE', /^\/api\/clientes\/([^/]+)$/, (req, res, id) => {
    if (!bd.borrarCliente(id)) throw new ErrorApi(404, MSG_NO_CLIENTE);
    sinContenido(res);
  }],

  // Presupuestos
  ['GET', /^\/api\/presupuestos$/, (req, res) => enviarJson(res, 200, bd.listarPresupuestos())],
  ['GET', /^\/api\/presupuestos\/([^/]+)$/, (req, res, id) => {
    const p = bd.obtenerPresupuesto(id);
    if (!p) throw new ErrorApi(404, MSG_NO_PRESUPUESTO);
    enviarJson(res, 200, p);
  }],
  ['POST', /^\/api\/presupuestos$/, async (req, res) => {
    const datos = await leerJson(req);
    const clienteId = datos && typeof datos.clienteId === 'string' ? datos.clienteId : '';
    const p = clienteId ? bd.crearPresupuesto(clienteId) : null;
    if (!p) throw new ErrorApi(400, Calculos.MENSAJES.cliente);
    enviarJson(res, 201, p);
  }],
  ['PUT', /^\/api\/presupuestos\/([^/]+)$/, async (req, res, id) => {
    // numero y creadoEn se ignoran si vienen: limpiarPresupuesto solo deja los editables.
    const datos = Calculos.limpiarPresupuesto(await leerJson(req));
    exigir(Calculos.validarPresupuesto(datos));
    const guardado = bd.actualizarPresupuesto(id, datos);
    if (!guardado) throw new ErrorApi(404, MSG_NO_PRESUPUESTO);
    enviarJson(res, 200, guardado);
  }],
  ['DELETE', /^\/api\/presupuestos\/([^/]+)$/, (req, res, id) => {
    if (!bd.borrarPresupuesto(id)) throw new ErrorApi(404, MSG_NO_PRESUPUESTO);
    sinContenido(res);
  }],

  // Copia de seguridad
  ['GET', /^\/api\/copia$/, (req, res) => {
    const nombre = 'PresupuestosPro-copia-' + hoyIso() + '.json';
    res.writeHead(200, {
      'Content-Type': 'application/json; charset=utf-8',
      'Content-Disposition': 'attachment; filename="' + nombre + '"',
      'Cache-Control': 'no-store',
      'X-Content-Type-Options': 'nosniff'
    });
    res.end(JSON.stringify(bd.exportarCopia(), null, 2));
  }],
  ['PUT', /^\/api\/copia$/, async (req, res) => {
    const copia = await leerJson(req, Calculos.MENSAJES.copia);
    exigir(Calculos.validarCopia(copia));
    bd.restaurarCopia(copia);
    sinContenido(res);
  }]
];

async function atenderApi(req, res, ruta) {
  for (const [metodo, patron, manejador] of RUTAS) {
    if (metodo !== req.method) continue;
    const m = patron.exec(ruta);
    if (!m) continue;
    const params = m.slice(1).map((p) => decodeURIComponent(p));
    return manejador(req, res, ...params);
  }
  throw new ErrorApi(404, MSG_NO_ENCONTRADO);
}

// ---------------------------------------------------------------------------
// Servidor
// ---------------------------------------------------------------------------

async function atender(req, res) {
  // Solo peticiones dirigidas a este ordenador (protege frente a DNS rebinding).
  if (HOSTS_PERMITIDOS.indexOf(req.headers.host) < 0) {
    return enviarError(res, 403, MSG_403);
  }
  const ruta = (req.url || '/').split('?')[0];
  if (!ruta.startsWith('/api/')) return servirArchivo(req, res, ruta);

  // Otras webs no pueden crear datos ni gastar números: exigen JSON (que obliga a una
  // comprobación previa del navegador que este servidor nunca autoriza: no envía CORS).
  if (req.method === 'POST' || req.method === 'PUT') {
    const tipo = String(req.headers['content-type'] || '').split(';')[0].trim().toLowerCase();
    if (tipo !== 'application/json') return enviarError(res, 403, MSG_403);
  }

  try {
    await atenderApi(req, res, ruta);
  } catch (err) {
    if (err instanceof ErrorApi) return enviarError(res, err.estado, err.message);
    if (err instanceof URIError) return enviarError(res, 404, MSG_NO_ENCONTRADO);
    console.error(new Date().toISOString(), req.method, ruta, err);
    if (!res.headersSent) enviarError(res, 500, MSG_500);
  }
}

function arrancar() {
  const servidor = http.createServer((req, res) => {
    atender(req, res).catch((err) => {
      console.error(err);
      if (!res.headersSent) enviarError(res, 500, MSG_500);
    });
  });

  servidor.on('error', (err) => {
    if (err.code === 'EADDRINUSE') {
      console.error('PresupuestosPro ya está en marcha o el puerto ' + PUERTO + ' está ocupado');
    } else {
      console.error('No se ha podido arrancar PresupuestosPro:', err.message);
    }
    process.exit(1);
  });

  servidor.listen(PUERTO, IP, () => {
    // La base de datos se abre cuando ya es seguro que esta es la única copia en marcha.
    bd = require('./basedatos.js');
    console.log('PresupuestosPro está en marcha en http://localhost:' + PUERTO +
      '. No cierres esta ventana mientras lo uses.');
  });

  function parar() {
    servidor.close();
    if (bd) bd.cerrar();
    process.exit(0);
  }
  process.on('SIGINT', parar);
  process.on('SIGTERM', parar);
}

arrancar();
