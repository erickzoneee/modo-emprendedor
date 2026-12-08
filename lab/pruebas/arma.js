/* ==========================================================================
   LECCIÓN DE PRUEBA — «arma» (arma la respuesta)

   No es de la app: lleva `level: 0`, la ruta no la ve y solo la carga el
   banco de pruebas.

       http://localhost:4321/lab/leccion.html?juego=arma
       http://localhost:4321/lab/leccion.html?juego=arma&auto=falla

   Trae el juego en sus tres formas: con vecino y fichas trampa (el ejemplo
   del plan, Doña Lupe), con vecino, trampas, otro orden que también vale y
   aviso de «difícil» (Vale), y sin vecino ni trampas (el caso). Entre la
   primera y la segunda, un ejercicio de los de siempre, para ver que
   conviven. Los guiones van abajo; cómo se escribe uno está al principio de
   lab/leccion.html.

   Se revisa con:
       node tools/check-lecciones.js --archivo lab/pruebas/arma.js
   ========================================================================== */
(function (w) {
  'use strict';

  w.addLessons([{
    id: 'prueba-arma', level: 0, icon: '🧩', title: 'Prueba: arma la respuesta', xp: 20, min: 3,
    concept: {
      tag: 'Concepto', title: 'Si no hay competencia, desconfía',
      body: [
        'Que existan competidores es **buena noticia**: significa que hay dinero moviéndose. El problema no es competir, es competir sin diferencia, porque entonces solo queda bajar el precio.',
        'Diferenciarse no es ganar en todo. Es marcar **una diferencia clara en algo que a tu cliente le importa**: rapidez, garantía, especialización, trato, formato o dónde te encuentra.'
      ],
      keys: [
        'Sin competencia = probablemente sin mercado.',
        'Diferencia real = la que el cliente puede notar y nombrar.',
        '“Mejor calidad” no es diferencia: todos lo dicen.'
      ]
    },
    cas: {
      emoji: '🚚', title: 'Igual producto, otra promesa',
      text: 'Dos talleres imprimen las mismas piezas al mismo precio. Uno dice “calidad garantizada”. El otro dice “si tu pieza rota llega antes de las 10 am, la tienes lista hoy a las 6 pm”. El segundo cobra 40% más y tiene lista de espera. No cambió el producto: cambió la promesa.'
    },
    intro: { frase: 'Donde hay negocio hay vecinos: gana quien dice qué lo hace distinto.', con: 'lupe' },
    steps: [
      /* 1 — con vecino y fichas trampa: el ejemplo del plan (4.4) */
      { type: 'arma', q: 'Contesta a Doña Lupe', clave: 1,
        quien: 'lupe',
        dice: 'Ay, corazón, ¿por qué tu pan está más caro que el de la esquina? Convénceme.',
        fichas: ['Es', 'de', 'masa madre', 'y', 'dura', '3 días'],
        trampas: ['ni modo', 'barato'],
        siAcierta: { dice: '¿Dura tres días? Ándale pues, así sí. Apúntame seis.',
                     explica: 'No bajaste el precio: dijiste qué lo hace distinto.' },
        siFalla:   { dice: '¡Ay, no! Con eso no abro el monedero.',
                     explica: 'Era «Es de masa madre y dura 3 días». Decimos qué lo hace distinto, sin bajar el precio.' } },

      /* 2 — uno de los de siempre, en medio */
      { type: 'tf', q: '¿Verdadero o falso?', clave: 2,
        statement: '«Excelente calidad» es una diferencia que el cliente nota.',
        ok: false,
        siAcierta: { explica: 'Lo viste: «excelente calidad» lo dicen todos, y así nadie lo nota.' },
        siFalla:   { explica: 'Era falso: «excelente calidad» lo dicen todos. Busquemos algo que se pueda notar y nombrar.' } },

      /* 3 — con vecino, trampas, otro orden que también vale y aviso de «difícil» */
      { type: 'arma', q: 'Arma el anuncio de Vale', clave: 2, dificil: true,
        quien: 'vale',
        dice: 'Literal mi anuncio dice «excelente calidad», como todos. ¿Qué le pongo a la blusa?',
        fichas: ['bordada a mano', 'y', 'con envío gratis'],
        trampas: ['excelente calidad', 'la mejor'],
        tambien: [['con envío gratis', 'y', 'bordada a mano']],
        siAcierta: { dice: '¡No manches! Eso sí se ve en la foto.',
                     explica: 'Nombraste lo que la hace distinta: se puede ver y comprobar.' },
        siFalla:   { dice: 'Me muero… yo también le iba a poner «la mejor».',
                     explica: 'Era «bordada a mano y con envío gratis»: decimos algo que se pueda notar, no «la mejor».' } },

      /* 4 — sin vecino y sin trampas: el caso. Aquí no hay pista que dar */
      { type: 'arma', q: 'Arma la promesa del segundo taller', caso: true,
        fichas: ['Llega antes', 'de las 10', 'y sale', 'hoy mismo'],
        siAcierta: { explica: 'Armaste una promesa con hora: se puede comprobar, y por eso cobra más.' },
        siFalla:   { explica: 'Era «Llega antes de las 10 y sale hoy mismo»: si prometemos una hora, el cliente la comprueba.' } }
    ],
    mission: { id: 'mp-arma', title: 'Tu diferencia', dossier: null, brief: 'Escribe en una frase qué hace distinto lo que vendes.',
               fields: [], rubric: [], reward: { xp: 30, coins: 15 } }
  }]);

  /* ------------------------------------------------------------------
     LOS GUIONES — lo que el banco juega solo con &auto=<nombre>
     ------------------------------------------------------------------ */

  var LUPE = ['Es', 'de', 'masa madre', 'y', 'dura', '3 días'];
  var VALE = ['bordada a mano', 'y', 'con envío gratis'];
  var VALE_OTRO = ['con envío gratis', 'y', 'bordada a mano'];      // el de `tambien`
  var TALLER = ['Llega antes', 'de las 10', 'y sale', 'hoy mismo'];

  var BANCO = '.jg-arma__banco .jg-ficha', RENGLON = '.jg-arma__renglon .jg-ficha';
  var QUITA = '.jg-arma__renglon button.jg-ficha';      // las del renglón, mientras se pueden quitar

  /* Las fichas se buscan por su texto exacto (`data-t`), no por «contiene»:
     «de» está dentro de «masa madre». */
  function pon(t) { return { toca: BANCO + '[data-t="' + t + '"]' }; }
  function quita(t) { return { toca: QUITA + '[data-t="' + t + '"]' }; }
  function arma(lista, sigue) {
    return lista.map(pon).concat([{ pie: 'Comprobar' }, 'veredicto', { pie: sigue }]);
  }
  function junta() {
    return Array.prototype.concat.apply([], arguments);
  }

  /** El orden en que salió el banco, para ver que el repaso baraja distinto. */
  function apunta(clave) {
    return { corre: function (w, d) {
      w.__arma = w.__arma || {};
      w.__arma[clave] = Array.prototype.map.call(d.querySelectorAll(BANCO), function (b) { return b.getAttribute('data-t'); }).join(' | ');
    } };
  }
  function distinto(a, b) {
    return { corre: function (w) {
      var x = (w.__arma || {})[a], y = (w.__arma || {})[b];
      if (!x || !y) return 'no se apuntó el banco de «' + a + '» o de «' + b + '»';
      if (x === y) return 'el banco salió igual en las dos vueltas: ' + x;
    } };
  }
  /** Las fichas del banco nunca salen con las buenas en su orden. */
  function noRegala(buenas) {
    return { corre: function (w, d) {
      var orden = Array.prototype.map.call(d.querySelectorAll(BANCO), function (b) { return b.getAttribute('data-t'); })
        .filter(function (t) { return buenas.indexOf(t) >= 0; });
      if (orden.join(' ') === buenas.join(' ')) return 'el banco trae las buenas en su orden: ' + orden.join(' ');
    } };
  }

  w.PRUEBA = {

    /* Todo bien: quitar y volver a poner, el otro orden que vale, y «¡Perfecto!». */
    acierta: junta(
      [{ pie: 'Ver el encargo' }, { pie: 'Acepto el encargo' },
       { ve: BANCO, cuantos: 8 },
       { ve: RENGLON, falta: true },
       { ve: '#foot-primary[disabled]' },                         // sin fichas no se puede comprobar
       noRegala(LUPE),
       pon('Es'),
       { ve: RENGLON, cuantos: 1, texto: 'Es' },
       { ve: BANCO + '.is-hueco[data-t="Es"]' },                     // deja su hueco en el banco
       { ve: '#foot-primary:not([disabled])' },
       { ve: '#lesson-anuncio', texto: 'Pones «Es»' },
       quita('Es'),                                               // quitarla la regresa al banco
       { ve: RENGLON, falta: true },
       { ve: BANCO + '.is-hueco', falta: true },
       { ve: '#foot-primary[disabled]' },
       { ve: '#lesson-anuncio', texto: 'Quitas «Es»' },
       pon('Es'), pon('de'), pon('dura'),
       quita('de'),                                               // quitar una de en medio: las de después se recorren
       { ve: QUITA + '[aria-label="Quitar: dura (lugar 2)"]' },
       quita('dura')],
      ['de', 'masa madre', 'y', 'dura', '3 días'].map(pon),
      [{ ve: RENGLON, cuantos: 6 },
       { pie: 'Comprobar' }, 'veredicto',
       { ve: '#lesson-foot.is-ok' },
       { ve: '.jg-arma__renglon .jg-ficha.is-ok', cuantos: 6 },
       { ve: '.jg-arma__marca', texto: '✓' },
       { ve: '.jg-arma__era', falta: true },
       { ve: QUITA, falta: true },                   // corregido, ya no se quita nada
       { ve: BANCO + ':not([disabled])', falta: true },
       { ve: '.lesson-foot__cita', texto: 'Doña Lupe' },
       { ve: '.lesson-foot__t', texto: 'Esa la sacaste tú' },     // el título es de Chispa: el juego no lo pisa
       { pie: 'Continuar' }],
      [{ toca: '.opt', texto: 'Falso' }, { pie: 'Comprobar' }, 'veredicto', { pie: 'Continuar' }],
      [{ ve: '.lesson-aviso--dificil' }, { ve: BANCO, cuantos: 5 }],
      arma(VALE_OTRO, 'Continuar'),                               // el orden de `tambien` también vale
      [{ ve: BANCO, cuantos: 4 }, { ve: '.lesson-cab .vj-dice', falta: true }],
      arma(TALLER, 'Continuar'),
      ['final', { ve: '.finish .h1', texto: '¡Perfecto!' }]
    ),

    /* Todo mal, también cuando regresa: cuatro vidas menos y ni una más. */
    falla: junta(
      [{ pie: 'Ver el encargo' }, { pie: 'Acepto el encargo' },
       apunta('primera'),
       pon('Es'), pon('de'), pon('barato'),
       { pie: 'Comprobar' }, 'veredicto',
       { ve: '#lesson-foot.is-ko' },
       { ve: '.jg-arma__renglon .jg-ficha.is-ko', cuantos: 3 },     // lo que armó, en rojo
       { ve: '.jg-arma__marca', texto: '✕' },
       { ve: '.jg-arma__era .jg-ficha.is-ok', cuantos: 6 },         // y cómo era, en verde
       { ve: '.jg-arma__era', texto: 'Así queda:' },
       { ve: '.lesson-foot__nota', falta: true },                    // el «Era …» ya lo trae siFalla.explica
       { ve: '.lesson-foot__p', texto: 'Era «Es de masa madre y dura 3 días»' },
       { ve: '.lesson-foot__t', texto: 'Va de nuez' },
       { pie: 'Entendido' }],
      [{ toca: '.opt', texto: 'Verdadero' }, { pie: 'Comprobar' }, 'veredicto', { pie: 'Entendido' }],
      arma(['la mejor'], 'Entendido'),
      arma(['hoy mismo', 'Llega antes', 'de las 10', 'y sale'], 'Entendido'),
      [{ nota: 'el repaso: los cuatro regresan, en el orden en que se fallaron' },
       { ve: '.lesson-aviso--nuez' },
       { ve: '.q-title', texto: 'Contesta a Doña Lupe' },
       apunta('repaso'),
       distinto('primera', 'repaso'),                               // otra semilla: no se resuelve de memoria
       { corre: function (w) { if (w.Store.state.hearts !== 1) return 'antes del repaso tendría que quedar 1 vida y quedan ' + w.Store.state.hearts; } }],
      arma(['ni modo'], 'Entendido'),
      [{ ve: '.lesson-foot__t', texto: 'Va de nuez', falta: true }],  // ya no hay otra vuelta
      [{ toca: '.opt', texto: 'Verdadero' }, { pie: 'Comprobar' }, 'veredicto', { pie: 'Entendido' }],
      arma(['excelente calidad', 'bordada a mano'], 'Entendido'),
      arma(TALLER.slice().reverse(), 'Entendido'),
      [{ corre: function (w) { if (w.Store.state.hearts !== 1) return 'el repaso cobró vidas: quedan ' + w.Store.state.hearts; } },
       'final', { ve: '.finish .h1', texto: '¡Encargo cumplido!' }]
    ),

    /* Falla los tres del juego y los saca cuando regresan: el cierre de Lupe no aplica aquí, pero el final sí. */
    recupera: junta(
      [{ pie: 'Ver el encargo' }, { pie: 'Acepto el encargo' }],
      arma(['barato'], 'Entendido'),
      [{ toca: '.opt', texto: 'Falso' }, { pie: 'Comprobar' }, 'veredicto', { pie: 'Continuar' }],
      arma(['la mejor'], 'Entendido'),
      arma(['y sale'], 'Entendido'),
      [{ ve: '.lesson-aviso--nuez' }],
      arma(LUPE, 'Continuar'),
      [{ ve: '.lesson-aviso--nuez' }],
      arma(VALE, 'Continuar'),
      [{ ve: '.lesson-aviso--nuez' }],
      arma(TALLER, 'Continuar'),
      ['final', { ve: '.finish .h1', texto: '¡Encargo cumplido!' }]
    ),

    /* La pista descarta una trampa: primero la que sigue en el banco; luego
       la que ya estaba puesta, sacándola del renglón. Sin trampas que
       descartar no se cobra, y donde no hay trampas no hay 💡. */
    pista: {
      pide: { pistas: 3 },
      pasos: junta(
        [{ pie: 'Ver el encargo' }, { pie: 'Acepto el encargo' },
         { ve: '#hint-count', texto: '3' },
         pon('ni modo'),
         { toca: '#hint-btn' },
         { ve: BANCO + '.is-dim[disabled][data-t="barato"]' },
         { ve: RENGLON, cuantos: 1, texto: 'ni modo' },            // la puesta sigue puesta
         { ve: '#lesson-anuncio', texto: '«barato» no va' },
         { toca: '#hint-btn' },
         { ve: BANCO + '.is-dim[disabled][data-t="ni modo"]' },
         { ve: RENGLON, falta: true },                              // la sacó del renglón
         { ve: '#foot-primary[disabled]' },
         { ve: '#lesson-anuncio', texto: 'Salió de tu respuesta' },
         { toca: '#hint-btn' },                                     // ya no hay trampas: no se cobra
         { ve: '#hint-count', texto: '1' },
         { ve: BANCO + '.is-dim', cuantos: 2 }],
        arma(LUPE, 'Continuar'),
        [{ toca: '.opt', texto: 'Falso' }, { pie: 'Comprobar' }, 'veredicto', { pie: 'Continuar' }],
        arma(VALE, 'Continuar'),
        [{ ve: BANCO, cuantos: 4 }, { ve: '#hint-btn', falta: true }],
        arma(TALLER, 'Continuar'),
        ['final']
      )
    },

    /* Con el teclado: el foco nunca se queda en una ficha que ya se fue. Se
       enfoca un botón y se «pulsa» como lo hace Intro o Espacio sobre él. */
    teclado: junta(
      [{ pie: 'Ver el encargo' }, { pie: 'Acepto el encargo' },
       { corre: function (w, d) {
         var b = d.querySelector(BANCO + '[data-t="Es"]');
         b.focus(); b.click();
         var f = d.activeElement;
         if (!f || !f.classList.contains('jg-ficha') || !f.closest('.jg-arma__banco') || f.disabled) {
           return 'al poner una ficha el foco no se quedó en otra del banco (está en ' + (f && (f.getAttribute('data-t') || f.tagName)) + ')';
         }
       } },
       { corre: function (w, d) {
         var b = d.querySelector(QUITA + '[data-t="Es"]');
         b.focus(); b.click();
         var f = d.activeElement;
         if (!f || f.getAttribute('data-t') !== 'Es' || !f.closest('.jg-arma__banco')) {
           return 'al quitar la ficha el foco no se fue con ella al banco (está en ' + (f && (f.getAttribute('data-t') || f.tagName)) + ')';
         }
       } },
       { corre: function (w, d) {
         // Se ponen las seis buenas y las dos trampas: con el banco vacío el foco va al renglón.
         ['Es', 'de', 'masa madre', 'y', 'dura', '3 días', 'ni modo', 'barato'].forEach(function (t) {
           var b = d.querySelector(BANCO + '[data-t="' + t + '"]');
           b.focus(); b.click();
         });
         var f = d.activeElement;
         if (!f || !f.closest('.jg-arma__renglon')) return 'con el banco vacío el foco no fue al renglón';
       } },
       quita('barato'), quita('ni modo'),
       { pie: 'Comprobar' }, 'veredicto', { ve: '#lesson-foot.is-ok' }]
    ),

    /* Lo que se lee en voz alta: las fichas revueltas, nunca la solución. Se
       oye lo que la app le manda al sintetizador. */
    lee: junta(
      [{ corre: function (w) {
         w.__leido = [];
         if (!w.speechSynthesis || !w.SpeechSynthesisUtterance) return 'este navegador no tiene voz: no se puede probar';
         w.speechSynthesis.speak = function (u) {
           w.__leido.push(u.text);
           setTimeout(function () { if (u.onend) u.onend(); }, 0);
         };
       } },
       { pie: 'Ver el encargo' }, { pie: 'Acepto el encargo' },
       { corre: function (w) { w.__leido = []; } },
       { toca: '.lesson-cab .speak-btn' },
       { espera: 2500 },
       { corre: function (w, d, R) {
         var todo = w.__leido.join(' ');
         R.leido = [todo];                                        // queda en el resultado, para leerlo
         if (todo.indexOf('8 fichas, revueltas') < 0) return 'no dijo «8 fichas, revueltas»: ' + todo;
         if (todo.indexOf('Ay, corazón') < 0) return 'no leyó lo que dice Doña Lupe: ' + todo;
         if (todo.indexOf('ni modo') < 0) return 'no leyó las trampas: ' + todo;
         if (/Es\W+de\W+masa madre\W+y\W+dura\W+3 días/.test(todo)) return 'cantó la solución: ' + todo;
       } },
       pon('Es'), pon('de'),
       { corre: function (w) { w.__leido = []; } },
       { toca: '.lesson-cab .speak-btn' },
       { espera: 2500 },
       { corre: function (w, d, R) {
         var todo = w.__leido.join(' ');
         R.leido.push(todo);
         if (todo.indexOf('Tu respuesta va así: Es de.') < 0) return 'no dijo lo que lleva armado: ' + todo;
         if (todo.indexOf('Quedan 6 fichas') < 0) return 'no dijo cuántas quedan: ' + todo;
       } }]
    ),

    /* Lo que se toca mide 44 px, y lo corregido se lee: 4.5 a 1 o más sobre
       su fondo. Se juega con &foto=1, para que ninguna transición esté a
       medias cuando se miden los colores; y con &tema=oscuro, para el otro tema. */
    mide: junta(
      [{ pie: 'Ver el encargo' }, { pie: 'Acepto el encargo' },
       pon('Es'), pon('barato'),
       { corre: function (w, d) {
         var chicos = Array.prototype.filter.call(d.querySelectorAll('.jg-arma button.jg-ficha'), function (b) {
           // offsetHeight y no getBoundingClientRect: la entrada del paso lo escala un instante.
           return b.offsetWidth > 0 && b.offsetHeight < 44;
         });
         if (chicos.length) return chicos.length + ' fichas miden menos de 44 px de alto';
         var anchas = Array.prototype.filter.call(d.querySelectorAll('.jg-arma button.jg-ficha'), function (b) {
           return b.offsetWidth > 0 && b.offsetWidth < 44 && !b.classList.contains('is-hueco');
         });
         if (anchas.length) return anchas.length + ' fichas miden menos de 44 px de ancho';
       } },
       { pie: 'Comprobar' }, 'veredicto',
       { corre: function (w, d, R) {
         function rgb(c) {
           var m = String(c).match(/[\d.]+/g);
           if (!m) return null;
           var n = m.map(Number);
           if (/^color\(srgb/.test(c)) return [n[0] * 255, n[1] * 255, n[2] * 255];
           return n.slice(0, 3);
         }
         function lum(c) {
           return c.map(function (v) { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); })
             .reduce(function (a, v, i) { return a + v * [0.2126, 0.7152, 0.0722][i]; }, 0);
         }
         function contraste(n) {
           var s = w.getComputedStyle(n), a = lum(rgb(s.color)), b = lum(rgb(s.backgroundColor));
           return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
         }
         var ko = d.querySelector('.jg-arma__renglon .jg-ficha.is-ko'), ok = d.querySelector('.jg-arma__era .jg-ficha.is-ok');
         var x = contraste(ko), y = contraste(ok);
         R.contraste = { tema: d.documentElement.getAttribute('data-theme'), ko: x.toFixed(2), ok: y.toFixed(2),
                         colorKo: w.getComputedStyle(ko).color, colorOk: w.getComputedStyle(ok).color };
         if (x < 4.5) return 'la ficha en rojo se lee a ' + x.toFixed(2) + ' a 1';
         if (y < 4.5) return 'la ficha en verde se lee a ' + y.toFixed(2) + ' a 1';
       } }]
    ),

    /* Contestar uno, salir a medias y volver: la lección empieza de cero. */
    sale: junta(
      [{ pie: 'Ver el encargo' }, { pie: 'Acepto el encargo' }],
      arma(['barato'], 'Entendido'),
      ['salir',
       { toca: '#modal-layer .btn', texto: 'Sí, salir' },
       { espera: 400 },
       { ve: '#lesson-body', falta: true },
       'entra',
       { ve: '.lesson-intro__frase' }]
    )
  };
})(window);
