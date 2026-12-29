/*
 * PDF del presupuesto con pdfmake (contracts/pdf.md de la 001 para el contenido y de la 002
 * para la presentación). Objeto global `Pdf`.
 * Todos los importes y fechas usan los formateadores de calculos.js.
 */
(function () {
  'use strict';

  var C = window.Calculos;

  /*
   * DISENO: los mismos valores que el bloque :root de app/styles.css
   * (specs/002-mejora-presentacion/contracts/sistema-visual.md). pdfmake no lee CSS, así que
   * se repiten aquí: si cambias uno, cámbialo también en styles.css.
   */
  var DISENO = {
    primario: '#1F4E79',        // --color-primario
    primarioSuave: '#E8EEF5',   // --color-primario-suave
    texto: '#1F2933',           // --color-texto
    textoSuave: '#52606D',      // --color-texto-suave
    borde: '#D3D8DE',           // --color-borde
    fondo: '#F5F7FA',           // --color-fondo
    margenes: [48, 48, 48, 56], // izquierda, arriba, derecha, abajo (pt)
    anchoUtil: 595.28 - 96,     // A4 menos los márgenes laterales
    anchoDesglose: 220
  };

  /** Líneas de texto de un bloque de datos, omitiendo los campos vacíos. */
  function lineasDatos(pares) {
    var r = [];
    pares.forEach(function (p) {
      if (p[1]) r.push(p[0] ? p[0] + ' ' + p[1] : p[1]);
    });
    return r;
  }

  /** "Fecha: 23/12/2026" con la etiqueta en gris y el valor en el color del texto. */
  function datoDocumento(etiqueta, valor) {
    return { text: [{ text: etiqueta, color: DISENO.textoSuave }, { text: valor, color: DISENO.texto }] };
  }

  function encabezadoPequeno(texto) {
    return { text: texto, fontSize: 8, bold: true, color: DISENO.textoSuave, characterSpacing: 0.6, margin: [0, 0, 0, 4] };
  }

  function construirDefinicion(perfil, p) {
    var t = C.calcularTotales(p);
    var cli = p.cliente;
    var conLogo = !!perfil.logo;

    // Cabecera: logo a la izquierda (si hay) y bloque del documento. Sin logo, todo a la izquierda.
    var bloqueDocumento = {
      width: '*',
      alignment: conLogo ? 'right' : 'left',
      stack: [
        { text: 'PRESUPUESTO', fontSize: 22, bold: true, color: DISENO.primario, characterSpacing: 2, margin: [0, 0, 0, 8] },
        { text: [{ text: 'Nº ', color: DISENO.textoSuave }, { text: p.numero, bold: true, color: DISENO.texto }] },
        datoDocumento('Fecha: ', C.formatearFecha(p.fechaEmision)),
        datoDocumento('Válido hasta: ', C.formatearFecha(C.fechaValidez(p.fechaEmision)))
      ]
    };
    var cabecera = conLogo
      ? { columns: [{ width: 'auto', image: perfil.logo, fit: [150, 60] }, bloqueDocumento], columnGap: 20 }
      : { columns: [bloqueDocumento] };

    var filete = {
      canvas: [{ type: 'line', x1: 0, y1: 0, x2: DISENO.anchoUtil, y2: 0, lineWidth: 1.5, lineColor: DISENO.primario }],
      margin: [0, 14, 0, 0]
    };

    var emisor = [
      encabezadoPequeno('Emisor'),
      { text: perfil.nombre, bold: true, fontSize: 11 }
    ].concat(lineasDatos([
      ['NIF:', perfil.nif],
      ['', perfil.direccion],
      ['', perfil.email],
      ['', perfil.telefono]
    ]));

    var cliente = [
      encabezadoPequeno('Cliente'),
      { text: cli.nombre, bold: true, fontSize: 11 }
    ].concat(lineasDatos([
      ['NIF/CIF:', cli.nif],
      ['', cli.direccion],
      ['', cli.email],
      ['', cli.telefono]
    ]));

    function celdaCabecera(texto, derecha) {
      return {
        text: texto, bold: true, fontSize: 9, color: DISENO.textoSuave, fillColor: DISENO.fondo,
        alignment: derecha ? 'right' : 'left', noWrap: !!derecha
      };
    }
    var cuerpoTabla = [[
      celdaCabecera('Descripción'),
      celdaCabecera('Cantidad', true),
      celdaCabecera('Precio unitario', true),
      celdaCabecera('Importe', true)
    ]];
    p.lineas.forEach(function (l) {
      cuerpoTabla.push([
        { text: l.descripcion },
        { text: C.formatearCantidad(l.cantidad), alignment: 'right', noWrap: true },
        { text: C.formatearEuros(l.precio), alignment: 'right', noWrap: true },
        { text: C.formatearEuros(C.importeLinea(l)), alignment: 'right', noWrap: true }
      ]);
    });
    var disenoTabla = {
      hLineWidth: function (i) { return i === 0 ? 0 : 0.5; },
      vLineWidth: function () { return 0; },
      hLineColor: function () { return DISENO.borde; },
      paddingLeft: function () { return 6; },
      paddingRight: function () { return 6; },
      paddingTop: function () { return 6; },
      paddingBottom: function () { return 6; }
    };

    var desglose = [
      ['Base imponible', C.formatearEuros(t.base)],
      ['IVA (' + C.formatearPorcentaje(p.iva) + ')', C.formatearEuros(t.iva)]
    ];
    if (t.retencionAplicable) {
      desglose.push(['Retención IRPF (' + C.formatearPorcentaje(p.irpfPorcentaje) + ')', C.formatearEuros(-t.retencion)]);
    }
    var filasDesglose = desglose.map(function (f) {
      return [{ text: f[0] }, { text: f[1], alignment: 'right', noWrap: true }];
    });
    var recuadroTotal = {
      table: {
        widths: ['*', 'auto'],
        body: [[
          { text: 'Total', bold: true, fontSize: 14, fillColor: DISENO.primarioSuave },
          { text: C.formatearEuros(t.total), bold: true, fontSize: 14, alignment: 'right', noWrap: true, fillColor: DISENO.primarioSuave }
        ]]
      },
      layout: {
        hLineWidth: function (i) { return i === 0 ? 1.5 : 0; },
        vLineWidth: function () { return 0; },
        hLineColor: function () { return DISENO.primario; },
        paddingLeft: function () { return 8; },
        paddingRight: function () { return 8; },
        paddingTop: function () { return 6; },
        paddingBottom: function () { return 6; }
      },
      margin: [0, 6, 0, 0]
    };

    return {
      pageSize: 'A4',
      pageOrientation: 'portrait',
      pageMargins: DISENO.margenes,
      info: { title: 'Presupuesto ' + p.numero, author: perfil.nombre },
      defaultStyle: { font: 'Roboto', fontSize: 10, lineHeight: 1.3, color: DISENO.texto },
      footer: function (paginaActual, totalPaginas) {
        return {
          columns: [
            { text: 'Presupuesto ' + p.numero },
            { text: 'Página ' + paginaActual + ' de ' + totalPaginas, alignment: 'right' }
          ],
          fontSize: 8,
          color: DISENO.textoSuave,
          margin: [DISENO.margenes[0], 22, DISENO.margenes[2], 0]
        };
      },
      content: [
        cabecera,
        filete,
        {
          columns: [
            { width: '*', stack: emisor },
            { width: '*', stack: cliente }
          ],
          columnGap: 24,
          margin: [0, 20, 0, 24]
        },
        {
          table: {
            headerRows: 1,
            dontBreakRows: true,
            widths: ['*', 'auto', 'auto', 'auto'],
            body: cuerpoTabla
          },
          layout: disenoTabla
        },
        {
          columns: [
            { width: '*', text: '' },
            {
              width: DISENO.anchoDesglose,
              stack: [
                {
                  table: { widths: ['*', 'auto'], body: filasDesglose },
                  layout: {
                    hLineWidth: function () { return 0; },
                    vLineWidth: function () { return 0; },
                    paddingLeft: function () { return 8; },
                    paddingRight: function () { return 8; },
                    paddingTop: function () { return 3; },
                    paddingBottom: function () { return 3; }
                  }
                },
                recuadroTotal
              ]
            }
          ],
          margin: [0, 18, 0, 0],
          unbreakable: true
        }
      ]
    };
  }

  var LIMITE_GENERAR = 30000; // milisegundos

  /**
   * Genera el PDF sin descargarlo: promesa con sus bytes (Uint8Array). Usa getStream() porque
   * getBlob() no avisa de los errores. Con un logo dañado pdfmake puede no responder nunca: de
   * ahí el límite de tiempo (research.md de la 003, §4).
   */
  function generar(perfil, presupuesto) {
    var temporizador;
    return new Promise(function (resolver, rechazar) {
      temporizador = setTimeout(function () {
        rechazar(new Error('El PDF ' + presupuesto.numero + ' ha tardado demasiado'));
      }, LIMITE_GENERAR);
      var trozos = [];
      var tamano = 0;
      var documento = window.pdfMake.createPdf(construirDefinicion(perfil, presupuesto)).getStream();
      documento.on('data', function (trozo) {
        trozos.push(trozo);
        tamano += trozo.length;
      });
      documento.on('error', rechazar);
      documento.on('end', function () {
        var bytes = new Uint8Array(tamano);
        var pos = 0;
        trozos.forEach(function (trozo) {
          bytes.set(trozo, pos);
          pos += trozo.length;
        });
        resolver(bytes);
      });
      documento.end();
    }).finally(function () { clearTimeout(temporizador); });
  }

  window.Pdf = {
    construirDefinicion: construirDefinicion,
    generar: generar,
    descargar: function (perfil, presupuesto) {
      window.pdfMake.createPdf(construirDefinicion(perfil, presupuesto))
        .download('Presupuesto-' + presupuesto.numero + '.pdf');
    }
  };
})();
