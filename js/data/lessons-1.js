/* ==========================================================================
   NIVEL 1 — DESCUBRE · Encuentras problemas y oportunidades reales

   Las siete lecciones están convertidas en juego: traen `intro`, `cierre` y
   ejercicios con el elenco de vecinos (docs/plan-lecciones-juego.md,
   secciones 4 y 7). Aquí solo hay datos: check-gratis.js ejecuta este
   archivo con un `window` de mentira, así que nada de llamar a Elenco ni a
   ningún otro nombre global. Si se cambia una, se juega en el banco de
   pruebas, lab/leccion.html, antes de publicarla.
   ========================================================================== */
window.addLessons([

/* ------------------------------------------------------------------ 1.1 */
{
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
},

/* ------------------------------------------------------------------ 1.2 */
{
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
},

/* ------------------------------------------------------------------ 1.3 */
{
  /* — Lo que no cambia: lo leen la ruta, el mapa y la misión — */
  id: 'n1-03', level: 1, icon: '🃏', title: 'Tu ventaja injusta', xp: 20, min: 5,
  concept: {
    tag: 'Concepto', title: 'Empieza por lo que ya tienes',
    body: [
      'No compitas donde todos son iguales. Tu **ventaja injusta** es aquello que a ti te sale barato o fácil y a otros les cuesta caro o difícil.',
      'Puede ser una habilidad, una máquina, un contacto, conocer a fondo un gremio, tener tiempo libre, hablar otro idioma o simplemente vivir en el lugar correcto.'
    ],
    keys: [
      'Ventaja injusta = lo que a ti te cuesta poco y a otros mucho.',
      'Se apila: habilidad + acceso + reputación es casi imposible de copiar.',
      'Si no la nombras, la desperdicias.'
    ]
  },
  cas: {
    emoji: '🧰', title: 'La ferretería del papá',
    text: 'Karla quería vender productos de limpieza. Su papá tiene una ferretería con 200 clientes fijos que van cada semana. Ella no necesitaba conseguir clientes: ya estaban ahí. Su ventaja injusta no era el producto, era el acceso.'
  },

  /* — Lo nuevo — */
  /* La frase de Chispa es la regla con la que se contestan los dos primeros
     ejercicios: «fácil para ti, difícil para otros». */
  intro: { frase: 'Tu ventaja injusta es lo que a ti te sale fácil y a otros les cuesta.', con: 'vale' },

  /* El cierre lo sostiene el paso 3 (índice 2): el «arma» en el que Vale
     nombra su ventaja. Si se acertó, a la primera o en el repaso, ella ya
     la puso en su anuncio; si no, solo dice su frase de `otra`, sin logro. */
  cierre: { quien: 'vale', si: 2,
            titulo: '¡Vale ya nombró su ventaja!',
            dice: 'Ya lo puse en mi anuncio: bordado como me enseñó mi abuela.',
            logro: 'Nombraste la ventaja que Vale tenía escondida.',
            otra: 'A mí también me costó nombrarla. Mañana lo intentamos otra vez.' },

  steps: [
    /* 1 — Entrar. El tropiezo de siempre: confundir las ganas con una ventaja.
       Se contesta con la frase de Chispa: las ganas no les cuestan a otros.
       Las otras tres frases son las ventajas que el paso 7 vuelve a juntar. */
    { type: 'error', q: '¿Qué frase de la lista de Vale no es una ventaja?', clave: 0,
      quien: 'vale',
      dice: 'Mi abuela me dijo que apuntara mis ventajas. ¡Me salieron cuatro!',
      emoji: '📝',
      frases: [
        { t: 'Bordo a mano, como me enseñó mi abuela 🌺' },
        { t: 'Le echo muchísimas ganas a todo 💪', mal: true },
        { t: 'Tengo mi propia máquina de bordar 🧵' },
        { t: 'Conozco las tiendas de ropa del centro 🛍️' }
      ],
      siAcierta: { dice: 'Ups, es cierto: ganas le echa todo el mundo. Ya la borré.',
                   explica: 'Ganas tiene cualquiera. Lo demás de su lista a otros sí les cuesta.' },
      siFalla:   { dice: 'Ay, esa era la que más me gustaba de mi lista.',
                   explica: 'Era «Le echo muchísimas ganas»: las ganas no son ventaja, todos las tenemos. Experiencia, máquinas y contactos, sí.' } },

    /* 2 — La primera idea, a ritmo. El `sub` es la regla, y sirve para las seis
       cartas: las tres de «ventaja» no las tiene cualquiera (experiencia, una
       máquina pagada, un contacto); las otras tres, casi todo mundo sí. */
    { type: 'desliza', q: '¿Ventaja injusta, o lo tiene cualquiera?', clave: 0,
      sub: 'Si casi cualquiera lo tiene, no es ventaja. Si a otros les cuesta, sí.',
      lados: [{ id: 'cualquiera', t: 'Lo tiene cualquiera' }, { id: 'ventaja', t: 'Ventaja injusta' }],
      cartas: [
        { emoji: '🧰', t: 'Seis años en el gremio al que vende', va: 'ventaja',
          why: 'Seis años no se consiguen de un día para otro' },
        { emoji: '❤️', t: 'Quiere mucho su proyecto', va: 'cualquiera',
          why: 'Querer su proyecto lo hace cualquiera' },
        { emoji: '🖨️', t: 'Una impresora 3D que ya pagó', va: 'ventaja',
          why: 'A otros les costaría miles de pesos' },
        { emoji: '📱', t: 'Tiene celular con internet', va: 'cualquiera',
          why: 'Casi todo mundo trae uno' },
        { emoji: '🤝', t: 'Su tía dirige la asociación de restauranteros', va: 'ventaja',
          why: 'Ese contacto a otros les tomaría años' },
        { emoji: '💭', t: 'Sueña con tener su propio negocio', va: 'cualquiera',
          why: 'Soñarlo no le cuesta a nadie' }
      ],
      segundos: 40,
      siSobra:   'Le ganaste al reloj: ya ves dónde está la ventaja.',
      siAcierta: { explica: 'Le atinaste: experiencia, una máquina pagada y un contacto a otros les cuestan. Lo demás lo tiene cualquiera.' },
      siFalla:   { explica: 'Querer el proyecto, soñar o tener celular lo tiene cualquiera. Experiencia, máquinas y contactos cuestan: ahí buscamos.' } },

    /* 3 — El corazón de la lección: nombrarla. Es la plantilla del ejercicio de
       escribir de hoy («me resulta fácil… a la mayoría le cuesta…») y la misma
       forma de la frase de Chispa. El globo trae lo que hace falta; las trampas
       son el tropiezo («echarle ganas») y lo contrario de una ventaja. */
    { type: 'arma', q: 'Ayuda a Vale a nombrar su ventaja', clave: 2,
      quien: 'vale',
      dice: 'A otros, bordar a mano les cuesta semanas. Y yo ni lo menciono en mi anuncio.',
      fichas: ['Me sale fácil', 'bordar a mano', 'y a otros', 'les cuesta', 'semanas'],
      trampas: ['echarle ganas', 'como a todos'],
      siAcierta: { dice: '¡No manches! Así sí suena a algo mío.',
                   explica: 'Le pusiste nombre: lo que a ella le sale fácil y a otros les cuesta. Nombrada, ya no se desperdicia.' },
      siFalla:   { dice: 'Uy, a mí tampoco me salía. Nunca lo había dicho.',
                   explica: 'Era «Me sale fácil bordar a mano y a otros les cuesta semanas». Si no la nombramos, la desperdiciamos.' } },

    /* 4 — La segunda idea: se apila. El `sub` la dice sin palabras de manual. */
    { type: 'quiz', q: '¿Qué ventaja de Diego es la más difícil de copiar?', clave: 1,
      sub: 'Es maestro de secundaria. Dos ventajas juntas cuestan mucho más de copiar.',
      opts: [
        { t: 'Le gusta mucho el café', ok: false,
          why: 'Un gusto no es una ventaja: a millones les gusta el café.' },
        { t: 'Entiende cómo aprenden los adolescentes y conoce a 400 familias', ok: true,
          why: 'Saber de un grupo y llegar a él: dos ventajas juntas, difíciles de copiar.' },
        { t: 'Tiene una laptop', ok: false,
          why: 'Casi todo mundo tiene una: ahí no hay ventaja.' },
        { t: 'Tiene tiempo libre en verano', ok: false,
          why: 'Ayuda, pero todos los maestros lo tienen: por sí solo no marca diferencia.' }
      ],
      siAcierta: { explica: 'Elegiste dos ventajas apiladas: saber de un grupo y llegar a él. Juntas, casi nadie las copia.' },
      siFalla:   { explica: 'Era la de los adolescentes y las 400 familias: saber de un grupo y llegar a él. Busquemos así las nuestras, apiladas.' } },

    /* 5 — No desperdiciarla: primero, lo más directo. El `sub` dice cómo se elige. */
    { type: 'sim', q: '¿Qué camino le conviene a Vale primero?', clave: 2,
      sub: 'Lo más directo: usar lo que ya domina, con quien ya lo necesita.',
      quien: 'vale',
      dice: 'Tengo mi máquina y bordo desde niña. Ando pensando en vender ropa importada.',
      opts: [
        { t: 'Abrir una tienda de ropa importada', ok: false,
          effects: { dinero: -3, ventaja: -2, clientes: 0 },
          why: 'Así se tira la ventaja a la basura: se compite por precio contra importadores.' },
        { t: 'Arreglos y bordados exprés para las tiendas de ropa de su zona', ok: true,
          effects: { dinero: 1, ventaja: 3, clientes: 2 },
          why: 'Usa la habilidad que ya domina y le vende a quien ya tiene el problema.' },
        { t: 'Un curso en línea de bordado para principiantes', ok: false,
          effects: { dinero: -1, ventaja: 1, clientes: 0 },
          why: 'Usa la habilidad, pero necesita alumnos y anuncios que todavía no tiene.' }
      ],
      siAcierta: { dice: 'Literal ya fui a una tienda del centro y me encargó tres arreglos.',
                   explica: 'Elegiste lo más directo: Vale borda para tiendas que ya necesitan arreglos. Lo demás puede esperar.' },
      siFalla:   { dice: 'A mí también me brillaban los ojos con la tienda.',
                   explica: 'Primero sacamos provecho de la ventaja de la forma más directa: lo que Vale ya domina, para quien ya lo necesita. Lo demás viene después.' } },

    /* 6 — El caso: la ventaja no era el producto, era el acceso. El `sub` pone la escena. */
    { type: 'quiz', q: '¿Cuál era la ventaja injusta de Karla?', caso: true,
      sub: 'Quería vender productos de limpieza. Su papá tiene una ferretería con 200 clientes fijos.',
      opts: [
        { t: 'Los productos de limpieza', ok: false,
          why: 'Esos productos los vende cualquiera: ahí no hay ventaja.' },
        { t: 'Los 200 clientes que ya van cada semana', ok: true,
          why: 'No tenía que salir a buscar clientes: ya estaban ahí.' },
        { t: 'Sus ganas de vender', ok: false,
          why: 'Ganas tiene cualquiera: no le cuestan a nadie.' }
      ],
      siAcierta: { explica: 'Viste que su ventaja no era el producto: era el acceso a 200 clientes que ya estaban ahí.' },
      siFalla:   { explica: 'Era el acceso: 200 clientes que ya van cada semana. A veces la ventaja no está en el producto: miremos a quién ya llegamos.' } },

    /* 7 — Cerrar el círculo con Vale: sus tres ventajas de la lista, juntas. */
    { type: 'tf', q: '¿Verdadero o falso?', clave: 1,
      quien: 'vale',
      dice: 'Bordo como mi abuela, tengo mi máquina y conozco las tiendas del centro.',
      statement: 'Juntas, esas tres cosas son más difíciles de copiar que una sola.',
      ok: true,
      siAcierta: { dice: 'O sea que tengo tres, y juntas pesan más. ¡Ya me la creí!',
                   explica: 'Viste cómo se apilan: habilidad, máquina y acceso juntos son casi imposibles de copiar.' },
      siFalla:   { dice: 'Yo también las contaba por separado.',
                   explica: 'Era verdadero: las ventajas se apilan. Copiar una cuesta; copiar tres juntas cuesta muchísimo más. Sumemos las nuestras.' } },

    /* 8 — Tu negocio. No hay respuesta mala: lo que eliges se guarda en tu emprendimiento.
       Las tres primeras son las tres columnas de la misión m1-03. */
    { type: 'elige', aplica: true,
      q: '¿Cuál es tu ventaja injusta?',
      sub: 'Piensa en lo tuyo: {productoCorto}. Aquí no hay respuesta mala.',
      opts: [
        { t: 'Algo que sé hacer y a otros les cuesta', eco: 'Habilidad. Ahora nómbrala: ¿qué sabes hacer, y desde cuándo?' },
        { t: 'Una herramienta o máquina que ya tengo',  eco: 'Herramienta. Anótala en la misión: es capital que ya tienes.' },
        { t: 'Gente o grupos a los que ya llego',       eco: 'Acceso. Como Karla: clientes que no hay que salir a buscar.' },
        { t: 'Todavía no lo sé',                        eco: 'Se vale. La misión de hoy es para encontrarla.', guarda: false }
      ],
      guarda: 'Mi ventaja injusta',
      siAcierta: { titulo: 'Anotado' } }
  ],

  mission: {
    id: 'm1-03', title: 'Inventario de ventajas', dossier: null,
    brief: 'Haz la lista honesta de lo que ya tienes. Es tu capital inicial y casi nadie lo escribe.',
    fields: [
      { key: 'habilidades', label: 'Habilidades que dominas', type: 'text', ph: 'Modelado 3D, soldadura, redacción…' },
      { key: 'activos', label: 'Herramientas, máquinas o espacio que ya tienes', type: 'text', ph: 'Impresora 3D, camioneta, bodega chica' },
      { key: 'acceso', label: 'Grupos o personas a los que tienes acceso', type: 'text', ph: 'Grupo de 300 makers, clientes de la ferretería de mi papá' }
    ],
    rubric: [
      { id: 'a', label: 'Llenaste las tres categorías', check: 'filled' },
      { id: 'b', label: 'Son cosas concretas, no cualidades genéricas', check: 'concrete' }
    ],
    reward: { xp: 30, coins: 20 }
  }
},

/* ------------------------------------------------------------------ 1.4 */
{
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
},

/* ------------------------------------------------------------------ 1.5 */
{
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
},

/* ------------------------------------------------------------------ 1.6 */
{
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
},

/* ------------------------------------------------------------------ 1.7 */
{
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
}

]);
