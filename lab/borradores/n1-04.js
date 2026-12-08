/* ==========================================================================
   BORRADOR — n1-04, Encontrar a tu cliente ideal, con Mau (y Beto)

   No es de la app todavía: solo la carga el banco de pruebas, que la pone
   EN LUGAR de la n1-04 de hoy.

       http://localhost:4321/lab/leccion.html?leccion=n1-04
       http://localhost:4321/lab/leccion.html?leccion=n1-04&nuevo=1&negocio=plural
       http://localhost:4321/lab/leccion.html?leccion=n1-04&auto=acierta

   Es el objeto entero de la lección: lo que no cambia (id, nivel, xp, el
   concepto, el caso y la misión) copiado de js/data/lessons-1.js, y lo nuevo
   (`intro`, `cierre` y los diez ejercicios). Plan:
   docs/plan-lecciones-juego.md, secciones 4 y 7. El molde es la piloto,
   lab/borradores/n1-06.js.

   Por qué Mau y Beto (plan, 7.6): Mau pregunta en cinco chats y no compra,
   así que es el cliente que se analiza —preguntar no es pagar, gustar no es
   poder pagar, y se junta en un lugar que se puede nombrar—. Beto es el que
   «le vendía a todo el mundo»: aquí aprende a decir a quién, y lo dice en
   voz alta.

   El recorrido, en una línea por ejercicio (lo que se aprende jugando):
     1  desliza  —           ¿dice qué necesita, o solo quién es?
     2  quiz     Beto        le dijeron «mujeres de 30 a 50», pero le compra quien necesita pastel hoy
     3  tf       Mau         preguntó en cinco chats y no compró: preguntar no es ser cliente
     4  arma     Beto        estudiantes que piden fiado u oficinas que pagan cada viernes
     5  quiz     —           el caso: impresión 3D, ¿a quién venderle primero?
     6  fill     —           la frase completa: grupo, necesidad, causa y lugar
     7  sim      Mau         sus 20 horas, donde los repartidores ya se juntan (sostiene el cierre)
     8  tf       Mau         le gusta, pero hoy no le alcanza: hay que ofrecerle cuando cobra
     9  voz      Beto        decir en voz alta a quién le vende, qué necesitan y dónde están
    10  elige    —           a quién le vas a vender primero tú (sin respuesta mala)

   El editor del nivel (D2) cambió el orden (antes abría con el verdadero o
   falso de Mau, como las otras seis) y el verdadero o falso del paso 8, que
   repetía «¿Mau ya es tu cliente? Falso» del paso 3.

   Se revisa con:
       node tools/check-lecciones.js --archivo lab/borradores/n1-04.js
       node tools/check-lecciones.js --muestra lab/borradores/n1-04.js
   ========================================================================== */

/* HEREDADO — n1-04
   Qué fue de cada texto de la lección de hoy que no es el concepto ni el caso
   (esos dos van enteros a «La idea completa»). Los pasos son los de abajo.

   Paso 1 de hoy (quiz de la impresión 3D) → paso 5, el caso, sin vecino
     explain «Primer cliente ideal = decide rápido, siente el problema y ya está agrupado…»
                                               → paso 5, el why de la buena («sienten la
                                                 necesidad, deciden rápido y ya se juntan»)
     why     «Compran una vez, comparan precio…»
                                               → paso 5, el why de «cualquier decoración»; «Difíciles
                                                 de encontrar» pasa a «no se juntan en ningún lado»
     why     «Necesidad concreta, alto valor emocional…»
                                               → paso 5, el why de la buena, junto con el explain
     why     «Eso no es un cliente…»           → paso 5, el why de «redes sociales»: «una lista de
                                                 correos del mundo» pasa a «casi todo el mundo»
     why     «Buen mercado, pero con ciclos…»  → se quita, con su opción («Empresas grandes que
                                                 necesitan prototipos»): con la hoja cerrada era
                                                 defendible —tiene una necesidad concreta y puede
                                                 pagar—, y la respuesta tiene que ser inequívoca

   Paso 2 de hoy (multi de lo que define a un cliente ideal)
     explain «Necesidad, ubicación, capacidad de pago y frecuencia…»
                                               → repartido en la lección: la necesidad, en los pasos
                                                 1 y 2; la ubicación, en el 6, el 7 y el 9; la
                                                 capacidad de pago, en el 3, el 4 y el 8; la
                                                 frecuencia, en el «cada viernes» del paso 4. Sus
                                                 opciones de relleno (el signo zodiacal, «que me
                                                 caiga bien») se van: no traían why

   Paso 3 de hoy (fill de la fórmula) → paso 6, igual, sin vecino. «las de metal se oxidan en
                                         3 meses» se recorta a cinco palabras (plan, 4.6)
     explain «Grupo + necesidad + causa…»     → paso 6, siAcierta.explica

   Paso 4 de hoy (sim de las 20 horas) → paso 7, con Mau: vendes comida para repartidores y él
                                         dice dónde se juntan
     explain «Domina un estanque pequeño…»    → paso 7, siAcierta.explica («primero un estanque
                                                 chico, luego el océano»)
     why     «Esfuerzo repartido, ningún público te reconoce…»
                                               → paso 7, reescrito sin «te»: «ningún público lo
                                                 reconoce»
     why     «Concentras el esfuerzo donde…»  → paso 7, el why de la buena, sin «Te vuelves
                                                 conocido», que asumía el género (plan, 4.6)
     why     «Sin saber a quién le hablas…»   → paso 7, «a quién se le habla», sin «hablas»

   Paso 5 de hoy (write)
     write   «Define tu cliente ideal en una frase»
                                               → paso 9 (voz: la misma fórmula, dicha en voz alta
                                                 con la de Beto) y paso 10 (elige: a quién le vas a
                                                 vender primero, y se guarda). La misión m1-04 ya
                                                 pide justo eso, renglón por renglón: grupo,
                                                 necesidad, dónde se juntan y cuánto pagan. Sus dos
                                                 pistas («Evita “todos” y “cualquiera”», «Di un
                                                 lugar real donde se juntan») se quitan: el `sub`
                                                 del paso 6 y el globo de Mau en el paso 7 dicen lo
                                                 mismo jugando

   Y un cambio en lo heredado que no es de ejercicios:
     concept.body[1] «ser el favorito de 500 personas…» → «ser la opción favorita de 500
                     personas…»: asumía el género de quien juega (plan, 4.6)
*/
(function (w) {
  'use strict';

  w.addLessons([{
    /* — Lo que no cambia: lo leen la ruta, el mapa y la misión — */
    id: 'n1-04', level: 1, icon: '🎯', title: 'Encontrar a tu cliente ideal', xp: 25, min: 6,
    concept: {
      tag: 'Concepto', title: 'No se vende para todo el mundo',
      body: [
        'Cuando le hablas a todos, no le hablas a nadie. Un **cliente ideal** es un grupo específico con una necesidad concreta, al que puedes encontrar y que puede pagar.',
        'Elegir un nicho no reduce tu mercado: reduce tu competencia y multiplica tu claridad. Es más fácil ser la opción favorita de 500 personas que el número 40 de un millón.'
      ],
      keys: [
        'Un nicho se define por necesidad, no por edad o género.',
        'Debes poder encontrarlos: ¿dónde se juntan?',
        'Deben poder y querer pagar.'
      ]
    },
    cas: {
      emoji: '🐕', title: 'Impresión 3D: ¿a quién le vendes primero?',
      text: 'Fabricas productos en impresión 3D. Podrías venderle a cualquiera que quiera decoración. Pero los dueños de mascotas que quieren placas y accesorios personalizados con el nombre de su perro pagan más, deciden rápido, presumen la compra y vuelven. El mismo producto, un cliente distinto, otro negocio.'
    },

    /* — Lo nuevo — */
    intro: { frase: 'Cuando le hablas a todos, no le hablas a nadie: elige a quién venderle.', con: 'mau' },

    /* El cierre lo sostiene el paso 7 (índice 6): el «sim» de Mau. Si se
       acertó, a la primera o en el repaso, fuiste a la base donde comen los
       repartidores, y Mau —que el viernes cobra (paso 8)— compra; si no, solo
       dice su frase de `otra`, sin logro. */
    cierre: { quien: 'mau', si: 6,
              titulo: '¡Mau ya te compró!',
              dice: 'ya cobre jaja. va va, ya te transferi, te mando captura',
              logro: 'Buscaste a tu cliente donde ya se junta.',
              otra: 'q onda, sigues con lo de la comida? ahorita te aviso' },

    steps: [
      /* 1 — Entrar, a ritmo, con la primera idea. El `sub` es la regla, y sirve para las seis
         cartas: las tres de «necesita» dicen qué les hace falta; las otras tres
         solo dicen edad, género o clase. */
      { type: 'desliza', q: '¿Dice qué necesita, o solo quién es?', clave: 0,
        sub: 'Si dice qué le hace falta, ya define a un cliente.',
        lados: [{ id: 'quien', t: 'Solo dice quién es' }, { id: 'necesita', t: 'Dice qué necesita' }],
        cartas: [
          { emoji: '🏃', t: 'Corredores que buscan desayuno ligero antes de entrenar', va: 'necesita',
            why: 'Dice qué buscan y para cuándo' },
          { emoji: '👩', t: 'Mujeres de 25 a 40 años', va: 'quien',
            why: 'Edad y género: no dice qué les falta' },
          { emoji: '🏢', t: 'Oficinas que se quedan sin café', va: 'necesita',
            why: 'Dice qué les falta' },
          { emoji: '🧑', t: 'Hombres jóvenes de clase media', va: 'quien',
            why: 'Dice quiénes son, no qué necesitan' },
          { emoji: '🛵', t: 'Repartidores que no tienen tiempo de comer', va: 'necesita',
            why: 'Dice qué les hace falta' },
          { emoji: '🌎', t: 'Gente de 18 a 65 años', va: 'quien',
            why: 'Eso es casi todo el mundo' }
        ],
        segundos: 40,
        siSobra:   'Ni el reloj te alcanzó: ya ves la necesidad a la primera.',
        siAcierta: { explica: 'Te quedaste con los que dicen qué les falta: corredores, oficinas y repartidores. Edad, género o clase, no.' },
        siFalla:   { explica: 'Edad, género o clase dicen quién es, no qué le falta. Buscamos la necesidad, como «se quedan sin café».' } },

      /* 2 — Entrar. La primera idea, con Beto: el globo trae la respuesta y el
         dato de edad y género que no sirve. */
      { type: 'quiz', q: '¿Qué define mejor a quien le compra a Beto?', clave: 0,
        quien: 'beto',
        dice: 'Me dijeron: «véndele a mujeres de 30 a 50». Pero me compra quien necesita pastel hoy.',
        opts: [
          { t: 'Que es mujer y tiene entre 30 y 50 años', ok: false,
            why: 'Edad y género no dicen qué le hace falta. Con eso no se sabe por qué compraría.' },
          { t: 'Que necesita un pastel para hoy mismo', ok: true,
            why: 'La necesidad dice por qué compra y para cuándo. Eso define a un cliente.' },
          { t: 'Que vive cerca de la panadería', ok: false,
            why: 'Vivir cerca no es necesitar: muchos pasan enfrente y no compran.' },
          { t: 'Que tiene redes sociales', ok: false,
            why: 'Casi todo mundo tiene redes. Eso no dice qué le hace falta.' }
        ],
        siAcierta: { dice: '¡De rechupete! Por eso los domingos horneo pasteles de última hora.',
                     explica: 'Viste la necesidad detrás de la compra. Un nicho se define por lo que necesita, no por edad o género.' },
        siFalla:   { dice: 'Yo horneé para «mujeres de 30 a 50». Me sobró pastel un mes.',
                     explica: 'Era «necesita un pastel para hoy»: definimos al cliente por lo que necesita, no por su edad ni su género.' } },

      /* 3 — La tercera idea, con Mau. Se contesta con el globo: preguntó en cinco y no compró en ninguno. */
      { type: 'tf', q: '¿Verdadero o falso?', clave: 2,
        quien: 'mau',
        dice: 'q onda, info? pregunte el precio en cinco chats y no compre en ninguno jaja',
        statement: 'Todo el que pregunta el precio ya es tu cliente.',
        ok: false,
        siAcierta: { dice: 'si, nomas ando viendo. preguntar es gratis',
                     explica: 'Leíste la señal: preguntar es gratis. Tu cliente ideal, además de preguntar, puede y quiere pagar.' },
        siFalla:   { dice: 'nel, yo pregunto en todos lados y casi nunca compro',
                     explica: 'Preguntar es gratis, así que era falso. Buscamos a quien, además de preguntar, puede y quiere pagar.' } },

      /* 4 — La tercera idea: además de necesitarlo, tiene que poder pagarlo. El
         globo pone las dos opciones de Beto; las trampas son las de siempre. */
      { type: 'arma', q: 'Arma a quién le vende Beto primero', clave: 2,
        quien: 'beto',
        dice: 'Los estudiantes me piden fiado. Las oficinas me pagan cada viernes, sin falta.',
        fichas: ['A las oficinas', 'que pagan', 'cada viernes'],
        trampas: ['a todos', 'a los estudiantes'],
        siAcierta: { dice: '¡Órale! Con las oficinas, la caja cuadra cada viernes.',
                     explica: 'Elegiste a quien puede y quiere pagar. Un cliente ideal no solo lo necesita: también lo paga.' },
        siFalla:   { dice: 'No pasa nada: yo fié meses y la libreta no cuadraba.',
                     explica: 'Buscamos a quien puede y quiere pagar, no solo a quien lo pide: «A las oficinas que pagan cada viernes».' } },

      /* 5 — El caso: el mismo producto, otro cliente, otro negocio. Tres opciones
         y una sola con necesidad concreta (la de las empresas se quitó: sin la hoja abierta, también era defendible). */
      { type: 'quiz', q: '¿A quién le conviene venderle primero?', caso: true,
        sub: 'Fabricas piezas en impresión 3D. Podrías venderle a cualquiera.',
        opts: [
          { t: 'Personas que buscan cualquier decoración', ok: false,
            why: 'Compran una vez, comparan precio y no tienen urgencia. Además, no se juntan en ningún lado.' },
          { t: 'Dueños de mascotas que quieren placas con su nombre', ok: true,
            why: 'Sienten la necesidad, deciden rápido y ya se juntan en grupos. Por eso pagan más y vuelven.' },
          { t: 'Todas las personas que usan redes sociales', ok: false,
            why: 'Eso no es un cliente: es casi todo el mundo.' }
        ],
        siAcierta: { explica: 'Diste con la necesidad concreta: pagan más, deciden rápido, presumen la compra y vuelven. Mismo producto, otro negocio.' },
        siFalla:   { explica: 'Era «dueños de mascotas»: tienen una necesidad concreta, pagan más y vuelven. Con otro cliente, el mismo producto nos da otro negocio.' } },

      /* 6 — La segunda idea, con la fórmula de hoy: el `sub` dice las cuatro
         piezas, y «todos» y «algo bonito» son las que sobran. */
      { type: 'fill', q: 'Completa la frase de cliente ideal', clave: 1,
        sub: 'Sin «todos»: un grupo, su necesidad, la causa y dónde se junta.',
        text: 'Le vendo a ___ que necesitan ___ porque ___, y los encuentro en ___.',
        bank: ['dueños de perros grandes', 'placas que no se borren', 'las de metal se oxidan', 'grupos de adiestramiento canino', 'todos', 'algo bonito'],
        answer: ['dueños de perros grandes', 'placas que no se borren', 'las de metal se oxidan', 'grupos de adiestramiento canino'],
        siAcierta: { explica: 'Grupo, necesidad, causa y lugar. Con esas cuatro piezas ya se puede salir a buscar clientes hoy mismo.' },
        siFalla:   { explica: 'Armamos la frase con cuatro piezas: un grupo, su necesidad, la causa y dónde se junta. «Todos» y «algo bonito» no dicen nada.' } },

      /* 7 — La segunda idea, decidida: dónde se juntan. El globo de Mau dice
         dónde comen los repartidores; la consigna pregunta otra cosa. */
      { type: 'sim', q: '¿Dónde inviertes tus 20 horas para conseguir clientes?', clave: 1,
        sub: 'Vendes comida para repartidores, como Mau.',
        quien: 'mau',
        dice: 'los findes que reparto comemos en la base, esperando pedidos. ahi nos juntamos todos',
        opts: [
          { t: 'Publicar en todas las redes por si alguien cae', ok: false,
            effects: { clientes: 0, tiempo: -3, aprendizaje: 0 },
            why: 'El esfuerzo se reparte y ningún público lo reconoce. Es el camino más lento.' },
          { t: 'Ir diario a la base donde esperan los repartidores', ok: true,
            effects: { clientes: 3, tiempo: -2, aprendizaje: 3 },
            why: 'El esfuerzo va a donde ya está el cliente. En un lugar chico, pronto te ubican.' },
          { t: 'Pagar publicidad a todo el país', ok: false,
            effects: { clientes: 1, dinero: -3, aprendizaje: 1 },
            why: 'Sin saber a quién se le habla, la publicidad es una fuga de dinero.' }
        ],
        siAcierta: { dice: 'ahi te veo en la base, llevate varias',
                     explica: 'Llevaste tus horas a donde tu cliente ya se junta: primero un estanque chico, luego el océano.' },
        siFalla:   { dice: 'la neta yo ni veo anuncios, nomas el mapa de pedidos',
                     explica: 'Nos conviene ir a donde el cliente ya se junta: la base. Repartir el esfuerzo en todos lados es lo más lento.' } },

      /* 8 — Cerrar el círculo con Mau: le gusta, pero hoy no puede pagar. Es
         verdadero a propósito: el «¿ya es tu cliente? Falso» es el del paso 3. */
      { type: 'tf', q: '¿Verdadero o falso?', clave: 2,
        quien: 'mau',
        dice: 'me late tu comida pero ahorita no me alcanza jaja. el viernes cobro',
        statement: 'Al que quiere pero hoy no puede, conviene ofrecerle cuando cobra.',
        ok: true,
        siAcierta: { dice: 'el viernes si me alcanza, apartame dos',
                     explica: 'Además de quererlo, tiene que poder pagarlo: por eso a Mau le ofreces el viernes, cuando cobra.' },
        siFalla:   { dice: 'me late, pero hoy ni pa los tacos',
                     explica: 'Era verdadero: gustarle no basta, también tiene que poder pagar. A Mau le ofrecemos el viernes, cuando cobra.' } },

      /* 9 — Decirlo: la fórmula entera en voz de Beto, con las oficinas del paso 4. */
      { type: 'voz', q: 'Di en voz alta la frase de Beto', clave: 1,
        quien: 'beto',
        dice: '¿Qué crees? Ya sé a quién le vendo. Ayúdame a decirlo en voz alta.',
        frase: 'Le vendo a [oficinas de la cuadra] que necesitan [pan para sus juntas], y las encuentro en [el edificio de enfrente].',
        oye: [['oficinas'], ['juntas', 'pan'], ['edificio', 'enfrente']],
        siAcierta: { dice: 'Así sí sé a qué puerta tocar mañana temprano.',
                     explica: 'Dijiste a quién, qué necesita y dónde está: con eso ya se sale a buscarlo.' } },

      /* 10 — Tu negocio. No hay respuesta mala: lo que eliges se guarda en tu
         emprendimiento, y la misión pide lo demás renglón por renglón. */
      { type: 'elige', aplica: true,
        q: '¿A quién le vas a vender primero?',
        sub: 'Piensa en lo tuyo: {productoCorto}. Aquí no hay respuesta mala.',
        opts: [
          { t: 'A quien ya paga por algo parecido',      eco: 'Buena señal: puede y quiere pagar. Anota cuánto paga hoy.' },
          { t: 'A un grupo que se junta en un lugar',    eco: 'Así sabes dónde buscar. La misión te pide nombrar ese lugar.' },
          { t: 'A quien siente la necesidad más urgente', eco: 'La urgencia es una necesidad concreta. Ahora ponle nombre a ese grupo.' },
          { t: 'Todavía no lo sé',                        eco: 'Se vale. La misión de hoy es para encontrarlo.', guarda: false }
        ],
        guarda: 'Mi primer cliente',
        siAcierta: { titulo: 'Anotado' } }
    ],

    mission: {
      id: 'm1-04', title: 'Tu cliente ideal', dossier: 'cliente',
      brief: 'Define por escrito a quién le vas a vender primero. Esta decisión ordena todo lo que sigue.',
      fields: [
        { key: 'grupo', label: 'Grupo específico', type: 'text', ph: 'Dueños de perros grandes en mi ciudad' },
        { key: 'necesidad', label: 'Su necesidad concreta', type: 'text', ph: 'Placas de identificación que no se borren' },
        { key: 'donde', label: '¿Dónde se juntan? (lugar real, grupo, evento)', type: 'text', ph: 'Grupo de FB “Perros CDMX”, parque canino los domingos' },
        { key: 'pago', label: '¿Cuánto pagan hoy por algo parecido?', type: 'text', ph: 'Entre $80 y $200 por placa' }
      ],
      rubric: [
        { id: 'a', label: 'El grupo es específico, no “todos”', check: 'audience' },
        { id: 'b', label: 'La necesidad está clara', check: 'problem' },
        { id: 'c', label: 'Nombraste un lugar real donde encontrarlos', check: 'filled' },
        { id: 'd', label: 'Sabes cuánto pagan hoy', check: 'number' }
      ],
      reward: { xp: 45, coins: 30 }
    }
  }]);
})(window);


/* ==========================================================================
   SOLO PARA EL BANCO — los guiones de &auto=<nombre>

   ESTE BLOQUE SE QUITA cuando la lección entre en js/data/lessons-1.js: allá
   no puede haber nada más que datos (check-gratis.js ejecuta ese archivo con
   un `window` de mentira). Cómo se escribe un guion está al principio de
   lab/leccion.html.

       acierta   todo bien a la primera: «¡Perfecto!» y Mau compra
       falla     todo mal, también en el repaso: ni un logro, y la lección termina
       recupera  falla tres —entre ellos el «sim» de Mau— y los saca al regresar:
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

  /* Las fichas del «arma» y las palabras del «fill», por su texto exacto:
     «a todos» está dentro de otras, y un `texto` busca «que contenga». */
  function fichas(lista) {
    return lista.map(function (t) { return { toca: '.jg-arma__banco .jg-ficha[data-t="' + t + '"]' }; });
  }
  function palabras(lista) {
    return lista.map(function (t) { return { toca: '.token[data-val="' + t + '"]:not(.is-used)' }; });
  }

  /* El micrófono. Sin ventana no hay micrófono, y con uno de verdad el guion
     no se repetiría: se pone un `Dictado` que dice que este teléfono no sabe
     escuchar, y el «voz» nace con «Ya la dije en voz alta». El juego busca
     `Dictado` al pintar cada paso, así que basta con ponerlo antes de
     empezar. Lo de escuchar de verdad lo prueba lab/pruebas/voz.js. */
  var SIN_MICRO = { corre: function (w) {
    var real = w.Dictado;
    function no() { return false; }
    w.Dictado = {
      supported: no, disponible: no, activo: no, escuchar: no,
      motivo: function () { return 'sin-api'; },
      parar: function () {}, cancelar: function () {},
      util: real && real.util
    };
  } };

  /* «Desliza» no tiene botón en el pie: cada carta se manda a un lado con
     uno de sus dos botones, y al terminar la última llega el veredicto. La
     carta de encima sale barajada; el juego apunta cuál es en el mazo
     (`data-carta`, su lugar en `paso.cartas`), y el guion la busca en los
     datos del paso para saber a qué lado va. `bien` dice si se manda al lado
     que es o al otro. */
  function desliza(bien) {
    var una = { corre: function (w, d) {
      var l = w.Engine && w.Engine.lessonById('n1-04');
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

  var BETO = ['A las oficinas', 'que pagan', 'cada viernes'];
  var FRASE = ['dueños de perros grandes', 'placas que no se borren', 'las de metal se oxidan', 'grupos de adiestramiento canino'];
  /* «Voz» no falla: sin micrófono se dice en voz alta y se toca «Ya la dije».
     No regresa en el repaso. */
  var VOZ = [{ espera: '.jg-voz__ya' }, { toca: '.jg-voz__ya' }, 'veredicto', { ve: '#lesson-foot.is-ok' }, { pie: 'Continuar' }];

  /* Cada ejercicio, bien y mal, en el orden de la lección. */
  var BIEN = [
    junta(desliza(true), ['veredicto', { pie: 'Continuar' }]),
    junta([opcion('pastel para hoy')], comprueba('Continuar')),
    junta([opcion('Falso')], comprueba('Continuar')),
    junta(fichas(BETO), comprueba('Continuar')),
    junta([opcion('Dueños de mascotas')], comprueba('Continuar')),
    junta(palabras(FRASE), comprueba('Continuar')),
    junta([opcion('Ir diario a la base')], comprueba('Continuar', 'Ver consecuencias')),
    junta([opcion('Verdadero')], comprueba('Continuar')),
    VOZ,
    [{ toca: '.jg-elige__opt', texto: 'A un grupo que se junta' }, { pie: 'Listo' }, 'veredicto', { pie: 'Continuar' }]
  ];
  var MAL = [
    junta(desliza(false), ['veredicto', { pie: 'Entendido' }]),
    junta([opcion('Que es mujer')], comprueba('Entendido')),
    junta([opcion('Verdadero')], comprueba('Entendido')),
    junta(fichas(['A las oficinas', 'a todos']), comprueba('Entendido')),
    junta([opcion('cualquier decoración')], comprueba('Entendido')),
    /* «todos» en el primer hueco: lo que la lección quiere quitar. */
    junta(palabras(['todos', 'placas que no se borren', 'las de metal se oxidan', 'grupos de adiestramiento canino']), comprueba('Entendido')),
    junta([opcion('Pagar publicidad')], comprueba('Entendido', 'Ver consecuencias')),
    junta([opcion('Falso')], comprueba('Entendido')),
    VOZ,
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

    /* Todo bien a la primera: nada regresa, «¡Perfecto!» y Mau compra.

       De paso mira que al dar el veredicto el globo de Mau se queda con lo
       que decía y su reacción sale en el pie, y que la consigna del «elige»
       trae la ficha detrás de dos puntos, sea cual sea el negocio. */
    acierta: junta(
      [SIN_MICRO,
       { ve: '.lesson-intro__frase', texto: 'no le hablas a nadie' },
       { pie: 'Ver el encargo' }, { pie: 'Acepto el encargo' }],
      BIEN[0], BIEN[1],
      [opcion('Falso'), { pie: 'Comprobar' }, 'veredicto',
       { ve: '.lesson-cab .vj-dice', texto: 'cinco chats' },
       { ve: '.lesson-cab .vj-dice', texto: 'preguntar es gratis', falta: true },
       { ve: '.lesson-foot__cita', texto: 'preguntar es gratis' },
       { pie: 'Continuar' }],
      BIEN[3], BIEN[4], BIEN[5], BIEN[6], BIEN[7], BIEN[8],
      [{ ve: '.q-sub', texto: 'Piensa en lo tuyo: ' }],
      BIEN[9],
      ['final',
       { ve: '.finish .h1', texto: '¡Perfecto!' },
       { ve: '.finish', texto: '¡Mau ya te compró!' },
       { ve: '.finish', texto: 'Buscaste a tu cliente donde ya se junta.' },
       { ve: '.lesson-aviso--nuez', falta: true }]
    ),

    /* Todo mal, también cuando regresa. Cinco vidas y ocho que pueden
       fallar: a media lección se acaba la energía, se sigue, y el repaso ya
       no cobra. Ni el «voz» ni el «elige» regresan. Al final, Mau solo dice
       su frase de `otra`: no hay logro que celebrar. */
    falla: {
      siempre: [SIN_ENERGIA],
      pasos: junta(
        [SIN_MICRO, { pie: 'Ver el encargo' }, { pie: 'Acepto el encargo' }],
        MAL[0], MAL[1], MAL[2], MAL[3], MAL[4], MAL[5], MAL[6], MAL[7], MAL[8], MAL[9],
        [{ nota: 'el repaso: los ocho con nota regresan, en el orden en que se fallaron' },
         { ve: '.lesson-aviso--nuez' }],
        MAL[0], MAL[1], MAL[2], MAL[3], MAL[4], MAL[5], MAL[6], MAL[7],
        ['final',
         { ve: '.finish .h1', texto: '¡Encargo cumplido!' },
         { ve: '.finish', texto: 'sigues con lo de la comida' },
         { ve: '.finish', texto: 'Buscaste a tu cliente', falta: true }]
      )
    },

    /* Falla el 2, el caso y el «sim» de Mau, y los saca cuando regresan.
       Cinco de ocho a la primera; como el «sim» se recuperó, el cierre lo
       celebra igual. */
    recupera: {
      siempre: [SIN_ENERGIA],
      pasos: junta(
        [SIN_MICRO, { pie: 'Ver el encargo' }, { pie: 'Acepto el encargo' }],
        BIEN[0], MAL[1], BIEN[2], BIEN[3], MAL[4], BIEN[5], MAL[6], BIEN[7], BIEN[8], BIEN[9],
        [{ nota: 'el repaso: regresan el 2, el 5 y el 7' },
         { ve: '.lesson-aviso--nuez' }],
        BIEN[1], BIEN[4], BIEN[6],
        ['final',
         { ve: '.finish .h1', texto: '¡Encargo cumplido!' },
         { ve: '.finish', texto: '¡Mau ya te compró!' }]
      )
    }
  };
})(window);
