/* ==========================================================================
   LECCIÓN DE PRUEBA — una lección convertida con los ejercicios de siempre

   No es de la app: lleva `level: 0`, la ruta no la ve y solo la carga el
   banco de pruebas.

       http://localhost:4321/lab/leccion.html?juego=ejemplo
       http://localhost:4321/lab/leccion.html?juego=ejemplo&auto=acierta

   Sirve para ver el motor entero sin depender de ningún juego nuevo: trae
   `intro`, ocho ejercicios de ocho de los nueve tipos de hoy (el de escribir
   no entra en una convertida), tres vecinos, un aviso de «difícil», un paso
   que pide la Chispa de dinero y un `cierre` que depende del paso 4.

   El contenido es el de n1-06 (competencia y diferenciación), recortado a
   los límites de la sección 4.6 del plan. Al ser de prueba, lo que es del
   armado de una lección —tres juegos nuevos, un `elige`— sale como aviso.

   Se revisa con:
       node tools/check-lecciones.js --archivo lab/pruebas/ejemplo.js
   ========================================================================== */
(function (w) {
  'use strict';

  w.addLessons([{
    id: 'prueba-ejemplo', level: 0, icon: '🧪', title: 'Prueba: una lección convertida', xp: 20, min: 4,
    concept: {
      tag: 'Concepto', title: 'Si no hay competencia, desconfía',
      body: [
        'Que existan competidores es **buena noticia**: significa que hay dinero moviéndose. El problema no es competir, es competir sin diferencia, porque entonces solo queda bajar el precio.',
        'Diferenciarse no es ser mejor en todo. Es **marcar una diferencia clara en algo que a tu cliente le importa**: rapidez, garantía, especialización, trato, formato o dónde te encuentra.'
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

    intro: { frase: 'Si no hay competencia, desconfía: donde hay negocio, hay vecinos.', con: 'lupe' },
    cierre: { quien: 'lupe', si: 3,
              titulo: '¡Doña Lupe ya te compró!',
              dice: 'Apúntame seis para mañana… y el pilón, que sean siete.',
              logro: 'Defendiste tu precio sin bajarlo.',
              otra: 'Mañana me lo vuelves a explicar, corazón. Aquí ando.' },

    steps: [
      /* 1 — verdadero o falso, con Doña Lupe */
      { type: 'tf', q: '¿Verdadero o falso?', clave: 0,
        quien: 'lupe',
        dice: 'Ay, corazón, en mi cuadra hay tres fondas y las tres vendemos.',
        statement: 'Si ya hay quien vende lo mismo, ahí no hay negocio.',
        ok: false,
        siAcierta: { dice: 'Ándale pues: donde hay vecinos vendiendo, hay clientela.',
                     explica: 'Lo viste: que haya competencia es señal de que hay quien compra.' },
        siFalla:   { dice: '¡Ay, no! Sin clientela ya habríamos cerrado las tres.',
                     explica: 'Era falso: si otros venden lo mismo, hay demanda. Lo que buscamos es una diferencia.' } },

      /* 2 — una respuesta, sin vecino: tiene «Explicar mi error» */
      { type: 'quiz', q: 'Hay ocho negocios como el tuyo en tu ciudad. ¿Qué significa?', clave: 0,
        opts: [
          { t: 'Que el mercado está saturado', ok: false,
            why: 'Ocho negocios viviendo de lo mismo son señal de demanda constante.' },
          { t: 'Que hay demanda y falta una diferencia clara', ok: true,
            why: 'La competencia confirma el mercado; lo que falta es encontrar el hueco.' },
          { t: 'Que hay que cobrar más barato', ok: false,
            why: 'La guerra de precios la gana quien aguanta más tiempo perdiendo dinero.' }
        ],
        siAcierta: { explica: 'Leíste bien la señal: competencia es demanda comprobada.' },
        siFalla:   { explica: 'Ocho negocios vivos son demanda comprobada: busquemos la diferencia, no otro mercado.' } },

      /* 3 — varias respuestas, con Beto */
      { type: 'multi', q: '¿Cuáles de estas diferencias se pueden comprobar?', clave: 1,
        quien: 'beto',
        dice: '¿Qué crees? Yo decía «el mejor pan del barrio» y nadie me lo creyó.',
        opts: [
          { t: 'Entrega en 24 horas', ok: true },
          { t: 'Excelente calidad', ok: false },
          { t: 'Garantía de 6 meses', ok: true },
          { t: 'Mucha pasión', ok: false }
        ],
        siAcierta: { dice: '¡De rechupete! Eso sí se puede medir.',
                     explica: 'Elegiste las que traen número: horas y meses se pueden comprobar.' },
        siFalla:   { dice: 'No pasa nada: yo también presumía «calidad».',
                     explica: 'Busquemos el número: «24 horas» y «6 meses» se comprueban; «calidad» y «pasión», no.' } },

      /* 4 — ordenar, con Doña Lupe. Es el paso que sostiene el cierre */
      { type: 'order', q: 'Ordena cómo contestarle a Doña Lupe', dificil: true,
        quien: 'lupe',
        dice: 'Ay, corazón, ¿por qué más caro que el de la esquina? Convénceme.',
        items: [
          'Escuchar su «está caro» sin bajar el precio',
          'Decir qué hace distinto al producto',
          'Darle un dato que pueda comprobar',
          'Dejar que decida'
        ],
        siAcierta: { dice: 'Ándale pues, así sí. Apúntame seis.', chispa: 'dinero',
                     explica: 'Primero escuchaste, luego dijiste la diferencia y la respaldaste con un dato.' },
        siFalla:   { dice: '¡Ay, no! Con eso no abro el monedero.',
                     explica: 'Primero escuchamos, luego decimos la diferencia y al final damos el dato.' } },

      /* 5 — pares, sin vecino */
      { type: 'match', q: 'Une cada diferencia con su ejemplo', clave: 1,
        pairs: [
          ['Especialización', 'Solo piezas para máquinas de coser antiguas'],
          ['Velocidad', 'Cotización en 15 minutos, siempre'],
          ['Garantía', 'Si se rompe en 6 meses, la repongo']
        ],
        siAcierta: { explica: 'Las uniste todas: cada diferencia se puede comprobar.' },
        siFalla:   { explica: 'Una diferencia se nota y se comprueba: busquemos el número o el plazo en cada ejemplo.' } },

      /* 6 — completar, con Vale. Enseña el caso: no cambia el producto, cambia la promesa */
      { type: 'fill', q: 'Completa la promesa de Vale', caso: true,
        quien: 'vale',
        dice: 'Literal puse «excelente calidad» en mi anuncio. Como todos.',
        text: 'Bordado a mano, listo en ___ y con cambio de talla ___.',
        bank: ['3 días', 'gratis', 'poco tiempo', 'a veces'],
        answer: ['3 días', 'gratis'],
        siAcierta: { dice: '¡No manches! Así sí se entiende qué prometo.',
                     explica: 'Cambiaste «calidad» por una promesa con plazo: eso se puede comprobar.' },
        siFalla:   { dice: 'Me muero… yo habría puesto lo mismo.',
                     explica: 'Era «3 días» y «gratis»: prometamos con plazo, que se comprueba; «poco tiempo», no.' } },

      /* 7 — deslizador, sin vecino. Sus explicaciones van en las bandas */
      { type: 'slider', q: '¿Cuánto más cobra el taller que promete una hora de entrega?', caso: true,
        min: 0, max: 100, step: 10, value: 0, unit: '%', best: [30, 50],
        bands: [
          { max: 20, label: 'Se queda corto', tone: 'warn',
            msg: 'En el caso cobra 40% más: una promesa clara aguanta bastante más que eso.' },
          { max: 50, label: 'Como en el caso', tone: 'ok',
            msg: 'Diste con el tramo: cobra 40% más y tiene lista de espera.' },
          { max: 100, label: 'Se pasa', tone: 'bad',
            msg: 'En el caso fue 40%. Más del doble ya no lo sostiene una sola promesa.' }
        ] },

      /* 8 — simulación, sin vecino: la tercera idea clave */
      { type: 'sim', q: 'Un competidor baja su precio 25%. ¿Qué haces?', clave: 2,
        opts: [
          { t: 'Bajar el mío 30% para ganarle', ok: false,
            effects: { dinero: -3, reputacion: -1, clientes: 1 },
            why: 'Es una carrera hacia el fondo: se gana volumen y se pierde margen.' },
          { t: 'Mantener el precio y enseñar mi garantía', ok: true,
            effects: { dinero: 1, reputacion: 2, clientes: 1 },
            why: 'Así se compite por valor: se queda quien paga bien.' },
          { t: 'No hacer nada y esperar', ok: false,
            effects: { dinero: -1, reputacion: 0, clientes: -2 },
            why: 'El silencio deja que el cliente decida solo por el precio.' }
        ],
        siAcierta: { explica: 'Subiste el valor en lugar de bajar el precio.' },
        siFalla:   { explica: 'Cuando alguien baja el precio, subamos el valor que se nota.' } }
    ],

    mission: {
      id: 'mp-ejemplo', title: 'Radiografía de la competencia', dossier: null,
      brief: 'Investiga 3 competidores reales. Anota qué prometen, qué cobran y qué NO están haciendo.',
      fields: [{ key: 'c1', label: 'Competidor 1 — qué promete y qué cobra', type: 'text', ph: 'Taller X — “calidad”, $200 la pieza, 7 días' }],
      rubric: [{ id: 'a', label: 'Anotaste precios concretos', check: 'number' }],
      reward: { xp: 40, coins: 25 }
    }
  }]);

  /* ------------------------------------------------------------------
     LOS GUIONES — lo que el banco juega solo con &auto=<nombre>
     (cómo se escribe un guion está al principio de lab/leccion.html)
     ------------------------------------------------------------------ */

  function junta() { return Array.prototype.concat.apply([], arguments); }

  /** Comprobar, esperar el veredicto y seguir. `sigue` es lo que dice el
      botón después: «Continuar» si se acertó, «Entendido» si no. */
  function comprueba(sigue, boton) {
    return [{ pie: boton || 'Comprobar' }, 'veredicto', { pie: sigue }];
  }
  function opcion(texto) { return { toca: '.opt', texto: texto }; }
  function fichas(lista) {
    return lista.map(function (t) { return { toca: '.token:not(.is-used)', texto: t }; });
  }
  /** Unir un par: uno de cada columna. La pausa deja que el par mal unido se suelte. */
  function par(izq, der) {
    return [{ toca: '.match-cell', texto: izq }, { toca: '.match-cell', texto: der }, { espera: 520 }];
  }
  function desliza(valor) { return { escribe: String(valor), en: 'input.range' }; }

  var ORDEN = ['Escuchar su', 'Decir qué hace', 'Darle un dato', 'Dejar que decida'];
  var PARES_BIEN = junta(par('Especialización', 'máquinas de coser'), par('Velocidad', '15 minutos'), par('Garantía', '6 meses'));
  /* Dos pares mal unidos antes de acertarlos: con uno solo, el día que los
     pares perdonen un dedo mal puesto esto dejaría de ser un fallo. */
  var PARES_MAL = junta(par('Especialización', '15 minutos'), par('Velocidad', '6 meses'), PARES_BIEN);

  /* Cada ejercicio, bien y mal. Se juntan en el orden que haga falta. */
  var BIEN = [
    junta([opcion('Falso')], comprueba('Continuar')),
    junta([opcion('falta una diferencia clara')], comprueba('Continuar')),
    junta([opcion('24 horas'), opcion('6 meses')], comprueba('Continuar')),
    junta(fichas(ORDEN), comprueba('Continuar')),
    junta(PARES_BIEN, comprueba('Continuar', 'Continuar')),
    junta(fichas(['3 días', 'gratis']), comprueba('Continuar')),
    junta([desliza(40)], comprueba('Continuar')),
    junta([opcion('enseñar mi garantía')], comprueba('Continuar', 'Ver consecuencias'))
  ];
  var MAL = [
    junta([opcion('Verdadero')], comprueba('Entendido')),
    junta([opcion('cobrar más barato')], comprueba('Entendido')),
    junta([opcion('Excelente calidad')], comprueba('Entendido')),
    junta(fichas(ORDEN.slice().reverse()), comprueba('Entendido')),
    junta(PARES_MAL, comprueba('Entendido', 'Continuar')),
    junta(fichas(['gratis', '3 días']), comprueba('Entendido')),
    comprueba('Entendido'),                       // el deslizador ya nace con una respuesta: 0%
    junta([opcion('No hacer nada')], comprueba('Entendido', 'Ver consecuencias'))
  ];

  /* El aviso de «se acabó la energía» sale casi un segundo después del fallo
     que gasta la última vida, y puede caer encima de cualquier paso. */
  var SIN_ENERGIA = { si: '#modal-layer:not(.is-closing) .modal', texto: 'Se acabó la energía',
                      haz: [{ toca: '#modal-layer .btn', texto: 'Seguir aprendiendo' }, { espera: 420 }] };

  /* ---------- lo que se comprueba de una hoja de la lección ---------- */

  function inertes(d) {
    return Array.prototype.slice.call(d.querySelectorAll('.lesson-top, .lesson-body, .lesson-foot'))
      .filter(function (n) { return n.hasAttribute('inert'); }).length;
  }

  /** Con la hoja abierta: el foco dentro de ella y la lección de debajo, inerte. */
  function hojaPuestaFn(w, d) {
    var hoja = d.querySelector('#sheet-layer .sheet');
    if (!hoja) return 'no hay hoja';
    if (!hoja.contains(d.activeElement)) return 'el foco no entró en la hoja: está en ' + (d.activeElement && (d.activeElement.tagName + '.' + d.activeElement.className));
    if (inertes(d) !== 3) return 'debajo de la hoja deberían estar inertes la barra, el cuerpo y el pie, y lo están ' + inertes(d);
  }
  var hojaPuesta = { corre: hojaPuestaFn };

  var sinInertes = { corre: function (w, d) {
    if (inertes(d)) return 'la hoja se cerró y siguen inertes ' + inertes(d) + ' piezas de la lección';
  } };

  /** Con la hoja cerrada: nada inerte y el foco de vuelta en quien la abrió. */
  function hojaQuitada(sel, texto) {
    return { corre: function (w, d) {
      if (inertes(d)) return 'la hoja se cerró y siguen inertes ' + inertes(d) + ' piezas de la lección';
      var lista = Array.prototype.slice.call(d.querySelectorAll(sel)).filter(function (n) {
        return !texto || String(n.textContent).indexOf(texto) >= 0;
      });
      if (lista.indexOf(d.activeElement) < 0) {
        return 'el foco no volvió a «' + sel + '»: está en ' + (d.activeElement && (d.activeElement.tagName + '.' + d.activeElement.className));
      }
    } };
  }

  /* ---------- lo que se comprueba del molde videojuego (13) ---------- */

  /** El tamaño de la figura (el vecino, o Chispa si va sola). Escondida
      entera (vj--sin-figura) cuenta como «sin medida»: eso está permitido. */
  function medidaFigura(d) {
    var raiz = d.querySelector('.vj');
    if (!raiz || raiz.classList.contains('vj--sin-figura')) return null;
    var f = d.querySelector('.vj-esc.is-sola') ? d.querySelector('.vj-fig__chispa') : d.querySelector('.vj-fig__vecino');
    if (!f || !f.offsetWidth) return null;
    return f.offsetWidth + '×' + f.offsetHeight;
  }
  /** Se apunta la medida de la figura en la nota… */
  var apuntaFigura = { corre: function (w, d) {
    w.__figNota = medidaFigura(d);
    if (!w.__figNota) return 'en la nota la figura debería verse entera, y no hay medida';
  } };
  /** …y en cada veredicto tiene que ser la misma (no brinca de tamaño), o estar escondida entera. */
  var mismaFigura = { corre: function (w, d) {
    var m = medidaFigura(d);
    if (m && m !== w.__figNota) return 'la figura brincó de tamaño: ' + w.__figNota + ' en la nota y ' + m + ' en el veredicto';
  } };
  /** El sello cae entero dentro de la pantalla. */
  var selloEntero = { corre: function (w, d) {
    var s = d.querySelector('.vj-sello');
    if (!s) return 'no cayó el sello';
    var r = s.getBoundingClientRect();
    if (r.left < 0 || r.top < 0 || r.right > w.innerWidth || r.bottom > w.innerHeight) {
      return 'el sello se sale de la pantalla: ' + [Math.round(r.left), Math.round(r.top), Math.round(r.right), Math.round(r.bottom)].join(',');
    }
  } };
  /** En el final el foco está en su título (el botón que lo tenía ya no existe). */
  var focoEnElFinal = { corre: function (w, d) {
    var t = d.querySelector('.vj-final__cab .h1');
    if (!t || d.activeElement !== t) return 'el foco no pasó al título del final: está en ' + (d.activeElement && (d.activeElement.tagName + '.' + d.activeElement.className));
  } };

  w.PRUEBA = {

    /* Todo bien a la primera: «¡Perfecto!», el bono y nada regresa. */
    acierta: junta(
      [{ pie: 'Ver el encargo' }, { pie: 'Acepto el encargo' }],
      BIEN[0], BIEN[1], BIEN[2], BIEN[3], BIEN[4], BIEN[5], BIEN[6], BIEN[7],
      ['final',
       { ve: '.finish .h1', texto: '¡Perfecto!' },
       { ve: '.lesson-aviso--nuez', falta: true }]
    ),

    /* Lo del molde que no es del motor: la nota con su premio (sin prometer de
       más) y su «¡Nuevo!», el veredicto con el sello entero y sus fichas, la
       figura del mismo tamaño en la nota y en los veredictos, las tres
       estrellas del final con el foco en su título, y la ✕ del final, que ya
       no pregunta (todo está guardado). */
    molde: junta(
      [{ pie: 'Ver el encargo' },
       { ve: '.vj-nota__premio', texto: 'Premio: XP por tus aciertos y 3 estampas' },
       { ve: '.vj-nota__nueva', texto: '¡Nuevo!' },
       apuntaFigura,
       { pie: 'Acepto el encargo' },
       opcion('Falso'), { pie: 'Comprobar' }, 'veredicto',
       selloEntero, mismaFigura,
       { ve: '.vj-veredicto__fichas .vj-chip--xp' },
       { pie: 'Continuar' },
       opcion('cobrar más barato'), { pie: 'Comprobar' }, 'veredicto',
       mismaFigura,
       { ve: '.vj-veredicto__fichas', texto: 'Va de nuez' },
       { pie: 'Entendido' }],
      BIEN[2], BIEN[3], BIEN[4], BIEN[5], BIEN[6], BIEN[7],
      [{ nota: 'el repaso: regresa el 2' },
       BIEN[1][0], { pie: 'Comprobar' }, 'veredicto', mismaFigura, { pie: 'Continuar' },
       'final',
       { ve: '.vj-estrella', cuantos: 3 },
       { espera: 700 },
       focoEnElFinal,
       // una insignia puede salir al terminar: se cierra antes de tocar la ✕
       { si: '#modal-layer:not(.is-closing) .modal', aguanta: 1500,
         haz: [{ toca: '#modal-layer .btn' }, { espera: 600 }] },
       'salir', { espera: 400 },
       { ve: '#modal-layer .modal', falta: true },
       { ve: '#lesson-body', falta: true }]
    ),

    /* Todo mal, también cuando regresa. Cinco vidas y ocho ejercicios: a media
       lección se acaba la energía, se sigue, y el repaso ya no cobra nada. */
    falla: {
      siempre: [SIN_ENERGIA],
      pasos: junta(
        [{ pie: 'Ver el encargo' }, { pie: 'Acepto el encargo' }],
        MAL[0], MAL[1], MAL[2], MAL[3], MAL[4], MAL[5], MAL[6], MAL[7],
        [{ nota: 'el repaso: los ocho regresan, en el orden en que se fallaron' },
         { ve: '.lesson-aviso--nuez' }],
        MAL[0], MAL[1], MAL[2], MAL[3], MAL[4], MAL[5], MAL[6], MAL[7],
        ['final', { ve: '.finish .h1', texto: '¡Encargo cumplido!' }]
      )
    },

    /* Falla tres —entre ellos el de Doña Lupe, que sostiene el cierre— y los
       saca cuando regresan. Cinco de ocho a la primera. */
    recupera: junta(
      [{ pie: 'Ver el encargo' }, { pie: 'Acepto el encargo' }],
      BIEN[0], MAL[1], BIEN[2], MAL[3], BIEN[4], MAL[5], BIEN[6], BIEN[7],
      [{ nota: 'el repaso: regresan el 2, el 4 y el 6' },
       { ve: '.lesson-aviso--nuez' }, { ve: '.q-title', texto: 'ocho negocios' }],
      BIEN[1],
      [{ ve: '.lesson-aviso--nuez' }, { ve: '.lesson-aviso--dificil' }],
      BIEN[3],
      BIEN[5],
      ['final', { ve: '.finish .h1', texto: '¡Encargo cumplido!' }]
    ),

    /* Con una sola vida: el primer fallo la gasta y sale el aviso; se sigue.
       El segundo fallo ya no quita nada, y el aviso no vuelve a salir.

       El último «ve» comprueba que el aviso sale UNA vez (plan, 1.2 y
       recorrido 4). Es lo que el motor hace desde su cambio 23; si un día
       el aviso vuelve a salir en cada fallo, este guion termina con ese
       fallo apuntado. */
    sinvidas: {
      pide: { vidas: 1 },
      pasos: junta(
        [{ pie: 'Ver el encargo' }, { pie: 'Acepto el encargo' }],
        MAL[0],
        [{ si: '#modal-layer:not(.is-closing) .modal', aguanta: 1600,
           haz: [{ ve: '#modal-layer .modal', texto: 'Se acabó la energía' },
                 { toca: '#modal-layer .btn', texto: 'Seguir aprendiendo' }, { espera: 420 }],
           sino: [{ ve: '#modal-layer .modal', texto: 'Se acabó la energía' }] }],   // no salió: queda apuntado
        MAL[1],
        [{ espera: 1300 },                          // el aviso tarda casi un segundo en salir
         { ve: '#modal-layer .modal', falta: true }]
      )
    },

    /* Lo que tiene que verse al terminar, ahora que el motor pinta el
       `cierre` (su cambio 25): con el paso 4 acertado, Doña Lupe celebra y
       sale el logro; sin él, solo su frase de `otra`. Si el final deja de
       pintarlo, este guion termina con sus dos «ve» apuntados como fallos. */
    cierre: junta(
      [{ pie: 'Ver el encargo' }, { pie: 'Acepto el encargo' }],
      BIEN[0], BIEN[1], BIEN[2], BIEN[3], BIEN[4], BIEN[5], BIEN[6], BIEN[7],
      ['final',
       { ve: '.finish', texto: '¡Doña Lupe ya te compró!' },
       { ve: '.finish', texto: 'Defendiste tu precio sin bajarlo.' }]
    ),

    /* Salir a medias: antes de contestar nada la ✕ sale sin preguntar; con
       una respuesta dada, pregunta. Al volver, la lección empieza de cero. */
    sale: junta(
      [{ ve: '.lesson-intro__frase' },
       'salir', { espera: 300 },
       { ve: '#lesson-body', falta: true },         // en la presentación sale sin preguntar
       'entra',
       { pie: 'Ver el encargo' }, { pie: 'Acepto el encargo' }],
      MAL[0],
      ['salir',
       { ve: '#modal-layer .modal', texto: '¿Salir de la lección?' },
       { toca: '#modal-layer .btn', texto: 'Seguir aprendiendo' }, { espera: 500 },
       { ve: '.q-title', texto: 'ocho negocios' },   // sigue donde estaba
       'salir',
       { toca: '#modal-layer .btn', texto: 'Sí, salir' }, { espera: 500 },
       { ve: '#lesson-body', falta: true },
       'entra',
       { ve: '.lesson-intro__frase' },               // de cero: otra vez la presentación
       { pie: 'Ver el encargo' }, { pie: 'Acepto el encargo' },
       { ve: '.q-title', texto: '¿Verdadero o falso?' },
       { ve: '.lesson-aviso--nuez', falta: true }]
    ),

    /* La hoja «La idea completa», desde sus tres puertas. En cada una: con la
       hoja abierta el foco está dentro y lo de debajo queda inerte; al
       cerrarla, lo de debajo vuelve a valer y el foco regresa al botón que
       la abrió. Desde el libro se cierra con Escape. */
    idea: junta(
      [{ toca: '.lesson-intro__mas .vj-btn', texto: 'La idea completa' },
       { ve: '#sheet-layer .sheet', texto: 'La idea completa' },
       { ve: '#sheet-layer .case-card' },
       hojaPuesta,
       { toca: '#sheet-layer .btn', texto: 'Volver a la lección' }, { espera: 420 },
       hojaQuitada('.lesson-intro__mas .vj-btn'),
       { pie: 'Ver el encargo' }, { pie: 'Acepto el encargo' },
       { toca: '.lesson-idea-btn' },
       { ve: '#sheet-layer .lesson-idea__clave', falta: true },      // antes del veredicto no se resalta nada: sería soplar
       hojaPuesta,
       { tecla: 'Escape' }, { espera: 420 },
       { ve: '#sheet-layer .sheet', falta: true },
       hojaQuitada('.lesson-idea-btn'),
       opcion('Verdadero'), { pie: 'Comprobar' }, 'veredicto',
       /* El globo se queda con lo que Doña Lupe decía: su reacción va solo en
          el pie, una vez, como en la maqueta. */
       { ve: '.lesson-cab .vj-dice', texto: 'en mi cuadra hay tres fondas' },
       { ve: '.lesson-cab .vj-dice', texto: 'Sin clientela', falta: true },
       { ve: '.lesson-foot__cita', texto: 'Sin clientela ya habríamos cerrado' },
       { toca: '.lesson-foot__mas .btn', texto: 'Ver la idea' },
       { ve: '#sheet-layer .key-row.lesson-idea__clave', texto: 'Sin competencia' },
       hojaPuesta,
       { toca: '#sheet-layer .btn', texto: 'Volver a la lección' }, { espera: 420 },
       hojaQuitada('.lesson-foot__mas .btn'),
       { pie: 'Entendido' }],
      MAL[1],
      [{ nota: 'el repaso no hace falta aquí' }]
    ),

    /* «Explicar mi error», que es la otra hoja de la lección: lo mismo que
       «La idea completa». Y con el aviso de energía encima de una hoja,
       Escape cierra primero el aviso y solo después la hoja. Con una sola
       vida: el primer fallo la gasta, y el aviso sale casi un segundo
       después, cuando la hoja ya está abierta. */
    hojas: {
      pide: { vidas: 2 },
      pasos: junta(
        [{ pie: 'Ver el encargo' }, { pie: 'Acepto el encargo' }],
        BIEN[0],
        [opcion('cobrar más barato'), { pie: 'Comprobar' }, 'veredicto',
         { toca: '.lesson-foot__mas .btn', texto: 'Explicar mi error' },
         { ve: '#sheet-layer .sheet', texto: 'Vamos a verlo' },
         hojaPuesta,
         { tecla: 'Escape' }, { espera: 420 },
         { ve: '#sheet-layer .sheet', falta: true },
         hojaQuitada('.lesson-foot__mas .btn', 'Explicar mi error'),
         { pie: 'Entendido' },
         { nota: 'la última vida: el aviso de energía sale encima de la hoja' },
         opcion('Mucha pasión'), { pie: 'Comprobar' }, 'veredicto',
         { toca: '.lesson-foot__mas .btn', texto: 'Ver la idea' },
         { ve: '#sheet-layer .sheet', texto: 'La idea completa' },
         { espera: '#modal-layer:not(.is-closing) .modal', tope: 3000 },
         { ve: '#modal-layer .modal', texto: 'Se acabó la energía' },
         { tecla: 'Escape' }, { espera: 420 },
         { ve: '#modal-layer .modal', falta: true },                   // se fue el aviso…
         { ve: '#sheet-layer .sheet', texto: 'La idea completa' },     // …y la hoja sigue ahí
         { tecla: 'Escape' }, { espera: 420 },
         { ve: '#sheet-layer .sheet', falta: true },
         sinInertes]
      )
    }
  };
})(window);
