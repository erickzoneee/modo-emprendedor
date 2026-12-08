/* ==========================================================================
   BORRADOR — n1-02, Cómo detectar problemas reales, con Mau (y Doña Lupe)

   La segunda lección del nivel 1 que se convierte en juego. No es de la app
   todavía: solo la carga el banco de pruebas, que la pone EN LUGAR de la
   n1-02 de hoy.

       http://localhost:4321/lab/leccion.html?leccion=n1-02
       http://localhost:4321/lab/leccion.html?leccion=n1-02&nuevo=1&negocio=plural
       http://localhost:4321/lab/leccion.html?leccion=n1-02&auto=acierta

   Es el objeto entero de la lección: lo que no cambia (id, nivel, xp, el
   concepto, el caso y la misión) copiado de js/data/lessons-1.js, y lo nuevo
   (`intro`, `cierre` y los diez ejercicios). Plan:
   docs/plan-lecciones-juego.md, secciones 4 y 7. El molde es la piloto,
   lab/borradores/n1-06.js.

   El recorrido, en una línea por ejercicio (lo que se aprende jugando):
     1  tf       Doña Lupe   la fila de su fonda: una queja de todos es una pista
     2  match    —           cada queja con lo que se pierde: tiempo, dinero, incomodidad
     3  chat     Mau         averiguar qué le duele: qué hace hoy y cuánto le cuesta (sostiene el cierre)
     4  numero   Doña Lupe   su refri falla: ponerle número a lo que se tira cada semana
     5  quiz     —           el caso: el taller 3D, figuras bonitas o repuestos
     6  desliza  —           en el taller mecánico: ¿oportunidad o pura plática?
     7  order    Mau         los pasos del radar, en orden
     8  quiz     Doña Lupe   cuál queja tiene más dinero detrás: se repite, urge y ya cuesta
     9  tf       Mau         su «va va, suena bien» no es una compra
    10  elige    —           por dónde empiezas tu cacería (sin respuesta mala)

   Se revisa con:
       node tools/check-lecciones.js --archivo lab/borradores/n1-02.js
       node tools/check-lecciones.js --muestra lab/borradores/n1-02.js
   ========================================================================== */

/* HEREDADO — n1-02
   Qué fue de cada texto de la lección de hoy que no es el concepto ni el caso
   (esos dos van enteros a «La idea completa»). Los pasos son los de abajo.

   Paso 1 de hoy (match de las señales) → paso 2, con las tres quejas recortadas a ocho
   palabras («Cada noche apunto los pedidos a mano», «Cada 2 meses compro collares: se
   rompen», «Me da pena preguntar el precio»)
     explain «Tiempo, dinero e incomodidad: tu radar de tres antenas.»
                                               → paso 2, siAcierta.explica (y su siFalla, de «nos»)

   Paso 2 de hoy (quiz del problema con más negocio) → paso 8, con Doña Lupe; las
   opciones, recortadas a doce palabras
     explain «Frecuencia + urgencia + gasto actual = problema con dinero detrás.»
                                               → paso 8, siAcierta.explica, en palabras y sin signos;
                                                 y la pista del globo de Lupe («lo que me urge y
                                                 se me acaba seguido»)
     why     «“Le gustaría” es un deseo tibio…» → paso 8, igual, con comillas de las nuestras
     why     «Recompra frecuente + urgencia + gasto…»
                                               → paso 8, el why de la buena, en palabras
     why     «Mercado saturado y sin dolor…»   → paso 8, reescrito: «Ya hay muchas, y no hay
                                                 un dolor concreto detrás»
     why     «Que nadie lo haya hecho…»        → paso 8, igual

   Paso 3 de hoy (order del radar) → paso 7, con Mau, y de cinco pasos a cuatro
     explain «Observar → registrar → indagar → cuantificar → buscar patrón.»
                                               → paso 7, siAcierta.explica, en palabras. El quinto
                                                 paso de hoy («Marca los problemas que se repiten
                                                 en varias personas») sale del orden, porque es el
                                                 único que podía ir en otro lugar sin estar mal:
                                                 queda en ese explica («si la queja se repite en
                                                 varias personas, hay patrón») y en lo que dice
                                                 Mau en el cierre («a todos nos pasa»)

   Paso 4 de hoy (multi del taller mecánico) → paso 6, las cartas de desliza
     explain «Tres oportunidades: control de notas, abasto lento…»
                                               → paso 6, siAcierta.explica (y su siFalla, de «nos»).
                                                 Las tres frases buenas son tres cartas, una por
                                                 cada cosa que se pierde. «Qué calor hace hoy» se
                                                 cambia por «Qué bonito quedó el coche»: el calor
                                                 es una incomodidad, y con la regla del paso se
                                                 podía mandar a «Oportunidad» sin estar mal.
                                                 «Cobro barato porque no sé cuánto me cuesta» se
                                                 cambia por «Los clientes esperan de pie: no hay
                                                 sillas», para que haya una carta de incomodidad

   Paso 5 de hoy (write)
     write   «Aplica el radar a tu propio día» → paso 10 (elige: por dónde empiezas a buscar, y se
                                                 guarda). Su `sub` («¿Dónde perdiste tú tiempo o
                                                 dinero esta semana…?»), su ejemplo y sus dos pistas
                                                 («¿Cuántas veces al mes pasa?», «¿Cuánto te cuesta
                                                 en tiempo o dinero?») se quitan: la misión m1-02
                                                 pide justo después cinco problemas con su tipo y
                                                 cuál duele más, y el chat y el `numero` ya enseñan
                                                 a ponerles número

   En lo heredado no hay frases que asuman el género de quien juega, y la
   misión se queda como está: mismo id, mismo dossier, misma rúbrica.
*/
(function (w) {
  'use strict';

  w.addLessons([{
    /* — Lo que no cambia: lo leen la ruta, el mapa y la misión — */
    id: 'n1-02', level: 1, icon: '📡', title: 'Cómo detectar problemas reales', xp: 20, min: 6,
    concept: {
      tag: 'Concepto', title: 'Tres lugares donde viven las oportunidades',
      body: [
        'Los problemas rentables casi nunca están escondidos. Están **a la vista, pero normalizados**: todos se quejan y nadie los arregla.',
        'Búscalos en tres lugares: donde la gente **pierde tiempo**, donde **pierde dinero** y donde **se siente incómoda o insegura**. Si además ya paga algo para aliviarlo, tienes oro.'
      ],
      keys: [
        'Tiempo perdido = trabajo repetido a mano.',
        'Dinero perdido = compras que se repiten porque algo falla.',
        'Incomodidad = pasos innecesarios, esperas, vergüenza o miedo.'
      ]
    },
    cas: {
      emoji: '🖨️', title: 'Bazar 3D: el problema estaba en la queja',
      text: 'Un negocio de impresión 3D vendía figuras decorativas: pocas ventas. Un día un cliente pidió una pieza para reparar su lavadora porque la refacción original ya no se fabricaba. En dos meses, las piezas de repuesto eran el 70% de sus ingresos. El problema (repuestos descontinuados) valía mucho más que la idea (figuras bonitas).'
    },

    /* — Lo nuevo — */
    /* La frase de Chispa trae las tres antenas: con ella se contestan los dos
       primeros ejercicios sin abrir «La idea completa». */
    intro: { frase: 'Los problemas que dan negocio están a la vista: donde se pierde tiempo, dinero o comodidad.', con: 'mau' },

    /* El cierre lo sostiene el paso 3 (índice 2): el chat con Mau. Si se le
       sacó el número, a la primera o en el repaso, Mau cuenta que a sus
       compañeros les pasa lo mismo (el patrón); si no, solo dice su frase de
       `otra`, sin logro. */
    cierre: { quien: 'mau', si: 2,
              titulo: '¡Mau te dijo cuánto le cuesta!',
              dice: 'oye ya les pregunte a los de la moto y a todos nos pasa',
              logro: 'Cazaste un problema con número.',
              otra: 'q onda, luego me sigues preguntando va' },

    steps: [
      /* 1 — Entrar. Se contesta con la frase de Chispa: los problemas están a la vista. */
      { type: 'tf', q: '¿Verdadero o falso?', clave: 2,
        quien: 'lupe',
        dice: 'Ay, corazón, a las dos se hace fila en mi fonda. Todos se quejan, y así seguimos.',
        statement: 'Una queja que todos repiten y nadie arregla puede ser negocio.',
        ok: true,
        siAcierta: { dice: 'Eso mero. Si alguien me quita esa fila, hasta le pago.',
                     explica: 'Lo viste: los problemas que valen están a la vista, y todos ya se acostumbraron. Una espera es incomodidad.' },
        siFalla:   { dice: 'Ay, no. Yo diario la sufro, y nadie la arregla.',
                     explica: 'Era verdadero: una queja de todos los días, que nadie arregla, es una pista. Las esperas son incomodidad, y ahí buscamos.' } },

      /* 2 — Entrar. Las tres antenas de la frase de Chispa, con una queja cada una. */
      { type: 'match', q: 'Une cada queja con su tipo de problema', clave: 0,
        pairs: [
          ['“Cada noche apunto los pedidos a mano”', 'Tiempo perdido'],
          ['“Cada 2 meses compro collares: se rompen”', 'Dinero perdido'],
          ['“Me da pena preguntar el precio”', 'Incomodidad']
        ],
        siAcierta: { explica: 'Las uniste todas: tiempo, dinero e incomodidad. Ya tienes tu radar de tres antenas.' },
        siFalla:   { explica: 'Apuntar a mano cada noche es tiempo; comprar lo que se rompe, dinero; la pena, incomodidad. Con ese radar buscamos.' } },

      /* 3 — El corazón de la lección: no contar la idea antes de oír el problema,
         y sacarle el número. Es el chat del plan (4.4); el `sub` dice qué hacer
         primero sin decir qué contestar. */
      { type: 'chat', q: 'Averigua qué le duele a Mau', clave: 1,
        sub: 'Primero escucha su problema; tu idea puede esperar.',
        quien: 'mau',
        abre: 'q onda, otra vez me quede sin comer por andar en la moto',
        nodos: {
          inicio: [
            { yo: '¡Tengo una idea! Comida saludable a domicilio. ¿Te late?',
              el: 'va va suena bien jaja', va: 'cumplido' },
            { yo: 'Uy. ¿Y qué haces cuando te pasa eso?',
              el: 'pues me compro unas papas en la tienda y ya', va: 'apano' }
          ],
          cumplido: [
            { yo: 'Entonces, ¿me comprarías?',
              el: 'mmm deja lo pienso y ahorita te aviso 👀', va: 'pierde',
              fin: { explica: 'Le contamos la idea antes de oír su problema, y contestó por cortesía.',
                     dice: 'q onda, todavia andas con lo de la comida?' } },
            /* Preguntar después de contar la idea ya no salva la plática: Mau
               contesta por quedar bien. Si esta ganara, el juego premiaría lo
               que la lección pide no hacer (pasos 7 y 9). */
            { yo: 'Oye, ¿y hoy qué haces cuando te quedas sin comer?',
              el: 'nada jaja, ya te dije que suena bien', va: 'pierde',
              fin: { explica: 'Ya le habíamos contado la idea: desde ahí contestó por quedar bien. Primero va la pregunta; la idea, después.',
                     dice: 'q onda, sigues con lo de la comida saludable?' } }
          ],
          apano: [
            { yo: '¿Y cuánto se te va en eso a la semana?',
              el: 'como 150 pesos, y sigo con hambre', va: 'gana' },
            { yo: 'Qué mal. Bueno, luego platicamos.',
              el: 'va', va: 'pierde',
              fin: { explica: 'Nos faltó el número: preguntemos cuánto le cuesta ese apaño.',
                     sello: 'Visto · la plática se quedó ahí' } }
          ]
        },
        siAcierta: { sello: 'PROBLEMA CON NÚMERO · $150 a la semana', titulo: '¡Lo cazaste!',
                     explica: 'Preguntaste qué hace hoy y cuánto le cuesta. Ya tienes un problema con número.',
                     dice: 'oye y tu vendes comida o que? info? 👀' },
        siFalla:   { sello: 'Visto · Mau dejó de contestar', titulo: 'Nos quedamos sin el dato',
                     explica: 'Sin saber qué hace hoy y cuánto le cuesta, tenemos un cumplido, no un problema.',
                     dice: 'q onda, sigues por ahi? ya no supe en que quedamos', chispa: 'sorpresa' } },

      /* 4 — Ponerle número a una compra que se repite porque algo falla. Los
         números y la operación van en el globo y en el ticket. */
      { type: 'numero', q: '¿Cuánto se le va a Doña Lupe cada semana?', clave: 1,
        quien: 'lupe',
        dice: '¡Ah, caray! Mi refri ya no enfría: cada semana tiro 4 kilos de jitomate, a $30 el kilo.',
        text: 'Doña Lupe tira $___ de jitomate a la semana.',
        answer: 120,
        ticket: [['Kilos que tira', '4'], ['Precio del kilo', '× $30'], ['Se le va a la semana', '?']],
        siAcierta: { dice: 'Ciento veinte cada semana. Por eso ya ando buscando refri.',
                     explica: '4 × $30 = $120 a la semana. Le pusiste número a una compra que se repite porque algo falla.' },
        siFalla:   { dice: 'Son ciento veinte. Esa cuenta me la sé de memoria.',
                     explica: 'Eran $120: multiplicamos los kilos que tira por lo que cuesta cada kilo. Eso es dinero perdido.' } },

      /* 5 — El caso: el negocio estaba en la queja, no en la idea bonita. El `sub` pone la escena. */
      { type: 'quiz', q: '¿Dónde estaba el negocio del taller de impresión 3D?', caso: true,
        sub: 'Vendía figuras, pero poco. Un cliente pidió una refacción que ya no existe.',
        opts: [
          { t: 'En las piezas de repuesto que ya nadie fabrica', ok: true,
            why: 'Era una queja real: sin esa pieza, la lavadora entera se pierde.' },
          { t: 'En hacer figuras todavía más bonitas', ok: false,
            why: 'Las figuras gustaban, pero nadie las necesitaba: por eso se vendían poco.' },
          { t: 'En bajar el precio de las figuras', ok: false,
            why: 'Más baratas siguen sin resolver nada: el problema estaba en la queja.' }
        ],
        siAcierta: { explica: 'Viste el problema detrás del pedido. En dos meses, esas piezas eran el 70% de sus ingresos.' },
        siFalla:   { explica: 'Era el de los repuestos: busquemos en las quejas, no en las ideas bonitas. Esas piezas llegaron al 70% de sus ingresos.' } },

      /* 6 — Las tres antenas, a ritmo. La regla del `sub` sirve para las seis
         cartas: las tres de «Oportunidad» pierden algo (tiempo, dinero o
         comodidad) y las tres de «Pura plática» no pierden nada. */
      { type: 'desliza', q: '¿Oportunidad o pura plática?', clave: 0,
        sub: 'En el taller mecánico: si alguien pierde tiempo, dinero o comodidad, es oportunidad.',
        lados: [{ id: 'platica', t: 'Pura plática' }, { id: 'oportunidad', t: 'Oportunidad' }],
        cartas: [
          { emoji: '🗒️', t: '“Otra vez perdí la nota del cliente”', va: 'oportunidad',
            why: 'Buscarla otra vez le cuesta tiempo' },
          { emoji: '😎', t: '“Me gusta mucho este taller”', va: 'platica',
            why: 'Nadie pierde nada: es un gusto' },
          { emoji: '🚚', t: '“El proveedor tarda 3 días y pierdo trabajos”', va: 'oportunidad',
            why: 'Cada trabajo perdido es dinero' },
          { emoji: '⚽', t: '“Ayer ganó mi equipo”', va: 'platica',
            why: 'Buena noticia, pero nadie pierde nada' },
          { emoji: '🪑', t: '“Los clientes esperan de pie: no hay sillas”', va: 'oportunidad',
            why: 'Esperar de pie es incomodidad' },
          { emoji: '✨', t: '“Qué bonito quedó el coche”', va: 'platica',
            why: 'Un elogio no le cuesta nada a nadie' }
        ],
        segundos: 40,
        siSobra:   'Más rápido que el reloj: tu radar ya distingue la queja de la plática.',
        siAcierta: { explica: 'Notas perdidas, abasto lento y esperas: ahí viste tres oportunidades. Lo demás era pura plática.' },
        siFalla:   { explica: 'Un gusto, un elogio o un partido no le cuestan nada a nadie. Buscamos dónde se pierde tiempo, dinero o comodidad.' } },

      /* 7 — Ponerle nombre a lo que se hizo en el chat: los pasos del radar.
         Lo que dice Mau vale venga de la plática que venga: en una de ellas
         nunca se habló de las papas. */
      { type: 'order', q: 'Ordena los pasos del radar de problemas',
        quien: 'mau',
        dice: 'oye y tu como le haces para cazar problemas? yo nomas me quejo jaja',
        items: [
          'Observa dónde se pierde tiempo, dinero o comodidad',
          'Anota la queja con sus palabras exactas',
          'Pregunta qué hace hoy para resolverlo',
          'Averigua cuánto le cuesta ese apaño'
        ],
        siAcierta: { dice: 'ah ya entendi. primero oyes la queja y luego haces cuentas',
                     explica: 'Observar, anotar, preguntar y sacar cuánto cuesta. Y si la queja se repite en varias personas, hay patrón.' },
        siFalla:   { dice: 'mmm yo tambien me hago bolas con el orden jaja',
                     explica: 'Primero observamos y anotamos la queja; luego preguntamos qué hace hoy y cuánto le cuesta. Sin ese orden, contamos la idea antes.' } },

      /* 8 — Cuál queja tiene dinero detrás. El globo de Lupe da la pista:
         lo que urge y se acaba seguido, se vuelve a pagar. */
      { type: 'quiz', q: '¿Cuál de estas quejas tiene más dinero detrás?', clave: 1,
        quien: 'lupe',
        dice: 'Yo solo pago por lo que me urge y se me acaba seguido.',
        opts: [
          { t: 'A la gente le gustaría un jardín más bonito', ok: false,
            why: '«Le gustaría» es un deseo tibio: nadie pierde el sueño por eso.' },
          { t: 'Las cafeterías recompran vasos cada semana y se les acaban', ok: true,
            why: 'Se recompra seguido, urge y ya se gasta en eso: tres señales fuertes juntas.' },
          { t: 'Sería padre una app para conocer gente', ok: false,
            why: 'Ya hay muchas, y no hay un dolor concreto detrás.' },
          { t: 'Nadie ha hecho una tienda de calcetines morados', ok: false,
            why: 'Que nadie lo haya hecho suele significar que nadie lo quiere.' }
        ],
        siAcierta: { dice: 'Ándale pues: lo que urge y se acaba, se vuelve a comprar.',
                     explica: 'Elegiste la que se repite, urge y ya cuesta. Frecuencia, urgencia y gasto: ahí hay dinero perdido.' },
        siFalla:   { dice: 'Eso no me quita el sueño, y por eso no lo pago.',
                     explica: 'Era el de los vasos: se recompra seguido, urge y ya se gasta en eso. Busquemos esas tres señales juntas.' } },

      /* 9 — El tropiezo de siempre: contar la idea y tomar el «va va» por una compra. */
      { type: 'tf', q: '¿Verdadero o falso?',
        quien: 'mau',
        dice: 'me contaste tu idea y va va, suena bien jaja. ahorita te aviso',
        statement: 'Si Mau dice “va va, suena bien”, ya es tu cliente.',
        ok: false,
        siAcierta: { dice: 'jaja me cachaste, la verdad nomas lo dije por buena onda',
                     explica: 'Lo viste: «suena bien» sale gratis. Un cliente es quien paga, no quien opina.' },
        siFalla:   { dice: 'mmm la verdad lo dije por no quedar mal jaja',
                     explica: 'Era falso: «suena bien» sale gratis. Primero preguntamos por su problema; la idea la contamos después.' } },

      /* 10 — Tu negocio. No hay respuesta mala: lo que eliges se guarda en tu emprendimiento. */
      { type: 'elige', aplica: true,
        q: '¿Por dónde empiezas tu cacería de problemas?',
        sub: 'Piensa en quien te compra: {clienteCorto}. Aquí no hay respuesta mala.',
        opts: [
          { t: 'Donde se pierde tiempo',   eco: 'Tiempo. Busca lo que alguien hace a mano, una y otra vez.' },
          { t: 'Donde se pierde dinero',   eco: 'Dinero. Busca lo que se compra seguido porque algo falla.' },
          { t: 'Donde hay esperas o pena', eco: 'Incomodidad. Busca filas, pasos de más y lo que da pena preguntar.' },
          { t: 'Todavía no lo sé',         eco: 'Se vale. La misión de hoy es para encontrarlo.', guarda: false }
        ],
        guarda: 'Dónde busco problemas',
        siAcierta: { titulo: 'Anotado' } }
    ],

    mission: {
      id: 'm1-02', title: 'Caza 5 problemas', dossier: null,
      brief: 'Hoy vas a observar como detective. Encuentra 5 problemas y clasifícalos: tiempo, dinero o incomodidad.',
      fields: [
        { key: 'lista', label: 'Tus 5 problemas (uno por línea, con su tipo)', type: 'area',
          ph: '1. Las estéticas pierden clientes por no confirmar citas — tiempo\n2. …' },
        { key: 'top', label: '¿Cuál te parece el más doloroso y por qué?', type: 'area', ph: 'El de las citas, porque cada falta les cuesta $250…' }
      ],
      rubric: [
        { id: 'a', label: 'Escribiste 5 problemas', check: 'steps' },
        { id: 'b', label: 'Justificaste cuál duele más', check: 'reason' },
        { id: 'c', label: 'Son observaciones concretas', check: 'concrete' }
      ],
      reward: { xp: 35, coins: 20 }
    }
  }]);
})(window);


/* ==========================================================================
   SOLO PARA EL BANCO — los guiones de &auto=<nombre>

   ESTE BLOQUE SE QUITA cuando la lección entre en js/data/lessons-1.js: allá
   no puede haber nada más que datos (check-gratis.js ejecuta ese archivo con
   un `window` de mentira). Cómo se escribe un guion está al principio de
   lab/leccion.html.

       acierta   todo bien a la primera: «¡Perfecto!» y Mau cuenta que a todos les pasa
       falla     todo mal, también en el repaso: ni un logro, y la lección termina
       recupera  falla tres —entre ellos el chat con Mau— y los saca al regresar:
                 el cierre lo celebra igual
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

  /** Unir un par: uno de cada columna. La pausa deja que el par mal unido se suelte. */
  function par(izq, der) {
    return [{ toca: '.match-cell', texto: izq }, { toca: '.match-cell', texto: der }, { espera: 520 }];
  }

  /* El chat no tiene botón: cada respuesta se toca por un pedazo de su texto
     (salen barajadas) y al terminar la plática llega el veredicto. */
  function dile(texto) { return { toca: '.jg-chat__op', texto: texto }; }
  function platica() {
    return Array.prototype.slice.call(arguments).map(dile).concat(['veredicto']);
  }
  var IDEA = 'Tengo una idea', QUE = 'qué haces cuando te pasa eso', COMPRAS = 'me comprarías',
      CUANTO = 'cuánto se te va';

  /** Teclear unas cifras con los botones de la pantalla y comprobar. */
  function numero(cifras, sigue) {
    return String(cifras).split('').map(function (c) { return { toca: '.jg-num__k', texto: c }; })
      .concat(comprueba(sigue));
  }

  /* Los pasos del «order», por un pedazo de su texto, en el orden en que se tocan. */
  function fichas(lista) {
    return lista.map(function (t) { return { toca: '.token:not(.is-used)', texto: t }; });
  }
  var ORDEN = ['Observa dónde', 'Anota la queja', 'Pregunta qué hace', 'Averigua cuánto'];

  /* «Desliza» no tiene botón en el pie: cada carta se manda a un lado con
     uno de sus dos botones, y al terminar la última llega el veredicto. La
     carta de encima sale barajada; el juego apunta cuál es en el mazo
     (`data-carta`, su lugar en `paso.cartas`), y el guion la busca en los
     datos del paso para saber a qué lado va. `bien` dice si se manda al lado
     que es o al otro. */
  function desliza(bien) {
    var una = { corre: function (w, d) {
      var l = w.Engine && w.Engine.lessonById('n1-02');
      var p = l && l.steps && l.steps[5];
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

  var PARES_BIEN = junta(par('apunto los pedidos', 'Tiempo perdido'), par('collares', 'Dinero perdido'),
                         par('pena', 'Incomodidad'));
  /* Dos pares mal unidos antes de acertarlos: en una convertida los pares
     perdonan uno, y al segundo ya es fallo. */
  var PARES_MAL = junta(par('apunto los pedidos', 'Dinero perdido'), par('collares', 'Tiempo perdido'), PARES_BIEN);

  /* Cada ejercicio, bien y mal, en el orden de la lección. */
  var BIEN = [
    junta([opcion('Verdadero')], comprueba('Continuar')),
    junta(PARES_BIEN, comprueba('Continuar', 'Continuar')),
    junta(platica(QUE, CUANTO), [{ pie: 'Continuar' }]),
    numero('120', 'Continuar'),
    junta([opcion('piezas de repuesto')], comprueba('Continuar')),
    junta(desliza(true), ['veredicto', { pie: 'Continuar' }]),
    junta(fichas(ORDEN), comprueba('Continuar')),
    junta([opcion('cafeterías')], comprueba('Continuar')),
    junta([opcion('Falso')], comprueba('Continuar')),
    [{ toca: '.jg-elige__opt', texto: 'Donde se pierde dinero' }, { pie: 'Listo' }, 'veredicto', { pie: 'Continuar' }]
  ];
  var MAL = [
    junta([opcion('Falso')], comprueba('Entendido')),
    junta(PARES_MAL, comprueba('Entendido', 'Continuar')),
    junta(platica(IDEA, COMPRAS), [{ pie: 'Entendido' }]),
    numero('34', 'Entendido'),
    junta([opcion('más bonitas')], comprueba('Entendido')),
    junta(desliza(false), ['veredicto', { pie: 'Entendido' }]),
    junta(fichas(ORDEN.slice().reverse()), comprueba('Entendido')),
    junta([opcion('calcetines')], comprueba('Entendido')),
    junta([opcion('Verdadero')], comprueba('Entendido')),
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

    /* Todo bien a la primera: nada regresa, «¡Perfecto!» y Mau cuenta que a
       todos les pasa.

       De paso mira lo que solo se ve en pantalla: que al dar el veredicto el
       globo de Doña Lupe se queda con lo que decía y su reacción sale una
       sola vez, en el pie; que el chat gana con su sello; y que la consigna
       del «elige» trae la ficha detrás de dos puntos, sea cual sea el negocio. */
    acierta: junta(
      [{ ve: '.lesson-intro__frase', texto: 'están a la vista' },
       { pie: 'Ver el encargo' }, { pie: 'Acepto el encargo' }],
      [opcion('Verdadero'), { pie: 'Comprobar' }, 'veredicto',
       { ve: '.lesson-cab .vj-dice', texto: 'se hace fila en mi fonda' },
       { ve: '.lesson-cab .vj-dice', texto: 'Eso mero', falta: true },
       { ve: '.lesson-foot__cita', texto: 'Si alguien me quita esa fila' },
       { pie: 'Continuar' }],
      BIEN[1],
      platica(QUE, CUANTO),
      [{ ve: '.jg-chat__sello--gana', texto: 'PROBLEMA CON NÚMERO' },
       { ve: '.lesson-foot__t', texto: '¡Lo cazaste!' },
       { pie: 'Continuar' }],
      BIEN[3], BIEN[4], BIEN[5], BIEN[6], BIEN[7], BIEN[8],
      [{ ve: '.q-sub', texto: 'Piensa en quien te compra: ' }],
      BIEN[9],
      ['final',
       { ve: '.finish .h1', texto: '¡Perfecto!' },
       { ve: '.finish', texto: '¡Mau te dijo cuánto le cuesta!' },
       { ve: '.finish', texto: 'Cazaste un problema con número.' },
       { ve: '.lesson-aviso--nuez', falta: true }]
    ),

    /* Todo mal, también cuando regresa. Cinco vidas y nueve que pueden
       fallar: a media lección se acaba la energía, se sigue, y el repaso ya
       no cobra. El «elige» no regresa. Al final, Mau solo dice su frase de
       `otra`: no hay logro que celebrar. */
    falla: {
      siempre: [SIN_ENERGIA],
      pasos: junta(
        [{ pie: 'Ver el encargo' }, { pie: 'Acepto el encargo' }],
        MAL[0], MAL[1], MAL[2], MAL[3], MAL[4], MAL[5], MAL[6], MAL[7], MAL[8], MAL[9],
        [{ nota: 'el repaso: los nueve con nota regresan, en el orden en que se fallaron' },
         { ve: '.lesson-aviso--nuez' }],
        MAL[0], MAL[1], MAL[2], MAL[3], MAL[4], MAL[5], MAL[6], MAL[7], MAL[8],
        ['final',
         { ve: '.finish .h1', texto: '¡Encargo cumplido!' },
         { ve: '.finish', texto: 'luego me sigues preguntando' },
         { ve: '.finish', texto: 'Cazaste un problema', falta: true }]
      )
    },

    /* Falla los pares, el chat con Mau y el quiz de Lupe, y los saca cuando
       regresan. Seis de nueve a la primera; como el chat se recuperó, el
       cierre lo celebra igual. */
    recupera: {
      siempre: [SIN_ENERGIA],
      pasos: junta(
        [{ pie: 'Ver el encargo' }, { pie: 'Acepto el encargo' }],
        BIEN[0], MAL[1], MAL[2], BIEN[3], BIEN[4], BIEN[5], BIEN[6], MAL[7], BIEN[8], BIEN[9],
        [{ nota: 'el repaso: regresan el 2, el 3 y el 8' },
         { ve: '.lesson-aviso--nuez' }],
        BIEN[1], BIEN[2], BIEN[7],
        ['final',
         { ve: '.finish .h1', texto: '¡Encargo cumplido!' },
         { ve: '.finish', texto: '¡Mau te dijo cuánto le cuesta!' }]
      )
    }
  };
})(window);
