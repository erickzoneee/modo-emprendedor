/* ==========================================================================
   BORRADOR — n1-06, Competencia y diferenciación, con Doña Lupe (y Vale)

   La lección piloto: la primera del nivel 1 que se convierte en juego, y la
   que el dueño juega antes de que se escriban las otras seis. No es de la
   app todavía: solo la carga el banco de pruebas, que la pone EN LUGAR de
   la n1-06 de hoy.

       http://localhost:4321/lab/leccion.html?leccion=n1-06
       http://localhost:4321/lab/leccion.html?leccion=n1-06&nuevo=1&negocio=plural
       http://localhost:4321/lab/leccion.html?leccion=n1-06&auto=acierta

   Es el objeto entero de la lección: lo que no cambia (id, nivel, xp, el
   concepto, el caso y la misión) copiado de js/data/lessons-1.js, y lo nuevo
   (`intro`, `cierre` y los diez ejercicios). Plan:
   docs/plan-lecciones-juego.md, secciones 4 y 7.

   El recorrido, en una línea por ejercicio (lo que se aprende jugando):
     1  tf       Doña Lupe   tres fondas en su cuadra y las tres venden
     2  quiz     Vale        ocho bordan como ella: ¿se rinde?
     3  error    Vale        en su anuncio hay una frase que dice cualquiera
     4  desliza  —           ¿se nota, o lo dice cualquiera?
     5  arma     Doña Lupe   «¿por qué más caro que la esquina?» (sostiene el cierre)
     6  match    —           cada tipo de diferencia con su ejemplo
     7  quiz     —           el caso: dos talleres, mismo precio, otra promesa
     8  sim      Doña Lupe   la esquina bajó 25%
     9  tf       Vale        su promesa nueva, ¿se puede comprobar?
    10  elige    —           con qué te vas a distinguir tú (sin respuesta mala)

   Se revisa con:
       node tools/check-lecciones.js --archivo lab/borradores/n1-06.js
       node tools/check-lecciones.js --muestra lab/borradores/n1-06.js
   ========================================================================== */

/* HEREDADO — n1-06
   Qué fue de cada texto de la lección de hoy que no es el concepto ni el caso
   (esos dos van enteros a «La idea completa»). Los pasos son los de abajo.

   Paso 1 de hoy (quiz de los 8 competidores) → paso 2, con Vale y su bordado
     explain «Competencia = demanda comprobada. Sin diferencia = guerra de precios.»
                                               → paso 2, siFalla.explica, en la voz de Chispa
     why     «Ocho competidores viviendo de eso significa…»
                                               → paso 2, el why de «el mercado está saturado»
     why     «Correcto. La competencia valida el mercado…»
                                               → paso 2, el why de la buena, sin «Correcto»
                                                 (el pie ya dice que acertó) y sin «tu trabajo»
     why     «La guerra de precios la gana…»   → paso 2, reescrito hablando de la opción: se quita
                                                 «No serás tú», que regaña y adivina
     why     «Innovar en todo es caro…»        → paso 2, el why de «un producto totalmente nuevo»

   Paso 2 de hoy (multi de las diferencias reales) → paso 4, las cartas de desliza
     explain «Rapidez, garantía y especialización son verificables…»
                                               → paso 4, siAcierta.explica (y su siFalla, de «nos»);
                                                 sus seis opciones son las seis cartas

   Paso 3 de hoy (match) → paso 6, igual, con «Garantía» recortada a ocho palabras
     explain «Elige una y hazla verificable…»  → paso 6, siAcierta.explica

   Paso 4 de hoy (sim del competidor que baja 25%) → paso 8, con Doña Lupe y su esquina
     explain «Cuando alguien baja el precio, tú sube el valor percibido.»
                                               → paso 8, siFalla.explica, de «nos»
     why     «Entras en una carrera hacia el fondo…»
                                               → paso 8, reescrito hablando de la opción, sin
                                                 «entras», «ganas» ni «pierdes»
     why     «Compites por valor, no por precio…»
                                               → paso 8, el why de la buena, hablando de la opción
     why     «El silencio hace que el cliente decida…»
                                               → paso 8, igual

   Paso 5 de hoy (write)
     write   «Escribe tu diferencia en una frase verificable»
                                               → paso 10 (elige: con qué te vas a distinguir, y se
                                                 guarda) y el renglón nuevo de la misión m1-06,
                                                 «Tu diferencia en una frase que se pueda
                                                 comprobar». Sus dos pistas («¿Qué puedes prometer
                                                 que otros no?», «¿Se puede medir en horas, meses
                                                 o dinero?») se quitan: el `sub` y las cartas del
                                                 paso 4 y el paso 9 dicen lo mismo jugando

   Y dos cambios en lo heredado que no son de ejercicios:
     concept.body[1] «ser claramente distinto en algo…» → «marcar una diferencia clara en algo…»:
                     asumía el género de quien juega (plan, 4.6)
     mission.fields  gana el renglón de la diferencia (plan, 7.4). Mismo id, mismo dossier y
                     misma rúbrica
*/
(function (w) {
  'use strict';

  w.addLessons([{
    /* — Lo que no cambia: lo leen la ruta, el mapa y la misión — */
    id: 'n1-06', level: 1, icon: '⚔️', title: 'Competencia y diferenciación', xp: 25, min: 6,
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

    /* — Lo nuevo — */
    intro: { frase: 'Si no hay competencia, desconfía: donde hay negocio, hay vecinos.', con: 'lupe' },

    /* El cierre lo sostiene el paso 5 (índice 4): el «arma» de Doña Lupe.
       Si se acertó, a la primera o en el repaso, ella compra; si no, solo
       dice su frase de `otra`, sin logro: aquí no se promete de más. */
    cierre: { quien: 'lupe', si: 4,
              titulo: '¡Doña Lupe ya te compró!',
              dice: 'Apúntame seis para mañana… y el pilón, que sean siete.',
              logro: 'Defendiste tu precio sin bajarlo.',
              otra: 'Mañana me lo vuelves a explicar, corazón. Aquí ando.' },

    steps: [
      /* 1 — Entrar. Se contesta con la frase de Chispa: donde hay negocio, hay vecinos. */
      { type: 'tf', q: '¿Verdadero o falso?', clave: 0,
        quien: 'lupe',
        dice: 'Ay, corazón, en mi cuadra hay tres fondas, y las tres tenemos clientela.',
        statement: 'Si ya hay quien vende lo mismo, ahí no hay negocio.',
        ok: false,
        siAcierta: { dice: 'Ándale pues: donde hay vecinos vendiendo, hay quien compra.',
                     explica: 'Leíste la señal: si otros ya venden, hay quien paga. Sin competencia, quizá ni hay mercado.' },
        siFalla:   { dice: 'Ay, no. Si nadie comprara, ya habríamos cerrado las tres.',
                     explica: 'Era falso: si otros ya venden lo mismo, hay demanda. Lo que nos toca es encontrar una diferencia.' } },

      /* 2 — Entrar. La misma idea, ahora con Vale: ocho competidores no son para rendirse. */
      { type: 'quiz', q: '¿Qué significa que haya ocho como ella?', clave: 0,
        quien: 'vale',
        dice: 'Me muero. Busqué y hay ocho que bordan blusas como yo. ¿Mejor me rindo?',
        opts: [
          { t: 'Que el mercado está saturado y hay que buscar otra cosa', ok: false,
            why: 'Ocho viviendo de lo mismo significa que hay demanda constante.' },
          { t: 'Que hay demanda y le falta una diferencia clara', ok: true,
            why: 'La competencia confirma el mercado; lo que falta es encontrar el hueco.' },
          { t: 'Que tiene que cobrar más barato que todas', ok: false,
            why: 'La guerra de precios la gana quien aguanta más tiempo perdiendo dinero.' },
          { t: 'Que necesita un producto totalmente nuevo', ok: false,
            why: 'Innovar en todo es caro y riesgoso. Basta con una diferencia que importe.' }
        ],
        siAcierta: { dice: 'Literal sí hay quien compra blusas. Ya me animé.',
                     explica: 'Viste la demanda detrás de la competencia: a Vale solo le falta su diferencia.' },
        siFalla:   { dice: 'Literal yo pensé lo mismo.',
                     explica: 'Era «hay demanda y le falta una diferencia»: ocho vendiendo es demanda comprobada. Sin diferencia, solo nos queda bajar el precio.' } },

      /* 3 — La tercera idea: «excelente calidad» lo dice cualquiera. El globo dice qué buscar. */
      { type: 'error', q: '¿Qué frase del anuncio de Vale podría decirla cualquiera?', clave: 2,
        quien: 'vale',
        dice: 'Literal ya hice mi anuncio, pero se ve igualito al de las otras ocho.',
        emoji: '👚',
        frases: [
          { t: 'Blusas bordadas a mano en Oaxaca 🌺' },
          { t: 'Excelente calidad y buen servicio ✨', mal: true },
          { t: 'Envíos a todo México 🚚' },
          { t: 'Cambio de talla gratis por 30 días' }
        ],
        siAcierta: { dice: '¡No manches! Tienes ojo de cliente. Ya lo cambié.',
                     explica: 'Diste con la frase que dicen todos: «excelente calidad» nadie la puede comprobar.' },
        siFalla:   { dice: 'Me muero… yo también me iba con esa.',
                     explica: 'Era «Excelente calidad y buen servicio»: lo dicen todos y nadie lo puede comprobar. Busquemos lo que se nota.' } },

      /* 4 — La segunda idea, a ritmo: lo que se nota, el cliente lo puede comprobar. El `sub`
         lo enseña con sus tres formas —un plazo, una garantía, a quién se atiende—, que son
         las tres cartas que «se notan»: la especialización no se cuenta, pero se comprueba. */
      { type: 'desliza', q: '¿Se nota y se comprueba, o lo dice cualquiera?', clave: 1,
        sub: 'Si el cliente puede comprobarlo —un plazo, una garantía, a quién atiende—, se nota.',
        lados: [{ id: 'cualquiera', t: 'Lo dice cualquiera' }, { id: 'nota', t: 'Se nota' }],
        cartas: [
          { emoji: '⏱️', t: 'Entrega en 24 horas, no en una semana', va: 'nota',
            why: 'Se cuenta en horas: se puede comprobar' },
          { emoji: '🔥', t: 'Somos apasionados por lo que hacemos', va: 'cualquiera',
            why: 'A todo mundo le apasiona lo suyo' },
          { emoji: '🛡️', t: 'Repone gratis si falla en 6 meses', va: 'nota',
            why: 'Tiene plazo: el cliente lo puede reclamar' },
          { emoji: '⭐', t: 'Calidad garantizada', va: 'cualquiera',
            why: '¿Garantiza qué, y por cuánto tiempo?' },
          { emoji: '🦷', t: 'Solo atiende clínicas dentales y conoce sus normas', va: 'nota',
            why: 'Se nota a quién atiende y qué sabe' },
          { emoji: '🏷️', t: 'Precios competitivos', va: 'cualquiera',
            why: '¿Competitivos contra quién? No se comprueba' }
        ],
        segundos: 40,
        siSobra:   'Y te sobró tiempo: ya distingues lo que se nota.',
        siAcierta: { explica: 'Separaste lo que se comprueba de lo que dice cualquiera. Rapidez, garantía y especialización se notan.' },
        siFalla:   { explica: 'Nos sirve preguntar si el cliente lo puede comprobar: un plazo, una garantía, a quién atiende. Calidad, pasión y precios competitivos los dice cualquiera.' } },

      /* 5 — El corazón de la lección: defender el precio con lo que lo hace distinto.
         Las tres frases de Lupe son las del guion aprobado (biblia.json, final.guion).
         Los asteriscos de «más caro» son el subrayado de puntos de la maqueta: el globo
         los pinta así (css/juegos.css) y la lectura en voz alta no los dice. */
      { type: 'arma', q: 'Contesta a Doña Lupe', clave: 1,
        quien: 'lupe',
        dice: 'Ay, corazón, ¿por qué tu pan está **más caro** que el de la esquina? Convénceme.',
        fichas: ['Es', 'de', 'masa madre', 'y', 'dura', '3 días'],
        trampas: ['ni modo', 'barato'],
        siAcierta: { dice: '¿Dura tres días? Ándale pues, así sí. Apúntame seis.', chispa: 'dinero',
                     explica: 'No bajaste el precio: dijiste qué lo hace distinto.' },
        siFalla:   { dice: '¡Ay, no! Con eso no abro el monedero.',
                     explica: 'Era «Es de masa madre y dura 3 días». Decimos qué lo hace distinto, sin bajar el precio.' } },

      /* 6 — Ponerle nombre: cada tipo de diferencia con su ejemplo. */
      { type: 'match', q: 'Une cada diferencia con su ejemplo', clave: 1,
        pairs: [
          ['Especialización', 'Solo piezas para máquinas de coser antiguas'],
          ['Velocidad', 'Cotización en 15 minutos, siempre'],
          ['Garantía', 'Si se rompe en 6 meses, la repongo']
        ],
        siAcierta: { explica: 'Las uniste todas. Elige una y hazla comprobable: una diferencia clara vale más que cinco vagas.' },
        siFalla:   { explica: 'Especialización es a quién se atiende; velocidad, cuánto se tarda; garantía, qué pasa si falla. Con una clara nos basta.' } },

      /* 7 — El caso: no cambió el producto, cambió la promesa. El `sub` pone la escena. */
      { type: 'quiz', q: '¿Cuál de estos dos talleres puede cobrar más?', caso: true,
        sub: 'Imprimen las mismas piezas, al mismo precio.',
        opts: [
          { t: 'El que dice «calidad garantizada»', ok: false,
            why: '«Calidad garantizada» lo dice cualquiera: el cliente no tiene cómo comprobarlo.' },
          { t: 'El que promete «antes de las 10, lista a las 6»', ok: true,
            why: 'Esa promesa se nota y se comprueba. Por eso le pagan más.' },
          { t: 'Ninguno: si la pieza es igual, el precio también', ok: false,
            why: 'La pieza es la misma, pero la promesa no. Eso también se cobra.' }
        ],
        siAcierta: { explica: 'Elegiste la promesa que se comprueba. Con ella, un taller cobra 40% más y tiene lista de espera.' },
        siFalla:   { explica: 'Era el de «lista a las 6»: misma pieza, otra promesa. Por lo que se comprueba pagamos más: ese taller cobra 40% extra.' } },

      /* 8 — La tentación de siempre, con la esquina de Lupe: bajar el precio. */
      { type: 'sim', q: '¿Qué haces con tu precio?', clave: 1,
        quien: 'lupe',
        dice: '¡Ah, caray! En la esquina ya lo dan 25% más barato.',
        opts: [
          { t: 'Bajar el mío 30% para ganarle', ok: false,
            effects: { dinero: -3, reputacion: -1, clientes: 1 },
            why: 'Es una carrera hacia el fondo: se gana volumen y se pierde margen. Es el camino más rápido a cerrar.' },
          { t: 'Mantener el precio y enseñar mi garantía', ok: true,
            effects: { dinero: 1, reputacion: 2, clientes: 1 },
            why: 'Así se compite por valor, no por precio: se van los cazadores de ofertas y se quedan los que pagan bien.' },
          { t: 'No hacer nada y esperar', ok: false,
            effects: { dinero: -1, reputacion: 0, clientes: -2 },
            why: 'El silencio hace que el cliente decida solo con el precio.' }
        ],
        siAcierta: { dice: 'La esquina es más barata… pero yo regreso contigo.',
                     explica: 'Subiste el valor en lugar de bajar el precio: así compites sin regalar tu trabajo.' },
        siFalla:   { dice: 'Si nomás me hablas de precio, nomás me fijo en el precio.',
                     explica: 'Cuando alguien baja el precio, nos toca subir el valor que se nota: una garantía a la vista.' } },

      /* 9 — Cerrar el círculo con Vale: así se ve una promesa que se comprueba. */
      { type: 'tf', q: '¿Verdadero o falso?', clave: 2,
        quien: 'vale',
        dice: 'Ya cambié mi anuncio. Ahora dice: “Lista en 3 días, o no me pagas”.',
        statement: 'La promesa nueva de Vale se puede comprobar.',
        ok: true,
        siAcierta: { dice: 'Ya ni una vez dice “excelente calidad”. Así sí.',
                     explica: 'Lo viste: tiene plazo, y el cliente lo puede reclamar. Eso sí es una diferencia.' },
        siFalla:   { dice: 'Yo también dudé. Pero tiene plazo: si no llega, no me pagan.',
                     explica: 'Era verdadero: «3 días» se cuenta, y si no llega, no se paga. Eso lo podemos comprobar.' } },

      /* 10 — Tu negocio. No hay respuesta mala: lo que eliges se guarda en tu emprendimiento. */
      { type: 'elige', aplica: true,
        q: '¿Con qué te vas a distinguir?',
        sub: 'Piensa en lo tuyo: {productoCorto}. Aquí no hay respuesta mala.',
        opts: [
          { t: 'Entrego más rápido',                eco: 'Rapidez. Ahora ponle número: ¿en cuántas horas o días?' },
          { t: 'Doy una garantía clara',            eco: 'Garantía. Dila con plazo, para que se pueda comprobar.' },
          { t: 'Atiendo a un solo tipo de cliente', eco: 'Especialización. Mientras más preciso el cliente, más se nota.' },
          { t: 'Todavía no lo sé',                  eco: 'Se vale. La misión de hoy es para encontrarlo.', guarda: false }
        ],
        guarda: 'Mi diferencia',
        siAcierta: { titulo: 'Anotado' } }
    ],

    mission: {
      id: 'm1-06', title: 'Radiografía de la competencia', dossier: null,
      brief: 'Investiga 3 competidores reales. Anota qué prometen, qué cobran y qué NO están haciendo.',
      fields: [
        { key: 'c1', label: 'Competidor 1 — qué promete y qué cobra', type: 'text', ph: 'Taller X — “calidad”, $200 la pieza, 7 días' },
        { key: 'c2', label: 'Competidor 2', type: 'text', ph: '' },
        { key: 'c3', label: 'Competidor 3', type: 'text', ph: '' },
        { key: 'hueco', label: '¿Qué hueco ves que nadie está cubriendo?', type: 'area', ph: 'Ninguno da garantía ni fecha exacta de entrega…' },
        /* El renglón nuevo (plan, 7.4): el ejercicio de escribir pedía tu
           diferencia y nadie más la volvía a pedir. Ahora la pide la misión. */
        { key: 'diferencia', label: 'Tu diferencia en una frase que se pueda comprobar', type: 'text', ph: 'Entrego en 48 horas, con garantía de 6 meses' }
      ],
      rubric: [
        { id: 'a', label: 'Investigaste tres competidores reales', check: 'filled' },
        { id: 'b', label: 'Anotaste precios concretos', check: 'number' },
        { id: 'c', label: 'Identificaste un hueco específico', check: 'reason' }
      ],
      reward: { xp: 40, coins: 25 }
    }
  }]);
})(window);


/* ==========================================================================
   SOLO PARA EL BANCO — los guiones de &auto=<nombre>

   ESTE BLOQUE SE QUITA cuando la lección entre en js/data/lessons-1.js: allá
   no puede haber nada más que datos (check-gratis.js ejecuta ese archivo con
   un `window` de mentira). Cómo se escribe un guion está al principio de
   lab/leccion.html.

       acierta   todo bien a la primera: «¡Perfecto!» y Doña Lupe compra
       falla     todo mal, también en el repaso: ni un logro, y la lección termina
       recupera  falla tres —entre ellos el «arma» de Lupe— y los saca al regresar:
                 el cierre la celebra igual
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

  /* Las fichas del «arma», por su texto exacto: «de» también está dentro de
     otras palabras, y un `texto` busca «que contenga». */
  function fichas(lista) {
    return lista.map(function (t) { return { toca: '.jg-arma__banco .jg-ficha[data-t="' + t + '"]' }; });
  }
  /** Unir un par: uno de cada columna. La pausa deja que el par mal unido se suelte. */
  function par(izq, der) {
    return [{ toca: '.match-cell', texto: izq }, { toca: '.match-cell', texto: der }, { espera: 520 }];
  }

  /* «Desliza» no tiene botón en el pie: cada carta se manda a un lado con
     uno de sus dos botones, y al terminar la última llega el veredicto. La
     carta de encima sale barajada; el juego apunta cuál es en el mazo
     (`data-carta`, su lugar en `paso.cartas`), y el guion la busca en los
     datos del paso para saber a qué lado va. `bien` dice si se manda al lado
     que es o al otro. */
  function desliza(bien) {
    var una = { corre: function (w, d) {
      var l = w.Engine && w.Engine.lessonById('n1-06');
      var p = l && l.steps && l.steps[3];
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

  var LUPE = ['Es', 'de', 'masa madre', 'y', 'dura', '3 días'];
  var PARES_BIEN = junta(par('Especialización', 'máquinas de coser'), par('Velocidad', '15 minutos'), par('Garantía', '6 meses'));
  /* Dos pares mal unidos antes de acertarlos: en una convertida los pares
     perdonan uno, y al segundo ya es fallo. */
  var PARES_MAL = junta(par('Especialización', '15 minutos'), par('Velocidad', '6 meses'), PARES_BIEN);

  /* Cada ejercicio, bien y mal, en el orden de la lección. */
  var BIEN = [
    junta([opcion('Falso')], comprueba('Continuar')),
    junta([opcion('le falta una diferencia clara')], comprueba('Continuar')),
    junta([frase('Excelente calidad')], comprueba('Continuar')),
    junta(desliza(true), ['veredicto', { pie: 'Continuar' }]),
    junta(fichas(LUPE), comprueba('Continuar')),
    junta(PARES_BIEN, comprueba('Continuar', 'Continuar')),
    junta([opcion('antes de las 10')], comprueba('Continuar')),
    junta([opcion('enseñar mi garantía')], comprueba('Continuar', 'Ver consecuencias')),
    junta([opcion('Verdadero')], comprueba('Continuar')),
    [{ toca: '.jg-elige__opt', texto: 'Doy una garantía' }, { pie: 'Listo' }, 'veredicto', { pie: 'Continuar' }]
  ];
  var MAL = [
    junta([opcion('Verdadero')], comprueba('Entendido')),
    junta([opcion('cobrar más barato')], comprueba('Entendido')),
    junta([frase('Envíos a todo')], comprueba('Entendido')),
    junta(desliza(false), ['veredicto', { pie: 'Entendido' }]),
    junta(fichas(['Es', 'barato']), comprueba('Entendido')),
    junta(PARES_MAL, comprueba('Entendido', 'Continuar')),
    junta([opcion('calidad garantizada')], comprueba('Entendido')),
    junta([opcion('No hacer nada')], comprueba('Entendido', 'Ver consecuencias')),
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

    /* Todo bien a la primera: nada regresa, «¡Perfecto!» y Doña Lupe compra.

       De paso mira tres cosas que solo se ven en pantalla: que al dar el
       veredicto el globo de Doña Lupe se queda con lo que decía y su
       reacción sale una sola vez, en el pie; que «más caro» va subrayado en
       su globo, sin asteriscos a la vista; y que la consigna del «elige»
       trae la ficha detrás de dos puntos, sea cual sea el negocio. */
    acierta: junta(
      [{ ve: '.lesson-intro__frase', texto: 'donde hay negocio, hay vecinos' },
       { pie: 'Ver el encargo' }, { pie: 'Acepto el encargo' }],
      [opcion('Falso'), { pie: 'Comprobar' }, 'veredicto',
       { ve: '.lesson-cab .vj-dice', texto: 'en mi cuadra hay tres fondas' },
       { ve: '.lesson-cab .vj-dice', texto: 'Ándale pues', falta: true },
       { ve: '.lesson-foot__cita', texto: 'Ándale pues: donde hay vecinos vendiendo' },
       { pie: 'Continuar' }],
      BIEN[1], BIEN[2], BIEN[3],
      [{ ve: '.lesson-cab .vj-dice b', texto: 'más caro' },
       { ve: '.lesson-cab .vj-dice', texto: '*', falta: true }],
      BIEN[4], BIEN[5], BIEN[6], BIEN[7], BIEN[8],
      [{ ve: '.q-sub', texto: 'Piensa en lo tuyo: ' }],
      BIEN[9],
      ['final',
       { ve: '.finish .h1', texto: '¡Perfecto!' },
       { ve: '.finish', texto: '¡Doña Lupe ya te compró!' },
       { ve: '.finish', texto: 'Defendiste tu precio sin bajarlo.' },
       { ve: '.lesson-aviso--nuez', falta: true }]
    ),

    /* Todo mal, también cuando regresa. Cinco vidas y nueve que pueden
       fallar: a media lección se acaba la energía, se sigue, y el repaso ya
       no cobra. El «elige» no regresa. Al final, Doña Lupe solo dice su
       frase de `otra`: no hay logro que celebrar. */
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
         { ve: '.finish', texto: 'Mañana me lo vuelves a explicar' },
         { ve: '.finish', texto: 'Defendiste tu precio', falta: true }]
      )
    },

    /* Falla el 2, el «arma» de Lupe y el caso, y los saca cuando regresan.
       Seis de nueve a la primera; como el «arma» se recuperó, el cierre la
       celebra igual. */
    recupera: {
      siempre: [SIN_ENERGIA],
      pasos: junta(
        [{ pie: 'Ver el encargo' }, { pie: 'Acepto el encargo' }],
        BIEN[0], MAL[1], BIEN[2], BIEN[3], MAL[4], BIEN[5], MAL[6], BIEN[7], BIEN[8], BIEN[9],
        [{ nota: 'el repaso: regresan el 2, el 5 y el 7' },
         { ve: '.lesson-aviso--nuez' }],
        BIEN[1], BIEN[4], BIEN[6],
        ['final',
         { ve: '.finish .h1', texto: '¡Encargo cumplido!' },
         { ve: '.finish', texto: '¡Doña Lupe ya te compró!' }]
      )
    }
  };
})(window);
