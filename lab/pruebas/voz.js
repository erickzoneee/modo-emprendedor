/* ==========================================================================
   LECCIÓN DE PRUEBA — «voz» (dilo en voz alta)

   No es de la app: lleva `level: 0`, la ruta no la ve y solo la carga el
   banco de pruebas.

       http://localhost:4321/lab/leccion.html?juego=voz
       http://localhost:4321/lab/leccion.html?juego=voz&auto=falla

   Trae el juego en sus tres formas: con Beto y su globo (el ejemplo del
   plan, 4.4), con Mau (el teléfono 9 de la maqueta) y sin vecino. En medio,
   un ejercicio de los de siempre que sí se puede fallar: `voz` no falla
   nunca, así que es el que deja ver que lo fallado regresa y no quita una
   segunda vida, y que `voz` no regresa.

   EL MICRÓFONO ES DE MENTIRA. Sin ventana no hay micrófono, y con micrófono
   un guion no se puede repetir. Cada guion empieza poniendo en
   `window.Dictado` uno fingido (`finge`, abajo) que hace lo mismo que
   js/core/dictado.js por fuera —escuchar, parar, cancelar, avisar— y que
   además apunta si el juego lo usó mal: si abrió una escucha sin que la
   anterior hubiera terminado, si reabrió a menos de 300 ms de un cancelar,
   o si abrió sin callar antes la voz de la app. Lo que se «dice» lo manda el
   guion, con `dice('…')`. El juego busca `Dictado` al pintar cada paso, así
   que el fingido vale desde el paso siguiente a ponerlo.

   Lo que no se puede fingir aquí, y hay que oírlo en un teléfono: que el
   dictado de verdad reconozca la frase, que pida permiso y que caiga a «Ya
   la dije» cuando no puede (docs/plan-lecciones-juego.md, sección 10,
   recorridos 17 y 18).

   Se revisa con:
       node tools/check-lecciones.js --archivo lab/pruebas/voz.js
   ========================================================================== */
(function (w) {
  'use strict';

  w.addLessons([{
    id: 'prueba-voz', level: 0, icon: '🎙️', title: 'Prueba: dilo en voz alta', xp: 20, min: 2,
    concept: {
      tag: 'Concepto', title: 'Encontrar a tu cliente ideal',
      body: [
        'Venderle a todo el mundo suena a mucho, pero no se puede encontrar a nadie así. Un **cliente ideal** se puede describir y se sabe dónde está.',
        'La frase: *Le vendo a [quién] que necesita [qué], y lo encuentro en [dónde]*.'
      ],
      keys: [
        'A todo el mundo no se le encuentra en ningún lado.',
        'Di a quién, qué necesita y dónde está.',
        'Una oferta clara dice para cuántos, qué incluye y cuándo.'
      ]
    },
    cas: {
      emoji: '🐕', title: 'Las placas que no se borran',
      text: 'Una pareja hacía placas para mascotas «para todo el mundo» y casi no vendía. Cuando dijo «para dueños de perros grandes, que arrancan las placas baratas», encontró dónde buscarlos: en los grupos de adiestramiento.'
    },
    intro: { frase: 'Si le vendes a todo el mundo, no le vendes a nadie: dilo con nombre.', con: 'beto' },
    steps: [
      /* 1 — con Beto y su globo: el ejemplo del plan (4.4) */
      { type: 'voz', q: 'Dile a Beto a quién le vendes', clave: 1, caso: true,
        quien: 'beto',
        dice: '¿Qué crees? Yo decía «le vendo a todo el mundo». Ahora dime la tuya.',
        frase: 'Le vendo a [dueños de perros grandes] que necesitan [placas que no se borren], y los encuentro en [grupos de adiestramiento].',
        oye: [['perros'], ['placas'], ['adiestramiento', 'grupos']],
        siAcierta: { dice: '¡De rechupete! A esa gente sí sé dónde encontrarla.',
                     explica: 'Dijiste a quién, qué necesita y dónde está. Con eso ya puedes salir a buscar.' } },

      /* 2 — uno de los de siempre, que sí se puede fallar */
      { type: 'tf', q: '¿Verdadero o falso?', clave: 0,
        statement: 'Si le vendes a todo el mundo, te compra más gente.',
        ok: false,
        siAcierta: { explica: 'Lo viste: a todo el mundo no se le encuentra en ningún lado.' },
        siFalla:   { explica: 'Era falso: cuando le hablamos a todo el mundo, no le hablamos a nadie en especial.' } },

      /* 3 — con Mau: el teléfono 9 de la maqueta */
      { type: 'voz', q: 'Dile tu frase a Mau', clave: 2,
        quien: 'mau',
        dice: 'q onda, info? cuanto el pastel de chocolate',
        frase: 'Pasteles para [12 personas], [con tu nombre], [listos el sábado].',
        oye: [['12', 'doce'], ['nombre'], ['sabado']],
        siAcierta: { dice: 'ah ok, eso si me late. con cuanto lo aparto?',
                     explica: 'Dijiste para cuántos, qué incluye y cuándo. Esa es una oferta completa.' } },

      /* 4 — sin vecino: el juego tiene que saber pintarse solo */
      { type: 'voz', q: 'Dilo en voz alta, sin nadie enfrente', clave: 2,
        frase: 'Vendo [pan de masa madre] a [quienes trabajan cerca] y lo entrego [antes de las ocho].',
        oye: [['masa madre', 'pan'], ['trabajan', 'cerca'], ['ocho', '8']],
        siAcierta: { explica: 'Dijiste qué vendes, a quién y cuándo. Así suena una oferta que se entiende.' } }
    ],
    mission: { id: 'mp-voz', title: 'Tu frase de venta', dossier: null, brief: 'Escribe a quién le vendes, qué necesita y dónde lo encuentras.',
               fields: [], rubric: [], reward: { xp: 30, coins: 15 } }
  }]);

  /* ------------------------------------------------------------------
     EL MICRÓFONO DE MENTIRA
     ------------------------------------------------------------------ */

  /** Devuelve un paso de guion que pone un Dictado fingido. `opc`:
        disponible: false   el teléfono no sabe escuchar (disponible() da false)
        noArranca: true     escuchar() devuelve false: no pudo ni empezar
        falla: 'sin-red'    al abrir, avisa onFallo con esa clave y después
                            cierra con onTexto(''), como el de verdad
        callaAlParar: true  parar() no entrega nunca onTexto (un navegador
                            que no avisa al cerrar) */
  function finge(opc) {
    return function (w) {
      var F = w.__vozFalsa = {
        opc: opc || {}, abiertas: 0, paradas: 0, cancelados: 0, malas: [],
        cbs: null, vivo: false, pendiente: false, libreDesde: 0, negado: false, texto: '', calladaEn: 0
      };
      // Para saber si el juego calló la voz de la app justo antes de abrir.
      if (w.Speech && !w.Speech.__vozContada) {
        var stop = w.Speech.stop;
        w.Speech.stop = function () {
          if (w.__vozFalsa) w.__vozFalsa.calladaEn = Date.now();
          return stop.apply(this, arguments);
        };
        w.Speech.__vozContada = true;
      }
      var real = w.Dictado;
      function disponible() { return F.opc.disponible !== false && !F.negado; }
      w.Dictado = {
        supported: function () { return F.opc.disponible !== false; },
        disponible: disponible,
        motivo: function () { return disponible() ? null : 'sin-api'; },
        activo: function () { return F.vivo; },
        escuchar: function (cbs) {
          if (!disponible() || F.opc.noArranca) return false;
          if (F.vivo || F.pendiente) F.malas.push('abrió una escucha con la anterior sin terminar');
          if (Date.now() < F.libreDesde) F.malas.push('reabrió a ' + (300 - (F.libreDesde - Date.now())) + ' ms de un cancelar');
          if (Date.now() - F.calladaEn > 60) F.malas.push('abrió el micrófono sin callar antes la voz de la app');
          F.cbs = cbs || {};
          F.vivo = true;
          F.texto = '';
          F.abiertas++;
          var mia = F.cbs;
          if (F.opc.falla) {
            setTimeout(function () {
              if (F.cbs !== mia) return;
              if (F.opc.falla === 'sin-permiso') F.negado = true;
              F.vivo = false;
              if (mia.onFallo) mia.onFallo(F.opc.falla);
              // El de verdad, después del error, cierra con lo que llevaba.
              setTimeout(function () { if (F.cbs === mia) { F.cbs = null; if (mia.onTexto) mia.onTexto(''); } }, 30);
            }, 40);
          }
          return true;
        },
        parar: function () {
          if (!F.vivo) return;
          F.paradas++;
          F.vivo = false;
          F.pendiente = true;
          var mia = F.cbs;
          if (F.opc.callaAlParar) return;
          setTimeout(function () {
            if (F.cbs !== mia) return;
            F.pendiente = false;
            F.cbs = null;
            var t = real && real.util ? real.util.limpiar(F.texto) : F.texto;
            if (mia.onTexto) mia.onTexto(t);
          }, 60);
        },
        cancelar: function () {
          if (!F.vivo && !F.pendiente) return;
          F.cancelados++;
          F.vivo = false;
          F.pendiente = false;
          F.cbs = null;
          F.texto = '';
          F.libreDesde = Date.now() + 300;
        },
        util: real && real.util
      };
    };
  }

  /** Un paso que «dice» algo al micrófono abierto. */
  function dice(texto) {
    return { corre: function (w) {
      var F = w.__vozFalsa;
      if (!F || !F.vivo || !F.cbs) return 'el micrófono no estaba abierto para oír «' + texto + '»';
      F.texto = (F.texto + ' ' + texto).replace(/^ /, '');
      if (F.cbs.onParcial) F.cbs.onParcial(F.texto);
    } };
  }

  /** Comprueba el micrófono fingido: lo que espera, y que no se usó mal. */
  function micro(espera) {
    return { corre: function (w) {
      var F = w.__vozFalsa;
      if (!F) return 'no hay micrófono fingido';
      if (F.malas.length) return 'el juego usó mal el micrófono: ' + F.malas.join('; ');
      for (var k in espera) {
        if (Object.prototype.hasOwnProperty.call(espera, k) && F[k] !== espera[k]) {
          return 'en el micrófono, «' + k + '» vale ' + JSON.stringify(F[k]) + ' y se esperaba ' + JSON.stringify(espera[k]);
        }
      }
    } };
  }

  /** Las vidas, contra las que había al entrar. */
  function vidas(menos) {
    return { corre: function (w, d, R) {
      var hay = w.Store.state.hearts, era = R.antes && R.antes.vidas;
      if (hay !== era - menos) return 'hay ' + hay + ' vidas y se esperaban ' + (era - menos) + ' (se entró con ' + era + ')';
    } };
  }

  function junta() { return Array.prototype.concat.apply([], arguments); }

  var ZONA = '.jg-voz__zona';
  function enEstado(e) { return { ve: ZONA + '[data-estado="' + e + '"]' }; }
  var MIC = '.jg-voz__mic', YA = '.jg-voz__ya', NO = '.jg-voz__no';

  /** El de siempre, en medio: acertarlo o fallarlo. */
  function tf(bien) {
    return bien
      ? [{ toca: '.opt', texto: 'Falso' }, { pie: 'Comprobar' }, 'veredicto', { pie: 'Continuar' }]
      : [{ toca: '.opt', texto: 'Verdadero' }, { pie: 'Comprobar' }, 'veredicto', { ve: '#lesson-foot.is-ko' }, { pie: 'Entendido' }];
  }
  /** Saltar un paso de voz: no hay veredicto, se pasa al siguiente. */
  function salta(sigue) {
    return [{ toca: NO, texto: 'No puedo hablar ahora' }, { espera: sigue }, { ve: '#lesson-foot.is-ok, #lesson-foot.is-ko', falta: true }];
  }

  w.PRUEBA = {

    /* Con micrófono, por los tres caminos de acertar: diciéndola de una vez,
       en dos intentos («Otra vez») y, sin red, con «Ya la dije». */
    acierta: junta(
      [{ corre: finge({}) },
       { pie: 'Ver el encargo' }, { pie: 'Acepto el encargo' },
       enEstado('reposo'),
       { ve: MIC, texto: 'Toca y dila' },
       { ve: NO, texto: 'No puedo hablar ahora' },
       { ve: YA, falta: true },
       { ve: '#foot-primary', falta: true },                         // sin botón: el pie no está mientras se juega
       { ve: '.lesson-cab .vj-dice', texto: '¿Qué crees?' },
       { toca: MIC },
       enEstado('escuchando'),
       { ve: MIC + '[aria-pressed="true"]', texto: 'Ya terminé' },
       { ve: '.jg-voz__ondas.is-on' },
       dice('le vendo a dueños de perros grandes'),
       { ve: '.jg-voz__parte.is-ok', cuantos: 1 },
       { ve: '.jg-voz__parte.is-ok', texto: 'dueños de perros grandes' },
       { ve: '.jg-voz__parte.is-ok .jg-voz__marca', texto: '✓' },
       dice('que necesitan placas que no se borren y los encuentro en grupos de adiestramiento'),
       'veredicto',
       { ve: '#lesson-foot.is-ok' },
       { ve: '.jg-voz__parte.is-ok', cuantos: 3 },
       micro({ vivo: false, abiertas: 1, cancelados: 1 }),            // se cerró antes del veredicto
       { ve: '.lesson-foot__cita', texto: 'Beto' },
       { ve: '.lesson-foot__p', texto: 'Dijiste a quién' },
       { pie: 'Continuar' }],
      tf(true),
      [{ ve: '.lesson-cab .vj-dice', texto: 'q onda' },
       { toca: MIC },
       dice('pasteles para doce personas'),
       { ve: '.jg-voz__parte.is-ok', cuantos: 1 },
       { toca: MIC, texto: 'Ya terminé' },                            // parar: entrega lo oído
       enEstado('oido'),
       { ve: '.jg-voz__oido', texto: 'Te escuché esto' },
       { ve: '.jg-voz__oido', texto: 'Pasteles para doce personas' },
       { ve: MIC, texto: 'Otra vez' },
       { ve: YA, texto: 'Ya la dije' },
       { ve: NO },
       micro({ vivo: false, abiertas: 2, paradas: 1, cancelados: 1 }),   // las cuentas vienen del paso 1
       { toca: MIC, texto: 'Otra vez' },
       dice('con tu nombre y listos el sabado'),
       'veredicto',
       { ve: '#lesson-foot.is-ok' },
       { ve: '.lesson-foot__cita', texto: 'Mau' },
       micro({ vivo: false, abiertas: 3, cancelados: 2 }),           // la segunda escucha se cerró al acertar
       { corre: finge({ falla: 'sin-red' }) },                        // el paso siguiente, sin red
       { pie: 'Continuar' }],
      [{ ve: '.lesson-cab svg[aria-label]', falta: true },             // sin vecino
       enEstado('reposo'),
       { toca: MIC },
       enEstado('sinmic'),
       { ve: MIC, falta: true },
       { ve: YA, texto: 'Ya la dije en voz alta' },
       { ve: NO, texto: 'No puedo hablar ahora' },
       { ve: '.jg-voz', texto: 'error', falta: true },                // sin mensaje de error
       { ve: '.jg-voz', texto: 'No se pudo', falta: true },
       micro({ vivo: false }),
       { toca: YA },
       'veredicto',
       { ve: '#lesson-foot.is-ok' },
       { pie: 'Continuar' }],
      ['final', { ve: '.finish .h1', texto: '¡Perfecto!' }, vidas(0)]
    ),

    /* El teléfono no sabe escuchar, y el de siempre se falla dos veces: una
       vida menos y ni una más. Los de voz no regresan. */
    falla: junta(
      [{ corre: finge({ disponible: false }) },
       { pie: 'Ver el encargo' }, { pie: 'Acepto el encargo' },
       enEstado('sinmic'),
       { ve: MIC, falta: true },
       { ve: '.q-sub', texto: 'Ya la dije' },
       { ve: YA, texto: 'Ya la dije en voz alta' },
       { ve: '.jg-voz', texto: 'error', falta: true }],
      salta('.opt'),
      tf(false),
      [vidas(1)],
      [enEstado('sinmic'), { toca: YA }, 'veredicto', { ve: '#lesson-foot.is-ok' }, { pie: 'Continuar' }],
      [{ ve: '.q-title', texto: 'sin nadie enfrente' }],
      salta('.lesson-aviso--nuez'),
      [{ nota: 'el repaso: solo regresa el de siempre' },
       { ve: '.q-title', texto: '¿Verdadero o falso?' }],
      tf(false),
      [vidas(1),                                                       // el repaso no cobra
       'final',
       { ve: '.finish .h1', texto: '¡Encargo cumplido!' }]
    ),

    /* «No puedo hablar ahora» en los tres, una vez con el micrófono abierto:
       se cierra, no cuesta nada y no quita el «¡Perfecto!». */
    saltar: junta(
      [{ corre: finge({}) },
       { pie: 'Ver el encargo' }, { pie: 'Acepto el encargo' },
       { toca: MIC },
       enEstado('escuchando'),
       { ve: NO, texto: 'No puedo hablar ahora' }],
      salta('.opt'),
      [micro({ vivo: false, abiertas: 1, cancelados: 1 })],
      tf(true),
      salta('.jg-voz__zona'),
      [{ ve: '.q-title', texto: 'sin nadie enfrente' }],
      salta('.finish'),
      [{ ve: '.finish .h1', texto: '¡Perfecto!' }, vidas(0)]
    ),

    /* La hoja de la idea tapa el juego con el micrófono abierto: se cierra,
       queda lo dicho, no se reabre antes de 300 ms y se sigue. */
    pausa: junta(
      [{ corre: finge({}) },
       { pie: 'Ver el encargo' }, { pie: 'Acepto el encargo' },
       { toca: MIC },
       dice('le vendo a duenos de perros grandes'),
       { ve: '.jg-voz__parte.is-ok', cuantos: 1 },
       { corre: function (w, d) {
         var libro = d.querySelector('.lesson-idea-btn');
         if (!libro) return 'no está el libro de la idea';
         libro.click();
         var mic = d.querySelector('.jg-voz__mic');
         if (mic.getAttribute('aria-disabled') !== 'true') return 'recién cancelado, el micrófono se dejaba tocar';
         mic.click();                                                // un toque rezagado: no tiene que abrir nada
         if (w.__vozFalsa.abiertas !== 1) return 'reabrió el micrófono a destiempo';
       } },
       { ve: '#sheet-layer .sheet' },
       micro({ vivo: false, abiertas: 1, cancelados: 1 }),
       enEstado('oido'),
       { toca: '#sheet-layer .btn', texto: 'Volver a la lección' },
       { espera: 500 },
       { ve: '.jg-voz__oido', texto: 'Ya llevas 1 de 3' },
       { ve: '.jg-voz__parte.is-ok', cuantos: 1 },                     // lo dicho no se pierde
       { ve: MIC + ':not([aria-disabled])', texto: 'Otra vez' },
       { toca: MIC, texto: 'Otra vez' },
       enEstado('escuchando'),
       dice('que necesitan placas y los encuentro en grupos de adiestramiento'),
       'veredicto',
       { ve: '#lesson-foot.is-ok' },
       micro({ vivo: false, abiertas: 2, cancelados: 2 }),
       { pie: 'Continuar' }],
      tf(true),
      salta('.jg-voz__zona'),
      salta('.finish')
    ),

    /* Sin permiso: cae a «Ya la dije» y los siguientes ya nacen así. Y un
       teléfono que no puede ni empezar a escuchar, igual. */
    permiso: junta(
      [{ corre: finge({ falla: 'sin-permiso' }) },
       { pie: 'Ver el encargo' }, { pie: 'Acepto el encargo' },
       { toca: MIC },
       enEstado('sinmic'),
       { ve: '.jg-voz', texto: 'permiso', falta: true },
       { ve: '.jg-voz', texto: 'error', falta: true },
       { toca: YA, texto: 'Ya la dije en voz alta' },
       'veredicto', { pie: 'Continuar' }],
      tf(true),
      [enEstado('sinmic'),                                              // nace ya sin micrófono
       { ve: MIC, falta: true },
       { toca: YA }, 'veredicto',
       { corre: finge({ noArranca: true }) },
       { pie: 'Continuar' }],
      [enEstado('reposo'),
       { toca: MIC },
       enEstado('sinmic'),                                              // en el mismo toque
       micro({ abiertas: 0 })],
      salta('.finish'),
      [{ ve: '.finish .h1', texto: '¡Perfecto!' }]
    ),

    /* Nunca se queda escuchando: si nadie habla, se cierra solo; y si el
       navegador no avisa al cerrar, el juego corta y sigue. */
    silencio: junta(
      [{ corre: finge({}) },
       { pie: 'Ver el encargo' }, { pie: 'Acepto el encargo' },
       { toca: MIC },
       enEstado('escuchando'),
       { espera: 8800 },
       enEstado('oido'),
       { ve: '.jg-voz__oido', texto: 'No alcancé a oír nada' },
       micro({ vivo: false, paradas: 1 }),
       { corre: function (w) { w.__vozFalsa.opc.callaAlParar = true; } },
       { toca: MIC, texto: 'Otra vez' },
       dice('le vendo a duenos de perros grandes'),
       { toca: MIC, texto: 'Ya terminé' },
       enEstado('parando'),
       { ve: MIC + '[aria-disabled="true"]', texto: 'Un momento' },
       { espera: 2800 },
       enEstado('oido'),
       { ve: '.jg-voz__oido', texto: 'duenos de perros' },
       micro({ vivo: false, pendiente: false, abiertas: 2, paradas: 2, cancelados: 1 }),
       { toca: YA, texto: 'Ya la dije' },
       'veredicto', { pie: 'Continuar' }],
      tf(true),
      salta('.jg-voz__zona'),
      salta('.finish')
    ),

    /* Salir con el micrófono abierto lo cierra, y al volver se empieza de cero. */
    sale: [
      { corre: finge({}) },
      { pie: 'Ver el encargo' }, { pie: 'Acepto el encargo' },
      { toca: MIC },
      enEstado('escuchando'),
      'salir',
      { si: '#modal-layer .modal', aguanta: 600, haz: [{ toca: '#modal-layer .btn', texto: 'Sí, salir' }] },
      { espera: 400 },
      { ve: '#lesson-body', falta: true },
      micro({ vivo: false, cancelados: 1 }),
      'entra',
      { ve: '.lesson-intro__frase' }
    ]
  };
})(window);
