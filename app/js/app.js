/*
 * Navegación y pantallas de PresupuestosPro (contracts/pantallas.md).
 * Usa Calculos (reglas), Api (servidor), Pdf (PDF del presupuesto) y Zip (exportación).
 */
(function () {
  'use strict';

  var C = window.Calculos;
  var M = C.MENSAJES;
  var pantalla = document.getElementById('pantalla');
  var turno = 0;              // cambia en cada navegación: descarta respuestas de pantallas ya cerradas
  var avisoPendiente = null;  // aviso para mostrar después de navegar
  var temporizadorAviso = null;
  var contadorIds = 0;
  var exportando = false;     // hay una exportación en marcha: sigue aunque se cambie de pantalla
  var botonExportar = null;   // el último que se ha pintado en el listado

  // ---------------------------------------------------------------------------
  // Utilidades de DOM (sin innerHTML: los textos del usuario nunca se interpretan como HTML)
  // ---------------------------------------------------------------------------

  function el(etiqueta, props) {
    var nodo = document.createElement(etiqueta);
    if (props) {
      Object.keys(props).forEach(function (k) {
        var v = props[k];
        if (v === undefined || v === null) return;
        if (k.indexOf('on') === 0 && typeof v === 'function') nodo.addEventListener(k.slice(2), v);
        else if (k in nodo) nodo[k] = v;
        else nodo.setAttribute(k, v);
      });
    }
    for (var i = 2; i < arguments.length; i++) anadir(nodo, arguments[i]);
    return nodo;
  }

  function anadir(nodo, hijo) {
    if (hijo === undefined || hijo === null || hijo === false) return;
    if (Array.isArray(hijo)) { hijo.forEach(function (h) { anadir(nodo, h); }); return; }
    nodo.append(hijo instanceof Node ? hijo : document.createTextNode(String(hijo)));
  }

  function nuevoId() {
    contadorIds += 1;
    return 'campo-' + contadorIds;
  }

  /** Campo con etiqueta, control y hueco para el mensaje de error. */
  function campo(etiqueta, control) {
    if (!control.id) control.id = nuevoId();
    var error = el('span', { className: 'error-campo', role: 'alert' });
    control._error = error;
    var etiquetaNodo = el('label', { htmlFor: control.id }, etiqueta);
    control._etiqueta = etiquetaNodo;
    return el('div', { className: 'campo' }, etiquetaNodo, control, error);
  }

  /** Control con solo el hueco del error (para celdas de tabla). */
  function conError(control, etiquetaAccesible) {
    var error = el('span', { className: 'error-campo', role: 'alert' });
    control._error = error;
    if (etiquetaAccesible) control.setAttribute('aria-label', etiquetaAccesible);
    return el('div', { className: 'campo' }, control, error);
  }

  function errorCampo(control, mensaje) {
    control.classList.toggle('con-error', !!mensaje);
    if (control._error) control._error.textContent = mensaje || '';
  }

  function texto(valor, props) {
    return el('input', Object.assign({ type: 'text', value: valor || '' }, props || {}));
  }

  function opcion(valor, etiqueta) {
    return el('option', { value: valor }, etiqueta);
  }

  function radios(nombre, opciones, actual, alCambiar) {
    var grupo = el('div', { className: 'opciones', role: 'radiogroup' });
    grupo._inputs = opciones.map(function (o) {
      var input = el('input', { type: 'radio', name: nombre, value: String(o[0]), checked: o[0] === actual });
      if (alCambiar) input.addEventListener('change', function () { if (input.checked) alCambiar(o[0]); });
      grupo.append(el('label', null, input, o[1]));
      return input;
    });
    grupo.valor = function () {
      var marcado = grupo._inputs.filter(function (i) { return i.checked; })[0];
      return marcado ? Number(marcado.value) : null;
    };
    return grupo;
  }

  /** Etiqueta de estado: la misma en el listado, en Inicio y en el presupuesto (FR-012). */
  function etiquetaEstado(valor) {
    return el('span', { className: 'estado estado-' + valor }, C.ETIQUETAS_ESTADO[valor]);
  }

  /** "1 presupuesto" / "3 presupuestos" (FR-025). */
  function cuenta(n, singular, plural) {
    return n + ' ' + (n === 1 ? singular : plural);
  }

  /** Título de la pantalla y, si los hay, sus botones. */
  function cabeceraPantalla(titulo, botones) {
    return el('div', { className: 'cabecera-pantalla' }, el('h1', null, titulo),
      botones && el('div', { className: 'barra' }, botones));
  }

  /** Hoja blanca. Si tiene varias partes, cada una es un bloque() y las separa una línea fina. */
  function hoja() {
    return el.apply(null, ['div', { className: 'hoja' }].concat(Array.prototype.slice.call(arguments)));
  }

  function bloque() {
    return el.apply(null, ['section', { className: 'bloque' }].concat(Array.prototype.slice.call(arguments)));
  }

  /** Formulario que se abre dentro de un bloque, sin hoja propia. */
  function anexo() {
    return el.apply(null, ['div', { className: 'anexo' }].concat(Array.prototype.slice.call(arguments)));
  }

  // ---------------------------------------------------------------------------
  // Avisos y confirmaciones
  // ---------------------------------------------------------------------------

  function mostrarAviso(mensaje, tipo) {
    var aviso = document.getElementById('aviso');
    clearTimeout(temporizadorAviso);
    aviso.textContent = mensaje;
    aviso.className = 'aviso' + (tipo ? ' aviso-' + tipo : '');
    if (tipo === 'error') aviso.setAttribute('role', 'alert');
    else aviso.removeAttribute('role');
    aviso.hidden = false;
    if (tipo === 'ok') temporizadorAviso = setTimeout(limpiarAviso, 4000);
  }

  function limpiarAviso() {
    clearTimeout(temporizadorAviso);
    document.getElementById('aviso').hidden = true;
  }

  /** Muestra el error de una llamada al servidor (el de conexión ya lo muestra api.js). */
  function fallo(err) {
    if (err && err.estado === 0) return;
    console.error(err);
    mostrarAviso(err && err.message ? err.message : M.datos, 'error');
  }

  function confirmarBorrado(que) {
    return window.confirm('¿Borrar ' + que + '? Esta acción no se puede deshacer');
  }

  // ---------------------------------------------------------------------------
  // Navegación por hash
  // ---------------------------------------------------------------------------

  function irA(hash, mensaje, tipo) {
    avisoPendiente = mensaje ? { texto: mensaje, tipo: tipo || 'error' } : null;
    if (location.hash === hash) render();
    else location.hash = hash;
  }

  function marcarMenu(seccion) {
    document.querySelectorAll('.menu a').forEach(function (a) {
      var activa = a.getAttribute('data-seccion') === seccion;
      a.classList.toggle('activa', activa);
      if (activa) a.setAttribute('aria-current', 'page');
      else a.removeAttribute('aria-current');
    });
  }

  function render() {
    turno += 1;
    var t = turno;
    limpiarAviso();
    if (avisoPendiente) {
      mostrarAviso(avisoPendiente.texto, avisoPendiente.tipo);
      avisoPendiente = null;
    }
    var hash = location.hash.replace(/^#/, '');
    if (!hash) {
      history.replaceState(null, '', '#inicio');
      hash = 'inicio';
    }
    var m = /^presupuesto\/(.+)$/.exec(hash);
    pantalla.replaceChildren();
    window.scrollTo(0, 0);
    if (m) {
      marcarMenu('presupuestos');
      return ejecutar(pantallaPresupuesto, decodeURIComponent(m[1]), t);
    }
    var pantallas = {
      inicio: pantallaInicio,
      presupuestos: pantallaPresupuestos,
      clientes: pantallaClientes,
      servicios: pantallaServicios,
      perfil: pantallaPerfil
    };
    if (!pantallas[hash]) {
      location.replace('#inicio');
      return;
    }
    marcarMenu(hash);
    ejecutar(pantallas[hash], t);
  }

  function ejecutar(fn) {
    var args = Array.prototype.slice.call(arguments, 1);
    Promise.resolve().then(function () { return fn.apply(null, args); }).catch(fallo);
  }

  function vigente(t) {
    return t === turno;
  }

  // ---------------------------------------------------------------------------
  // Lectura de importes escritos por el freelancer
  // ---------------------------------------------------------------------------

  /** { valor, error } para un precio escrito con coma o punto decimal. */
  function leerPrecio(textoPrecio) {
    var valor = C.parsearImporte(textoPrecio);
    if (valor !== null) return { valor: valor, error: '' };
    var t = (textoPrecio || '').trim();
    if (/^-/.test(t) || /^−/.test(t)) return { valor: null, error: M.precio };
    return { valor: null, error: 'Escribe el precio con hasta 2 decimales, por ejemplo 1500,50' };
  }

  function leerCantidad(textoCantidad) {
    var valor = C.parsearCantidad(textoCantidad);
    if (valor === null || valor <= 0) return { valor: null, error: M.cantidad };
    return { valor: valor, error: '' };
  }

  // ---------------------------------------------------------------------------
  // PDF (mismo flujo desde el listado y desde el presupuesto)
  // ---------------------------------------------------------------------------

  function descargarPdf(presupuesto) {
    return Api.get('/api/perfil').then(function (perfil) {
      var motivo = C.motivoBloqueoPdf(perfil, presupuesto);
      if (motivo) {
        mostrarAviso(motivo, 'error');
        return;
      }
      limpiarAviso();
      Pdf.descargar(perfil, presupuesto);
    }).catch(fallo);
  }

  function descargarBlob(blob, nombre) {
    var enlace = el('a', { href: URL.createObjectURL(blob), download: nombre });
    document.body.append(enlace);
    enlace.click();
    enlace.remove();
    setTimeout(function () { URL.revokeObjectURL(enlace.href); }, 1000);
  }

  // ---------------------------------------------------------------------------
  // Exportar todo en un .zip (spec 003). No depende de ninguna pantalla: no usa vigente(t).
  // ---------------------------------------------------------------------------

  /** null lo oculta. */
  function mostrarProgreso(mensaje) {
    var progreso = document.getElementById('progreso-exportacion');
    progreso.textContent = mensaje || '';
    progreso.hidden = !mensaje;
  }

  /** Aviso que solo se quita con Cerrar o al empezar otra exportación (FR-011). null lo oculta. */
  function mostrarResultado(mensaje) {
    document.getElementById('aviso-exportacion').hidden = !mensaje;
    document.getElementById('aviso-exportacion-texto').textContent = mensaje || '';
  }

  /**
   * Deja que el navegador pinte el avance y atienda clics antes de cada PDF. En una pestaña que no
   * se ve no hay nada que pintar y los navegadores ralentizan mucho setTimeout: ahí basta con
   * MessageChannel. El límite de 100 ms es por si la pestaña se oculta mientras se espera.
   */
  function pausa() {
    return new Promise(function (resolver) {
      var canal = new MessageChannel();
      function seguir() { canal.port2.postMessage(null); }
      canal.port1.onmessage = function () {
        canal.port1.close();
        resolver();
      };
      if (document.hidden) {
        seguir();
        return;
      }
      requestAnimationFrame(seguir);
      setTimeout(seguir, 100);
    });
  }

  async function exportarTodo() {
    if (exportando) return;
    exportando = true;
    botonExportar.disabled = true;
    limpiarAviso();
    mostrarResultado(null);
    try {
      var fecha = new Date();
      var nombreZip = 'presupuestospro-copia-' + C.hoy() + '.zip';
      // Una sola lectura: los PDF y el archivo de datos salen de los mismos datos (FR-019).
      var copia = await Api.archivo('/api/copia');
      var bytesCopia = new Uint8Array(await copia.blob.arrayBuffer());
      var datos = JSON.parse(new TextDecoder().decode(bytesCopia));

      var motivo = datos.presupuestos.length === 0 ? M.exportarVacio : C.motivoBloqueoPerfil(datos.perfil);
      if (motivo) {
        mostrarAviso(motivo, 'error');
        return;
      }

      var conLineas = datos.presupuestos.filter(function (p) { return p.lineas.length > 0; });
      var sinPdf = datos.presupuestos.filter(function (p) { return p.lineas.length === 0; })
        .map(function (p) { return p.numero; });
      var archivos = [];
      for (var i = 0; i < conLineas.length; i++) {
        mostrarProgreso('Generando ' + (i + 1) + ' de ' + conLineas.length + '…');
        await pausa();
        archivos.push({ nombre: C.nombreArchivoPdf(conLineas[i]), datos: await Pdf.generar(datos.perfil, conLineas[i]) });
      }
      archivos.push({ nombre: copia.nombre, datos: bytesCopia });
      descargarBlob(Zip.crear(archivos, fecha), nombreZip);

      if (sinPdf.length) mostrarResultado(C.avisoSinPdf(sinPdf));
      else mostrarAviso(C.avisoSinPdf(sinPdf), 'ok');
    } catch (e) {
      if (e && e.estado === 0) return; // el aviso de conexión ya lo muestra api.js
      console.error(e);
      mostrarAviso(M.exportarFallo, 'error');
    } finally {
      mostrarProgreso(null);
      exportando = false;
      botonExportar.disabled = false;
    }
  }

  // ---------------------------------------------------------------------------
  // Inicio (spec 002, contracts/pantallas.md §Inicio)
  // ---------------------------------------------------------------------------

  async function pantallaInicio(t) {
    // Mientras llegan los datos solo se ve el título: nunca cifras provisionales.
    pantalla.append(cabeceraPantalla('Inicio'));
    var datos = null;
    try {
      var r = await Promise.all([
        Api.get('/api/perfil'), Api.get('/api/presupuestos'), Api.get('/api/clientes'), Api.get('/api/servicios')
      ]);
      datos = { perfil: r[0], presupuestos: r[1], clientes: r[2], servicios: r[3] };
    } catch (e) {
      if (!vigente(t)) return;
      fallo(e);
    }
    if (!vigente(t)) return;

    // Todo o nada: si falla cualquier dato, no se muestra ninguna cifra, solo los accesos.
    if (!datos) {
      pantalla.append(hoja(accesos(null)));
      return;
    }

    var hoy = C.hoy();
    var recuento = {};
    C.ESTADOS.concat('caducado').forEach(function (e) { recuento[e] = 0; });
    datos.presupuestos.forEach(function (p) { recuento[C.estadoMostrado(p, hoy)] += 1; });
    var orden = ['borrador', 'enviado', 'aceptado', 'rechazado', 'caducado'];
    var total = datos.presupuestos.length;

    var perfil = datos.perfil || {};
    var perfilIncompleto = !(perfil.nombre || '').trim() || !(perfil.nif || '').trim();
    var invitacion = null;
    if (perfilIncompleto) {
      invitacion = bloque(el('div', { className: 'invitacion' },
        el('p', null, 'Empieza completando tu perfil: tu nombre y tu NIF aparecen en cada presupuesto.'),
        el('a', { className: 'boton primario', href: '#perfil' }, 'Completar perfil')));
    } else if (datos.clientes.length === 0) {
      invitacion = bloque(el('div', { className: 'invitacion' },
        el('p', null, 'Da de alta a tu primer cliente para crear presupuestos.'),
        el('a', { className: 'boton primario', href: '#clientes' }, 'Ir a Clientes')));
    }

    pantalla.append(hoja(
      invitacion,
      bloque(
        el('h2', null, 'Tus presupuestos'),
        el('ul', { className: 'contadores' }, orden.map(function (estado) {
          return el('li', { className: 'contador contador-' + estado },
            el('span', { className: 'contador-cifra' }, String(recuento[estado])),
            etiquetaEstado(estado));
        })),
        el('p', { className: 'total-presupuestos' }, 'Total: ' + cuenta(total, 'presupuesto', 'presupuestos'))),
      bloque(accesos({ presupuestos: total, clientes: datos.clientes.length, servicios: datos.servicios.length }))));

    function accesos(n) {
      function acceso(href, titulo, textoAcceso) {
        return el('li', null, el('a', { href: href },
          el('span', { className: 'indice-titulo' }, titulo),
          textoAcceso ? el('span', { className: 'indice-texto' }, textoAcceso) : null));
      }
      return el('ul', { className: 'indice', 'aria-label': 'Secciones' },
        acceso('#presupuestos', 'Presupuestos', n && cuenta(n.presupuestos, 'presupuesto', 'presupuestos')),
        acceso('#clientes', 'Clientes', n && cuenta(n.clientes, 'cliente', 'clientes')),
        acceso('#servicios', 'Catálogo', n && cuenta(n.servicios, 'servicio', 'servicios')),
        acceso('#perfil', 'Perfil', 'Tus datos, logo y copia de seguridad'));
    }
  }

  // ---------------------------------------------------------------------------
  // Presupuestos (listado)
  // ---------------------------------------------------------------------------

  async function pantallaPresupuestos(t) {
    var presupuestos = await Api.get('/api/presupuestos');
    if (!vigente(t)) return;

    var zonaNuevo = el('div');
    var botonNuevo = el('button', { className: 'primario', type: 'button', onclick: abrirNuevo }, 'Nuevo presupuesto');
    botonExportar = el('button', { type: 'button', disabled: exportando, onclick: exportarTodo }, 'Exportar todo (.zip)');

    pantalla.append(
      cabeceraPantalla('Presupuestos', [botonNuevo, botonExportar]),
      zonaNuevo,
      hoja(presupuestos.length ? tablaPresupuestos() : el('p', { className: 'vacio' }, 'Aún no tienes presupuestos'))
    );

    async function abrirNuevo() {
      var clientes;
      try { clientes = await Api.get('/api/clientes'); } catch (e) { fallo(e); return; }
      if (!vigente(t)) return;
      if (clientes.length === 0) {
        zonaNuevo.replaceChildren(hoja(
          el('p', null, 'Primero da de alta a un cliente'),
          el('button', { className: 'primario', type: 'button', onclick: function () { location.hash = '#clientes'; } }, 'Ir a Clientes')
        ));
        return;
      }
      var select = el('select', null, clientes.map(function (c) { return opcion(c.id, c.nombre); }));
      var crear = el('button', { className: 'primario', type: 'submit' }, 'Crear presupuesto');
      var formulario = el('form', {
        onsubmit: async function (ev) {
          ev.preventDefault();
          crear.disabled = true;
          try {
            var p = await Api.post('/api/presupuestos', { clienteId: select.value });
            location.hash = '#presupuesto/' + encodeURIComponent(p.id);
          } catch (e) {
            crear.disabled = false;
            fallo(e);
          }
        }
      },
      el('h2', null, 'Nuevo presupuesto'),
      el('div', { className: 'formulario' }, campo('Cliente', select)),
      el('div', { className: 'barra barra-pie' },
        crear,
        el('button', { type: 'button', onclick: function () { zonaNuevo.replaceChildren(); } }, 'Cancelar')));
      zonaNuevo.replaceChildren(hoja(formulario));
      select.focus();
    }

    function tablaPresupuestos() {
      var hoy = C.hoy();
      var cuerpo = el('tbody');
      presupuestos.forEach(function (p) {
        var totales = C.calcularTotales(p);
        cuerpo.append(el('tr', null,
          el('td', { className: 'fijo' }, p.numero),
          el('td', { className: 'nombre' }, p.cliente.nombre),
          el('td', null, etiquetaEstado(C.estadoMostrado(p, hoy))),
          el('td', { className: 'fijo' }, C.formatearFecha(p.fechaEmision)),
          el('td', { className: 'num' }, C.formatearEuros(totales.total)),
          el('td', { className: 'acciones' },
            el('button', { type: 'button', className: 'accion', onclick: function () { location.hash = '#presupuesto/' + encodeURIComponent(p.id); } }, 'Abrir'),
            el('button', { type: 'button', className: 'accion', onclick: function () { descargarPdf(p); } }, 'Descargar PDF'),
            el('button', { type: 'button', className: 'accion borrar', onclick: function () { borrar(p); } }, 'Borrar'))
        ));
      });
      return el('div', { className: 'tabla-envoltorio' }, el('table', null,
        el('thead', null, el('tr', null,
          el('th', null, 'Número'), el('th', null, 'Cliente'), el('th', null, 'Estado'), el('th', null, 'Fecha de emisión'),
          el('th', { className: 'num' }, 'Total'), el('th', null, ''))),
        cuerpo));
    }

    async function borrar(p) {
      if (!confirmarBorrado('el presupuesto ' + p.numero)) return;
      try {
        await Api.delete('/api/presupuestos/' + encodeURIComponent(p.id));
      } catch (e) {
        if (e.estado !== 404) { fallo(e); return; }
      }
      if (vigente(t)) render();
    }
  }

  // ---------------------------------------------------------------------------
  // Presupuesto (edición). Sin botón "Guardar": cada cambio válido se guarda al salir del campo.
  // ---------------------------------------------------------------------------

  var CAMPOS_COPIA_CLIENTE = ['nombre', 'tipo', 'nif', 'direccion', 'email', 'telefono'];

  function mismoCliente(a, b) {
    return CAMPOS_COPIA_CLIENTE.every(function (k) { return (a[k] || '') === (b[k] || ''); });
  }

  async function pantallaPresupuesto(id, t) {
    var url = '/api/presupuestos/' + encodeURIComponent(id);
    var p, clientes;
    try {
      var r = await Promise.all([Api.get(url), Api.get('/api/clientes')]);
      p = r[0];
      clientes = r[1];
    } catch (e) {
      if (!vigente(t)) return;
      if (e.estado === 404) irA('#presupuestos', e.message);
      else fallo(e);
      return;
    }
    if (!vigente(t)) return;

    // --- Guardado automático (en cola: nunca dos envíos a la vez) ---
    var guardando = false;
    var pendiente = false;
    function guardar() {
      if (guardando) { pendiente = true; return; }
      guardando = true;
      Api.put(url, {
        estado: p.estado,
        fechaEmision: p.fechaEmision,
        cliente: p.cliente,
        iva: p.iva,
        irpfActivo: p.irpfActivo,
        irpfPorcentaje: p.irpfPorcentaje,
        lineas: p.lineas
      }).catch(function (e) {
        if (e.estado === 404) {
          pendiente = false;
          if (vigente(t)) irA('#presupuestos', e.message);
        } else {
          fallo(e);
        }
      }).then(function () {
        guardando = false;
        if (pendiente) { pendiente = false; guardar(); }
      });
    }

    // --- Cabecera ---
    var validez = el('div', { className: 'dato-fijo' });
    var zonaCaducidad = el('div', { className: 'zona-caducidad' });
    function pintarCaducidad() {
      zonaCaducidad.replaceChildren();
      if (C.estadoMostrado(p, C.hoy()) !== 'caducado') return;
      zonaCaducidad.append(etiquetaEstado('caducado'), el('p', { className: 'nota-caducidad' },
        'La validez venció el ' + C.formatearFecha(C.fechaValidez(p.fechaEmision)) +
        '. Cambia la fecha de emisión o marca la respuesta del cliente.'));
    }
    function pintarValidez(fecha) {
      validez.textContent = C.formatearFecha(C.fechaValidez(fecha));
    }
    pintarValidez(p.fechaEmision);
    var inputFecha = texto(C.formatearFecha(p.fechaEmision), {
      placeholder: 'dd/mm/aaaa',
      inputMode: 'numeric',
      oninput: function () {
        var iso = C.parsearFecha(inputFecha.value);
        if (iso) { errorCampo(inputFecha, ''); pintarValidez(iso); }
      },
      onchange: function () {
        var iso = C.parsearFecha(inputFecha.value);
        if (!iso) { errorCampo(inputFecha, M.fecha); return; }
        errorCampo(inputFecha, '');
        inputFecha.value = C.formatearFecha(iso);
        pintarValidez(iso);
        if (iso !== p.fechaEmision) { p.fechaEmision = iso; guardar(); }
        pintarCaducidad();
      }
    });
    if (C.ESTADOS.indexOf(p.estado) < 0) p.estado = 'borrador';
    var selectEstado = el('select', {
      onchange: function () {
        // Si el guardado falla, se avisa como en cualquier guardado y el valor elegido se mantiene.
        p.estado = selectEstado.value;
        guardar();
        pintarMarca();
        pintarCaducidad();
      }
    }, C.ESTADOS.map(function (e) { return opcion(e, C.ETIQUETAS_ESTADO[e]); }));
    selectEstado.value = p.estado;
    // Un desplegable no admite dibujos dentro: la marca del estado elegido va superpuesta.
    var marcaEstado = el('span', { 'aria-hidden': 'true' });
    function pintarMarca() { marcaEstado.className = 'estado estado-' + p.estado; }
    pintarMarca();
    pintarCaducidad();
    var campoEstado = campo('Estado', selectEstado);
    var cajaEstado = el('div', { className: 'con-marca' });
    selectEstado.replaceWith(cajaEstado);
    cajaEstado.append(marcaEstado, selectEstado);
    var zonaCabecera = bloque(el('div', { className: 'cabecera-presupuesto' },
      el('div', { className: 'campo' }, el('label', null, 'Número'), el('div', { className: 'dato-fijo' }, p.numero)),
      campo('Fecha de emisión', inputFecha),
      el('div', { className: 'campo' }, el('label', null, 'Válido hasta'), validez),
      campoEstado
    ), zonaCaducidad);

    // --- Cliente ---
    var selectCliente = el('select', { onchange: cambiarCliente });
    var datosCliente = el('p', { className: 'datos-cliente' });
    function pintarCliente() {
      var actual = clientes.filter(function (c) { return mismoCliente(c, p.cliente); })[0];
      selectCliente.replaceChildren();
      if (!actual) {
        // El cliente original se borró o se editó: se sigue mostrando la copia guardada.
        selectCliente.append(opcion('__copia', p.cliente.nombre + ' (datos guardados en el presupuesto)'));
      }
      clientes.forEach(function (c) { selectCliente.append(opcion(c.id, c.nombre)); });
      selectCliente.value = actual ? actual.id : '__copia';
      var c = p.cliente;
      datosCliente.textContent = [
        c.tipo === 'empresa' ? 'Empresa/autónomo' : 'Particular',
        c.nif ? 'NIF/CIF: ' + c.nif : '',
        c.direccion, c.email, c.telefono
      ].filter(Boolean).join(' · ');
    }
    function cambiarCliente() {
      var elegido = clientes.filter(function (c) { return c.id === selectCliente.value; })[0];
      if (!elegido) return;
      // Se sustituye la copia; irpfActivo e irpfPorcentaje no se tocan.
      p.cliente = C.limpiarCliente(elegido);
      pintarCliente();
      pintarImpuestos();
      recalcular();
      guardar();
    }
    pintarCliente();
    var zonaCliente = bloque(el('h2', null, 'Cliente'),
      el('div', { className: 'campo-cliente' }, campo('Cliente del presupuesto', selectCliente)), datosCliente);

    // --- Líneas ---
    var cuerpoLineas = el('tbody');
    var zonaAnadir = el('div');
    function pintarLineas() {
      cuerpoLineas.replaceChildren();
      if (p.lineas.length === 0) {
        cuerpoLineas.append(el('tr', null, el('td', { colSpan: 5, className: 'vacio' }, 'Este presupuesto aún no tiene líneas')));
      }
      p.lineas.forEach(function (linea) { cuerpoLineas.append(filaLinea(linea)); });
    }
    function filaLinea(linea) {
      var celdaImporte = el('td', { className: 'num' }, C.formatearEuros(C.importeLinea(linea)));
      function actualizarImporte() {
        celdaImporte.textContent = C.formatearEuros(C.importeLinea(linea));
        recalcular();
      }
      var desc = texto(linea.descripcion, {
        oninput: function () {
          var v = desc.value.trim();
          errorCampo(desc, v ? '' : M.descripcion);
          if (v) linea.descripcion = v;
        },
        onchange: function () { if (desc.value.trim()) guardar(); }
      });
      var cant = texto(C.cantidadParaEditar(linea.cantidad), {
        inputMode: 'decimal',
        oninput: function () {
          var r = leerCantidad(cant.value);
          errorCampo(cant, r.error);
          if (r.valor !== null) { linea.cantidad = r.valor; actualizarImporte(); }
        },
        onchange: function () { if (leerCantidad(cant.value).valor !== null) guardar(); }
      });
      var precio = texto(C.importeParaEditar(linea.precio), {
        inputMode: 'decimal',
        oninput: function () {
          var r = leerPrecio(precio.value);
          errorCampo(precio, r.error);
          if (r.valor !== null) { linea.precio = r.valor; actualizarImporte(); }
        },
        onchange: function () { if (leerPrecio(precio.value).valor !== null) guardar(); }
      });
      var borrar = el('button', {
        type: 'button', className: 'accion borrar',
        onclick: function () {
          if (!confirmarBorrado('esta línea')) return;
          p.lineas = p.lineas.filter(function (l) { return l !== linea; });
          pintarLineas();
          recalcular();
          guardar();
        }
      }, 'Borrar');
      return el('tr', null,
        el('td', { className: 'descripcion' }, conError(desc, 'Descripción')),
        el('td', null, conError(cant, 'Cantidad')),
        el('td', null, conError(precio, 'Precio unitario')),
        celdaImporte,
        el('td', { className: 'acciones' }, borrar));
    }
    function anadirLinea(linea) {
      p.lineas.push(linea);
      pintarLineas();
      recalcular();
      guardar();
    }
    function abrirLineaAMano() {
      var desc = texto('');
      var cant = texto('1', { inputMode: 'decimal' });
      var precio = texto('', { inputMode: 'decimal', placeholder: '0,00' });
      var formulario = el('form', {
        onsubmit: function (ev) {
          ev.preventDefault();
          var rc = leerCantidad(cant.value);
          var rp = leerPrecio(precio.value);
          var linea = { id: C.generarId('l'), descripcion: desc.value.trim(), cantidad: rc.valor, precio: rp.valor };
          var v = C.validarLinea(linea);
          errorCampo(desc, v.errores.descripcion || '');
          errorCampo(cant, rc.error || v.errores.cantidad || '');
          errorCampo(precio, rp.error || v.errores.precio || '');
          if (!v.ok) return;
          zonaAnadir.replaceChildren();
          anadirLinea(linea);
        }
      },
      el('h2', null, 'Nueva línea'),
      el('div', { className: 'formulario' },
        campo('Descripción', desc), campo('Cantidad', cant), campo('Precio unitario (sin IVA)', precio)),
      el('div', { className: 'barra barra-pie' },
        el('button', { type: 'submit', className: 'primario' }, 'Añadir'),
        el('button', { type: 'button', onclick: function () { zonaAnadir.replaceChildren(); } }, 'Cancelar')));
      zonaAnadir.replaceChildren(anexo(formulario));
      desc.focus();
    }
    async function abrirCatalogo() {
      var servicios;
      try { servicios = await Api.get('/api/servicios'); } catch (e) { fallo(e); return; }
      if (!vigente(t)) return;
      var cerrar = el('button', { type: 'button', onclick: function () { zonaAnadir.replaceChildren(); } }, 'Cerrar');
      if (servicios.length === 0) {
        zonaAnadir.replaceChildren(anexo(
          el('h2', null, 'Añadir del catálogo'),
          el('p', { className: 'vacio' }, 'Tu catálogo de servicios está vacío'),
          el('div', { className: 'barra' },
            el('button', { type: 'button', onclick: function () { location.hash = '#servicios'; } }, 'Ir a Catálogo'),
            cerrar)));
        return;
      }
      var lista = el('ul', { className: 'lista-catalogo' }, servicios.map(function (s) {
        return el('li', null,
          el('span', null, s.nombre),
          el('span', { className: 'num' }, C.formatearEuros(s.precio)),
          el('button', {
            type: 'button', className: 'accion',
            onclick: function () {
              // Se copian los valores: la línea no queda enlazada al servicio.
              anadirLinea({ id: C.generarId('l'), descripcion: s.nombre, cantidad: 100, precio: s.precio });
            }
          }, 'Añadir'));
      }));
      zonaAnadir.replaceChildren(anexo(el('h2', null, 'Añadir del catálogo'), lista,
        el('div', { className: 'barra barra-pie' }, cerrar)));
    }
    pintarLineas();
    var zonaLineas = bloque(
      el('h2', null, 'Líneas'),
      el('div', { className: 'tabla-envoltorio' }, el('table', { className: 'tabla-lineas' },
        el('thead', null, el('tr', null,
          el('th', null, 'Descripción'), el('th', null, 'Cantidad'), el('th', null, 'Precio unitario'),
          el('th', { className: 'num' }, 'Importe'), el('th', null, ''))),
        cuerpoLineas)),
      el('div', { className: 'barra barra-pie' },
        el('button', { type: 'button', onclick: abrirCatalogo }, 'Añadir del catálogo'),
        el('button', { type: 'button', onclick: abrirLineaAMano }, 'Añadir línea')),
      zonaAnadir);

    // --- Impuestos ---
    var grupoIva = radios('iva', C.IVAS.map(function (v) { return [v, C.formatearPorcentaje(v)]; }), p.iva, function (v) {
      p.iva = v;
      recalcular();
      guardar();
    });
    var checkRetencion = el('input', {
      type: 'checkbox', checked: p.irpfActivo,
      onchange: function () { p.irpfActivo = checkRetencion.checked; recalcular(); guardar(); }
    });
    var grupoIrpf = radios('irpf', [[15, '15 %'], [7, '7 %']], p.irpfPorcentaje, function (v) {
      p.irpfPorcentaje = v;
      recalcular();
      guardar();
    });
    var controlesRetencion = el('div', { className: 'opciones' },
      el('label', null, checkRetencion, 'Aplicar retención de IRPF'), grupoIrpf);
    var avisoParticular = el('p', { className: 'aviso' }, 'A los clientes particulares no se les aplica retención de IRPF');
    function pintarImpuestos() {
      var particular = p.cliente.tipo === 'particular';
      // Se desactivan sin perder sus valores: al volver a un cliente empresa reaparecen como estaban.
      checkRetencion.disabled = particular;
      grupoIrpf._inputs.forEach(function (i) { i.disabled = particular; });
      controlesRetencion.classList.toggle('desactivadas', particular);
      avisoParticular.hidden = !particular;
    }
    pintarImpuestos();
    var zonaImpuestos = bloque(
      el('h2', null, 'Impuestos'),
      el('div', { className: 'campo' }, el('label', null, 'IVA'), grupoIva),
      el('div', { className: 'campo campo-separado' }, el('label', null, 'Retención IRPF'), controlesRetencion),
      avisoParticular);

    // --- Resumen (se recalcula al instante, sin esperar al servidor) ---
    var vBase = el('td', { className: 'num' });
    var eIva = el('td');
    var vIva = el('td', { className: 'num' });
    var eRet = el('td');
    var vRet = el('td', { className: 'num' });
    var filaRet = el('tr', null, eRet, vRet);
    var vTotal = el('td', { className: 'num' });
    function recalcular() {
      var tot = C.calcularTotales(p);
      vBase.textContent = C.formatearEuros(tot.base);
      eIva.textContent = 'IVA (' + C.formatearPorcentaje(p.iva) + ')';
      vIva.textContent = C.formatearEuros(tot.iva);
      filaRet.hidden = !tot.retencionAplicable;
      eRet.textContent = 'Retención IRPF (' + C.formatearPorcentaje(p.irpfPorcentaje) + ')';
      vRet.textContent = C.formatearEuros(-tot.retencion);
      vTotal.textContent = C.formatearEuros(tot.total);
    }
    recalcular();
    var zonaResumen = bloque(el('h2', null, 'Resumen'), el('div', { className: 'resumen' }, el('table', null, el('tbody', null,
      el('tr', null, el('td', null, 'Base imponible'), vBase),
      el('tr', null, eIva, vIva),
      filaRet,
      el('tr', { className: 'total' }, el('td', null, 'Total'), vTotal)))));

    // --- Acciones ---
    var zonaAcciones = el('div', { className: 'barra' },
      el('button', { type: 'button', className: 'primario', onclick: function () { descargarPdf(p); } }, 'Descargar PDF'),
      el('button', {
        type: 'button', className: 'borrar',
        onclick: async function () {
          if (!confirmarBorrado('el presupuesto ' + p.numero)) return;
          try {
            await Api.delete(url);
          } catch (e) {
            if (e.estado !== 404) { fallo(e); return; }
          }
          irA('#presupuestos');
        }
      }, 'Borrar presupuesto'),
      el('span', { className: 'separador' }),
      el('button', { type: 'button', onclick: function () { location.hash = '#presupuestos'; } }, 'Volver al listado'));

    pantalla.append(
      cabeceraPantalla('Presupuesto ' + p.numero),
      hoja(zonaCabecera, zonaCliente, zonaLineas,
        el('div', { className: 'bloque lado-a-lado' }, zonaImpuestos, zonaResumen)),
      zonaAcciones);
  }

  // ---------------------------------------------------------------------------
  // Clientes
  // ---------------------------------------------------------------------------

  async function pantallaClientes(t) {
    var clientes = await Api.get('/api/clientes');
    if (!vigente(t)) return;

    var zonaFormulario = el('div');
    var zonaLista = hoja();
    pantalla.append(
      cabeceraPantalla('Clientes',
        el('button', { type: 'button', className: 'primario', onclick: function () { abrirFormulario(null); } }, 'Nuevo cliente')),
      zonaFormulario,
      zonaLista);
    pintarLista();

    async function recargar() {
      clientes = await Api.get('/api/clientes');
      if (vigente(t)) pintarLista();
    }

    function pintarLista() {
      if (clientes.length === 0) {
        zonaLista.replaceChildren(el('p', { className: 'vacio' }, 'Aún no tienes clientes'));
        return;
      }
      var cuerpo = el('tbody', null, clientes.map(function (c) {
        return el('tr', null,
          el('td', null, c.nombre),
          el('td', null, c.tipo === 'empresa' ? 'Empresa/autónomo' : 'Particular'),
          el('td', { className: 'acciones' },
            el('button', { type: 'button', className: 'accion', onclick: function () { abrirFormulario(c); } }, 'Editar'),
            el('button', { type: 'button', className: 'accion borrar', onclick: function () { borrar(c); } }, 'Borrar')));
      }));
      zonaLista.replaceChildren(el('div', { className: 'tabla-envoltorio' }, el('table', null,
        el('thead', null, el('tr', null, el('th', null, 'Nombre'), el('th', null, 'Tipo'), el('th', null, ''))),
        cuerpo)));
    }

    async function borrar(c) {
      if (!confirmarBorrado('el cliente ' + c.nombre)) return;
      try {
        await Api.delete('/api/clientes/' + encodeURIComponent(c.id));
      } catch (e) {
        if (e.estado !== 404) { fallo(e); return; }
      }
      zonaFormulario.replaceChildren();
      recargar().catch(fallo);
    }

    function abrirFormulario(cliente) {
      var c = cliente || {};
      var nombre = texto(c.nombre);
      var tipo = el('select', null,
        opcion('', 'Elige el tipo'),
        opcion('empresa', 'Empresa/autónomo'),
        opcion('particular', 'Particular'));
      tipo.value = c.tipo || '';
      var nif = texto(c.nif);
      var direccion = texto(c.direccion);
      var email = texto(c.email, { type: 'email' });
      var telefono = texto(c.telefono, { type: 'tel' });
      var campoNif = campo('NIF/CIF', nif);
      function marcarNif() {
        // El NIF/CIF se marca con * solo para empresas y autónomos.
        nif._etiqueta.textContent = tipo.value === 'empresa' ? 'NIF/CIF *' : 'NIF/CIF';
      }
      tipo.addEventListener('change', marcarNif);
      marcarNif();

      var guardarBoton = el('button', { type: 'submit', className: 'primario' }, 'Guardar');
      var formulario = el('form', {
        noValidate: true,
        onsubmit: async function (ev) {
          ev.preventDefault();
          var datos = C.limpiarCliente({
            nombre: nombre.value, tipo: tipo.value || undefined, nif: nif.value,
            direccion: direccion.value, email: email.value, telefono: telefono.value
          });
          var v = C.validarCliente(datos);
          errorCampo(nombre, v.errores.nombre);
          errorCampo(tipo, v.errores.tipo);
          errorCampo(nif, v.errores.nif);
          if (!v.ok) return;
          guardarBoton.disabled = true;
          try {
            if (cliente) await Api.put('/api/clientes/' + encodeURIComponent(cliente.id), datos);
            else await Api.post('/api/clientes', datos);
          } catch (e) {
            guardarBoton.disabled = false;
            fallo(e);
            return;
          }
          zonaFormulario.replaceChildren();
          mostrarAviso('Cliente guardado', 'ok');
          recargar().catch(fallo);
        }
      },
      el('h2', null, cliente ? 'Editar cliente' : 'Nuevo cliente'),
      el('div', { className: 'formulario' },
        campo('Nombre *', nombre),
        campo('Tipo *', tipo),
        campoNif,
        campo('Dirección', direccion),
        campo('Email', email),
        campo('Teléfono', telefono)),
      el('div', { className: 'barra barra-pie' },
        guardarBoton,
        el('button', { type: 'button', onclick: function () { zonaFormulario.replaceChildren(); } }, 'Cancelar')));
      zonaFormulario.replaceChildren(hoja(formulario));
      nombre.focus();
    }
  }

  // ---------------------------------------------------------------------------
  // Catálogo de servicios
  // ---------------------------------------------------------------------------

  async function pantallaServicios(t) {
    var servicios = await Api.get('/api/servicios');
    if (!vigente(t)) return;

    var zonaFormulario = el('div');
    var zonaLista = hoja();
    pantalla.append(
      cabeceraPantalla('Catálogo',
        el('button', { type: 'button', className: 'primario', onclick: function () { abrirFormulario(null); } }, 'Nuevo servicio')),
      zonaFormulario,
      zonaLista);
    pintarLista();

    async function recargar() {
      servicios = await Api.get('/api/servicios');
      if (vigente(t)) pintarLista();
    }

    function pintarLista() {
      if (servicios.length === 0) {
        zonaLista.replaceChildren(el('p', { className: 'vacio' }, 'Aún no tienes servicios en el catálogo'));
        return;
      }
      var cuerpo = el('tbody', null, servicios.map(function (s) {
        return el('tr', null,
          el('td', null, s.nombre),
          el('td', { className: 'num' }, C.formatearEuros(s.precio)),
          el('td', { className: 'acciones' },
            el('button', { type: 'button', className: 'accion', onclick: function () { abrirFormulario(s); } }, 'Editar'),
            el('button', { type: 'button', className: 'accion borrar', onclick: function () { borrar(s); } }, 'Borrar')));
      }));
      zonaLista.replaceChildren(el('div', { className: 'tabla-envoltorio' }, el('table', null,
        el('thead', null, el('tr', null, el('th', null, 'Nombre'), el('th', { className: 'num' }, 'Precio por defecto'), el('th', null, ''))),
        cuerpo)));
    }

    async function borrar(s) {
      if (!confirmarBorrado('el servicio ' + s.nombre)) return;
      try {
        await Api.delete('/api/servicios/' + encodeURIComponent(s.id));
      } catch (e) {
        if (e.estado !== 404) { fallo(e); return; }
      }
      zonaFormulario.replaceChildren();
      recargar().catch(fallo);
    }

    function abrirFormulario(servicio) {
      var nombre = texto(servicio ? servicio.nombre : '');
      var precio = texto(servicio ? C.importeParaEditar(servicio.precio) : '', { inputMode: 'decimal', placeholder: '0,00' });
      var guardarBoton = el('button', { type: 'submit', className: 'primario' }, 'Guardar');
      var formulario = el('form', {
        onsubmit: async function (ev) {
          ev.preventDefault();
          var rp = leerPrecio(precio.value);
          var datos = C.limpiarServicio({ nombre: nombre.value, precio: rp.valor });
          var v = C.validarServicio(datos);
          errorCampo(nombre, v.errores.nombre);
          errorCampo(precio, rp.error || v.errores.precio);
          if (!v.ok) return;
          guardarBoton.disabled = true;
          try {
            if (servicio) await Api.put('/api/servicios/' + encodeURIComponent(servicio.id), datos);
            else await Api.post('/api/servicios', datos);
          } catch (e) {
            guardarBoton.disabled = false;
            fallo(e);
            return;
          }
          zonaFormulario.replaceChildren();
          mostrarAviso('Servicio guardado', 'ok');
          recargar().catch(fallo);
        }
      },
      el('h2', null, servicio ? 'Editar servicio' : 'Nuevo servicio'),
      el('div', { className: 'formulario' },
        campo('Nombre *', nombre),
        campo('Precio por defecto * (sin IVA)', precio)),
      el('div', { className: 'barra barra-pie' },
        guardarBoton,
        el('button', { type: 'button', onclick: function () { zonaFormulario.replaceChildren(); } }, 'Cancelar')));
      zonaFormulario.replaceChildren(hoja(formulario));
      nombre.focus();
    }
  }

  // ---------------------------------------------------------------------------
  // Perfil (y copia de seguridad)
  // ---------------------------------------------------------------------------

  async function pantallaPerfil(t) {
    var perfil = await Api.get('/api/perfil');
    if (!vigente(t)) return;

    var nombre = texto(perfil.nombre);
    var nif = texto(perfil.nif);
    var direccion = texto(perfil.direccion);
    var email = texto(perfil.email, { type: 'email' });
    var telefono = texto(perfil.telefono, { type: 'tel' });
    var irpf = radios('irpf-habitual', [[0, 'Ninguna'], [15, '15 %'], [7, '7 %']], perfil.irpfHabitual);

    // --- Logo ---
    var logo = perfil.logo || '';
    var vistaLogo = el('img', { className: 'logo-vista', alt: 'Vista previa del logo' });
    var selectorLogo = el('input', { type: 'file', accept: 'image/png,image/jpeg', onchange: leerLogo });
    var quitarLogo = el('button', {
      type: 'button',
      onclick: function () { logo = ''; selectorLogo.value = ''; errorCampo(selectorLogo, ''); pintarLogo(); }
    }, 'Quitar logo');
    function pintarLogo() {
      vistaLogo.hidden = !logo;
      if (logo) vistaLogo.src = logo; else vistaLogo.removeAttribute('src');
      quitarLogo.hidden = !logo;
    }
    function leerLogo() {
      var archivo = selectorLogo.files[0];
      if (!archivo) return;
      var lector = new FileReader();
      lector.onload = function () {
        var candidato = String(lector.result);
        var v = C.validarPerfil({ irpfHabitual: 0, logo: candidato });
        if (v.errores.logo) {
          errorCampo(selectorLogo, M.logo);
          selectorLogo.value = '';
          return;
        }
        errorCampo(selectorLogo, '');
        logo = candidato;
        pintarLogo();
      };
      lector.onerror = function () { errorCampo(selectorLogo, M.logo); };
      lector.readAsDataURL(archivo);
    }
    pintarLogo();

    var guardarBoton = el('button', { type: 'submit', className: 'primario' }, 'Guardar');
    var formulario = el('form', {
      noValidate: true,
      onsubmit: async function (ev) {
        ev.preventDefault();
        var datos = C.limpiarPerfil({
          nombre: nombre.value, nif: nif.value, direccion: direccion.value, email: email.value,
          telefono: telefono.value, logo: logo, irpfHabitual: irpf.valor()
        });
        var v = C.validarPerfil(datos);
        errorCampo(selectorLogo, v.errores.logo);
        if (!v.ok) {
          mostrarAviso(v.errores[Object.keys(v.errores)[0]], 'error');
          return;
        }
        guardarBoton.disabled = true;
        try {
          await Api.put('/api/perfil', datos);
          mostrarAviso('Perfil guardado', 'ok');
        } catch (e) {
          fallo(e);
        }
        guardarBoton.disabled = false;
      }
    },
    el('div', { className: 'formulario' },
      campo('Nombre *', nombre),
      campo('NIF *', nif)),
    el('p', { className: 'nota' }, '* Necesarios para descargar presupuestos en PDF'),
    el('div', { className: 'formulario' },
      campo('Dirección', direccion),
      campo('Email', email),
      campo('Teléfono', telefono)),
    el('div', { className: 'campo campo-separado' },
      el('label', { htmlFor: (selectorLogo.id = nuevoId()) }, 'Logo (PNG o JPG, máximo 500 KB)'),
      vistaLogo,
      el('div', { className: 'barra barra-sin-margen' }, selectorLogo, quitarLogo),
      (selectorLogo._error = el('span', { className: 'error-campo', role: 'alert' }))),
    el('div', { className: 'campo campo-separado' },
      el('label', null, 'Retención IRPF habitual'), irpf),
    el('div', { className: 'barra barra-pie' }, guardarBoton));

    // --- Copia de seguridad ---
    var selectorCopia = el('input', { type: 'file', accept: '.json,application/json', hidden: true, onchange: restaurar });
    function descargarCopia() {
      Api.archivo('/api/copia').then(function (r) {
        descargarBlob(r.blob, r.nombre);
      }).catch(fallo);
    }
    async function restaurar() {
      var archivo = selectorCopia.files[0];
      selectorCopia.value = '';
      if (!archivo) return;
      var contenido;
      try { contenido = await archivo.text(); } catch (e) { mostrarAviso(M.copia, 'error'); return; }
      if (!C.validarCopia(contenido).ok) {
        mostrarAviso(M.copia, 'error');
        return;
      }
      if (!window.confirm('Se sustituirán todos tus datos actuales (perfil, servicios, clientes y presupuestos) por los de la copia. ¿Continuar?')) {
        return;
      }
      try {
        await Api.put('/api/copia', JSON.parse(contenido));
      } catch (e) {
        fallo(e);
        return;
      }
      irA('#perfil', 'Copia restaurada', 'ok');
    }

    pantalla.append(
      cabeceraPantalla('Perfil'),
      hoja(bloque(formulario), bloque(
        el('h2', null, 'Copia de seguridad'),
        el('p', null, 'Tus datos se guardan solo en este ordenador. Descarga una copia de seguridad de vez en cuando y guárdala en un sitio seguro (por ejemplo, un pendrive o tu nube personal).'),
        el('div', { className: 'barra barra-sin-margen' },
          el('button', { type: 'button', onclick: descargarCopia }, 'Descargar copia de seguridad'),
          el('button', { type: 'button', onclick: function () { selectorCopia.click(); } }, 'Restaurar copia de seguridad'),
          selectorCopia))));
  }

  // ---------------------------------------------------------------------------
  // Arranque
  // ---------------------------------------------------------------------------

  /**
   * Registra las tipografías a partir de los archivos incrustados que también usa el PDF, sin
   * descargar nada (research.md de la 002, §2). Si falla, se queda la de reserva del sistema.
   */
  function cargarFuentes() {
    try {
      // vendor/vfs_fonts.js y vendor/fuentes.js dejan los archivos en la variable global `vfs`.
      var vfs = (window.pdfMake && window.pdfMake.vfs) || window.vfs;
      if (!vfs || !window.FontFace || !document.fonts) return;
      [
        ['Newsreader', 'Newsreader16pt-Regular.ttf', '400'],
        ['Instrument Sans', 'InstrumentSans-Regular.ttf', '400'],
        ['Instrument Sans', 'InstrumentSans-Medium.ttf', '500'],
        ['Roboto', 'Roboto-Regular.ttf', '400'],
        ['Roboto', 'Roboto-Medium.ttf', '500']
      ].forEach(function (f) {
        if (!vfs[f[1]]) return;
        var binario = atob(vfs[f[1]]);
        var bytes = new Uint8Array(binario.length);
        for (var i = 0; i < binario.length; i++) bytes[i] = binario.charCodeAt(i);
        var fuente = new FontFace(f[0], bytes.buffer, { weight: f[2], style: 'normal' });
        document.fonts.add(fuente);
        fuente.load().catch(function (e) { console.error('No se pudo cargar ' + f[0], e); });
      });
    } catch (e) {
      console.error('No se pudieron cargar las tipografías', e);
    }
  }

  document.getElementById('aviso-exportacion-cerrar').addEventListener('click', function () { mostrarResultado(null); });
  cargarFuentes();
  // El navegador no desplaza una tabla si el botón enfocado ya se ve casi entero: su contorno se cortaba
  pantalla.addEventListener('focusin', function (e) {
    if (e.target.closest('.tabla-envoltorio') && e.target.matches(':focus-visible')) {
      e.target.scrollIntoView({ block: 'nearest', inline: 'nearest' });
    }
  });
  window.addEventListener('hashchange', render);
  render();
})();
