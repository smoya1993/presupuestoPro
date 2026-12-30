/*
 * PDF del presupuesto con pdfmake (contracts/pdf.md de la 001 para el contenido y de la 002
 * para la presentación). Objeto global `Pdf`.
 * Todos los importes y fechas usan los formateadores de calculos.js.
 */
(function () {
  'use strict';

  var C = window.Calculos;

  /*
   * DISENO: los colores repiten los del bloque :root de app/styles.css, porque pdfmake no lee
   * CSS: si cambias uno, cámbialo también allí. Las medidas (en puntos) son solo del PDF
   * (specs/002-mejora-presentacion/spec.md, «Medidas del PDF»).
   */
  var DISENO = {
    acento: '#5A1E4B',          // --acento
    tinta: '#2B1726',           // --tinta
    tintaSuave: '#6F5F6B',      // --tinta-suave
    filete: '#D9CFD6',          // --filete
    margenes: [56, 48, 56, 56], // izquierda, arriba, derecha, abajo
    anchoDesglose: 250,
    lineaFuerte: 0.75,
    lineaFina: 0.5,
    titulo: 34,
    numero: 18,
    total: 28,
    etiquetaTotal: 11,
    nombre: 13,
    importe: 11.5,
    bajarImporte: 1.25,         // iguala la línea base del importe con la del texto de su fila
    texto: 10,
    datos: 9.5,
    encabezado: 8.5,
    pie: 8
  };

  // Los archivos están en la variable global `vfs` (vendor/vfs_fonts.js y vendor/fuentes.js).
  function familia(normal, media) {
    return { normal: normal, bold: media, italics: normal, bolditalics: media };
  }
  if (window.pdfMake) {
    window.pdfMake.fonts = {
      Newsreader: familia('Newsreader16pt-Regular.ttf', 'Newsreader16pt-Regular.ttf'),
      InstrumentSans: familia('InstrumentSans-Regular.ttf', 'InstrumentSans-Medium.ttf'),
      Roboto: familia('Roboto-Regular.ttf', 'Roboto-Medium.ttf')
    };
  }

  /*
   * Caracteres que tienen a la vez Newsreader e Instrument Sans (research.md de la 002, §4).
   * Los demás (cirílico, griego, ², ½…) solo están en Roboto, y pdfmake no los sustituye: los
   * dejaría en blanco sin avisar.
   */
  var NO_COMUN = new RegExp('[^\\s\\u0020-\\u007E\\u00A0-\\u00A3\\u00A5\\u00A7-\\u00AB\\u00AE-\\u00B0\\u00B4' +
    '\\u00B6-\\u00B8\\u00BA\\u00BB\\u00BF-\\u0107\\u010A-\\u0113\\u0116-\\u011B\\u011E-\\u0123\\u0126\\u0127' +
    '\\u012A\\u012B\\u012E-\\u0131\\u0136\\u0137\\u0139-\\u013E\\u0141-\\u0148\\u014A-\\u014D\\u0150-\\u015B' +
    '\\u015E-\\u0161\\u0164\\u0165\\u016A-\\u017E\\u0218-\\u021B\\u2013\\u2014\\u2018-\\u201A\\u201C-\\u201E' +
    '\\u2022\\u2026\\u2030\\u2039\\u203A\\u20AC\\u2122\\u2212]');

  /*
   * Una palabra más larga que esto (un correo, una dirección web) puede no caber en su columna:
   * se deja partir por cualquier letra. Si no, pdfmake ensancha la columna y se sale de la hoja.
   */
  var PALABRA_LARGA = /\S{26,}/;

  /**
   * Parte un texto en tramos para pdfmake: las palabras con algún carácter que no tienen las
   * tipografías del PDF van en Roboto; el resto, en la que toque. Los espacios van con la
   * palabra anterior. Se usa con todo lo que escribe el freelancer.
   */
  function tramos(texto) {
    var r = [];
    String(texto || '').split(/(\s+)/).forEach(function (trozo) {
      if (!trozo) return;
      var ultimo = r[r.length - 1];
      var reserva = NO_COMUN.test(trozo);
      var larga = PALABRA_LARGA.test(trozo);
      if (ultimo && (/^\s+$/.test(trozo) || (!!ultimo.font === reserva && !!ultimo.wordBreak === larga))) {
        ultimo.text += trozo;
        return;
      }
      var tramo = { text: trozo };
      if (reserva) tramo.font = 'Roboto';
      if (larga) tramo.wordBreak = 'break-all';
      r.push(tramo);
    });
    return r;
  }

  /** Texto en la tipografía de lectura: títulos, nombres, cantidades e importes calculados. */
  function lectura(texto, tamano, props) {
    return Object.assign({ text: texto, font: 'Newsreader', fontSize: tamano, lineHeight: 1.1 }, props || {});
  }

  function cifra(texto) {
    return lectura(texto, DISENO.importe, { alignment: 'right', noWrap: true, margin: [0, DISENO.bajarImporte, 0, 0] });
  }

  /** "Fecha: 23/12/2026" con la etiqueta en tono suave. */
  function datoDocumento(etiqueta, valor, alineacion) {
    return { text: [{ text: etiqueta, color: DISENO.tintaSuave }, { text: valor }], fontSize: DISENO.datos, alignment: alineacion };
  }

  /** Emisor o Cliente: encabezado, nombre y los datos que no estén vacíos. */
  function parte(encabezado, datos, etiquetaNif) {
    return {
      width: '*',
      stack: [
        { text: encabezado, fontSize: DISENO.encabezado, color: DISENO.tintaSuave, margin: [0, 0, 0, 3] },
        lectura(tramos(datos.nombre), DISENO.nombre, { lineHeight: 1.15, margin: [0, 0, 0, 2] })
      ].concat([
        datos.nif && etiquetaNif + ' ' + datos.nif, datos.direccion, datos.email, datos.telefono
      ].filter(Boolean).map(function (dato) {
        return { text: tramos(dato), fontSize: DISENO.datos };
      }))
    };
  }

  function construirDefinicion(perfil, p) {
    var t = C.calcularTotales(p);

    // Logo a la izquierda y fechas a la derecha. Sin logo, las fechas ocupan su sitio.
    var lado = perfil.logo ? 'right' : 'left';
    var fechas = {
      width: '*',
      stack: [
        datoDocumento('Fecha: ', C.formatearFecha(p.fechaEmision), lado),
        datoDocumento('Válido hasta: ', C.formatearFecha(C.fechaValidez(p.fechaEmision)), lado)
      ]
    };
    var cabecera = perfil.logo
      ? { columns: [{ width: 'auto', image: perfil.logo, fit: [150, 60] }, fechas], columnGap: 20 }
      : fechas;

    function celdaCabecera(texto, derecha) {
      return {
        text: texto, fontSize: DISENO.encabezado, color: DISENO.tintaSuave,
        alignment: derecha ? 'right' : 'left', noWrap: !!derecha
      };
    }
    var cuerpoTabla = [[
      celdaCabecera('Descripción'),
      celdaCabecera('Cantidad', true),
      celdaCabecera('Precio unitario', true),
      celdaCabecera('Importe', true)
    ]].concat(p.lineas.map(function (l) {
      return [
        { text: tramos(l.descripcion) },
        cifra(C.formatearCantidad(l.cantidad)),
        cifra(C.formatearEuros(l.precio)),
        cifra(C.formatearEuros(C.importeLinea(l)))
      ];
    }));
    var disenoTabla = {
      hLineWidth: function (i) { return i === 0 ? 0 : i === 1 ? DISENO.lineaFuerte : DISENO.lineaFina; },
      vLineWidth: function () { return 0; },
      hLineColor: function (i) { return i === 1 ? DISENO.tinta : DISENO.filete; },
      paddingLeft: function (i) { return i === 0 ? 0 : 12; },
      paddingRight: function () { return 0; },
      paddingTop: function () { return 5.5; },
      paddingBottom: function () { return 5.5; }
    };

    var desglose = [
      ['Base imponible', C.formatearEuros(t.base)],
      ['IVA (' + C.formatearPorcentaje(p.iva) + ')', C.formatearEuros(t.iva)]
    ];
    if (t.retencionAplicable) {
      desglose.push(['Retención IRPF (' + C.formatearPorcentaje(p.irpfPorcentaje) + ')', C.formatearEuros(-t.retencion)]);
    }

    return {
      pageSize: 'A4',
      pageOrientation: 'portrait',
      pageMargins: DISENO.margenes,
      info: { title: 'Presupuesto ' + p.numero, author: perfil.nombre },
      defaultStyle: {
        font: 'InstrumentSans', fontSize: DISENO.texto, lineHeight: 1.3, color: DISENO.tinta,
        // Cifras de ancho fijo. Sin ligaduras: con ellas, algunos lectores copian "Ofcina".
        fontFeatures: { tnum: true, liga: false }
      },
      footer: function (paginaActual, totalPaginas) {
        return {
          columns: [
            { text: 'Presupuesto ' + p.numero },
            { text: 'Página ' + paginaActual + ' de ' + totalPaginas, alignment: 'right' }
          ],
          fontSize: DISENO.pie,
          color: DISENO.tintaSuave,
          margin: [DISENO.margenes[0], 22, DISENO.margenes[2], 0]
        };
      },
      content: [
        cabecera,
        lectura('Presupuesto', DISENO.titulo, { color: DISENO.acento, lineHeight: 1, margin: [0, 28, 0, 0] }),
        lectura('Nº ' + p.numero, DISENO.numero, { color: DISENO.acento, margin: [0, 6, 0, 0] }),
        {
          columns: [parte('Emisor', perfil, 'NIF:'), parte('Cliente', p.cliente, 'NIF/CIF:')],
          columnGap: 24,
          margin: [0, 22, 0, 22]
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
                  table: {
                    widths: ['*', 'auto'],
                    body: desglose.map(function (f) { return [{ text: f[0] }, cifra(f[1])]; })
                  },
                  layout: {
                    hLineWidth: function () { return 0; },
                    vLineWidth: function () { return 0; },
                    paddingLeft: function () { return 0; },
                    paddingRight: function () { return 0; },
                    paddingTop: function () { return 3; },
                    paddingBottom: function () { return 3; }
                  }
                },
                {
                  canvas: [{ type: 'line', x1: 0, y1: 0, x2: DISENO.anchoDesglose, y2: 0, lineWidth: DISENO.lineaFuerte, lineColor: DISENO.tinta }],
                  margin: [0, 6, 0, 8]
                },
                {
                  columns: [
                    // El margen baja la etiqueta hasta la línea base del importe
                    { width: 'auto', text: 'Total', fontSize: DISENO.etiquetaTotal, margin: [0, 13, 0, 0] },
                    lectura(C.formatearEuros(t.total), DISENO.total, { width: '*', color: DISENO.acento, alignment: 'right', noWrap: true, lineHeight: 1 })
                  ]
                }
              ]
            }
          ],
          margin: [0, 16, 0, 0],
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
    tramos: tramos,
    generar: generar,
    descargar: function (perfil, presupuesto) {
      window.pdfMake.createPdf(construirDefinicion(perfil, presupuesto))
        .download('Presupuesto-' + presupuesto.numero + '.pdf');
    }
  };
})();
