/* ==========================================================================
   BORRADOR — n1-05, ¿Hay suficientes clientes?, con Beto (y Don Ramiro)

   La cuenta servilleta convertida en juego. No es de la app todavía: solo
   la carga el banco de pruebas, que la pone EN LUGAR de la n1-05 de hoy.

       http://localhost:4321/lab/leccion.html?leccion=n1-05
       http://localhost:4321/lab/leccion.html?leccion=n1-05&nuevo=1&negocio=plural
       http://localhost:4321/lab/leccion.html?leccion=n1-05&auto=acierta

   Es el objeto entero de la lección: lo que no cambia (id, nivel, xp, el
   concepto, el caso y la misión) copiado de js/data/lessons-1.js, y lo nuevo
   (`intro`, `cierre` y los diez ejercicios). Plan:
   docs/plan-lecciones-juego.md, secciones 4 y 7 (la fila de n1-05 en 7.6).

   Beto le pone la libreta y quien juega le corrige las cuentas; Don Ramiro,
   que compra cada mes y por docena, es la frecuencia en persona.

   El recorrido, en una línea por ejercicio (lo que se aprende jugando):
     1  tf       Beto        20,000 en la colonia, pero solo llegan los de cinco cuadras
     2  quiz     Don Ramiro  una docena cada mes contra un turista que compra una vez
     3  numero   Beto        la cuenta servilleta: 40 × 2 × $25 a la semana (sostiene el cierre)
     4  error    Beto        en su libreta hay un renglón con gente que no alcanza
     5  slider   Beto        con qué parte de sus vecinos planear: le compró uno de cada diez
     6  order    —           el caso: de 12,000 en los grupos a $21,600 al año
     7  numero   Don Ramiro  su docena de $120, doce veces al año
     8  tf       Don Ramiro  cincuenta clientes que compran cada semana: lo pequeño no es mala señal
     9  quiz     Beto        si hace falta el 40% para vivir, el nicho es muy chico
    10  elige    —           qué número de tu cuenta vas a averiguar primero (sin respuesta mala)

   El editor del nivel (D2) cambió de lugar el 8 y el 9: las siete lecciones
   ponían un verdadero o falso justo antes del «elige».

   Se revisa con:
       node tools/check-lecciones.js --archivo lab/borradores/n1-05.js
       node tools/check-lecciones.js --muestra lab/borradores/n1-05.js
   ========================================================================== */

/* HEREDADO — n1-05
   Qué fue de cada texto de la lección de hoy que no es el concepto ni el caso
   (esos dos van enteros a «La idea completa»). Los pasos son los de abajo.

   Paso 1 de hoy (quiz de las 120 cafeterías) → paso 3, un `numero` con la
   cuenta de Beto: la misma multiplicación de tres números, con el ticket a
   la vista. La consigna de 31 palabras no cabe en 14 y se queda fuera.
     explain «Clientes × frecuencia × ticket. Tres números…»
                                               → paso 3, siFalla.explica («multiplicamos cuántos
                                                 compran, cada cuánto y cuánto dejan») y la
                                                 frase de la presentación
     why     «Eso sería 120 × $1,500…»          → paso 3, siFalla.explica: «Sin la frecuencia, la
                                                 cuenta sale corta». Se quita «Olvidaste», que regaña
     why     «120 × 4 × $1,500…»                → paso 3, siAcierta.explica, con los números de Beto
     why     «Revisa la multiplicación: son…»  → se quita: el ticket del paso 3 trae la operación
                                                 escrita, y «Revisa» regaña (plan, 4.6)
     why     «Sí se puede estimar, y…»          → paso 9, el why de «Que sin un estudio no se puede
                                                 saber», sin «infinitamente»

   Paso 2 de hoy (slider del porcentaje realista) → paso 5, igual, con Beto
     explain «Planea con 5-15%. Si el…»         → paso 5, el msg de la banda de arriba («Planeemos
                                                 entre 5 y 15%»), y paso 9, que es su segunda mitad:
                                                 si hace falta el 40%, no funciona
     msg     «Con menos del 5%…»                → paso 5, misma banda, sin «Revisa si puedes»
     msg     «Entre 5% y 15% es…»               → paso 5, la banda buena, de «tú». Sin la cuenta en
                                                 pesos: el $720,000 era del quiz que se fue
     msg     «Más del 15% en el…»               → paso 5, reescrito de «nos»: «así se hornea de más»

   Paso 3 de hoy (order de los pasos de la cuenta) → paso 6, con los números del caso. Sus cinco
     pasos de hoy se podían ordenar de más de una manera (multiplicar es igual en cualquier orden);
     con el caso, cada renglón sale del de arriba y solo hay un orden
     explain «Alcance → conversión → frecuencia…»
                                               → paso 6, siFalla.explica

   Paso 4 de hoy (tf del mercado pequeño) → paso 8, con Don Ramiro y su bodega
     explain «Un mercado pequeño con ticket…»   → paso 8, siAcierta.explica (pocos que compran
                                                 seguido) y siFalla.explica, con su
                                                 «50 clientes que pagan $5,000 al año son $250,000»

   Paso 5 de hoy (write)
     write   «Haz tu cuenta servilleta»         → paso 10 (elige: qué número vas a averiguar
                                                 primero, y se guarda). La misión m1-05 ya pide
                                                 los cuatro números justo después, así que no gana
                                                 renglón. Su `sub` («Escribe tus números aunque…»),
                                                 su ejemplo y sus tres pistas («¿Cuántos puedes
                                                 contactar realmente?», «¿Cada cuánto compran?»,
                                                 «¿Cuánto pagarías tú?») se quitan: son los tres
                                                 `eco` del paso 10 y los campos de la misión

   En lo heredado no hay frases que asuman género (concepto, caso y misión pasan
   el verificador tal cual), así que nada más cambia.
*/
(function (w) {
  'use strict';

  w.addLessons([{
    /* — Lo que no cambia: lo leen la ruta, el mapa y la misión — */
    id: 'n1-05', level: 1, icon: '📏', title: '¿Hay suficientes clientes?', xp: 25, min: 6,
    concept: {
      tag: 'Concepto', title: 'El mercado se estima, no se adivina',
      body: [
        'No necesitas un estudio de mercado de $50,000. Necesitas una **cuenta servilleta**: cuántos son, cada cuánto compran y cuánto gastan.',
        'La fórmula: *personas alcanzables × frecuencia de compra al año × ticket promedio = mercado que puedes tocar*. Si el resultado no llega a tu meta de ingresos, el nicho es demasiado pequeño o el precio demasiado bajo.'
      ],
      keys: [
        'Alcanzables, no teóricos: los que realmente puedes contactar.',
        'Frecuencia manda: mejor 100 clientes que compran 12 veces que 1000 que compran una.',
        'Si necesitas el 30% del mercado para vivir, el nicho es muy chico.'
      ]
    },
    cas: {
      emoji: '🧮', title: 'La cuenta servilleta',
      text: 'En su ciudad hay 3 grupos de dueños de perros con 12,000 miembros en total. Estima que puede alcanzar realmente al 5% (600 personas). De esas, quizá el 10% compra (60 clientes). Compran 2 veces al año a $180 = $21,600 anuales. Suficiente para empezar como ingreso extra; insuficiente para dejar el empleo. Ese dato cambia sus decisiones desde el día uno.'
    },

    /* — Lo nuevo — */
    intro: { frase: 'El mercado se estima, no se adivina: cuántos son, cada cuánto compran y cuánto gastan.', con: 'beto' },

    /* El cierre lo sostiene el paso 3 (índice 2): la cuenta servilleta de
       Beto. Si se acertó, a la primera o en el repaso, Beto la apunta; si
       no, solo dice su frase de `otra`, sin logro. */
    cierre: { quien: 'beto', si: 2,
              titulo: '¡Beto ya tiene su cuenta!',
              dice: 'Desde hoy horneo con la cuenta, no al tanteo.',
              logro: 'Sacaste una cuenta servilleta con tres números.',
              otra: 'La cuenta no sale a la primera. Mañana la sacamos con mi libreta.' },

    steps: [
      /* 1 — Entrar. Se contesta con el globo: a Beto solo llegan los de cinco cuadras. */
      { type: 'tf', q: '¿Verdadero o falso?', clave: 0,
        quien: 'beto',
        dice: '¿Qué crees? En mi colonia viven 20,000, pero a mi pan solo llegan los de cinco cuadras.',
        statement: 'Beto alcanza a los 20,000 vecinos de su colonia.',
        ok: false,
        siAcierta: { dice: 'Eso: cuento a los que sí llegan, no a la colonia entera.',
                     explica: 'En la cuenta van los que de verdad alcanzas, no todos los que existen.' },
        siFalla:   { dice: 'Yo también los contaba a todos, y horneé de más.',
                     explica: 'Era falso: a Beto solo llegan los de cinco cuadras. Contamos a quien de verdad alcanzamos, no a toda la colonia.' } },

      /* 2 — Entrar. La frecuencia, con Don Ramiro: la misma docena, cada mes o una vez. */
      { type: 'quiz', q: '¿Quién le deja más a Beto en un año?', clave: 1,
        quien: 'ramiro',
        dice: 'A ver, a ver… yo le compro a Beto una docena cada mes. Un turista, la misma, una vez.',
        opts: [
          { t: 'Don Ramiro, que compra cada mes', ok: true,
            why: 'Doce docenas al año contra una: la frecuencia manda.' },
          { t: 'El turista: se lleva la misma docena', ok: false,
            why: 'Se lleva lo mismo, pero una sola vez. Don Ramiro regresa cada mes.' },
          { t: 'Los dos igual: cada uno es un cliente', ok: false,
            why: 'Un cliente que regresa doce veces deja doce veces más.' }
        ],
        siAcierta: { dice: 'Así sí. Doce docenas al año, y sin fallar un mes.',
                     explica: 'Contaste la frecuencia: quien regresa cada mes deja doce veces más que quien compra una vez.' },
        siFalla:   { dice: 'Mire: el turista no regresa. Yo, cada mes.',
                     explica: 'Era Don Ramiro: compra lo mismo, pero doce veces al año. Contamos cada cuánto compran, no solo cuántos son.' } },

      /* 3 — El corazón: la cuenta servilleta. La fórmula no se trae aprendida:
         va en el globo y en el ticket (plan, 4.4). */
      { type: 'numero', q: '¿Cuánto le entra a Beto en una semana?', clave: 1,
        quien: 'beto',
        dice: 'Me compran 40 vecinos, dos veces por semana, y cada vez dejan $25.',
        text: 'A Beto le entran $___ a la semana.',
        answer: 2000,
        ticket: [['Vecinos que le compran', '40'], ['Veces por semana', '× 2'],
                 ['Lo que dejan cada vez', '× $25'], ['Le entra a la semana', '?']],
        siAcierta: { dice: '¡De rechupete! Dos mil a la semana: eso sí lo apunto.',
                     explica: '40 × 2 × $25 = $2,000: tu primera cuenta servilleta. Eso es lo que entra; ¿y cuánto te queda? Esa es otra cuenta.' },
        siFalla:   { dice: 'Yo antes ni la sacaba: horneaba al tanteo. Por eso hoy apunto.',
                     explica: 'Eran $2,000: multiplicamos cuántos compran, cada cuánto y cuánto dejan. Sin la frecuencia, la cuenta sale corta.' } },

      /* 4 — Contar a quien no alcanza, en la libreta de Beto. El globo dice
         hasta dónde entrega: con eso se encuentra el renglón. */
      { type: 'error', q: '¿Qué renglón cuenta gente que Beto no alcanza?', clave: 0,
        quien: 'beto',
        dice: 'Ya apunté mi cuenta para las roscas de reyes. Solo entrego aquí en la colonia.',
        emoji: '📒',
        frases: [
          { t: 'Mis seguidores de todo el país: 5,000', mal: true },
          { t: 'Compran rosca una vez al año' },
          { t: 'Cada rosca me deja $250' },
          { t: 'Las entrego el 6 de enero, temprano' }
        ],
        siAcierta: { dice: 'Cinco mil seguidores, y en conchas son cero: ninguno me queda cerca.',
                     explica: 'Lo cachaste: seguidores lejanos no cuentan si Beto solo entrega en su colonia.' },
        siFalla:   { dice: 'Yo los conté a todos. Me sobraron roscas hasta febrero.',
                     explica: 'Era «Mis seguidores de todo el país»: Beto solo entrega en su colonia. Contamos a quien alcanzamos de verdad.' } },

      /* 5 — Con qué parte planear. El globo trae el dato: le compró uno de
         cada diez. La explicación es el `msg` de la banda (plan, 4.3). */
      { type: 'slider', q: '¿Con qué parte de sus vecinos le conviene planear a Beto?', clave: 2,
        quien: 'beto',
        dice: 'Mi primer año horneé para la mitad de mis vecinos. Me compró uno de cada diez.',
        min: 0, max: 60, step: 5, value: 30, unit: '%',
        best: [5, 15],
        bands: [
          { max: 4, label: 'Demasiado conservador', tone: 'warn',
            msg: 'Con menos del 5% quizá no valga el esfuerzo. A Beto le compró uno de cada diez: planeemos cerca de eso.' },
          { max: 15, label: 'Realista', tone: 'ok',
            msg: 'Planeaste con lo realista: entre 5 y 15% es lo que logra un negocio nuevo bien enfocado.' },
          { max: 60, label: 'Optimismo peligroso', tone: 'bad',
            msg: 'Más del 15% el primer año casi nunca pasa: así se hornea de más. Planeemos entre 5 y 15%.' }
        ],
        siAcierta: { dice: 'Uno de cada diez, y sin pan frío al final del día.' },
        siFalla:   { dice: 'Uno de cada diez me compró. Con eso planeo, ni más ni menos.' } },

      /* 6 — El caso, de la gente al dinero. Cada renglón sale del de arriba,
         así que solo hay un orden: multiplicar sería igual en cualquiera. */
      { type: 'order', q: 'Ordena la cuenta servilleta, de la gente al dinero', caso: true,
        sub: 'Cada número sale del de arriba.',
        items: [
          'Grupos de perros: 12,000 miembros',
          'Alcanzables de verdad, el 5%: 600 personas',
          'Quizá compra el 10%: 60 clientes',
          '60 × 2 × $180 = $21,600 al año',
          'Sirve de ingreso extra, no para dejar el empleo'
        ],
        siAcierta: { explica: 'Bajaste de 12,000 a 60 clientes y diste con $21,600 al año. Ese dato cambia las decisiones desde el día uno.' },
        siFalla:   { explica: 'Va de la gente al dinero: alcanzables, compradores, frecuencia y ticket. Al final lo comparamos con la meta.' } },

      /* 7 — La frecuencia hecha pesos, con la docena de Don Ramiro. */
      { type: 'numero', q: '¿Cuánto le deja Don Ramiro a Beto en un año?', clave: 1,
        quien: 'ramiro',
        dice: 'Una docena cada mes, a $120. Haga la cuenta del año, que yo ya la hice.',
        text: 'Don Ramiro le deja $___ a Beto al año.',
        answer: 1440,
        ticket: [['Una docena de conchas', '$120'], ['Veces que compra al año', '× 12'],
                 ['Le deja al año', '?']],
        siAcierta: { dice: '¡Épale! Ya se sabe sus números, ¿eh?',
                     explica: '$120 × 12 = $1,440. El turista dejó $120 una sola vez: la frecuencia manda.' },
        siFalla:   { dice: 'Son mil cuatrocientos cuarenta, cabales. Doce meses, doce docenas.',
                     explica: 'Eran $1,440: multiplicamos la docena por las 12 veces que compra al año. La frecuencia manda.' } },

      /* 8 — Don Ramiro otra vez: pocos, pero cada semana. */
      { type: 'tf', q: '¿Verdadero o falso?', clave: 1,
        quien: 'ramiro',
        dice: 'Tengo nomás cincuenta clientes, pero todos compran cada semana. De eso vive mi bodega.',
        statement: 'Un mercado pequeño siempre es mala señal.',
        ok: false,
        siAcierta: { dice: 'Pocos, pero cada semana. Y pagan a tiempo.',
                     explica: 'Ya lo sabes: pocos que compran seguido pueden valer más que muchos que compran una vez.' },
        siFalla:   { dice: 'Cincuenta, pero fieles. Con eso pago la renta de la bodega.',
                     explica: 'Era falso: pocos que compran seguido nos pueden bastar. 50 clientes que pagan $5,000 al año son $250,000.' } },

      /* 9 — La segunda mitad de la banda de arriba: si hace falta el 40%, el
         nicho no da. Se contesta con el veredicto del paso 5. */
      { type: 'quiz', q: '¿Qué le dice su cuenta a Beto?', clave: 2,
        quien: 'beto',
        dice: 'Para vivir de mi nuevo pan de elote, tendría que venderle al 40% de mis vecinos.',
        opts: [
          { t: 'Que el nicho es muy chico para vivir de él', ok: true,
            why: 'Si hace falta el 40% para vivir, el nicho es muy chico.' },
          { t: 'Que va bien: el 40% es poquito', ok: false,
            why: 'Un negocio nuevo logra entre 5 y 15%. El 40% casi nunca pasa.' },
          { t: 'Que hay que hornear más, por si acaso', ok: false,
            why: 'Hornear más no trae más clientes: así se tira pan frío.' },
          { t: 'Que sin un estudio no se puede saber', ok: false,
            why: 'Sí se puede estimar, y una estimación imperfecta vale más que ninguna.' }
        ],
        siAcierta: { dice: 'Entonces lo vendo nomás en temporada, junto con lo de siempre.',
                     explica: 'Leíste la señal: si para vivir hace falta el 40%, el nicho es muy chico.' },
        siFalla:   { dice: 'Lo bueno es que lo saqué en la libreta, no en el horno.',
                     explica: 'Era «el nicho es muy chico»: si necesitamos el 40% para vivir, no alcanza. Lo realista es de 5 a 15%.' } },

      /* 10 — Tu negocio. No hay respuesta mala: lo que eliges se guarda en tu
         emprendimiento, y la misión pide los números justo después. */
      { type: 'elige', aplica: true,
        q: '¿Qué número vas a averiguar primero?',
        sub: 'Piensa en lo tuyo: {productoCorto}. Aquí no hay respuesta mala.',
        opts: [
          { t: 'Cuántos puedo alcanzar de verdad', eco: 'Alcance. Cuenta a los que sí puedes contactar, no a todos.' },
          { t: 'Cada cuánto me comprarían',        eco: 'Frecuencia. Pregunta cada cuánto lo compran hoy.' },
          { t: 'Cuánto dejaría cada compra',       eco: 'Ticket. Fíjate cuánto pagan hoy por algo parecido.' },
          { t: 'Todavía no lo sé',                 eco: 'Se vale. La misión de hoy es para sacar los tres.', guarda: false }
        ],
        guarda: 'Lo primero que voy a averiguar',
        siAcierta: { titulo: 'Anotado' } }
    ],

    mission: {
      id: 'm1-05', title: 'Tu cuenta servilleta', dossier: null,
      brief: 'Con números aproximados, calcula el tamaño de tu oportunidad. Vale más una estimación imperfecta que ninguna.',
      fields: [
        { key: 'alcance', label: 'Personas que puedes alcanzar', type: 'num', ph: '600' },
        { key: 'conv', label: '% que crees que compraría', type: 'num', ph: '10' },
        { key: 'freq', label: 'Compras por año de cada cliente', type: 'num', ph: '2' },
        { key: 'ticket', label: 'Ticket promedio ($)', type: 'num', ph: '180' }
      ],
      rubric: [
        { id: 'a', label: 'Pusiste los cuatro números', check: 'numbers' },
        { id: 'b', label: 'El resultado es coherente con tu meta', check: 'auto' }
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

       acierta   todo bien a la primera: «¡Perfecto!» y Beto apunta su cuenta
       falla     todo mal, también en el repaso: ni un logro, y la lección termina
       recupera  falla tres —entre ellos la cuenta de Beto— y los saca al regresar:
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

  /** Teclear unas cifras con los botones de la pantalla y comprobar. */
  function numero(cifras, sigue) {
    return String(cifras).split('').map(function (c) { return { toca: '.jg-num__k', texto: c }; })
      .concat(comprueba(sigue));
  }
  /* Los renglones del «order», por un pedazo de su texto, en el orden en que se tocan. */
  function renglones(lista) {
    return lista.map(function (t) { return { toca: '.token:not(.is-used)', texto: t }; });
  }
  /* El deslizador nace en 30%, que es «Optimismo peligroso»: para fallarlo
     basta comprobar sin moverlo. */
  function desliza(valor) { return { escribe: String(valor), en: 'input.range' }; }

  var CASO = ['Grupos de perros', 'el 5%', 'el 10%', '= $21,600', 'ingreso extra'];

  /* Cada ejercicio, bien y mal, en el orden de la lección. Los «mal» son los
     tropiezos de siempre: olvidar la frecuencia (1000 en vez de 2000, 120 en
     vez de 1440) y planear con mucho más de lo realista. */
  var BIEN = [
    junta([opcion('Falso')], comprueba('Continuar')),
    junta([opcion('Don Ramiro, que compra')], comprueba('Continuar')),
    numero('2000', 'Continuar'),
    junta([frase('Mis seguidores')], comprueba('Continuar')),
    junta([desliza(10)], comprueba('Continuar')),
    junta(renglones(CASO), comprueba('Continuar')),
    numero('1440', 'Continuar'),
    junta([opcion('Falso')], comprueba('Continuar')),
    junta([opcion('muy chico')], comprueba('Continuar')),
    [{ toca: '.jg-elige__opt', texto: 'Cada cuánto' }, { pie: 'Listo' }, 'veredicto', { pie: 'Continuar' }]
  ];
  var MAL = [
    junta([opcion('Verdadero')], comprueba('Entendido')),
    junta([opcion('Los dos igual')], comprueba('Entendido')),
    numero('1000', 'Entendido'),
    junta([frase('Compran rosca')], comprueba('Entendido')),
    comprueba('Entendido'),
    junta(renglones(CASO.slice().reverse()), comprueba('Entendido')),
    numero('120', 'Entendido'),
    junta([opcion('Verdadero')], comprueba('Entendido')),
    junta([opcion('hornear más')], comprueba('Entendido')),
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

    /* Todo bien a la primera: nada regresa, «¡Perfecto!» y Beto apunta su
       cuenta. De paso mira que el globo de Beto se queda con lo que decía y
       su reacción sale en el pie; que el ticket del paso 3 trae la cuenta a
       la vista; y que la consigna del «elige» trae la ficha detrás de dos
       puntos, sea cual sea el negocio. */
    acierta: junta(
      [{ ve: '.lesson-intro__frase', texto: 'se estima, no se adivina' },
       { pie: 'Ver el encargo' }, { pie: 'Acepto el encargo' }],
      [opcion('Falso'), { pie: 'Comprobar' }, 'veredicto',
       { ve: '.lesson-cab .vj-dice', texto: 'cinco cuadras' },
       { ve: '.lesson-cab .vj-dice', texto: 'Eso: cuento', falta: true },
       { ve: '.lesson-foot__cita', texto: 'Eso: cuento a los que sí llegan' },
       { pie: 'Continuar' }],
      BIEN[1],
      [{ ve: '.jg-num__ticket', texto: 'Veces por semana' }],
      BIEN[2], BIEN[3], BIEN[4], BIEN[5],
      [{ ve: '.jg-num__ticket', texto: 'Veces que compra al año' }],
      BIEN[6], BIEN[7], BIEN[8],
      [{ ve: '.q-sub', texto: 'Piensa en lo tuyo: ' }],
      BIEN[9],
      ['final',
       { ve: '.finish .h1', texto: '¡Perfecto!' },
       { ve: '.finish', texto: '¡Beto ya tiene su cuenta!' },
       { ve: '.finish', texto: 'Sacaste una cuenta servilleta' },
       { ve: '.lesson-aviso--nuez', falta: true }]
    ),

    /* Todo mal, también cuando regresa. Cinco vidas y nueve que pueden
       fallar: a media lección se acaba la energía, se sigue, y el repaso ya
       no cobra. El «elige» no regresa. Al final, Beto solo dice su frase de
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
         { ve: '.finish', texto: 'La cuenta no sale a la primera' },
         { ve: '.finish', texto: 'Sacaste una cuenta servilleta', falta: true }]
      )
    },

    /* Falla el 2, la cuenta de Beto y el caso, y los saca cuando regresan.
       Seis de nueve a la primera; como la cuenta se recuperó, el cierre la
       celebra igual. */
    recupera: {
      siempre: [SIN_ENERGIA],
      pasos: junta(
        [{ pie: 'Ver el encargo' }, { pie: 'Acepto el encargo' }],
        BIEN[0], MAL[1], MAL[2], BIEN[3], BIEN[4], MAL[5], BIEN[6], BIEN[7], BIEN[8], BIEN[9],
        [{ nota: 'el repaso: regresan el 2, el 3 y el 6' },
         { ve: '.lesson-aviso--nuez' }],
        BIEN[1], BIEN[2], BIEN[5],
        ['final',
         { ve: '.finish .h1', texto: '¡Encargo cumplido!' },
         { ve: '.finish', texto: '¡Beto ya tiene su cuenta!' }]
      )
    }
  };
})(window);
