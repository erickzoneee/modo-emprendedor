/* ==========================================================================
   BORRADOR — n1-07, De problema a hipótesis, con Vale (y Don Ramiro)

   La última lección del nivel 1 convertida en juego. No es de la app
   todavía: solo la carga el banco de pruebas, que la pone EN LUGAR de la
   n1-07 de hoy.

       http://localhost:4321/lab/leccion.html?leccion=n1-07
       http://localhost:4321/lab/leccion.html?leccion=n1-07&nuevo=1&negocio=plural
       http://localhost:4321/lab/leccion.html?leccion=n1-07&auto=acierta

   Es el objeto entero de la lección: lo que no cambia (id, nivel, xp, el
   concepto, el caso y la misión) copiado de js/data/lessons-1.js, y lo nuevo
   (`intro`, `cierre` y los diez ejercicios). Plan:
   docs/plan-lecciones-juego.md, secciones 4 y 7. El molde es n1-06.

   El recorrido, en una línea por ejercicio (lo que se aprende jugando):
     1  desliza  —            ¿le cuesta algo a quien la da, o sale gratis?
     2  tf       Vale         cuarenta «¡lo quiero!» y ni un pago: ¿ya se vende?
     3  quiz     Vale         cuál apuesta dice quién paga, cuánto y cuándo
     4  error    Vale         en su apuesta hay una frase que no se cuenta
     5  regateo  Don Ramiro   cuánto anticipo pedirle (sostiene el cierre)
     6  fill     —            arma la apuesta con piezas que se comprueban
     7  slider   Don Ramiro   cuántas semanas darse para saber
     8  tf       Vale         la señal se decide antes de publicar
     9  quiz     —            el caso: las placas, 2 semanas y 1 anticipo
    10  elige    —            qué señal vas a pedir tú (sin respuesta mala)

   El editor del nivel (D2) cambió el orden (abre la desliza y el caso queda
   justo antes del «elige») y el verdadero o falso del paso 2, que repetía
   los mil likes de n1-01 cuando Vale ya había dicho ahí «Ya no cuento likes».

   Se revisa con:
       node tools/check-lecciones.js --archivo lab/borradores/n1-07.js
       node tools/check-lecciones.js --muestra lab/borradores/n1-07.js
   ========================================================================== */

/* HEREDADO — n1-07
   Qué fue de cada texto de la lección de hoy que no es el concepto ni el caso
   (esos dos van enteros a «La idea completa»). Los pasos son los de abajo.

   Paso 1 de hoy (quiz de cuál SÍ es hipótesis) → paso 3, con Vale. La opción
   buena se recorta a doce palabras: «Creo que 3 cafeterías pagarán $1,500…»
     explain «Cliente + problema + precio + señal + plazo…»
                                               → paso 3, siFalla.explica, en la voz de Chispa
                                                 («quién paga, cuánto y en qué plazo»), y el
                                                 globo de Vale lo dice antes de preguntar
     why     «No dice quién, ni cuánto…»       → paso 3, igual, sin «comprobarás», que es
                                                 segunda persona en voz de fallo
     why     «Es un deseo, no una apuesta…»    → paso 3, igual, con «no hay nada que medir»
     why     «Cliente, precio, solución y señal…»
                                               → paso 3, el why de la buena, hablando de la opción
     why     «“Potencial” es la palabra favorita…»
                                               → paso 3, igual

   Paso 2 de hoy (fill de las estéticas) → paso 6, igual, sin vecino. La
   señal se recorta a «4 paguen antes de 15 días» (fichas de seis palabras) y
   entra «les guste mucho» como pieza vaga, la misma del paso 4
     explain «Cuando tienes la frase completa…»
                                               → paso 6, siAcierta.explica

   Paso 3 de hoy (multi de las señales) → paso 1, las cartas de desliza
     explain «Señal válida = cuesta algo…»     → paso 1, el `sub` («le cuesta a quien la da:
                                                 dinero o tiempo») y su siFalla.explica, de «nos».
                                                 Sin «compromiso»: «luego te compro» también es
                                                 un compromiso y es gratis, y la regla tiene que
                                                 servir para todas las cartas. Por lo mismo se va
                                                 la opción «te pregunta cuánto cuesta y cómo
                                                 pagar»: Mau lo pregunta todo y nunca compra

   Paso 4 de hoy (slider del plazo) → paso 7, con Don Ramiro
     explain «Plazos cortos: obligan a salir…» → paso 7, el msg de la banda «Demasiado», de «nos»
     (los msg de las bandas que no son la buena se reescriben de «nos»: «estás
     evitando el veredicto» pasa a «es esquivar el veredicto»)

   Paso 5 de hoy (write)
     write   «Escribe tu hipótesis completa»   → paso 10 (elige: qué señal vas a pedir, y se
                                                 guarda) y la misión m1-07, que ya pide la
                                                 hipótesis entera justo después: no gana renglón.
                                                 Sus tres pistas («Incluye un precio», «…un número
                                                 de personas», «…una fecha») se quitan: los pasos
                                                 3, 4 y 6 lo enseñan jugando

   Nada de lo heredado asumía género: concept, cas y mission van tal cual.
*/
(function (w) {
  'use strict';

  w.addLessons([{
    /* — Lo que no cambia: lo leen la ruta, el mapa y la misión — */
    id: 'n1-07', level: 1, icon: '🧭', title: 'De problema a hipótesis', xp: 30, min: 6,
    concept: {
      tag: 'Concepto', title: 'Convierte tu idea en una apuesta comprobable',
      body: [
        'Una idea vaga no se puede probar. Una **hipótesis** sí, porque dice exactamente qué crees y cómo sabrás si te equivocaste.',
        'La fórmula: *Creo que [cliente] con [problema] pagará [precio] por [solución], y lo sabré cuando [señal medible]*.'
      ],
      keys: [
        'Toda idea es una apuesta hasta que alguien paga.',
        'Escribe de antemano qué señal te haría cambiar de rumbo.',
        'Una hipótesis sin número no se puede probar.'
      ]
    },
    cas: {
      emoji: '📝', title: 'La apuesta escrita',
      text: '“Creo que los dueños de perros grandes pagarán $220 por una placa personalizada con garantía de 1 año, y lo sabré cuando 5 personas me hagan un anticipo en las próximas 2 semanas.” Con esa frase ya sabe qué hacer mañana y cuándo se equivocó.'
    },

    /* — Lo nuevo — */
    intro: { frase: 'Toda idea es una apuesta hasta que alguien paga. Escríbela para poder comprobarla.', con: 'vale' },

    /* El cierre lo sostiene el paso 5 (índice 4): el anticipo de Don Ramiro.
       Si se acertó, a la primera o en el repaso, él deja su parte; si no,
       solo dice su frase de `otra`, sin logro y sin «je», que al perder se
       leería como burla (plan, 4.6). */
    cierre: { quien: 'ramiro', si: 4,
              titulo: '¡Don Ramiro dejó anticipo!',
              dice: 'Ahí le dejo lo de hoy. El viernes paso por mis docenas.',
              logro: 'Conseguiste una señal que cuesta: un anticipo.',
              otra: 'La próxima pídame una parte por delante. Palabra es palabra.' },

    steps: [
      /* 1 — Entrar, a ritmo. El `sub` enseña la regla, y sirve para las seis cartas:
         las tres que «cuestan» le sacan dinero o tiempo a quien la da; las
         tres gratis, ninguna de las dos. */
      { type: 'desliza', q: '¿Le cuesta algo, o sale gratis?', clave: 1,
        sub: 'Sirve la señal que le cuesta a quien la da: dinero o tiempo.',
        lados: [{ id: 'gratis', t: 'Sale gratis' }, { id: 'cuesta', t: 'Le cuesta algo' }],
        cartas: [
          { emoji: '💵', t: 'Deja un anticipo para apartar', va: 'cuesta',
            why: 'Si cancela, pierde ese dinero' },
          { emoji: '❤️', t: 'Le da like a la foto', va: 'gratis',
            why: 'Un like no cuesta nada' },
          { emoji: '🚌', t: 'Cruza la ciudad para probarlo', va: 'cuesta',
            why: 'Le cuesta tiempo: de verdad lo quiere' },
          { emoji: '💬', t: 'Comenta «qué bonito» y se va', va: 'gratis',
            why: 'Un cumplido sale gratis' },
          { emoji: '📦', t: 'Paga el envío de una muestra', va: 'cuesta',
            why: 'Sacó dinero de su bolsa' },
          { emoji: '🙂', t: 'Dice «luego te compro»', va: 'gratis',
            why: 'Prometer es gratis; pagar, no' }
        ],
        segundos: 30,
        siSobra:   'Ni lo pensaste: ya distingues las señales que cuestan.',
        siAcierta: { explica: 'Anticipo, viaje y envío pagado: esas señales cuestan, y por eso valen para tu apuesta.' },
        siFalla:   { explica: 'Un like, un cumplido o una promesa de comprar luego no le cuestan nada a nadie. Contamos lo que cuesta dinero o tiempo.' } },

      /* 2 — Entrar. Se contesta con la frase de Chispa (una idea es apuesta
         hasta que alguien paga) y con la desliza de antes: decir «lo quiero»
         sale gratis. Vale ya no cuenta likes (lo dijo en n1-01); ahora cuenta
         «lo quiero», que tampoco le cuesta nada a nadie. */
      { type: 'tf', q: '¿Verdadero o falso?', clave: 0,
        quien: 'vale',
        dice: 'Ya no cuento likes, pero cuarenta me escribieron «¡lo quiero!». Eso sí cuenta, ¿no?',
        statement: 'Cuarenta «¡lo quiero!» prueban que la blusa de Vale se vende.',
        ok: false,
        siAcierta: { dice: 'Ya entendí: un «lo quiero» no me paga la tela.',
                     explica: 'Viste que decir «lo quiero» es gratis. Mientras nadie pague, la idea sigue siendo una apuesta.' },
        siFalla:   { dice: 'Yo pensé igual. Cuarenta «lo quiero», y la tela sigue sin pagarse.',
                     explica: 'Era falso: decir «lo quiero» no cuesta nada. Mientras nadie pague, la idea sigue siendo una apuesta que nos toca comprobar.' } },

      /* 3 — La fórmula, dicha en el globo antes de preguntar: quién paga,
         cuánto y para cuándo. Solo una opción la cumple. */
      { type: 'quiz', q: '¿Cuál de estas apuestas sí se puede comprobar?', clave: 2,
        quien: 'vale',
        dice: 'Me dijeron que una buena apuesta dice quién paga, cuánto y para cuándo.',
        opts: [
          { t: 'Creo que mi producto le va a gustar a mucha gente', ok: false,
            why: 'No dice quién paga, ni cuánto, ni cómo se va a comprobar.' },
          { t: 'Voy a hacer el mejor producto del mercado', ok: false,
            why: 'Es un deseo, no una apuesta: no hay nada que medir.' },
          { t: 'Creo que 3 cafeterías pagarán $1,500 por mantenimiento en 3 semanas', ok: true,
            why: 'Trae cliente, precio, solución y plazo. Se puede probar.' },
          { t: 'Este negocio tiene mucho potencial', ok: false,
            why: '«Potencial» es la palabra favorita de las ideas que nunca se prueban.' }
        ],
        siAcierta: { dice: '¡No manches! Esa sí dice quién, cuánto y para cuándo.',
                     explica: 'Elegiste la que trae cliente, precio y plazo: con esos números ya se puede comprobar.' },
        siFalla:   { dice: 'Literal yo había escrito la primera. Ya la voy a cambiar.',
                     explica: 'Era la de las cafeterías: dice quién paga, cuánto y en qué plazo. Sin esos números no tenemos qué comprobar.' } },

      /* 4 — La tercera idea: sin número no se puede probar. Las otras tres
         frases traen fecha o precio; «que les guste» no se cuenta, y ya se
         vio en los pasos 1 y 2 que gustar sale gratis. */
      { type: 'error', q: '¿Qué frase hace que la apuesta de Vale no se pueda comprobar?', clave: 2,
        quien: 'vale',
        dice: 'Ya escribí mi apuesta, con todo y fecha. ¿Le ves algo raro?',
        emoji: '👚',
        frases: [
          { t: 'Creo que quienes buscan regalo para el 10 de mayo' },
          { t: 'pagarán $450 por una blusa bordada a mano,' },
          { t: 'y lo sabré cuando les guste mucho', mal: true },
          { t: 'antes del 30 de abril.' }
        ],
        siAcierta: { dice: 'Ya lo cambié: «cuando 5 me dejen anticipo». Eso sí se cuenta.',
                     explica: 'Viste lo que no se puede contar: «que les guste» no es señal; cinco anticipos, sí.' },
        siFalla:   { dice: 'Uy, yo también. «Que les guste» se oía bonito, pero no se cuenta.',
                     explica: '«Cuando les guste mucho» no se cuenta. Con un número, como cinco anticipos, sabemos si acertamos.' } },

      /* 5 — El corazón de la lección: la señal que cuesta, pedida en persona.
         Don Ramiro no suelta nada sin algo a cambio; el nombre de la banda
         sale mientras se mueve, así que se ve cuál es «señal de verdad». Es el
         ejemplo del plan (4.4), con la primera banda sin la risa (ni en el
         globo ni en la `cita`): ahí se perdió, y nadie se burla de quien
         falla. El «je» de Don Ramiro se queda en la banda buena, como gusto. */
      { type: 'regateo', q: '¿Cuánto anticipo le pides a Don Ramiro?', clave: 0,
        sub: 'El pedido completo son $6,000.',
        quien: 'ramiro',
        dice: 'A ver, a ver… le encargo diez docenas para el viernes. ¿Cuánto quiere que le deje hoy?',
        min: 0, max: 100, step: 10, value: 0, unit: '%', best: [30, 50],
        cuenta: { de: 6000, etiqueta: 'Te deja hoy' },
        boton: 'Proponer',
        bands: [
          { max: 20, label: 'Pura palabra', tone: 'bad', momento: 'seva',
            dice: '¿Y eso qué le asegura, si mañana me arrepiento?',
            cita: 'Así cualquiera encarga. Pídame algo que me duela soltar.',
            msg:  'Con {valor} de anticipo, si cancela no pierde casi nada. Pidamos entre 30 y 50%: eso sí es señal.' },
          { max: 50, label: 'Señal de verdad', tone: 'ok', momento: 'sorpresa',
            dice: 'Je. Ni usted ni yo: una parte hoy y el resto al entregar.',
            cita: 'Trato hecho: una parte hoy y el resto el viernes. Palabra es palabra.',
            msg:  'Pediste {valor}: te deja {cuenta} hoy. Un anticipo le cuesta algo; por eso cuenta como señal.' },
          { max: 100, label: 'Demasiado por delante', tone: 'warn', momento: 'seva',
            dice: 'Casi todo por delante, y apenas nos conocemos…',
            cita: 'Así mejor lo dejamos. Ahí nos vemos.',
            msg:  'Quien compra por primera vez se espanta si le pedimos más de la mitad. Con 30 a 50% ya tenemos señal.' }
        ] },

      /* 6 — Armar la apuesta entera. El `sub` dice qué pide cada hueco; las
         piezas vagas («la gente», «algo útil», «les guste mucho») no son
         ninguna de las cuatro cosas. */
      { type: 'fill', q: 'Arma la apuesta con piezas que se puedan comprobar', clave: 2,
        sub: 'Cada hueco pide algo concreto: quién, cuánto, qué y cuándo lo sabrás.',
        text: 'Creo que ___ pagarán ___ por ___, y lo sabré cuando ___.',
        bank: ['las estéticas de mi zona', '$450 al mes', 'un sistema de recordatorio de citas',
               '4 paguen antes de 15 días', 'la gente', 'algo útil', 'les guste mucho'],
        answer: ['las estéticas de mi zona', '$450 al mes', 'un sistema de recordatorio de citas',
                 '4 paguen antes de 15 días'],
        siAcierta: { explica: 'La armaste completa: quién, cuánto, qué y con qué señal. Ya sabes qué hacer mañana.' },
        siFalla:   { explica: 'Cada hueco pedía algo concreto. «La gente», «algo útil» o «les guste mucho» no los podemos comprobar.' } },

      /* 7 — El plazo, con Don Ramiro, que sin fecha no hace números. El
         nombre de la banda sale al mover; sus explicaciones van en las
         bandas: la buena de «tú», las otras de «nos». */
      { type: 'slider', q: '¿Cuánto tiempo te das para comprobar tu apuesta?', clave: 1,
        sub: 'Que alcance para hablar con varios clientes, sin pasar de un mes.',
        quien: 'ramiro',
        dice: 'Yo sin plazo no firmo nada. ¿En cuántas semanas va a saber si sí o si no?',
        min: 1, max: 24, step: 1, value: 12, unit: ' semanas',
        best: [2, 4],
        bands: [
          { max: 1, label: 'Muy corto', tone: 'warn',
            msg: 'Una semana puede no alcanzarnos para hablar con suficientes personas. Démonos de 2 a 4.' },
          { max: 4, label: 'Ideal', tone: 'ok',
            msg: 'De 2 a 4 semanas: suficiente para conseguir señales, y corto para no enamorarte de la idea.' },
          { max: 24, label: 'Demasiado', tone: 'bad',
            msg: 'Más de un mes sin señales claras es esquivar el veredicto. Los plazos cortos nos sacan a la calle.' }
        ],
        siAcierta: { dice: 'Así sí. Con fecha, cualquiera hace números.' },
        siFalla:   { dice: 'Con ese plazo yo no le hago números. Busquemos otro.' } },

      /* 8 — Vale otra vez: la señal se decide antes. El globo
         deja ver la trampa: decidirla después siempre da la razón. */
      { type: 'tf', q: '¿Verdadero o falso?', clave: 1,
        quien: 'vale',
        dice: 'Antes publicaba y luego decidía qué contaba como éxito. Y siempre me salía bien.',
        statement: 'Conviene decidir qué señal buscar antes de publicar, no después.',
        ok: true,
        siAcierta: { dice: 'Ya vi: si lo decido después, siempre me doy la razón.',
                     explica: 'Diste en el clavo: si la señal se escribe antes, el resultado no se puede acomodar después.' },
        siFalla:   { dice: 'Yo también lo pensé. Pero así, hasta mil likes parecen éxito.',
                     explica: 'Era verdadero: decidimos la señal antes de salir. Si la elegimos después, cualquier resultado nos da la razón.' } },

      /* 9 — El caso: como la señal se escribió antes, el resultado ya dice
         algo. El `sub` trae la apuesta; la consigna, lo que pasó. */
      { type: 'quiz', q: 'Pasaron 2 semanas y llegó 1 anticipo. ¿Qué le dice su apuesta?',
        clave: 1, caso: true,
        sub: 'Las placas para perros: «lo sabré cuando 5 me dejen anticipo en 2 semanas».',
        opts: [
          { t: 'Que algo de su apuesta no se cumplió: toca ajustar', ok: true,
            why: 'Su señal era de 5 anticipos; con 1, ya sabe que algo hay que cambiar.' },
          { t: 'Que espere otro mes, a ver si llegan más', ok: false,
            why: 'El plazo ya se cumplió: esperar más es esquivar la respuesta.' },
          { t: 'Que va bien: a mucha gente le gustó la placa', ok: false,
            why: 'Gustar no era la señal: eran 5 anticipos en 2 semanas.' }
        ],
        siAcierta: { explica: 'Leíste su apuesta: como escribió la señal antes, ya sabe que algo tiene que cambiar.' },
        siFalla:   { explica: 'La señal se escribió antes: 5 anticipos en 2 semanas. Con 1, ya sabemos que algo hay que cambiar.' } },

      /* 10 — Tu negocio. No hay respuesta mala: lo que eliges se guarda en tu
         emprendimiento, y la misión de después pide la apuesta entera. */
      { type: 'elige', aplica: true,
        q: '¿Qué señal vas a pedir para saber si vas bien?',
        sub: 'Piensa en lo tuyo: {productoCorto}. Aquí no hay respuesta mala.',
        opts: [
          { t: 'Un anticipo para apartar',          eco: 'Anticipo. Ahora ponle número: ¿cuántos, y antes de qué fecha?' },
          { t: 'Que me paguen una prueba',          eco: 'Prueba pagada. Di cuántas, y en cuántas semanas.' },
          { t: 'Una preventa con fecha de entrega', eco: 'Preventa. Ponle meta: cuántas ventas, antes de qué día.' },
          { t: 'Todavía no lo sé',                  eco: 'Se vale. La misión de hoy es para escribirla.', guarda: false }
        ],
        guarda: 'Mi señal',
        siAcierta: { titulo: 'Anotado' } }
    ],

    mission: {
      id: 'm1-07', title: 'Tu idea en una frase', dossier: 'idea',
      brief: 'Esta frase va a encabezar tu expediente de negocio. Escríbela como si tuvieras que defenderla mañana.',
      fields: [
        { key: 'idea', label: 'Tu hipótesis de negocio', type: 'area',
          ph: 'Creo que [cliente] pagará [precio] por [solución], y lo sabré cuando [señal] antes de [fecha].' },
        { key: 'riesgo', label: '¿Cuál es la parte más frágil de tu apuesta?', type: 'text', ph: 'Que digan que sí pero no paguen' }
      ],
      rubric: [
        { id: 'a', label: 'Nombra un cliente específico', check: 'audience' },
        { id: 'b', label: 'Incluye un precio', check: 'number' },
        { id: 'c', label: 'Define una señal medible con plazo', check: 'measurable' },
        { id: 'd', label: 'Reconoces el riesgo principal', check: 'filled' }
      ],
      reward: { xp: 60, coins: 40 }
    }
  }]);
})(window);


/* ==========================================================================
   SOLO PARA EL BANCO — los guiones de &auto=<nombre>

   ESTE BLOQUE SE QUITA cuando la lección entre en js/data/lessons-1.js: allá
   no puede haber nada más que datos (check-gratis.js ejecuta ese archivo con
   un `window` de mentira). Cómo se escribe un guion está al principio de
   lab/leccion.html.

       acierta   todo bien a la primera: «¡Perfecto!» y Don Ramiro deja anticipo
       falla     todo mal, también en el repaso: ni un logro, y la lección termina
       recupera  falla tres —entre ellos el regateo de Don Ramiro— y los saca al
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

  /* Las piezas del «fill», por su texto exacto: «la gente» o «mucho» también
     caben dentro de otras, y un `texto` busca «que contenga». */
  function palabras(lista) {
    return lista.map(function (t) { return { toca: '.token[data-val="' + t + '"]:not(.is-used)' }; });
  }
  /** El deslizador de los de siempre, puesto en un valor. */
  function semanas(n) { return { escribe: String(n), en: 'input.range' }; }

  /* El «+» del regateo: cada toque sube 10%. */
  var SUBE = '.jg-regateo__paso[aria-label="Subir 10%"]';
  function veces(n, sel) {
    var l = [];
    for (var i = 0; i < n; i++) l.push({ toca: sel });
    return l;
  }

  /* «Desliza» no tiene botón en el pie: cada carta se manda a un lado con
     uno de sus dos botones, y al terminar la última llega el veredicto. La
     carta de encima sale barajada; el juego apunta cuál es en el mazo
     (`data-carta`, su lugar en `paso.cartas`), y el guion la busca en los
     datos del paso para saber a qué lado va. `bien` dice si se manda al lado
     que es o al otro. */
  function desliza(bien) {
    var una = { corre: function (w, d) {
      var l = w.Engine && w.Engine.lessonById('n1-07');
      var p = l && l.steps && l.steps[0];   /* el paso 1 */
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

  var APUESTA = ['las estéticas de mi zona', '$450 al mes', 'un sistema de recordatorio de citas', '4 paguen antes de 15 días'];
  var VAGA = ['la gente', '$450 al mes', 'algo útil', 'les guste mucho'];

  /* Cada ejercicio, bien y mal, en el orden de la lección. */
  var BIEN = [
    junta(desliza(true), ['veredicto', { pie: 'Continuar' }]),
    junta([opcion('Falso')], comprueba('Continuar')),
    junta([opcion('3 cafeterías')], comprueba('Continuar')),
    junta([frase('les guste mucho')], comprueba('Continuar')),
    /* 30%: tres toques al «+». El botón nace encendido y dice «Proponer». */
    junta(veces(3, SUBE), comprueba('Continuar', 'Proponer')),
    junta(palabras(APUESTA), comprueba('Continuar')),
    junta([semanas(3)], comprueba('Continuar')),
    junta([opcion('Verdadero')], comprueba('Continuar')),
    junta([opcion('toca ajustar')], comprueba('Continuar')),
    [{ toca: '.jg-elige__opt', texto: 'Un anticipo' }, { pie: 'Listo' }, 'veredicto', { pie: 'Continuar' }]
  ];
  var MAL = [
    junta(desliza(false), ['veredicto', { pie: 'Entendido' }]),
    junta([opcion('Verdadero')], comprueba('Entendido')),
    junta([opcion('mucho potencial')], comprueba('Entendido')),
    junta([frase('30 de abril')], comprueba('Entendido')),
    /* 0%: sin tocar nada, «pura palabra». */
    comprueba('Entendido', 'Proponer'),
    junta(palabras(VAGA), comprueba('Entendido')),
    /* El deslizador nace en 12 semanas: «Demasiado». */
    comprueba('Entendido'),
    junta([opcion('Falso')], comprueba('Entendido')),
    junta([opcion('otro mes')], comprueba('Entendido')),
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

    /* Todo bien a la primera: nada regresa, «¡Perfecto!» y Don Ramiro deja
       su anticipo.

       De paso mira tres cosas que solo se ven en pantalla: que al dar el
       veredicto el globo de Vale se queda con lo que decía y su reacción
       sale en el pie; que el regateo pone la cuenta del anticipo en la
       explicación; y que la consigna del «elige» trae la ficha detrás de dos
       puntos, sea cual sea el negocio. */
    acierta: junta(
      [{ ve: '.lesson-intro__frase', texto: 'apuesta hasta que alguien paga' },
       { pie: 'Ver el encargo' }, { pie: 'Acepto el encargo' }],
      BIEN[0],
      [opcion('Falso'), { pie: 'Comprobar' }, 'veredicto',
       { ve: '.lesson-cab .vj-dice', texto: 'cuarenta me escribieron' },
       { ve: '.lesson-cab .vj-dice', texto: 'no me paga la tela', falta: true },
       { ve: '.lesson-foot__cita', texto: 'no me paga la tela' },
       { pie: 'Continuar' }],
      BIEN[2], BIEN[3],
      junta(veces(3, SUBE),
            [{ ve: '.jg-regateo__banda', texto: 'Señal de verdad' },
             { pie: 'Proponer' }, 'veredicto',
             { ve: '#lesson-foot.is-ok' },
             { ve: '.lesson-foot__p', texto: 'te deja $1,800 hoy' },
             { ve: '.lesson-foot__cita', texto: 'Palabra es palabra' },
             { pie: 'Continuar' }]),
      BIEN[5], BIEN[6], BIEN[7], BIEN[8],
      [{ ve: '.q-sub', texto: 'Piensa en lo tuyo: ' }],
      BIEN[9],
      ['final',
       { ve: '.finish .h1', texto: '¡Perfecto!' },
       { ve: '.finish', texto: '¡Don Ramiro dejó anticipo!' },
       { ve: '.finish', texto: 'Conseguiste una señal que cuesta' },
       { ve: '.lesson-aviso--nuez', falta: true }]
    ),

    /* Todo mal, también cuando regresa. Cinco vidas y nueve que pueden
       fallar: a media lección se acaba la energía, se sigue, y el repaso ya
       no cobra. El «elige» no regresa. Al final, Don Ramiro solo dice su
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
         { ve: '.finish', texto: 'La próxima pídame una parte por delante' },
         { ve: '.finish', texto: 'Conseguiste una señal', falta: true }]
      )
    },

    /* Falla el 3, el regateo de Don Ramiro y el caso (el 9), y los saca cuando
       regresan. Seis de nueve a la primera; como el regateo se recuperó, el
       cierre lo celebra igual. */
    recupera: {
      siempre: [SIN_ENERGIA],
      pasos: junta(
        [{ pie: 'Ver el encargo' }, { pie: 'Acepto el encargo' }],
        BIEN[0], BIEN[1], MAL[2], BIEN[3], MAL[4], BIEN[5], BIEN[6], BIEN[7], MAL[8], BIEN[9],
        [{ nota: 'el repaso: regresan el 3, el 5 y el 9' },
         { ve: '.lesson-aviso--nuez' }],
        BIEN[2], BIEN[4], BIEN[8],
        ['final',
         { ve: '.finish .h1', texto: '¡Encargo cumplido!' },
         { ve: '.finish', texto: '¡Don Ramiro dejó anticipo!' }]
      )
    }
  };
})(window);
