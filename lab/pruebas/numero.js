/* ==========================================================================
   LECCIÓN DE PRUEBA — «numero» (completa el número)

   No es de la app: lleva `level: 0`, la ruta no la ve y solo la carga el
   banco de pruebas.

       http://localhost:4321/lab/leccion.html?juego=numero
       http://localhost:4321/lab/leccion.html?juego=numero&auto=falla

   Trae el juego en sus tres formas: con Beto y su ticket (el teléfono 3 de
   la maqueta), con Don Ramiro contando en docenas, y sin vecino, con aviso
   de «difícil» y con una respuesta que `tolera` (una cuenta que no sale
   exacta). Entre los dos primeros, uno de los de siempre, para ver que
   conviven.

   Se revisa con:
       node tools/check-lecciones.js --archivo lab/pruebas/numero.js
   ========================================================================== */
(function (w) {
  'use strict';

  w.addLessons([{
    id: 'prueba-numero', level: 0, icon: '🧮', title: 'Prueba: completa el número', xp: 20, min: 3,
    concept: {
      tag: 'Concepto', title: 'Antes de hornear, haz la cuenta',
      body: [
        'Vender no es ganar. Lo que **te queda** de cada pieza es el precio menos lo que cuesta hacerla, y eso se saca con una resta.',
        'Con tres números —cuántos, cada cuánto y cuánto deja cada uno— ya sabes cuánto entra a la semana.'
      ],
      keys: [
        'Lo que te queda es el precio menos el costo.',
        'Cuenta en la unidad en que te compran: piezas, docenas o semanas.',
        'Una cuenta aproximada sirve si sabes de dónde sale.'
      ]
    },
    cas: {
      emoji: '🥐', title: 'La libreta de Beto',
      text: 'Beto vendía al tanteo y quemó 200 conchas su primer año. Desde que apunta cuánto le cuesta cada una y cuánto vende al día, hornea lo que sí se vende.'
    },
    intro: { frase: 'Antes de hornear más, haz la cuenta: cuánto entra, cuánto sale y cuánto queda.', con: 'beto' },
    steps: [
      /* 1 — con vecino y ticket: el teléfono 3 de la maqueta, con su guion (biblia, numero.*) */
      { type: 'numero', q: '¿Cuánto gana Beto?', clave: 0, caso: true,
        quien: 'beto',
        dice: '¿Qué crees? Cada concha me cuesta $6 y la vendo en $10. Antes ni lo apuntaba.',
        text: 'Beto gana $___ por cada concha.',
        answer: 4,
        ticket: [['Precio de venta', '$10'], ['Costo de hacerla', '− $6'], ['Le queda', '?']],
        siAcierta: { dice: '¡De rechupete! Cuatro por concha: eso sí lo apunto.',
                     explica: '$10 − $6 = $4. Ese es su margen: lo que le queda por cada concha.',
                     chispa: 'dinero' },
        siFalla:   { dice: 'No pasa nada: yo quemé doscientas conchas mi primer año.',
                     explica: 'Eran $4: al precio le restamos lo que cuesta hacerla, y eso es lo que queda.' } },

      /* 2 — uno de los de siempre, en medio */
      { type: 'tf', q: '¿Verdadero o falso?', clave: 0,
        statement: 'Lo que le queda a Beto por concha es su precio de venta.',
        ok: false,
        siAcierta: { explica: 'Lo viste: del precio todavía hay que restar lo que cuesta hacerla.' },
        siFalla:   { explica: 'Era falso: al precio todavía le restamos lo que cuesta hacerla.' } },

      /* 3 — con Don Ramiro, que cuenta en docenas y habla de usted */
      { type: 'numero', q: '¿Cuántas conchas le llevas a Don Ramiro?', clave: 1,
        quien: 'ramiro',
        dice: 'A ver, a ver… le encargo diez docenas de conchas para el viernes.',
        text: 'Diez docenas son ___ conchas.',
        answer: 120,
        ticket: [['Docenas que encarga', '10'], ['Conchas en cada docena', '× 12'], ['Conchas en total', '?']],
        siAcierta: { dice: '¡Épale! Ciento veinte cabales. Así da gusto encargar.',
                     explica: 'Multiplicaste las docenas por doce: 10 × 12 = 120 conchas.' },
        siFalla:   { dice: 'Son ciento veinte. Por eso yo cuento todo en docenas.',
                     explica: 'Eran 120: multiplicamos las docenas por 12, que es lo que trae cada una.' } },

      /* 4 — sin vecino, con aviso y con una cuenta que no sale exacta: vale 28 o 29 */
      { type: 'numero', q: '¿Cuántas conchas vende Beto al día?', clave: 2, dificil: true,
        text: 'Beto vende unas ___ conchas al día.',
        answer: 28.6, tolera: 1,
        ticket: [['Conchas a la semana', '200'], ['Días que abre', '7'], ['Conchas al día', '?']],
        siAcierta: { explica: 'Repartiste la semana en sus siete días: 200 ÷ 7 da casi 29 al día.' },
        siFalla:   { explica: 'Eran unas 29: repartimos las 200 de la semana entre los 7 días.' } }
    ],
    mission: { id: 'mp-numero', title: 'La cuenta servilleta', dossier: null, brief: 'Saca cuánto te queda de cada pieza que vendes.',
               fields: [], rubric: [], reward: { xp: 30, coins: 15 } }
  }]);

  /* ------------------------------------------------------------------
     LOS GUIONES — lo que el banco juega solo con &auto=<nombre>
     ------------------------------------------------------------------ */

  function junta() {
    return Array.prototype.concat.apply([], arguments);
  }

  /** Teclear unas cifras con los botones de la pantalla. */
  function toca(cifras) {
    return String(cifras).split('').map(function (c) { return { toca: '.jg-num__k', texto: c }; });
  }
  /** Teclear unas cifras con el teclado de verdad (donde esté el foco, o en `en`). */
  function teclea(cifras, en) {
    return String(cifras).split('').map(function (c) { return en ? { tecla: c, en: en } : { tecla: c }; });
  }
  /** Escribir con toques, comprobar y seguir. */
  function numero(cifras, sigue) {
    return junta(toca(cifras), [{ pie: 'Comprobar' }, 'veredicto', { pie: sigue }]);
  }
  function tf(cual, sigue) {
    return [{ toca: '.opt', texto: cual }, { pie: 'Comprobar' }, 'veredicto', { pie: sigue }];
  }

  /** Cuántas vidas quedan: el repaso no puede quitar ninguna más. */
  function vidas(cuantas) {
    return { corre: function (w) {
      var h = w.Store.state.hearts;
      if (h !== cuantas) return 'quedan ' + h + ' vidas y tendrían que quedar ' + cuantas;
    } };
  }

  var MARCADOR = '.jg-num__marcador';

  w.PRUEBA = {

    /* Todo bien, con toques: cuatro aciertos, «¡Perfecto!» y nada regresa. */
    acierta: junta(
      [{ pie: 'Ver el encargo' }, { pie: 'Acepto el encargo' },
       { ve: '.jg-num__k', cuantos: 11 },
       { ve: '.jg-num__k[aria-label="Borrar"]' },
       { ve: '#foot-primary[disabled]' },                              // vacío no se puede comprobar
       { ve: MARCADOR + '.is-vacio' },
       { ve: '.jg-num__ticket', texto: 'Precio de venta' },
       { ve: '.jg-num__cant.is-falta', texto: '?' }],
      toca('7'),
      [{ ve: MARCADOR, texto: '7' },
       { ve: '#foot-primary:not([disabled])' },
       { toca: '.jg-num__k[aria-label="Borrar"]' },                    // se arrepiente: borrar con el dedo
       { ve: MARCADOR + '.is-vacio' },
       { ve: '#foot-primary[disabled]' }],                             // otra vez vacío, otra vez apagado
      toca('4'),
      [{ ve: '#lesson-anuncio', texto: '4' },                          // cada toque se anuncia
       { pie: 'Comprobar' }, 'veredicto',
       { ve: '#lesson-foot.is-ok' },
       { ve: MARCADOR + '.is-ok', texto: '4' },
       { ve: MARCADOR + ' .jg-num__marca', texto: '✓' },
       { ve: '.jg-num__era', falta: true },
       { ve: '.jg-num__cant.is-ok', texto: '4' },                      // el ticket se completa
       { ve: '.jg-num__k:not([disabled])', falta: true },              // corregido, ya no se teclea
       { ve: '.lesson-foot__cita', texto: 'Beto' },
       { ve: '.lesson-foot__t', texto: 'Esa la sacaste' },             // Chispa sigue hablando: el juego no trae título
       { pie: 'Continuar' }],
      tf('Falso', 'Continuar'),
      [{ ve: '.pj', cuantos: 1 }, { ve: '.jg-num__ticket', texto: 'Docenas' }],
      numero('120', 'Continuar'),
      // en el molde el anfitrión siempre está en la escena: lo que no hay es vecino que hable en el paso
      [{ ve: '.lesson-aviso--dificil' }, { ve: '.vj-dice', falta: true }, { ve: '.pj', cuantos: 1 }],
      numero('29', 'Continuar'),                                       // 28.6 con tolera 1: el 29 vale
      ['final', { ve: '.finish .h1', texto: '¡Perfecto!' }]
    ),

    /* Todo mal, también cuando regresa: cuatro vidas menos y ni una más. */
    falla: junta(
      [{ pie: 'Ver el encargo' }, { pie: 'Acepto el encargo' }],
      toca('5'),
      [{ pie: 'Comprobar' }, 'veredicto',
       { ve: '#lesson-foot.is-ko' },
       { ve: MARCADOR + '.is-ko', texto: '5' },                        // lo que tecleó, en rojo y con ✕
       { ve: MARCADOR + ' .jg-num__marca', texto: '✕' },
       { ve: '.jg-num__era', texto: '4' },                             // y el que era, en verde
       { ve: '.jg-num__cant.is-ok', texto: '4' },
       { ve: '.lesson-foot__p', texto: 'Eran $4' },
       { ve: '.lesson-foot__cita', texto: 'Beto' },
       { pie: 'Entendido' }],
      tf('Verdadero', 'Entendido'),
      numero('100', 'Entendido'),
      numero('30', 'Entendido'),                                       // 30 ya se pasa de lo que tolera
      [vidas(1),
       { nota: 'el repaso: los cuatro regresan, en el orden en que se fallaron' },
       { ve: '.lesson-aviso--nuez' },
       { ve: '.q-title', texto: '¿Cuánto gana Beto?' },
       { ve: MARCADOR + '.is-vacio' }],                                // regresa de cero
      numero('6', 'Entendido'),
      tf('Verdadero', 'Entendido'),
      numero('12', 'Entendido'),
      [{ ve: '.lesson-aviso--nuez' }, { ve: '.lesson-aviso--dificil' }],
      numero('27', 'Entendido'),
      [vidas(1),                                                       // el repaso no cobró
       'final', { ve: '.finish .h1', texto: '¡Encargo cumplido!' }]
    ),

    /* Falla el primero y lo saca cuando regresa. */
    recupera: junta(
      [{ pie: 'Ver el encargo' }, { pie: 'Acepto el encargo' }],
      numero('14', 'Entendido'),
      tf('Falso', 'Continuar'),
      numero('120', 'Continuar'),
      numero('28', 'Continuar'),                                       // el 28 también vale
      [{ ve: '.lesson-aviso--nuez' }, { ve: MARCADOR + '.is-vacio' }],
      numero('4', 'Continuar'),
      [vidas(4), 'final']
    ),

    /* Solo con el teclado de verdad: cifras, Retroceso e Intro, el tope de
       cifras, el cero de delante, Intro sin número, y las teclas que llegan
       al cuerpo de la página o al pie. */
    teclado: junta(
      [{ pie: 'Ver el encargo' }, { pie: 'Acepto el encargo' },
       { tecla: 'Enter' },                                             // sin número, Intro no comprueba
       { ve: '#lesson-anuncio', texto: 'Todavía no hay número' },
       { ve: '#foot-primary[disabled]' },
       { ve: '#lesson-foot.is-ok, #lesson-foot.is-ko', falta: true }],
      teclea('1234'),                                                  // la respuesta es 4: caben 1 + 2 = 3 cifras
      [{ ve: MARCADOR, texto: '123' },
       { ve: '#lesson-anuncio', texto: 'Ya no caben más cifras' },
       { tecla: 'Backspace' },
       { ve: MARCADOR, texto: '12' },
       { ve: '#lesson-anuncio', texto: 'Queda 12' },
       { tecla: 'Backspace' }, { tecla: 'Backspace' },
       { ve: MARCADOR + '.is-vacio' },
       { ve: '#foot-primary[disabled]' },
       { tecla: 'Backspace' },                                         // vacío: no truena, lo dice
       { ve: '#lesson-anuncio', texto: 'No hay nada que borrar' },
       { tecla: 'a' }, { tecla: '+' },                                 // lo que no es cifra no escribe
       { ve: MARCADOR + '.is-vacio' }],
      teclea('00'),
      [{ ve: MARCADOR, texto: '0' }],                                  // un cero de delante no se acumula
      teclea('4'),
      [{ ve: MARCADOR, texto: '4' },
       { tecla: 'Enter' }, 'veredicto',                                // Intro comprueba
       { ve: '#lesson-foot.is-ok' },
       { tecla: '9' },                                                 // corregido: ya no escribe
       { ve: MARCADOR, texto: '4' },
       { pie: 'Continuar' }],
      tf('Falso', 'Continuar'),
      teclea('120', 'body'),                                           // el foco en el cuerpo: también llega
      [{ ve: MARCADOR, texto: '120' },
       { tecla: 'Enter', en: 'body' }, 'veredicto',
       { ve: '#lesson-foot.is-ok' },
       { pie: 'Continuar' }],
      teclea('2', '#foot-primary'),                                    // en el pie también se escribe
      teclea('8', '.jg-num__k'),                                       // y parado en una tecla de la pantalla
      [{ ve: MARCADOR, texto: '28' },
       { tecla: 'Enter', en: '.jg-num__k' },                           // Intro en una tecla comprueba, no la repite
       'veredicto',
       { ve: '#lesson-foot.is-ok' },
       { ve: MARCADOR, texto: '28' },
       { pie: 'Continuar' },
       'final', { ve: '.finish .h1', texto: '¡Perfecto!' }]
    ),

    /* Con la hoja «La idea completa» encima, el teclado de verdad no escribe
       detrás; al cerrarla, sí. */
    tapado: junta(
      [{ pie: 'Ver el encargo' }, { pie: 'Acepto el encargo' },
       { toca: '.lesson-idea-btn' },
       { espera: '#sheet-layer .sheet' },
       { tecla: '5', en: 'body' },
       { ve: MARCADOR + '.is-vacio' },
       { toca: '#sheet-layer .scrim' },
       { espera: 500 }],
      teclea('4', 'body'),
      [{ ve: MARCADOR, texto: '4' },
       { pie: 'Comprobar' }, 'veredicto',
       { ve: '#lesson-foot.is-ok' }]
    ),

    /* Que quepa: la cuenta, el ticket y las once teclas encima del pie, sin
       desplazar, y que todo lo que se toca mida 44 px o más. Se juega con
       una ventana de 320 × 568 (un iPhone SE de los primeros). */
    cabe: [
      { pie: 'Ver el encargo' }, { pie: 'Acepto el encargo' },
      { espera: '.jg-num__k' },
      { espera: 400 },
      { corre: function (w, d) {
        var pie = d.getElementById('lesson-foot').getBoundingClientRect();
        var boton = d.getElementById('foot-primary').getBoundingClientRect();
        var malos = [];
        var cosas = Array.prototype.slice.call(d.querySelectorAll('.jg-num__cuenta, .jg-num__ticket, .jg-num__k'));
        cosas.forEach(function (n) {
          var r = n.getBoundingClientRect();
          if (r.bottom > pie.top + 0.5) malos.push((n.className || n.tagName) + ' acaba en ' + Math.round(r.bottom) + ' y el pie empieza en ' + Math.round(pie.top));
          // El tamaño, sin transformaciones: la entrada del paso escala un poco mientras dura.
          if (/jg-num__k/.test(n.className) && (n.offsetHeight < 44 || n.offsetWidth < 44)) malos.push('una tecla mide ' + n.offsetWidth + ' × ' + n.offsetHeight);
        });
        if (boton.bottom > w.innerHeight + 0.5) malos.push('«Comprobar» se sale de la pantalla');
        w.__CABE = { alto: w.innerHeight, ancho: w.innerWidth, pie: Math.round(pie.top),
                     ultima: Math.round(cosas[cosas.length - 1].getBoundingClientRect().bottom) };
        if (malos.length) return malos.join(' · ');
      } }
    ]
  };
})(window);
