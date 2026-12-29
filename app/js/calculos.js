/*
 * Reglas compartidas de PresupuestosPro: importes, impuestos, totales, numeración,
 * fechas, formato y validaciones.
 *
 * Lo cargan el navegador (como script clásico: queda en window.Calculos) y el servidor
 * (require('../app/js/calculos.js')). Las reglas existen solo aquí.
 *
 * Unidades (data-model.md "Convenciones"): importes en céntimos enteros, cantidades en
 * centésimas enteras, porcentajes enteros y fechas 'AAAA-MM-DD'.
 */
(function (raiz) {
  'use strict';

  var MENOS = '−'; // signo menos tipográfico: −300,00 €

  var IVAS = [21, 10, 4, 0];
  var IRPF_HABITUALES = [0, 15, 7];
  var IRPF_PORCENTAJES = [15, 7];
  var TIPOS_CLIENTE = ['empresa', 'particular'];
  var LOGO_MAX_BYTES = 500 * 1024;

  // Estados guardados del presupuesto (spec 002, data-model.md). "caducado" solo se muestra.
  var ESTADOS = ['borrador', 'enviado', 'aceptado', 'rechazado'];
  var ETIQUETAS_ESTADO = {
    borrador: 'Borrador',
    enviado: 'Enviado',
    aceptado: 'Aceptado',
    rechazado: 'Rechazado',
    caducado: 'Caducado'
  };

  var MSG = {
    datos: 'Datos no válidos',
    fecha: 'Escribe la fecha como dd/mm/aaaa',
    logo: 'El logo debe ser una imagen PNG o JPG de menos de 500 KB',
    irpfHabitual: 'Elige una retención habitual válida',
    nombreCliente: 'Escribe el nombre del cliente',
    tipoCliente: 'Elige el tipo de cliente',
    nifCliente: 'El NIF/CIF es obligatorio para empresas y autónomos',
    nombreServicio: 'Escribe el nombre del servicio',
    precio: 'El precio no puede ser negativo',
    descripcion: 'Escribe una descripción',
    cantidad: 'La cantidad debe ser mayor que 0 (hasta 2 decimales)',
    iva: 'Elige un tipo de IVA válido',
    irpf: 'Elige una retención válida',
    cliente: 'Elige un cliente',
    copia: 'Este archivo no es una copia de seguridad válida de PresupuestosPro',
    pdfNombre: 'Falta tu nombre en Mi perfil',
    pdfNif: 'Falta tu NIF en Mi perfil',
    pdfLineas: 'Añade al menos una línea para poder descargar el presupuesto',
    exportarVacio: 'No hay presupuestos que exportar',
    exportarFallo: 'No se ha podido exportar. Inténtalo de nuevo.'
  };

  // ---------------------------------------------------------------------------
  // Números
  // ---------------------------------------------------------------------------

  /** Redondea a entero con el medio hacia arriba (todos los valores son ≥ 0). */
  function redondear(valor) {
    // Se limpia el ruido de coma flotante (p. ej. 699.9300000000001) antes de redondear.
    var limpio = Math.round(valor * 1e6) / 1e6;
    return Math.floor(limpio + 0.5);
  }

  function esEntero(v) {
    return typeof v === 'number' && Number.isInteger(v);
  }

  /** Texto con hasta 2 decimales (coma o punto) → centésimas. null si no es válido. */
  function parsearCentesimas(texto) {
    if (typeof texto !== 'string') return null;
    var t = texto.trim();
    var m = /^(\d+)(?:[.,](\d{1,2}))?$/.exec(t);
    if (!m) return null;
    var enteros = parseInt(m[1], 10);
    var dec = m[2] ? (m[2].length === 1 ? m[2] + '0' : m[2]) : '00';
    var r = enteros * 100 + parseInt(dec, 10);
    return Number.isSafeInteger(r) ? r : null;
  }

  /** "1500,50" o "1500.50" → 150050 céntimos. null si vacío, no numérico, negativo o > 2 decimales. */
  function parsearImporte(texto) {
    return parsearCentesimas(texto);
  }

  /** "2,5" → 250 centésimas. Mismas reglas que parsearImporte. */
  function parsearCantidad(texto) {
    return parsearCentesimas(texto);
  }

  function separarMiles(n) {
    return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  }

  /** 150000 → "1.500,00 €"; -30000 → "−300,00 €". */
  function formatearEuros(centimos) {
    var negativo = centimos < 0;
    var abs = Math.abs(centimos);
    var euros = Math.floor(abs / 100);
    var cent = abs % 100;
    return (negativo ? MENOS : '') + separarMiles(euros) + ',' + (cent < 10 ? '0' : '') + cent + ' €';
  }

  /** 150000 → "1500,00" (para escribir en un campo de texto, sin punto de miles). */
  function importeParaEditar(centimos) {
    var cent = centimos % 100;
    return Math.floor(centimos / 100) + ',' + (cent < 10 ? '0' : '') + cent;
  }

  /** 100 → "1"; 250 → "2,5"; 225 → "2,25". */
  function formatearCantidad(centesimas) {
    var enteros = Math.floor(centesimas / 100);
    var dec = centesimas % 100;
    if (dec === 0) return separarMiles(enteros);
    var d = (dec < 10 ? '0' : '') + dec;
    if (d.charAt(1) === '0') d = d.charAt(0);
    return separarMiles(enteros) + ',' + d;
  }

  /** Igual que formatearCantidad pero sin punto de miles (para campos de texto). */
  function cantidadParaEditar(centesimas) {
    return formatearCantidad(centesimas).replace(/\./g, '');
  }

  /** 21 → "21 %". */
  function formatearPorcentaje(p) {
    return p + ' %';
  }

  // ---------------------------------------------------------------------------
  // Fechas (texto 'AAAA-MM-DD', calendario UTC para no depender del cambio de hora)
  // ---------------------------------------------------------------------------

  function dos(n) {
    return (n < 10 ? '0' : '') + n;
  }

  function componerFecha(a, m, d) {
    return String(a).padStart(4, '0') + '-' + dos(m) + '-' + dos(d);
  }

  function esFechaValida(texto) {
    if (typeof texto !== 'string') return false;
    var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(texto);
    if (!m) return false;
    var a = +m[1], mes = +m[2], d = +m[3];
    var f = new Date(Date.UTC(a, mes - 1, d));
    return f.getUTCFullYear() === a && f.getUTCMonth() === mes - 1 && f.getUTCDate() === d;
  }

  /** '2026-12-04' → '04/12/2026'. */
  function formatearFecha(iso) {
    if (!esFechaValida(iso)) return '';
    var p = iso.split('-');
    return p[2] + '/' + p[1] + '/' + p[0];
  }

  /** '04/12/2026' → '2026-12-04'; null si no es una fecha válida. */
  function parsearFecha(texto) {
    if (typeof texto !== 'string') return null;
    var m = /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/.exec(texto.trim());
    if (!m) return null;
    var iso = componerFecha(+m[3], +m[2], +m[1]);
    return esFechaValida(iso) ? iso : null;
  }

  function sumarDias(iso, dias) {
    var p = iso.split('-');
    var f = new Date(Date.UTC(+p[0], +p[1] - 1, +p[2]));
    f.setUTCDate(f.getUTCDate() + dias);
    return componerFecha(f.getUTCFullYear(), f.getUTCMonth() + 1, f.getUTCDate());
  }

  /** Fecha local del ordenador como 'AAAA-MM-DD'. */
  function hoy() {
    var f = new Date();
    return componerFecha(f.getFullYear(), f.getMonth() + 1, f.getDate());
  }

  function fechaValidez(fechaEmision) {
    return sumarDias(fechaEmision, 30);
  }

  /**
   * Estado que se muestra (data-model.md de la 002, "Estado mostrado"): un presupuesto Enviado
   * cuya validez ya ha pasado aparece como "caducado". El último día de validez sigue vigente.
   */
  function estadoMostrado(presupuesto, hoyIso) {
    var estado = ESTADOS.indexOf(presupuesto.estado) >= 0 ? presupuesto.estado : 'borrador';
    if (estado === 'enviado' && esFechaValida(presupuesto.fechaEmision) &&
        hoyIso > fechaValidez(presupuesto.fechaEmision)) {
      return 'caducado';
    }
    return estado;
  }

  // ---------------------------------------------------------------------------
  // Identificadores y numeración
  // ---------------------------------------------------------------------------

  /** generarId('c') → 'c-1733312345678-a1b2'. */
  function generarId(prefijo) {
    var aleatorio = Math.floor(Math.random() * 0x10000).toString(16).padStart(4, '0');
    return prefijo + '-' + Date.now() + '-' + aleatorio;
  }

  /** formatearNumero(2026, 2) → '2026-002'; (2026, 1000) → '2026-1000'. */
  function formatearNumero(anio, n) {
    return anio + '-' + String(n).padStart(3, '0');
  }

  /** '2026-012' → { anio: 2026, secuencia: 12 }; null si no tiene el formato AAAA-NNN canónico. */
  function leerNumero(numero) {
    if (typeof numero !== 'string') return null;
    var m = /^(\d{4})-(\d{3,})$/.exec(numero);
    if (!m) return null;
    var anio = +m[1], secuencia = +m[2];
    if (secuencia < 1 || formatearNumero(anio, secuencia) !== numero) return null;
    return { anio: anio, secuencia: secuencia };
  }

  // ---------------------------------------------------------------------------
  // Cálculos (data-model.md "Valores calculados")
  // ---------------------------------------------------------------------------

  function importeLinea(linea) {
    return redondear((linea.cantidad * linea.precio) / 100);
  }

  function calcularTotales(presupuesto) {
    var base = 0;
    (presupuesto.lineas || []).forEach(function (l) {
      base += importeLinea(l);
    });
    var retencionAplicable = !!presupuesto.irpfActivo &&
      !!presupuesto.cliente && presupuesto.cliente.tipo === 'empresa';
    var iva = redondear((base * presupuesto.iva) / 100);
    var retencion = retencionAplicable ? redondear((base * presupuesto.irpfPorcentaje) / 100) : 0;
    return {
      base: base,
      iva: iva,
      retencion: retencion,
      total: base + iva - retencion,
      retencionAplicable: retencionAplicable
    };
  }

  // ---------------------------------------------------------------------------
  // Limpieza: deja solo los campos conocidos, con textos sin espacios sobrantes.
  // Los valores que no son del tipo esperado se dejan tal cual para que la validación
  // los rechace.
  // ---------------------------------------------------------------------------

  function limpiarTexto(v) {
    if (v === undefined || v === null) return '';
    return typeof v === 'string' ? v.trim() : v;
  }

  function limpiarPerfil(d) {
    d = d || {};
    return {
      nombre: limpiarTexto(d.nombre),
      nif: limpiarTexto(d.nif),
      direccion: limpiarTexto(d.direccion),
      email: limpiarTexto(d.email),
      telefono: limpiarTexto(d.telefono),
      logo: limpiarTexto(d.logo),
      irpfHabitual: d.irpfHabitual
    };
  }

  function limpiarCliente(d) {
    d = d || {};
    return {
      nombre: limpiarTexto(d.nombre),
      tipo: d.tipo,
      nif: limpiarTexto(d.nif),
      direccion: limpiarTexto(d.direccion),
      email: limpiarTexto(d.email),
      telefono: limpiarTexto(d.telefono)
    };
  }

  function limpiarServicio(d) {
    d = d || {};
    return { nombre: limpiarTexto(d.nombre), precio: d.precio };
  }

  function limpiarLinea(d) {
    d = d || {};
    return { id: d.id, descripcion: limpiarTexto(d.descripcion), cantidad: d.cantidad, precio: d.precio };
  }

  /** Campos editables de un presupuesto (los que admite PUT /api/presupuestos/:id). */
  function limpiarPresupuesto(d) {
    d = d || {};
    return {
      estado: d.estado === undefined ? 'borrador' : d.estado,
      fechaEmision: d.fechaEmision,
      cliente: d.cliente && typeof d.cliente === 'object' ? limpiarCliente(d.cliente) : d.cliente,
      iva: d.iva,
      irpfActivo: d.irpfActivo,
      irpfPorcentaje: d.irpfPorcentaje,
      lineas: Array.isArray(d.lineas) ? d.lineas.map(function (l) {
        return l && typeof l === 'object' ? limpiarLinea(l) : l;
      }) : d.lineas
    };
  }

  // ---------------------------------------------------------------------------
  // Validaciones: devuelven { ok, errores: { campo: mensaje } }
  // ---------------------------------------------------------------------------

  function resultado(errores) {
    return { ok: Object.keys(errores).length === 0, errores: errores };
  }

  function esObjeto(v) {
    return v !== null && typeof v === 'object' && !Array.isArray(v);
  }

  function noVacio(v) {
    return typeof v === 'string' && v.trim() !== '';
  }

  function textoOpcional(v) {
    return v === undefined || v === null || typeof v === 'string';
  }

  function tamanoBase64(b64) {
    var relleno = b64.endsWith('==') ? 2 : b64.endsWith('=') ? 1 : 0;
    return Math.floor((b64.length * 3) / 4) - relleno;
  }

  function logoValido(logo) {
    if (logo === undefined || logo === null || logo === '') return true;
    if (typeof logo !== 'string') return false;
    var m = /^data:image\/(png|jpeg);base64,([A-Za-z0-9+/]+={0,2})$/.exec(logo);
    if (!m) return false;
    var datos = m[2];
    // El contenido debe ser de verdad PNG o JPG (cabecera del archivo).
    var esPng = datos.indexOf('iVBORw0KGgo') === 0;
    var esJpg = datos.indexOf('/9j/') === 0;
    if (!esPng && !esJpg) return false;
    return tamanoBase64(datos) <= LOGO_MAX_BYTES;
  }

  /** Perfil.nombre y Perfil.nif no se exigen al guardar (solo al descargar el PDF). */
  function validarPerfil(p) {
    var e = {};
    if (!esObjeto(p)) return resultado({ perfil: MSG.datos });
    ['nombre', 'nif', 'direccion', 'email', 'telefono'].forEach(function (c) {
      if (!textoOpcional(p[c])) e[c] = MSG.datos;
    });
    if (!logoValido(p.logo)) e.logo = MSG.logo;
    if (IRPF_HABITUALES.indexOf(p.irpfHabitual) < 0) e.irpfHabitual = MSG.irpfHabitual;
    return resultado(e);
  }

  function validarCliente(c) {
    var e = {};
    if (!esObjeto(c)) return resultado({ cliente: MSG.datos });
    if (!noVacio(c.nombre)) e.nombre = MSG.nombreCliente;
    if (TIPOS_CLIENTE.indexOf(c.tipo) < 0) e.tipo = MSG.tipoCliente;
    if (!textoOpcional(c.nif)) e.nif = MSG.datos;
    else if (c.tipo === 'empresa' && !noVacio(c.nif)) e.nif = MSG.nifCliente;
    ['direccion', 'email', 'telefono'].forEach(function (k) {
      if (!textoOpcional(c[k])) e[k] = MSG.datos;
    });
    return resultado(e);
  }

  function validarServicio(s) {
    var e = {};
    if (!esObjeto(s)) return resultado({ servicio: MSG.datos });
    if (!noVacio(s.nombre)) e.nombre = MSG.nombreServicio;
    if (!esEntero(s.precio) || s.precio < 0) e.precio = MSG.precio;
    return resultado(e);
  }

  function validarLinea(l) {
    var e = {};
    if (!esObjeto(l)) return resultado({ linea: MSG.datos });
    if (!noVacio(l.descripcion)) e.descripcion = MSG.descripcion;
    if (!esEntero(l.cantidad) || l.cantidad <= 0) e.cantidad = MSG.cantidad;
    if (!esEntero(l.precio) || l.precio < 0) e.precio = MSG.precio;
    return resultado(e);
  }

  function validarPresupuesto(d) {
    var e = {};
    if (!esObjeto(d)) return resultado({ presupuesto: MSG.datos });
    // Sin estado (copias anteriores a la 002) vale: se toma como borrador.
    if (d.estado !== undefined && ESTADOS.indexOf(d.estado) < 0) e.estado = MSG.datos;
    if (!esFechaValida(d.fechaEmision)) e.fechaEmision = MSG.fecha;
    var rc = validarCliente(d.cliente);
    if (!rc.ok) e.cliente = rc.errores[Object.keys(rc.errores)[0]];
    if (IVAS.indexOf(d.iva) < 0) e.iva = MSG.iva;
    if (typeof d.irpfActivo !== 'boolean') e.irpfActivo = MSG.irpf;
    if (IRPF_PORCENTAJES.indexOf(d.irpfPorcentaje) < 0) e.irpfPorcentaje = MSG.irpf;
    if (!Array.isArray(d.lineas)) {
      e.lineas = MSG.datos;
    } else {
      var ids = {};
      for (var i = 0; i < d.lineas.length; i++) {
        var l = d.lineas[i];
        var rl = validarLinea(l);
        if (!rl.ok) { e.lineas = rl.errores[Object.keys(rl.errores)[0]]; break; }
        if (!noVacio(l.id) || ids[l.id]) { e.lineas = MSG.datos; break; }
        ids[l.id] = true;
      }
    }
    return resultado(e);
  }

  /** Dato del perfil que falta para poder generar cualquier PDF, o null. */
  function motivoBloqueoPerfil(perfil) {
    if (!perfil || !noVacio(perfil.nombre)) return MSG.pdfNombre;
    if (!noVacio(perfil.nif)) return MSG.pdfNif;
    return null;
  }

  /** Primer motivo que impide descargar el PDF, o null (data-model.md "Condiciones…"). */
  function motivoBloqueoPdf(perfil, presupuesto) {
    var motivoPerfil = motivoBloqueoPerfil(perfil);
    if (motivoPerfil) return motivoPerfil;
    if (!presupuesto || !Array.isArray(presupuesto.lineas) || presupuesto.lineas.length === 0) {
      return MSG.pdfLineas;
    }
    return null;
  }

  // ---------------------------------------------------------------------------
  // Exportación en .zip (spec 003, data-model.md)
  // ---------------------------------------------------------------------------

  /** "2026-001 - Estudio García.pdf": nombre válido en Windows y macOS (FR-006, FR-007). */
  function nombreArchivoPdf(presupuesto) {
    var limpio = presupuesto.cliente.nombre.normalize('NFC')
      .replace(/[/\\:*?"<>|\u0000-\u001f\u007f-\u009f]/g, '-');
    // Array.from separa por caracteres completos: el recorte no parte un emoji. Los espacios y
    // puntos finales se quitan después, porque el recorte puede dejar uno al final.
    var cliente = Array.from(limpio).slice(0, 80).join('').replace(/[\s.]+$/, '');
    return presupuesto.numero + (cliente ? ' - ' + cliente : '') + '.pdf';
  }

  /** Aviso final de la exportación, con los números que van sin PDF (FR-011, FR-012). */
  function avisoSinPdf(numeros) {
    if (numeros.length === 0) return 'Copia descargada';
    return 'Copia descargada. ' +
      (numeros.length === 1 ? 'Va sin PDF, porque no tiene líneas: ' : 'Van sin PDF, porque no tienen líneas: ') +
      numeros.join(', ');
  }

  /**
   * Comprueba un archivo de copia de seguridad (contracts/copia-de-seguridad.md "Importar").
   * Acepta el texto del archivo o el objeto ya leído.
   */
  function validarCopia(entrada) {
    var malo = resultado({ copia: MSG.copia });
    var c = entrada;
    if (typeof entrada === 'string') {
      try { c = JSON.parse(entrada); } catch (err) { return malo; }
    }
    if (!esObjeto(c)) return malo;
    if (c.app !== 'PresupuestosPro' || c.version !== 1) return malo;
    if (!esObjeto(c.perfil)) return malo;
    if (!Array.isArray(c.servicios) || !Array.isArray(c.clientes) || !Array.isArray(c.presupuestos)) return malo;
    if (!esObjeto(c.contadores)) return malo;

    if (!validarPerfil(c.perfil).ok) return malo;

    function idsUnicos(lista, validar) {
      var vistos = {};
      for (var i = 0; i < lista.length; i++) {
        var x = lista[i];
        if (!esObjeto(x) || !noVacio(x.id) || vistos[x.id]) return false;
        vistos[x.id] = true;
        if (!validar(x).ok) return false;
      }
      return true;
    }
    if (!idsUnicos(c.servicios, validarServicio)) return malo;
    if (!idsUnicos(c.clientes, validarCliente)) return malo;
    if (!idsUnicos(c.presupuestos, validarPresupuesto)) return malo;

    var contadores = {};
    var anios = Object.keys(c.contadores);
    for (var i = 0; i < anios.length; i++) {
      var v = c.contadores[anios[i]];
      if (!/^\d{4}$/.test(anios[i]) || !esEntero(v) || v < 1) return malo;
      contadores[+anios[i]] = v;
    }

    var numeros = {};
    var maxPorAnio = {};
    for (var j = 0; j < c.presupuestos.length; j++) {
      var p = c.presupuestos[j];
      var n = leerNumero(p.numero);
      if (!n || numeros[p.numero] || !esFechaValida(p.creadoEn)) return malo;
      numeros[p.numero] = true;
      if (!maxPorAnio[n.anio] || n.secuencia > maxPorAnio[n.anio]) maxPorAnio[n.anio] = n.secuencia;
    }
    var aniosUsados = Object.keys(maxPorAnio);
    for (var k = 0; k < aniosUsados.length; k++) {
      var a = aniosUsados[k];
      if (!(contadores[a] >= maxPorAnio[a])) return malo;
    }
    return resultado({});
  }

  var Calculos = {
    MENSAJES: MSG,
    IVAS: IVAS,
    ESTADOS: ESTADOS,
    ETIQUETAS_ESTADO: ETIQUETAS_ESTADO,
    // números y formato
    redondear: redondear,
    parsearImporte: parsearImporte,
    parsearCantidad: parsearCantidad,
    formatearEuros: formatearEuros,
    importeParaEditar: importeParaEditar,
    formatearCantidad: formatearCantidad,
    cantidadParaEditar: cantidadParaEditar,
    formatearPorcentaje: formatearPorcentaje,
    // fechas
    formatearFecha: formatearFecha,
    parsearFecha: parsearFecha,
    sumarDias: sumarDias,
    hoy: hoy,
    esFechaValida: esFechaValida,
    fechaValidez: fechaValidez,
    estadoMostrado: estadoMostrado,
    // identificadores y numeración
    generarId: generarId,
    formatearNumero: formatearNumero,
    leerNumero: leerNumero,
    // cálculos
    importeLinea: importeLinea,
    calcularTotales: calcularTotales,
    // limpieza
    limpiarPerfil: limpiarPerfil,
    limpiarCliente: limpiarCliente,
    limpiarServicio: limpiarServicio,
    limpiarLinea: limpiarLinea,
    limpiarPresupuesto: limpiarPresupuesto,
    // validaciones
    validarPerfil: validarPerfil,
    validarCliente: validarCliente,
    validarServicio: validarServicio,
    validarLinea: validarLinea,
    validarPresupuesto: validarPresupuesto,
    motivoBloqueoPerfil: motivoBloqueoPerfil,
    motivoBloqueoPdf: motivoBloqueoPdf,
    validarCopia: validarCopia,
    // exportación
    nombreArchivoPdf: nombreArchivoPdf,
    avisoSinPdf: avisoSinPdf
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = Calculos;
  } else {
    raiz.Calculos = Calculos;
  }
})(this);
