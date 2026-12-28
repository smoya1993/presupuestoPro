'use strict';
/*
 * Base de datos SQLite de un solo archivo: datos/presupuestospro.db (data-model.md "Tablas").
 * Solo usa módulos integrados de Node.
 */
const fs = require('node:fs');
const path = require('node:path');
const { DatabaseSync } = require('node:sqlite');
const Calculos = require('../app/js/calculos.js');

const CARPETA_DATOS = path.join(__dirname, '..', 'datos');
const ARCHIVO_DB = path.join(CARPETA_DATOS, 'presupuestospro.db');

fs.mkdirSync(CARPETA_DATOS, { recursive: true });
const db = new DatabaseSync(ARCHIVO_DB);

db.exec(`
  CREATE TABLE IF NOT EXISTS perfil (
    id INTEGER PRIMARY KEY CHECK (id = 1),
    nombre TEXT NOT NULL DEFAULT '',
    nif TEXT NOT NULL DEFAULT '',
    direccion TEXT NOT NULL DEFAULT '',
    email TEXT NOT NULL DEFAULT '',
    telefono TEXT NOT NULL DEFAULT '',
    logo TEXT NOT NULL DEFAULT '',
    irpf_habitual INTEGER NOT NULL DEFAULT 0
  );
  CREATE TABLE IF NOT EXISTS servicios (
    id TEXT PRIMARY KEY,
    nombre TEXT NOT NULL,
    precio INTEGER NOT NULL
  );
  CREATE TABLE IF NOT EXISTS clientes (
    id TEXT PRIMARY KEY,
    nombre TEXT NOT NULL,
    tipo TEXT NOT NULL,
    nif TEXT NOT NULL DEFAULT '',
    direccion TEXT NOT NULL DEFAULT '',
    email TEXT NOT NULL DEFAULT '',
    telefono TEXT NOT NULL DEFAULT ''
  );
  CREATE TABLE IF NOT EXISTS presupuestos (
    id TEXT PRIMARY KEY,
    numero TEXT NOT NULL UNIQUE,
    anio INTEGER NOT NULL,
    secuencia INTEGER NOT NULL,
    creado_en TEXT NOT NULL,
    fecha_emision TEXT NOT NULL,
    cliente TEXT NOT NULL,
    iva INTEGER NOT NULL,
    irpf_activo INTEGER NOT NULL,
    irpf_porcentaje INTEGER NOT NULL,
    lineas TEXT NOT NULL,
    estado TEXT NOT NULL DEFAULT 'borrador'
  );
  CREATE TABLE IF NOT EXISTS contadores (
    anio INTEGER PRIMARY KEY,
    ultimo INTEGER NOT NULL
  );
  INSERT OR IGNORE INTO perfil (id, irpf_habitual) VALUES (1, 0);
`);

// Migración de la spec 002: las bases de datos anteriores no tienen la columna `estado`.
// Los presupuestos que ya existían quedan en Borrador; se puede repetir sin efecto.
const columnasPresupuestos = db.prepare('PRAGMA table_info(presupuestos)').all().map((c) => c.name);
if (!columnasPresupuestos.includes('estado')) {
  db.exec("ALTER TABLE presupuestos ADD COLUMN estado TEXT NOT NULL DEFAULT 'borrador'");
}

// ---------------------------------------------------------------------------
// Utilidades
// ---------------------------------------------------------------------------

/** Ejecuta fn dentro de una transacción: o se guarda todo o no cambia nada. */
function enTransaccion(fn) {
  db.exec('BEGIN IMMEDIATE');
  try {
    const r = fn();
    db.exec('COMMIT');
    return r;
  } catch (err) {
    db.exec('ROLLBACK');
    throw err;
  }
}

function aCamel(texto) {
  return texto.replace(/_([a-z])/g, (_, l) => l.toUpperCase());
}

function aSnake(texto) {
  return texto.replace(/[A-Z]/g, (l) => '_' + l.toLowerCase());
}

/** Fila de SQLite (snake_case) → objeto de la API (camelCase). */
function filaAObjeto(fila) {
  if (!fila) return null;
  const o = {};
  for (const k of Object.keys(fila)) o[aCamel(k)] = fila[k];
  return o;
}

/** Objeto de la API (camelCase) → parámetros con nombre para SQLite (snake_case). */
function objetoAParametros(obj) {
  const p = {};
  for (const k of Object.keys(obj)) p[aSnake(k)] = obj[k];
  return p;
}

const colacion = new Intl.Collator('es', { sensitivity: 'base', numeric: true });
const porNombre = (a, b) => colacion.compare(a.nombre, b.nombre);

// ---------------------------------------------------------------------------
// Perfil
// ---------------------------------------------------------------------------

function obtenerPerfil() {
  const p = filaAObjeto(db.prepare(
    'SELECT nombre, nif, direccion, email, telefono, logo, irpf_habitual FROM perfil WHERE id = 1'
  ).get());
  return p;
}

function guardarPerfil(perfil) {
  db.prepare(`UPDATE perfil SET nombre = :nombre, nif = :nif, direccion = :direccion,
    email = :email, telefono = :telefono, logo = :logo, irpf_habitual = :irpf_habitual
    WHERE id = 1`).run(objetoAParametros(perfil));
  return obtenerPerfil();
}

// ---------------------------------------------------------------------------
// Servicios
// ---------------------------------------------------------------------------

function listarServicios() {
  return db.prepare('SELECT id, nombre, precio FROM servicios').all().map(filaAObjeto).sort(porNombre);
}

function obtenerServicio(id) {
  return filaAObjeto(db.prepare('SELECT id, nombre, precio FROM servicios WHERE id = ?').get(id));
}

function crearServicio(datos) {
  const s = { id: Calculos.generarId('s'), nombre: datos.nombre, precio: datos.precio };
  db.prepare('INSERT INTO servicios (id, nombre, precio) VALUES (:id, :nombre, :precio)').run(s);
  return obtenerServicio(s.id);
}

function actualizarServicio(id, datos) {
  const r = db.prepare('UPDATE servicios SET nombre = :nombre, precio = :precio WHERE id = :id')
    .run({ id, nombre: datos.nombre, precio: datos.precio });
  return r.changes ? obtenerServicio(id) : null;
}

function borrarServicio(id) {
  return db.prepare('DELETE FROM servicios WHERE id = ?').run(id).changes > 0;
}

// ---------------------------------------------------------------------------
// Clientes
// ---------------------------------------------------------------------------

const CAMPOS_CLIENTE = 'id, nombre, tipo, nif, direccion, email, telefono';

function listarClientes() {
  return db.prepare(`SELECT ${CAMPOS_CLIENTE} FROM clientes`).all().map(filaAObjeto).sort(porNombre);
}

function obtenerCliente(id) {
  return filaAObjeto(db.prepare(`SELECT ${CAMPOS_CLIENTE} FROM clientes WHERE id = ?`).get(id));
}

function insertarCliente(c) {
  db.prepare(`INSERT INTO clientes (${CAMPOS_CLIENTE})
    VALUES (:id, :nombre, :tipo, :nif, :direccion, :email, :telefono)`).run(c);
}

function crearCliente(datos) {
  const c = Object.assign({ id: Calculos.generarId('c') }, Calculos.limpiarCliente(datos));
  insertarCliente(c);
  return obtenerCliente(c.id);
}

function actualizarCliente(id, datos) {
  const c = Object.assign({ id }, Calculos.limpiarCliente(datos));
  const r = db.prepare(`UPDATE clientes SET nombre = :nombre, tipo = :tipo, nif = :nif,
    direccion = :direccion, email = :email, telefono = :telefono WHERE id = :id`).run(c);
  return r.changes ? obtenerCliente(id) : null;
}

function borrarCliente(id) {
  return db.prepare('DELETE FROM clientes WHERE id = ?').run(id).changes > 0;
}

// ---------------------------------------------------------------------------
// Presupuestos
// ---------------------------------------------------------------------------

const CAMPOS_PRESUPUESTO = `id, numero, creado_en, fecha_emision, cliente, iva,
  irpf_activo, irpf_porcentaje, lineas, estado`;

function filaAPresupuesto(fila) {
  if (!fila) return null;
  const p = filaAObjeto(fila);
  p.cliente = JSON.parse(p.cliente);
  p.lineas = JSON.parse(p.lineas);
  p.irpfActivo = p.irpfActivo === 1;
  return p;
}

function insertarPresupuesto(p) {
  const n = Calculos.leerNumero(p.numero);
  db.prepare(`INSERT INTO presupuestos (id, numero, anio, secuencia, creado_en, fecha_emision,
      cliente, iva, irpf_activo, irpf_porcentaje, lineas, estado)
    VALUES (:id, :numero, :anio, :secuencia, :creado_en, :fecha_emision,
      :cliente, :iva, :irpf_activo, :irpf_porcentaje, :lineas, :estado)`).run({
    id: p.id,
    numero: p.numero,
    anio: n.anio,
    secuencia: n.secuencia,
    creado_en: p.creadoEn,
    fecha_emision: p.fechaEmision,
    cliente: JSON.stringify(Calculos.limpiarCliente(p.cliente)),
    iva: p.iva,
    irpf_activo: p.irpfActivo ? 1 : 0,
    irpf_porcentaje: p.irpfPorcentaje,
    lineas: JSON.stringify(p.lineas.map(Calculos.limpiarLinea)),
    estado: p.estado || 'borrador'
  });
}

function obtenerPresupuesto(id) {
  return filaAPresupuesto(db.prepare(`SELECT ${CAMPOS_PRESUPUESTO} FROM presupuestos WHERE id = ?`).get(id));
}

function listarPresupuestos() {
  return db.prepare(`SELECT ${CAMPOS_PRESUPUESTO} FROM presupuestos ORDER BY anio DESC, secuencia DESC`)
    .all().map(filaAPresupuesto);
}

/**
 * Crea un presupuesto para un cliente de la agenda. El contador y la inserción van en la
 * misma transacción: es imposible repetir un número. Devuelve null si el cliente no existe.
 */
function crearPresupuesto(clienteId) {
  return enTransaccion(() => {
    const cliente = obtenerCliente(clienteId);
    if (!cliente) return null;
    const fecha = Calculos.hoy();
    const anio = Number(fecha.slice(0, 4));
    const fila = db.prepare('SELECT ultimo FROM contadores WHERE anio = ?').get(anio);
    const n = fila ? fila.ultimo + 1 : 1;
    db.prepare(`INSERT INTO contadores (anio, ultimo) VALUES (:anio, :n)
      ON CONFLICT (anio) DO UPDATE SET ultimo = :n`).run({ anio, n });
    const irpfHabitual = obtenerPerfil().irpfHabitual;
    const p = {
      id: Calculos.generarId('p'),
      numero: Calculos.formatearNumero(anio, n),
      creadoEn: fecha,
      fechaEmision: fecha,
      cliente,
      iva: 21,
      irpfActivo: irpfHabitual !== 0,
      irpfPorcentaje: irpfHabitual !== 0 ? irpfHabitual : 15,
      lineas: [],
      estado: 'borrador'
    };
    insertarPresupuesto(p);
    return obtenerPresupuesto(p.id);
  });
}

/** Guarda los campos editables. Nunca modifica numero ni creadoEn. null si no existe. */
function actualizarPresupuesto(id, datos) {
  const r = db.prepare(`UPDATE presupuestos SET fecha_emision = :fecha_emision, cliente = :cliente,
      iva = :iva, irpf_activo = :irpf_activo, irpf_porcentaje = :irpf_porcentaje, lineas = :lineas,
      estado = :estado
    WHERE id = :id`).run({
    id,
    fecha_emision: datos.fechaEmision,
    cliente: JSON.stringify(Calculos.limpiarCliente(datos.cliente)),
    iva: datos.iva,
    irpf_activo: datos.irpfActivo ? 1 : 0,
    irpf_porcentaje: datos.irpfPorcentaje,
    lineas: JSON.stringify(datos.lineas.map(Calculos.limpiarLinea)),
    estado: datos.estado || 'borrador'
  });
  return r.changes ? obtenerPresupuesto(id) : null;
}

/** Borra el presupuesto. No toca los contadores: los números borrados no se reutilizan. */
function borrarPresupuesto(id) {
  return db.prepare('DELETE FROM presupuestos WHERE id = ?').run(id).changes > 0;
}

// ---------------------------------------------------------------------------
// Copia de seguridad (contracts/copia-de-seguridad.md)
// ---------------------------------------------------------------------------

function exportarCopia() {
  const contadores = {};
  for (const f of db.prepare('SELECT anio, ultimo FROM contadores ORDER BY anio').all()) {
    contadores[String(f.anio)] = f.ultimo;
  }
  const presupuestos = listarPresupuestos().reverse(); // del más antiguo al más reciente
  return {
    app: 'PresupuestosPro',
    version: 1,
    perfil: obtenerPerfil(),
    servicios: listarServicios(),
    clientes: listarClientes(),
    presupuestos,
    contadores
  };
}

/** Sustituye todos los datos por los de la copia (ya validada) en una sola transacción. */
function restaurarCopia(copia) {
  enTransaccion(() => {
    db.exec('DELETE FROM servicios; DELETE FROM clientes; DELETE FROM presupuestos; DELETE FROM contadores;');
    guardarPerfil(Calculos.limpiarPerfil(copia.perfil));
    for (const s of copia.servicios) {
      db.prepare('INSERT INTO servicios (id, nombre, precio) VALUES (:id, :nombre, :precio)')
        .run(Object.assign({ id: s.id }, Calculos.limpiarServicio(s)));
    }
    for (const c of copia.clientes) {
      insertarCliente(Object.assign({ id: c.id }, Calculos.limpiarCliente(c)));
    }
    for (const p of copia.presupuestos) {
      insertarPresupuesto(Object.assign({ id: p.id, numero: p.numero, creadoEn: p.creadoEn },
        Calculos.limpiarPresupuesto(p)));
    }
    for (const anio of Object.keys(copia.contadores)) {
      db.prepare('INSERT INTO contadores (anio, ultimo) VALUES (?, ?)').run(Number(anio), copia.contadores[anio]);
    }
  });
}

function cerrar() {
  if (db.isOpen) db.close();
}

module.exports = {
  ARCHIVO_DB,
  enTransaccion,
  obtenerPerfil,
  guardarPerfil,
  listarServicios,
  crearServicio,
  actualizarServicio,
  borrarServicio,
  listarClientes,
  crearCliente,
  actualizarCliente,
  borrarCliente,
  crearPresupuesto,
  obtenerPresupuesto,
  listarPresupuestos,
  actualizarPresupuesto,
  borrarPresupuesto,
  exportarCopia,
  restaurarCopia,
  cerrar
};
