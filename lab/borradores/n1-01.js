/* ==========================================================================
   BORRADOR — n1-01, Emprender no es tener una idea, con Beto (y Vale)

   La primera lección del nivel 1 convertida en juego. No es de la app
   todavía: solo la carga el banco de pruebas, que la pone EN LUGAR de la
   n1-01 de hoy.

       http://localhost:4321/lab/leccion.html?leccion=n1-01
       http://localhost:4321/lab/leccion.html?leccion=n1-01&nuevo=1&negocio=plural
       http://localhost:4321/lab/leccion.html?leccion=n1-01&auto=acierta

   Es el objeto entero de la lección: lo que no cambia (id, nivel, xp, el
   concepto, el caso y la misión) copiado de js/data/lessons-1.js, y lo nuevo
   (`intro`, `cierre` y los nueve ejercicios). Plan:
   docs/plan-lecciones-juego.md, secciones 4 y 7. El molde es el piloto,
   lab/borradores/n1-06.js.

   Beto es el del caso: no inventó el pastel, vio que los domingos faltaba.
   Por eso la lección se cuenta con él, y llega a su caso (el paso 5) ya
   sabiendo por qué abrió. Vale sale dos veces: con sus mil likes al empezar
   y, al final, cuando ya pregunta en vez de contar corazones.

   El recorrido, en una línea por ejercicio (lo que se aprende jugando):
     1  error    Beto   en su libreta se le coló un apunte que no le duele a nadie
     2  quiz     Vale   mil likes y ni un pedido: gustar no es que alguien pague
     3  desliza  —      ¿señal de un dolor o puro cumplido?
     4  tf       Beto   no inventó nada: lo primero no es una idea original

   El orden lo cambió el editor del nivel (D2): las siete lecciones abrían
   con un verdadero o falso. Esta, que es la primera de la app, abre con la
   libreta de Beto.
     5  arma     Beto   el caso: mismo pastel que Ana, otro problema (sostiene el cierre)
     6  quiz     Beto   le piden rebanadas: la idea se cambia, el cliente se queda
     7  sim      Beto   8 semanas libres: preguntar antes de producir
     8  tf       Vale   ya no cuenta likes: pregunta en qué batallan
     9  elige    —      qué señal vas a ir a buscar tú (sin respuesta mala)

   Se revisa con:
       node tools/check-lecciones.js --archivo lab/borradores/n1-01.js
       node tools/check-lecciones.js --muestra lab/borradores/n1-01.js
   ========================================================================== */

/* HEREDADO — n1-01
   Qué fue de cada texto de la lección de hoy que no es el concepto ni el caso
   (esos dos van enteros a «La idea completa»). Los pasos son los de abajo.

   Paso 1 de hoy (quiz del inicio de un negocio) → paso 4, un tf con Beto
     explain «Primero el problema. Luego el cliente. Al final, la solución.»
                                               → se reparte: «primero el problema» es el paso 4
                                                 (siFalla.explica) y «luego el cliente», el paso 6
     why     «Casi ningún negocio exitoso es 100% original…»
                                               → paso 4, siFalla.explica; Uber y los taxis se
                                                 cambian por el pastel de Beto, que ya existía
     why     «Exacto. El problema existe antes…»
                                               → paso 4, siAcierta.explica, sin «Exacto» (el pie
                                                 ya dice que acertó)
     why     «El dinero sin un problema validado…»
                                               → paso 7, el why de «Producir 200 unidades»
     why     «Eso es maquillaje. Sirve después…»
                                               → paso 7, el why de «Diseñar el logo…»

   Paso 2 de hoy (tf de «si a mucha gente le gusta») → paso 2, un quiz con Vale y sus likes
     explain «Los cumplidos son gratis. Solo el dinero…»
                                               → paso 2, su siFalla.explica, de «nos». El why de
                                                 «Que su idea ya va a funcionar» lo dice con otras
                                                 palabras, para no repetirlo tres veces

   Paso 3 de hoy (multi de las señales de un problema real) → paso 3, las cartas de desliza
     explain «Gasto actual, queja espontánea y soluciones…»
                                               → paso 3, siAcierta.explica; sus cinco opciones
                                                 son cartas, y «A tus amigos les parece…» pasa a
                                                 «A su familia…»: habla de otro, no de quien juega

   Paso 4 de hoy (sim de las 8 semanas) → paso 7, con Beto y sus doscientas conchas
     explain «En la etapa de descubrimiento, tu recurso…»
                                               → paso 7, siAcierta.explica (de «tú») y
                                                 siFalla.explica (de «nos»)
     why     «Gastaste tu capital antes de saber…»
                                               → paso 7, reescrito hablando de la opción: «Así se
                                                 gasta el capital…», sin «gastaste» ni «tu»
     why     «Gastaste tiempo, no dinero, y…» → paso 7, el why de la buena, hablando de la opción
     why     «Te sientes productivo, pero no…» → paso 7, reescrito: «Da la sensación de avanzar…».
                                                 Asumía el género de quien juega (plan, 4.6) y
                                                 hablaba de «tú» al fallar

   Paso 5 de hoy (write)
     write   «Escribe un problema que hayas visto esta semana»
                                               → se quita. La misión m1-01 pide justo después tres
                                                 quejas con sus palabras (plan, 7.4), y el paso 9
                                                 (elige) pregunta qué señal vas a ir a buscar. Su
                                                 `sub`, su ejemplo de la imprenta en domingo y sus
                                                 tres pistas («¿A quién le pasa?», «¿Qué hace hoy
                                                 para arreglárselas?», «¿Cada cuánto le pasa?») se
                                                 van con él: el paso 3 y la libreta de Beto (paso 1)
                                                 enseñan lo mismo jugando

   Lo heredado que no es de ejercicios (concepto, caso y misión) no cambia: ninguna frase
   asume el género de quien juega.
*/
(function (w) {
  'use strict';

  w.addLessons([{
    /* — Lo que no cambia: lo leen la ruta, el mapa y la misión — */
    id: 'n1-01', level: 1, icon: '🌱', title: 'Emprender no es tener una idea', xp: 20, min: 5,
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

    /* — Lo nuevo — */
    intro: { frase: 'Un negocio no nace de una idea bonita: nace cuando alguien paga por resolver algo.', con: 'beto' },

    /* El cierre lo sostiene el paso 5 (índice 4): el «arma» del caso. Si se
       acertó, a la primera o en el repaso, Beto le aparta la primera concha
       del día, como a Chispa (lab/elenco/biblia.json, la relación de los
       dos); si no, solo dice su frase de `otra`, sin logro. */
    cierre: { quien: 'beto', si: 4,
              titulo: '¡Beto te apartó una concha!',
              dice: 'Te aparté la primera concha del día, igual que a Chispa.',
              logro: 'Viste el problema antes que el producto.',
              otra: 'No pasa nada: yo tardé un año en verlo.' },

    steps: [
      /* 1 — Entrar con un vecino que pide ayuda, no con un examen: antes de
         abrir, Beto apuntó lo que les dolía a sus vecinos, y se le coló su
         propio gusto. Se contesta con la frase de Chispa («alguien paga por
         resolver algo»): el apunte que no es de nadie es el de Beto. */
      { type: 'error', q: '¿Cuál apunte de Beto no es un problema de sus vecinos?', clave: 2,
        quien: 'beto',
        dice: '¿Qué crees? Antes de abrir apunté en qué batallaban mis vecinos. Se me coló uno.',
        emoji: '📒',
        frases: [
          { t: 'Los domingos no hay dónde comprar pastel' },
          { t: 'Van hasta el centro por uno de cumpleaños' },
          { t: 'Yo decoro pasteles bien bonitos', mal: true },
          { t: 'Pagan taxi para no llegar sin pastel' }
        ],
        siAcierta: { dice: '¡De rechupete! Ese era mi gusto, no su problema.',
                     explica: 'Ese no le duele a nadie: es el gusto de Beto. Ya separas el gusto del problema.' },
        siFalla:   { dice: 'A mí me pasó igual: casi abro por ese.',
                     explica: 'El apunte era «Yo decoro pasteles bien bonitos»: habla de Beto, no de un vecino. Buscamos primero el dolor de alguien.' } },

      /* 2 — Entrar. Con la frase de Chispa («nace cuando alguien paga») y el globo
         («ni un pedido») basta: los likes no son nadie pagando. */
      { type: 'quiz', q: '¿Qué le dicen a Vale sus mil likes?', clave: 0,
        quien: 'vale',
        dice: 'Literal mi blusa juntó mil likes. Mil. Y ni un pedido. ¿Ya tengo negocio?',
        opts: [
          { t: 'Que a muchos les gusta, pero nadie ha pagado', ok: true,
            why: 'Un like sale gratis. Hay negocio cuando alguien paga por lo que se resuelve.' },
          { t: 'Que su idea ya va a funcionar', ok: false,
            why: 'Gustar no es comprar: mil likes y cero pedidos dicen que falta lo principal.' },
          { t: 'Que ya puede bordar cien blusas para vender', ok: false,
            why: 'Así se produce antes de saber si alguien paga. Primero, un pedido.' },
          { t: 'Que le falta subir más fotos', ok: false,
            why: 'Más fotos traen más likes, no más pedidos.' }
        ],
        siAcierta: { dice: '¡No manches! Mil corazones y nadie ha pagado. Ya entendí.',
                     explica: 'Un like es un aplauso; un pedido es alguien que paga. Ya distingues los dos.' },
        siFalla:   { dice: 'Yo también los contaba como ventas.',
                     explica: 'Era «a muchos les gusta, pero nadie ha pagado». Los cumplidos son gratis: contemos solo lo que cuesta dinero, tiempo o compromiso.' } },

      /* 3 — La tercera idea, a ritmo: lo que se busca es un dolor (la libreta
         de Beto, en el paso 1, ya la dejó ver). El `sub` da la
         regla, y sirve para las seis cartas: pagar, quejarse y parchar muestran
         un dolor de hoy; la familia, «suena innovador» y el like opinan de la idea. */
      { type: 'desliza', q: '¿Señal de verdad o puro cumplido?', clave: 2,
        sub: 'Lo que hoy le duele es señal; opinar de la idea es cumplido.',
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
        siSobra:   '¡Chispas! Y todavía te sobró reloj: ya las distingues sin pensarlo.',
        siAcierta: { explica: 'Separaste las tres señales de un dolor: ya gasta, se queja sin que le pregunten o ya lo parchó.' },
        siFalla:   { explica: 'Preguntémonos si muestra un dolor de hoy: si ya paga, se queja o lo parcha, es señal. Las opiniones salen gratis.' } },

      /* 4 — Antes del caso, la primera idea dicha por Beto: no inventó nada,
         el pastel ya existía. Se contesta con el globo. */
      { type: 'tf', q: '¿Verdadero o falso?', clave: 2,
        quien: 'beto',
        dice: 'Yo no inventé nada: pastel venden en todos lados. Abrí porque los domingos faltaba.',
        statement: 'Para empezar un negocio hace falta una idea que nadie haya tenido.',
        ok: false,
        siAcierta: { dice: '¡Órale! El pastel ya existía; faltaba quien lo vendiera en domingo.',
                     explica: 'Lo viste: no hace falta inventar nada. El problema existe antes que la idea, y por eso alguien paga.' },
        siFalla:   { dice: 'A mí también me lo decían. Pero el pastel ya existía.',
                     explica: 'Era falso: casi ningún negocio es 100% original. Primero buscamos el problema; la idea viene después.' } },

      /* 5 — El caso, armado por quien juega: vendían lo mismo, resolvían algo
         distinto. El globo pone a Ana en pantalla, y la trampa «que me encanta»
         es justo su razón para abrir. «en domingo» cabe en dos lugares. Sin
         `sub`: así se ve el del juego, «Toca las fichas en orden. Sobran algunas.» */
      { type: 'arma', q: 'Arma lo que Beto le contesta a Ana', caso: true,
        quien: 'beto',
        dice: 'Ana abrió porque le encanta hornear; yo vendo el triple. Me preguntó por qué.',
        fichas: ['Yo vendo', 'el pastel', 'que les falta', 'en domingo'],
        tambien: [['Yo vendo', 'en domingo', 'el pastel', 'que les falta']],
        trampas: ['más bonito', 'que me encanta'],
        siAcierta: { dice: 'Mismo pastel, otro problema resuelto. Así se lo digo.',
                     explica: 'Lo armaste: vendían lo mismo, pero Beto resolvía algo distinto. Por eso vende el triple.' },
        siFalla:   { dice: 'Me costó decirlo así. Ana todavía me lo pregunta.',
                     explica: 'Era «Yo vendo el pastel que les falta en domingo». Mismo pastel: lo que nos pagan es el problema resuelto.' } },

      /* 6 — La segunda idea. El `sub` la enseña antes de preguntar, para que «el
         cliente se elige» no se lea como «busca otros clientes». */
      { type: 'quiz', q: '¿Qué le conviene cambiar a Beto?', clave: 1,
        sub: 'La idea es una apuesta: se cambia. El cliente con su problema se queda.',
        quien: 'beto',
        dice: 'Los domingos me pedían rebanadas, no pasteles enteros. Y yo horneando enteros.',
        opts: [
          { t: 'La idea: rebanadas para los mismos vecinos del domingo', ok: true,
            why: 'La idea se ajusta; el cliente y su problema se quedan.' },
          { t: 'Los clientes: buscar otros que quieran pastel entero', ok: false,
            why: 'Así se deja ir a quien ya quiere comprar, por salvar la idea.' },
          { t: 'Nada: el pastel entero era su idea', ok: false,
            why: 'Aferrarse a la idea es perder a los vecinos que ya piden algo.' }
        ],
        siAcierta: { dice: 'Rebanadas, pues. Mismos vecinos, otra idea.',
                     explica: 'Cambiaste la idea y te quedaste con los vecinos: la idea se cambia; el cliente se elige.' },
        siFalla:   { dice: 'Yo también lo dudé: ya tenía el horno para enteros.',
                     explica: 'Convenía cambiar la idea: rebanadas para los mismos vecinos. La idea la ajustamos; al cliente que ya elegimos, lo cuidamos.' } },

      /* 7 — La tentación de siempre, con las doscientas conchas de Beto: producir
         antes de preguntar. */
      { type: 'sim', q: 'Tienes 8 semanas libres. ¿Qué haces primero?', clave: 0,
        quien: 'beto',
        dice: 'Mi primer año horneé al tanteo. Quemé como trescientas conchas… no: doscientas. Por eso apunto.',
        opts: [
          { t: 'Producir 200 unidades para tener inventario', ok: false,
            effects: { dinero: -3, aprendizaje: 0, clientes: 0 },
            why: 'Así se gasta el capital antes de saber si alguien lo quiere. Es el error más caro y más común.' },
          { t: 'Hablar con 15 personas que tienen el problema', ok: true,
            effects: { dinero: 0, aprendizaje: 3, clientes: 2 },
            why: 'Se gasta tiempo, no dinero, y se sale con información y posibles compradores.' },
          { t: 'Diseñar el logo, la marca y las redes', ok: false,
            effects: { dinero: -1, aprendizaje: 0, clientes: 0 },
            why: 'Da la sensación de avanzar, pero no enseña nada del mercado. El logo sirve después.' }
        ],
        siAcierta: { dice: 'Así me hubiera ahorrado mis doscientas conchas.',
                     explica: 'Elegiste gastar tiempo, no dinero: al empezar, tu recurso es el tiempo. Y saliste con posibles compradores.' },
        siFalla:   { dice: 'Así empecé yo. Por eso hoy pregunto antes de hornear.',
                     explica: 'Lo primero era hablar con 15 personas. Al empezar, nuestro recurso es el tiempo, no el dinero: primero preguntamos.' } },

      /* 8 — Cerrar el círculo con Vale: ya no cuenta likes, pregunta en qué batallan. */
      { type: 'tf', q: '¿Verdadero o falso?', clave: 2,
        quien: 'vale',
        dice: 'Ya no cuento likes. Les pregunté a diez clientas en qué batallan para encontrar blusa.',
        statement: 'Vale está buscando un dolor antes de bordar más blusas.',
        ok: true,
        siAcierta: { dice: 'Tres me dijeron lo mismo: no hay en su talla.',
                     explica: 'Bien visto: Vale pregunta qué les duele antes de producir. Así empieza un negocio.' },
        siFalla:   { dice: 'Me muero, yo igual. Pero preguntar me dijo más que mil likes.',
                     explica: 'Era verdadero: preguntar en qué batalla la gente es buscar el dolor. Producimos después.' } },

      /* 9 — Tu negocio. No hay respuesta mala: lo que eliges se guarda en tu
         emprendimiento. Las tres señales son las del paso 3, y la misión de
         hoy (anotar tres quejas) es la forma de ir a buscarlas. */
      { type: 'elige', aplica: true,
        q: '¿Qué señal vas a ir a buscar primero?',
        sub: 'Piensa en lo tuyo: {productoCorto}. Aquí no hay respuesta mala.',
        opts: [
          { t: 'Algo en lo que mi cliente ya gasta dinero', eco: 'Dinero. Pregunta cuánto gasta hoy para arreglárselas.' },
          { t: 'Algo de lo que se queja sin que yo pregunte', eco: 'Una queja. Anota sus palabras tal cual: es la misión de hoy.' },
          { t: 'Algo que hoy parcha con un remedio casero', eco: 'Un remedio casero. Pregunta qué usa hoy y en qué le falla.' },
          { t: 'Todavía no lo sé', eco: 'Se vale. La misión de hoy es para encontrarlo.', guarda: false }
        ],
        guarda: 'La señal que voy a buscar',
        siAcierta: { titulo: 'Anotado' } }
    ],

    mission: {
      id: 'm1-01', title: 'El radar de problemas', dossier: null,
      brief: 'Durante hoy, anota 3 quejas que escuches de la gente a tu alrededor. No opines, solo registra sus palabras.',
      fields: [
        { key: 'q1', label: 'Queja 1 (con las palabras de quien la dijo)', type: 'text', ph: '“Siempre se me olvida quién me debe”' },
        { key: 'q2', label: 'Queja 2', type: 'text', ph: '' },
        { key: 'q3', label: 'Queja 3', type: 'text', ph: '' }
      ],
      rubric: [
        { id: 'a', label: 'Anotaste tres quejas distintas', check: 'filled' },
        { id: 'b', label: 'Son quejas concretas, no generalidades', check: 'concrete' }
      ],
      reward: { xp: 30, coins: 15 }
    }
  }]);
})(window);


/* ==========================================================================
   SOLO PARA EL BANCO — los guiones de &auto=<nombre>

   ESTE BLOQUE SE QUITA cuando la lección entre en js/data/lessons-1.js: allá
   no puede haber nada más que datos (check-gratis.js ejecuta ese archivo con
   un `window` de mentira). Cómo se escribe un guion está al principio de
   lab/leccion.html.

       acierta   todo bien a la primera: «¡Perfecto!» y Beto aparta la concha
       falla     todo mal, también en el repaso: ni un logro, y la lección termina
       recupera  falla tres —entre ellos el «arma» del caso— y los saca al
                 regresar: el cierre lo celebra igual
   ========================================================================== */
(function (w) {
  'use strict';

  function junta() { return Array.prototype.concat.apply([], arguments); }

  /** Comprobar, esperar el veredicto y seguir. `sigue` es lo que dice el botón
      después: «Continuar» si se acertó, «Entendido» si no. */
  function comprueba(sigue, boton) {
    return [{ pie: boton || 'Comprobar' }, 'veredicto', { pie: sigue }];
  }
  function opcion(texto) { return { toca: '.opt', texto: texto }; }
  function frase(texto) { return { toca: '.jg-frase', texto: texto }; }

  /* Las fichas del «arma», por su texto exacto: «el pastel» también está
     dentro de otras frases, y un `texto` busca «que contenga». */
  function fichas(lista) {
    return lista.map(function (t) { return { toca: '.jg-arma__banco .jg-ficha[data-t="' + t + '"]' }; });
  }

  /* «Desliza» no tiene botón en el pie: cada carta se manda a un lado con
     uno de sus dos botones, y al terminar la última llega el veredicto. La
     carta de encima sale barajada; el juego apunta cuál es en el mazo
     (`data-carta`, su lugar en `paso.cartas`), y el guion la busca en los
     datos del paso 3 (índice 2) para saber a qué lado va. `bien` dice si se
     manda al lado que es o al otro. */
  function desliza(bien) {
    var una = { corre: function (w, d) {
      var l = w.Engine && w.Engine.lessonById('n1-01');
      var p = l && l.steps && l.steps[2];
      var mazo = d.querySelector('#lesson-body .jg-mazo[data-carta]');
      if (!p || !mazo) return 'no encontré la carta de encima de «desliza»';
      var carta = p.cartas[Number(mazo.getAttribute('data-carta'))];
      var id = bien ? carta.va : (carta.va === p.lados[0].id ? p.lados[1].id : p.lados[0].id);
      var boton = d.querySelector('#lesson-body .jg-lado[data-lado="' + id + '"]');
      if (!boton || boton.disabled) return 'no encontré encendido el botón del lado «' + id + '»';
      boton.click();
    } };
    return [{ espera: '.jg-mazo[data-carta]' },
            { hasta: '#lesson-foot.is-ok, #lesson-foot.is-ko', haz: [una, { espera: 450 }], tope: 12 }];
  }

  var BETO = ['Yo vendo', 'el pastel', 'que les falta', 'en domingo'];

  /* Cada ejercicio, bien y mal, en el orden de la lección. */
  var BIEN = [
    junta([frase('Yo decoro pasteles')], comprueba('Continuar')),
    junta([opcion('nadie ha pagado')], comprueba('Continuar')),
    junta(desliza(true), ['veredicto', { pie: 'Continuar' }]),
    junta([opcion('Falso')], comprueba('Continuar')),
    junta(fichas(BETO), comprueba('Continuar')),
    junta([opcion('rebanadas para los mismos')], comprueba('Continuar')),
    junta([opcion('Hablar con 15')], comprueba('Continuar', 'Ver consecuencias')),
    junta([opcion('Verdadero')], comprueba('Continuar')),
    [{ toca: '.jg-elige__opt', texto: 'se queja sin que yo' }, { pie: 'Listo' }, 'veredicto', { pie: 'Continuar' }]
  ];
  var MAL = [
    junta([frase('Pagan taxi')], comprueba('Entendido')),
    junta([opcion('ya va a funcionar')], comprueba('Entendido')),
    junta(desliza(false), ['veredicto', { pie: 'Entendido' }]),
    junta([opcion('Verdadero')], comprueba('Entendido')),
    junta(fichas(['Yo vendo', 'el pastel', 'que me encanta']), comprueba('Entendido')),
    junta([opcion('buscar otros')], comprueba('Entendido')),
    junta([opcion('Producir 200')], comprueba('Entendido', 'Ver consecuencias')),
    junta([opcion('Falso')], comprueba('Entendido')),
    /* El «elige» no tiene respuesta mala: «Todavía no lo sé» no guarda nada
       y sigue en verde. */
    [{ toca: '.jg-elige__opt', texto: 'Todavía no lo sé' }, { pie: 'Listo' }, 'veredicto',
     { ve: '#lesson-foot.is-ok' }, { pie: 'Continuar' }]
  ];

  /* El aviso de «se acabó la energía» sale casi un segundo después del fallo
     que gasta la última vida, y puede caer encima de cualquier paso. */
  var SIN_ENERGIA = { si: '#modal-layer:not(.is-closing) .modal', texto: 'Se acabó la energía',
                      haz: [{ toca: '#modal-layer .btn', texto: 'Seguir aprendiendo' }, { espera: 420 }] };

  w.PRUEBA = {

    /* Todo bien a la primera: nada regresa, «¡Perfecto!» y Beto aparta la
       concha.

       De paso mira tres cosas que solo se ven en pantalla: que al dar el
       veredicto el globo de Beto se queda con lo que decía y su reacción
       sale una sola vez, en el pie; que en el caso Ana está en el globo y el
       juego conserva su «Sobran algunas»; y que la consigna del «elige» trae la ficha detrás de dos
       puntos, sea cual sea el negocio. */
    acierta: junta(
      [{ ve: '.lesson-intro__frase', texto: 'nace cuando alguien paga' },
       { pie: 'Ver el encargo' }, { pie: 'Acepto el encargo' }],
      BIEN[0], BIEN[1], BIEN[2],
      [opcion('Falso'), { pie: 'Comprobar' }, 'veredicto',
       { ve: '.lesson-cab .vj-dice', texto: 'Yo no inventé nada' },
       { ve: '.lesson-cab .vj-dice', texto: 'El pastel ya existía', falta: true },
       { ve: '.lesson-foot__cita', texto: 'El pastel ya existía' },
       { pie: 'Continuar' }],
      [{ ve: '.lesson-cab .vj-dice', texto: 'le encanta hornear' },
       { ve: '#lesson-body', texto: 'Sobran algunas' }],
      BIEN[4], BIEN[5], BIEN[6], BIEN[7],
      [{ ve: '.q-sub', texto: 'Piensa en lo tuyo: ' }],
      BIEN[8],
      ['final',
       { ve: '.finish .h1', texto: '¡Perfecto!' },
       { ve: '.finish', texto: '¡Beto te apartó una concha!' },
       { ve: '.finish', texto: 'Viste el problema antes que el producto.' },
       { ve: '.lesson-aviso--nuez', falta: true }]
    ),

    /* Todo mal, también cuando regresa. Cinco vidas y ocho que pueden
       fallar: a media lección se acaba la energía, se sigue, y el repaso ya
       no cobra. El «elige» no regresa. Al final, Beto solo dice su frase de
       `otra`: no hay logro que celebrar. */
    falla: {
      siempre: [SIN_ENERGIA],
      pasos: junta(
        [{ pie: 'Ver el encargo' }, { pie: 'Acepto el encargo' }],
        MAL[0], MAL[1], MAL[2], MAL[3], MAL[4], MAL[5], MAL[6], MAL[7], MAL[8],
        [{ nota: 'el repaso: los ocho con nota regresan, en el orden en que se fallaron' },
         { ve: '.lesson-aviso--nuez' }],
        MAL[0], MAL[1], MAL[2], MAL[3], MAL[4], MAL[5], MAL[6], MAL[7],
        ['final',
         { ve: '.finish .h1', texto: '¡Encargo cumplido!' },
         { ve: '.finish', texto: 'yo tardé un año en verlo' },
         { ve: '.finish', texto: 'Viste el problema', falta: true }]
      )
    },

    /* Falla el 2, el «arma» del caso y el 6, y los saca cuando regresan.
       (El paso 1 es el «error» de la libreta y el 4, el verdadero o falso.)
       Cinco de ocho a la primera; como el «arma» se recuperó, el cierre la
       celebra igual. */
    recupera: {
      siempre: [SIN_ENERGIA],
      pasos: junta(
        [{ pie: 'Ver el encargo' }, { pie: 'Acepto el encargo' }],
        BIEN[0], MAL[1], BIEN[2], BIEN[3], MAL[4], MAL[5], BIEN[6], BIEN[7], BIEN[8],
        [{ nota: 'el repaso: regresan el 2, el 5 y el 6' },
         { ve: '.lesson-aviso--nuez' }],
        BIEN[1], BIEN[4], BIEN[5],
        ['final',
         { ve: '.finish .h1', texto: '¡Encargo cumplido!' },
         { ve: '.finish', texto: '¡Beto te apartó una concha!' }]
      )
    }
  };
})(window);
