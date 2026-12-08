/* ==========================================================================
   LECCIÓN DE PRUEBA — «desliza» (desliza la tarjeta)

   No es de la app: lleva `level: 0`, la ruta no la ve y solo la carga el
   banco de pruebas.

       http://localhost:4321/lab/leccion.html?juego=desliza
       http://localhost:4321/lab/leccion.html?juego=desliza&auto=falla

   Trae el juego en sus tres formas, y en medio un ejercicio de los de
   siempre para ver que conviven:

     1. Sin vecino y con reloj de 30 segundos: el ejemplo del plan (4.4).
     2. Un verdadero o falso.
     3. Con Vale y sin reloj, y con `pasa` puesto a mano: 4 de 5 aprueban.
     4. Con Doña Lupe, con aviso de «difícil» y un reloj corto, de 12.

   Los vecinos son los que el plan le da a este juego en el nivel 1 (7.6):
   Vale cuenta likes (n1-01, n1-07) y Doña Lupe pregunta qué se nota
   (n1-06). Cada uno con sus muletillas y nadie con las de otro.

   Los guiones van abajo (cómo se escribe uno está al principio de
   lab/leccion.html). Las tarjetas salen revueltas, así que un guion no
   puede tocar «el botón de la izquierda»: `contesta(true)` mira qué tarjeta
   toca —el mazo lo dice en `data-carta`— y toca el lado al que va (o el
   otro, con `false`).

   Se revisa con:
       node tools/check-lecciones.js --archivo lab/pruebas/desliza.js
   ========================================================================== */
(function (w) {
  'use strict';

  var ID = 'prueba-desliza';

  w.addLessons([{
    id: ID, level: 0, icon: '🃏', title: 'Prueba: desliza la tarjeta', xp: 20, min: 3,
    concept: {
      tag: 'Concepto',
      title: 'Un negocio nace cuando alguien paga',
      body: [
        'Casi todos creen que emprender empieza con una idea brillante. No. Empieza con **un problema que le molesta a alguien lo suficiente como para pagar por resolverlo**.',
        'La idea es solo una hipótesis: una apuesta sobre cómo resolver ese problema. Puedes cambiarla mil veces. Lo que no puede faltar es el problema y la persona que lo sufre.'
      ],
      keys: [
        'Sin problema no hay negocio, solo un pasatiempo caro.',
        'La idea se cambia; el cliente se elige.',
        'Lo primero que se busca no es un producto: es un dolor.'
      ]
    },
    cas: {
      emoji: '🧁', title: 'Dos panaderías, una sobrevive',
      text: 'Ana abrió una pastelería porque le encanta hornear. Beto abrió una porque notó que en su colonia no había dónde comprar un pastel de última hora un domingo. Un año después, Beto vende el triple. Vendía lo mismo. Resolvía algo distinto.'
    },
    intro: { frase: 'Un cumplido sale gratis; una señal de verdad le cuesta algo a quien la da.', con: 'vale' },
    steps: [
      /* 1 — sin vecino, con reloj: el ejemplo del plan (4.4), tal cual */
      { type: 'desliza', q: '¿Señal de verdad o puro cumplido?', clave: 2, caso: true,
        lados: [{ id: 'cumplido', t: 'Cumplido' }, { id: 'senal', t: 'Señal' }],
        cartas: [
          { emoji: '💸', t: 'Ya paga por resolverlo, aunque mal', va: 'senal',    why: 'Si ya gasta, el problema existe' },
          { emoji: '👏', t: 'A su familia le parece buena idea',  va: 'cumplido', why: 'Los cumplidos son gratis' },
          { emoji: '😤', t: 'Se queja sin que le pregunten',      va: 'senal',    why: 'Nadie se queja de lo que no le duele' },
          { emoji: '✨', t: 'Suena innovador cuando lo cuentan',  va: 'cumplido', why: 'Sonar bien no es vender' },
          { emoji: '🧰', t: 'Ya improvisó un remedio casero',     va: 'senal',    why: 'Si lo parchó a mano, le urge' },
          { emoji: '❤️', t: 'Le dio like a la publicación',       va: 'cumplido', why: 'Un like no es un pedido' }
        ],
        segundos: 30,
        siSobra:   'Y te sobró tiempo: ya las distingues sin pensarlo.',
        siAcierta: { explica: 'Separaste lo que cuesta de lo que sale gratis. Eso es leer señales.' },
        siFalla:   { explica: 'Preguntémonos si le costó dinero, tiempo o esfuerzo. Si no le costó nada, es cumplido.' } },

      /* 2 — uno de los de siempre, en medio */
      { type: 'tf', q: '¿Verdadero o falso?', clave: 0,
        statement: 'Si a mucha gente le gusta una idea, ya va a funcionar.',
        ok: false,
        siAcierta: { explica: 'Lo viste: un «me gusta» sale gratis; lo que cuenta es lo que cuesta.' },
        siFalla:   { explica: 'Era falso: los cumplidos son gratis. Contemos solo el dinero, el tiempo o el compromiso.' } },

      /* 3 — con Vale, sin reloj, y aprueba con 4 de 5 */
      { type: 'desliza', q: '¿Cuáles de verdad cuentan?', clave: 1,
        quien: 'vale',
        dice: 'Literal mi blusa juntó mil likes. ¿Cuáles de estos cuentan de verdad?',
        lados: [{ id: 'aplauso', t: 'Puro aplauso' }, { id: 'serio', t: 'Va en serio' }],
        cartas: [
          { emoji: '❤️', t: 'Mil likes en la foto',            va: 'aplauso', why: 'Un like no cuesta nada' },
          { emoji: '📏', t: 'Preguntó si hay en su talla',     va: 'serio',   why: 'Ya se la imagina puesta' },
          { emoji: '😍', t: 'Comentó «qué bonito» y se fue',   va: 'aplauso', why: 'Los halagos son gratis' },
          { emoji: '💵', t: 'Dejó un anticipo para apartarla', va: 'serio',   why: 'Soltó dinero: eso compromete' },
          { emoji: '🔁', t: 'Compartió la foto con sus amigas', va: 'aplauso', why: 'Compartir no es comprar' }
        ],
        segundos: 0,
        pasa: 4,
        siAcierta: { dice: '¡No manches! Entonces un anticipo vale más que mil corazones.',
                     explica: 'Separaste lo que compromete de lo que sale gratis.' },
        siFalla:   { dice: 'Me muero… yo también contaba los corazones.',
                     explica: 'Contemos solo lo que le cuesta algo a quien lo da: un anticipo, una pregunta de talla. Los likes salen gratis.' } },

      /* 4 — con Doña Lupe, difícil y con un reloj corto */
      { type: 'desliza', q: '¿Qué diferencia se nota de verdad?', clave: 0, dificil: true,
        quien: 'lupe',
        dice: 'Ay, corazón, en la esquina también dicen que son los mejores. ¿Qué tienes que se note?',
        lados: [{ id: 'nose', t: 'No se nota' }, { id: 'senota', t: 'Se nota' }],
        cartas: [
          { emoji: '🏅', t: 'Excelente calidad',               va: 'nose',   why: 'Eso lo dicen todos' },
          { emoji: '⏳', t: 'Dura tres días sin endurecerse',  va: 'senota', why: 'Se puede comprobar' },
          { emoji: '😊', t: 'Atención de primera',             va: 'nose',   why: 'Nadie dice lo contrario' },
          { emoji: '🚲', t: 'Entrega a domicilio en una hora', va: 'senota', why: 'Trae número: se cumple o no' }
        ],
        segundos: 12,
        siSobra:   'Y te sobró tiempo: esas diferencias ya las ves a la primera.',
        siAcierta: { dice: 'Ándale pues, eso sí lo puedo comprobar yo misma.',
                     explica: 'Distinguiste lo que se puede comprobar de lo que dice cualquiera.' },
        siFalla:   { dice: '¡Ah, caray! Eso mismo me dice la de la esquina.',
                     explica: 'Lo que se nota trae un dato que comprobamos: tres días, una hora. «Calidad» la promete cualquiera.' } }
    ],
    mission: { id: 'mp-desliza', title: 'Señales de verdad', dossier: null, brief: 'Apunta tres señales que te haya dado alguien esta semana y cuánto le costaron.',
               fields: [], rubric: [], reward: { xp: 30, coins: 15 } }
  }]);

  /* ------------------------------------------------------------------
     LOS GUIONES — lo que el banco juega solo con &auto=<nombre>
     ------------------------------------------------------------------ */

  /** El paso en pantalla, buscado por su consigna. */
  function pasoEnPantalla(w, d) {
    var t = d.querySelector('#lesson-body .q-title');
    var l = w.Engine.lessonById(ID);
    if (!t || !l) return null;
    for (var i = 0; i < l.steps.length; i++) if (l.steps[i].q === t.textContent) return l.steps[i];
    return null;
  }

  /** La tarjeta que toca, y el id del lado al que va (o del otro). */
  function queToca(w, d, bien) {
    var mazo = d.querySelector('.jg-mazo[data-carta]');
    var paso = pasoEnPantalla(w, d);
    if (!mazo || !paso) return null;
    var c = paso.cartas[parseInt(mazo.getAttribute('data-carta'), 10)];
    if (!c) return null;
    var otro = paso.lados[0].id === c.va ? paso.lados[1].id : paso.lados[0].id;
    return { carta: c, paso: paso, lado: bien ? c.va : otro, k: (bien ? c.va : otro) === paso.lados[0].id ? 0 : 1 };
  }

  /** Contesta la tarjeta que toca con su botón: bien o mal. */
  function contesta(bien) {
    return { corre: function (w, d) {
      var t = queToca(w, d, bien);
      if (!t) return 'no hay tarjeta que contestar';
      var b = d.querySelector('.jg-lado[data-lado="' + t.lado + '"]');
      if (!b || b.disabled) return 'no encontré encendido el botón de «' + t.lado + '»';
      b.click();
    } };
  }

  /** Lo mismo, arrastrando la tarjeta con el «dedo»: eventos de puntero de verdad.
      Antes espera a que la tarjeta esté en su sitio: la anterior tarda un
      instante en salir volando, y un dedo no arrastra lo que todavía no está. */
  function arrastra(bien, cuanto) {
    return [{ espera: '.jg-carta--frente:not(.is-vuela)' }, { corre: function (w, d) {
      var t = queToca(w, d, bien);
      var carta = d.querySelector('.jg-carta--frente:not(.is-vuela)');
      if (!t || !carta) return 'no hay tarjeta que arrastrar';
      var r = carta.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2;
      var hacia = (t.k ? 1 : -1) * (cuanto || 120);
      function dedo(tipo, dx) {
        carta.dispatchEvent(new w.PointerEvent(tipo, {
          bubbles: true, cancelable: true, pointerId: 7, pointerType: 'touch', isPrimary: true,
          button: 0, buttons: tipo === 'pointerup' ? 0 : 1, clientX: x + dx, clientY: y
        }));
      }
      dedo('pointerdown', 0);
      for (var i = 1; i <= 6; i++) dedo('pointermove', hacia * i / 6);
      dedo('pointerup', hacia);
    } }];
  }

  /** Con las flechas del teclado, con el foco donde lo deja la lección (la consigna). */
  function flecha(bien) {
    return { corre: function (w, d) {
      var t = queToca(w, d, bien);
      if (!t) return 'no hay tarjeta que contestar';
      var donde = d.activeElement && d.activeElement.closest && d.activeElement.closest('.jg-desliza')
        ? d.activeElement : d.querySelector('.jg-desliza .q-title');
      var tecla = t.k ? 'ArrowRight' : 'ArrowLeft';
      donde.dispatchEvent(new w.KeyboardEvent('keydown', { key: tecla, bubbles: true, cancelable: true }));
    } };
  }

  /** Cuánto le queda al reloj (de 0 a 1), leído de la barra. */
  function relojQueda(d) {
    var i = d.querySelector('.jg-reloj__i');
    var m = i && /scaleX\(([\d.]+)\)/.exec(i.style.transform || '');
    return m ? parseFloat(m[1]) : 1;
  }

  function vidas(n) {
    return { corre: function (w) {
      var v = w.Store.state.hearts;
      if (v !== n) return 'esperaba ' + n + ' vidas y hay ' + v;
    } };
  }

  function veces(paso, n) {
    var lista = [];
    for (var i = 0; i < n; i++) lista = lista.concat(paso);
    return lista;
  }
  function junta() {
    return Array.prototype.concat.apply([], arguments);
  }

  var TF_BIEN = [{ toca: '.opt', texto: 'Falso' }, { pie: 'Comprobar' }, 'veredicto', { pie: 'Continuar' }];
  var TF_MAL  = [{ toca: '.opt', texto: 'Verdadero' }, { pie: 'Comprobar' }, 'veredicto', { pie: 'Entendido' }];

  w.PRUEBA = {

    /* Todo bien: a tiempo, «¡Perfecto!» y nada regresa. Comprueba de paso
       lo que se ve antes de contestar y cómo queda corregido. */
    acierta: junta(
      [{ pie: 'Ver el encargo' }, { pie: 'Acepto el encargo' },
       { ve: '.jg-carta--frente' },
       { ve: '.jg-lado', cuantos: 2 },
       { ve: '#lesson-foot', falta: true },                            // sin pie mientras se juega
       { ve: '#hint-btn', falta: true },                               // y sin pista
       { ve: '.jg-reloj[data-estado="espera"]' },                      // el reloj espera a la primera respuesta
       { ve: '.jg-desliza__cuenta', texto: 'Tarjeta 1 de 6' },
       { ve: '.jg-carta--atras2' }],
      [contesta(true),
       { ve: '.jg-reloj[data-estado="corre"]' },
       { ve: '.jg-desliza__eco.is-ok', texto: '✓' },
       { ve: '.jg-desliza__cuenta', texto: 'Tarjeta 2 de 6 · 1 acierto' }],
      veces(contesta(true), 5),
      ['veredicto',
       { ve: '#lesson-foot.is-ok' },
       { ve: '.lesson-foot__nota', texto: '6 de 6 en su lugar' },
       { ve: '.lesson-foot__remate', texto: 'te sobró tiempo' },
       { ve: '.lesson-foot__t', texto: 'Esa la sacaste' },
       { ve: '.jg-desliza__fila.is-ok', cuantos: 6 },
       { ve: '.jg-lados', falta: true },
       { ve: '.jg-reloj[data-estado="parado"]' },
       { pie: 'Continuar' }],
      TF_BIEN,
      [{ ve: '.jg-reloj', falta: true },                               // Vale juega sin reloj
       { ve: '.lesson-cab .vj-dice', texto: 'mil likes' }],
      veces(contesta(true), 4),
      [contesta(false),                                                 // una mal: con `pasa: 4` aprueba igual
       'veredicto',
       { ve: '#lesson-foot.is-ok' },
       { ve: '.lesson-foot__nota', texto: '4 de 5 en su lugar.' },
       { ve: '.lesson-foot__nota', texto: 'era «Va en serio»' },
       { ve: '.lesson-foot__remate', falta: true },                    // sin reloj no hay «te sobró»
       { ve: '.lesson-foot__cita', texto: 'Vale' },
       { ve: '.jg-desliza__fila.is-ko', cuantos: 1 },
       { pie: 'Continuar' }],
      [{ ve: '.lesson-aviso--dificil' },
       { ve: '.jg-reloj[data-estado="espera"]' }],
      veces(contesta(true), 4),
      ['veredicto',
       { ve: '.lesson-foot__remate', texto: 'diferencias' },
       { ve: '.lesson-foot__cita', texto: 'Doña Lupe' },
       { pie: 'Continuar' }],
      ['final', { ve: '.finish .h1', texto: '¡Perfecto!' }, vidas(5)]
    ),

    /* Todo mal, también cuando regresa: cuatro vidas menos y ni una más. */
    falla: junta(
      [{ pie: 'Ver el encargo' }, { pie: 'Acepto el encargo' }],
      veces(contesta(false), 6),
      ['veredicto',
       { ve: '#lesson-foot.is-ko' },
       { ve: '.lesson-foot__nota', texto: '0 de 6 en su lugar. Arriba están marcadas' },
       { ve: '.lesson-foot__remate', falta: true },                    // a tiempo, pero sin aprobar: no hay aplauso
       { ve: '.jg-desliza__fila.is-ko', cuantos: 6 },
       { ve: '.jg-desliza__marca', texto: '✕' },
       vidas(4),
       { pie: 'Entendido' }],
      TF_MAL,
      veces(contesta(false), 5),
      ['veredicto', { ve: '#lesson-foot.is-ko' }, { ve: '.lesson-foot__cita', texto: 'Vale' }, { pie: 'Entendido' }],
      veces(contesta(false), 4),
      ['veredicto', { ve: '#lesson-foot.is-ko' }, vidas(1), { pie: 'Entendido' }],
      [{ nota: 'el repaso: los cuatro regresan, en el orden en que se fallaron' },
       { ve: '.lesson-aviso--nuez' },
       { ve: '.q-title', texto: '¿Señal de verdad' },
       { ve: '.jg-reloj[data-estado="espera"]' }],                     // el reloj vuelve a empezar de cero
      veces(contesta(false), 6),
      ['veredicto', { ve: '.lesson-foot__t', texto: 'Va de nuez', falta: true }, vidas(1), { pie: 'Entendido' }],
      TF_MAL,
      veces(contesta(false), 5),
      ['veredicto', { pie: 'Entendido' }],
      veces(contesta(false), 4),
      ['veredicto', vidas(1), { pie: 'Entendido' }],
      ['final', { ve: '.finish .h1', texto: '¡Encargo cumplido!' }, vidas(1)]
    ),

    /* Falla el primero por poco (dos mal: el pie dice cuáles y adónde iban)
       y lo saca cuando regresa. */
    recupera: junta(
      [{ pie: 'Ver el encargo' }, { pie: 'Acepto el encargo' }],
      [contesta(false), contesta(false)],
      veces(contesta(true), 4),
      ['veredicto',
       { ve: '#lesson-foot.is-ko' },
       { ve: '.lesson-foot__nota', texto: '4 de 6 en su lugar.' },
       { ve: '.lesson-foot__nota', texto: ', y «' },
       { ve: '.jg-desliza__fila.is-ko', cuantos: 2 },
       { pie: 'Entendido' }],
      TF_BIEN,
      veces(contesta(true), 5), ['veredicto', { pie: 'Continuar' }],
      veces(contesta(true), 4), ['veredicto', { pie: 'Continuar' }],
      [{ ve: '.lesson-aviso--nuez' }, { ve: '.q-title', texto: '¿Señal de verdad' }],
      veces(contesta(true), 6),
      ['veredicto', { ve: '#lesson-foot.is-ok' }, { pie: 'Continuar' }, 'final', vidas(4)]
    ),

    /* Se acaba el reloj y no pasa nada: se sigue jugando, no se pierde
       vida y al acertar no hay «te sobró». (Pide un --virtual-time-budget
       de 60000 o más.) */
    reloj: junta(
      [{ pie: 'Ver el encargo' }, { pie: 'Acepto el encargo' }, contesta(true),
       { ve: '.jg-reloj[data-estado="corre"]' },
       { espera: 31000 },
       { ve: '.jg-reloj[data-estado="fin"]' },
       { ve: '.jg-desliza__eco.is-fin', texto: 'Se acabó el tiempo' },
       { ve: '#lesson-foot', falta: true },                            // no hay veredicto: se sigue
       { ve: '.jg-lado:not([disabled])', cuantos: 2 },
       vidas(5)],
      veces(contesta(true), 5),
      ['veredicto',
       { ve: '#lesson-foot.is-ok' },
       { ve: '.lesson-foot__nota', texto: '6 de 6' },
       { ve: '.lesson-foot__remate', falta: true },
       vidas(5)]
    ),

    /* El reloj solo cuenta el tiempo a la vista. Con la hoja «La idea
       completa» abierta no baja; al cerrarla sigue donde iba. Y lo mismo con
       la pregunta de salir, en el último (ahí ya hay algo contestado y la ✕
       pregunta).

       Y en pausa no se contesta nada: con la hoja abierta, ni el botón de un
       lado ni una flecha mandan la tarjeta (el botón queda debajo del velo,
       pero con el tabulador y el Intro se llegaba a él). */
    pausa: junta(
      [{ pie: 'Ver el encargo' }, { pie: 'Acepto el encargo' }, contesta(true),
       { espera: 1500 },
       { corre: function (w, d, R) { R._queda = relojQueda(d); if (!(R._queda < 1)) return 'el reloj no bajó: ' + R._queda; } },
       { toca: '.lesson-idea-btn' },
       { espera: '#sheet-layer .sheet' },
       { ve: '.jg-reloj[data-estado="pausa"]' },
       { ve: '.jg-desliza__cuenta', texto: 'Tarjeta 2 de 6' },
       contesta(true),                                                  // el botón, por código: no cuenta
       flecha(true),                                                    // ni la flecha
       { espera: 400 },
       { ve: '.jg-desliza__cuenta', texto: 'Tarjeta 2 de 6' },
       { ve: '.jg-reloj[data-estado="pausa"]' },
       { espera: 6000 },
       { corre: function (w, d, R) {
           var q = relojQueda(d);
           if (Math.abs(q - R._queda) > 0.02) return 'con la hoja abierta el reloj se movió: de ' + R._queda + ' a ' + q;
         } },
       { toca: '#sheet-layer .btn', texto: 'Volver a la lección' },
       { espera: 600 },
       { ve: '.jg-reloj[data-estado="corre"]' },
       { espera: 1500 },
       { corre: function (w, d, R) {
           var q = relojQueda(d);
           if (!(q < R._queda - 0.02)) return 'al cerrar la hoja el reloj no siguió: ' + q + ' (antes ' + R._queda + ')';
         } }],
      veces(contesta(true), 5),
      ['veredicto',
       { ve: '.lesson-foot__remate', texto: 'te sobró tiempo' },       // 30 s a la vista dan de sobra
       { pie: 'Continuar' }],
      TF_BIEN,
      veces(contesta(true), 5), ['veredicto', { pie: 'Continuar' }],
      [contesta(true),
       { espera: 1000 },
       { corre: function (w, d, R) { R._queda = relojQueda(d); } },
       'salir',
       { espera: '#modal-layer .modal' },
       { ve: '.jg-reloj[data-estado="pausa"]' },
       { espera: 5000 },
       { corre: function (w, d, R) {
           var q = relojQueda(d);
           if (Math.abs(q - R._queda) > 0.03) return 'con la pregunta de salir el reloj se movió: de ' + R._queda + ' a ' + q;
         } },
       { toca: '#modal-layer .btn', texto: 'Seguir aprendiendo' },
       { espera: 500 },
       { ve: '.jg-reloj[data-estado="corre"]' }],
      veces(contesta(true), 3),
      ['veredicto', { ve: '.lesson-foot__remate', texto: 'diferencias' }]
    ),

    /* Salir con la ✕ cuando el primer paso es este juego, que no tiene
       botón. Antes de tocar nada sale sin preguntar; con una tarjeta mandada
       —con el botón, con la flecha o arrastrando— pregunta, y si se dice
       que no, la partida sigue donde iba. */
    sale: junta(
      [{ pie: 'Ver el encargo' }, { pie: 'Acepto el encargo' },
       { ve: '.jg-carta--frente' },
       { si: '.q-head-row .speak-btn',                                  // oír la consigna no es empezar
         haz: [{ toca: '.q-head-row .speak-btn' }, { espera: 200 }] },
       'salir', { espera: 300 },
       { ve: '#modal-layer .modal', falta: true },
       { ve: '#lesson-body', falta: true },
       'entra', { pie: 'Ver el encargo' }, { pie: 'Acepto el encargo' },
       contesta(true),                                                  // con el botón
       'salir',
       { ve: '#modal-layer .modal', texto: '¿Salir de la lección?' },
       { toca: '#modal-layer .btn', texto: 'Seguir aprendiendo' }, { espera: 500 },
       { ve: '.jg-desliza__cuenta', texto: 'Tarjeta 2 de 6 · 1 acierto' },   // sigue donde iba
       'salir',
       { toca: '#modal-layer .btn', texto: 'Sí, salir' }, { espera: 500 },
       { ve: '#lesson-body', falta: true },
       'entra', { pie: 'Ver el encargo' }, { pie: 'Acepto el encargo' },
       flecha(true),                                                    // con la flecha
       'salir',
       { ve: '#modal-layer .modal', texto: '¿Salir de la lección?' },
       { toca: '#modal-layer .btn', texto: 'Sí, salir' }, { espera: 500 },
       'entra', { pie: 'Ver el encargo' }, { pie: 'Acepto el encargo' }],
      arrastra(true),                                                   // arrastrando
      ['salir',
       { ve: '#modal-layer .modal', texto: '¿Salir de la lección?' },
       { toca: '#modal-layer .btn', texto: 'Sí, salir' }, { espera: 500 },
       { ve: '#lesson-body', falta: true }]
    ),

    /* Arrastrando la tarjeta en vez de tocar los botones, con eventos de
       puntero. Un arrastre corto no cuenta y la tarjeta vuelve a su sitio. */
    arrastra: junta(
      [{ pie: 'Ver el encargo' }, { pie: 'Acepto el encargo' }],
      arrastra(true, 40),                                               // corto: no cuenta
      [{ espera: 100 },
       { ve: '.jg-desliza__cuenta', texto: 'Tarjeta 1 de 6' },
       { ve: '.jg-reloj[data-estado="espera"]' },
       { ve: '.jg-carta--frente[style*="translate"]', falta: true }],   // y vuelve a su sitio
      veces(arrastra(true), 5),
      arrastra(false),
      ['veredicto',
       { ve: '#lesson-foot.is-ok' },
       { ve: '.lesson-foot__nota', texto: '5 de 6' }]
    ),

    /* Con las flechas del teclado. (Tab y Enter sobre los botones se
       prueban a mano: un evento de teclado inventado no pulsa un botón.) */
    teclado: junta(
      [{ pie: 'Ver el encargo' }, { pie: 'Acepto el encargo' }],
      veces(flecha(true), 6),
      ['veredicto',
       { ve: '#lesson-foot.is-ok' },
       { ve: '.lesson-foot__nota', texto: '6 de 6' },
       { corre: function (w, d) {
           var b = d.querySelector('.lesson-foot__msg');
           if (b && d.activeElement !== b) return 'el foco no fue al veredicto';
         } }]
    ),

    /* Con «reducir movimiento» (Edge con --force-prefers-reduced-motion): no
       hay reloj, las tarjetas no vuelan y no hay «te sobró». */
    quieto: junta(
      [{ pie: 'Ver el encargo' }, { pie: 'Acepto el encargo' },
       { ve: '.jg-reloj', falta: true },
       contesta(true),
       { ve: '.jg-carta.is-vuela', falta: true },
       { ve: '.jg-desliza__cuenta', texto: 'Tarjeta 2 de 6' }],         // la siguiente ya está, sin esperar
      veces(contesta(true), 5),
      ['veredicto',
       { ve: '#lesson-foot.is-ok' },
       { ve: '.lesson-foot__remate', falta: true }]
    )
  };
})(window);
