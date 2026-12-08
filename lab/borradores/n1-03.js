/* ==========================================================================
   BORRADOR — n1-03, Tu ventaja injusta, con Vale

   La tercera lección del nivel 1 convertida en juego, hecha sobre el molde
   de la piloto (lab/borradores/n1-06.js). No es de la app todavía: solo la
   carga el banco de pruebas, que la pone EN LUGAR de la n1-03 de hoy.

       http://localhost:4321/lab/leccion.html?leccion=n1-03
       http://localhost:4321/lab/leccion.html?leccion=n1-03&nuevo=1&negocio=plural
       http://localhost:4321/lab/leccion.html?leccion=n1-03&auto=acierta

   Es el objeto entero de la lección: lo que no cambia (id, nivel, xp, el
   concepto, el caso y la misión) copiado de js/data/lessons-1.js, y lo nuevo
   (`intro`, `cierre` y los ocho ejercicios). Plan:
   docs/plan-lecciones-juego.md, secciones 4 y 7.

   Vale es la lección entera: borda como le enseñó su abuela, presume sus
   ganas y calla lo que solo ella sabe hacer (plan, 7.6). Quien juega le
   ayuda a ver su ventaja, a nombrarla y a no tirarla.

   El recorrido, en una línea por ejercicio (lo que se aprende jugando):
     1  error    Vale   en su lista de ventajas se coló «le echo ganas»
     2  desliza  —      ¿ventaja injusta, o lo tiene cualquiera?
     3  arma     Vale   nombrar su ventaja: «me sale fácil… a otros les cuesta…» (sostiene el cierre)
     4  quiz     —      Diego: dos ventajas juntas son las más difíciles de copiar
     5  sim      Vale   ¿tienda de ropa importada, o usar lo que ya domina?
     6  quiz     —      el caso: la ventaja de Karla no era el producto, era el acceso
     7  tf       Vale   sus tres ventajas juntas pesan más que una
     8  elige    —      cuál es la tuya (sin respuesta mala)

   El editor del nivel (D2) quitó el verdadero o falso con que abría: «¿bordar
   así es ventaja?» era la misma pregunta que los dos pasos siguientes, y el
   intro ya la contestaba. Ahora abre con la lista de Vale.

   Se revisa con:
       node tools/check-lecciones.js --archivo lab/borradores/n1-03.js
       node tools/check-lecciones.js --muestra lab/borradores/n1-03.js
   ========================================================================== */

/* HEREDADO — n1-03
   Qué fue de cada texto de la lección de hoy que no es el concepto ni el caso
   (esos dos van enteros a «La idea completa»). Los pasos son los de abajo.

   Paso 1 de hoy (quiz de Diego, el maestro) → paso 4, con la regla de apilar en el `sub`
     explain «Las ventajas fuertes casi siempre son…»
                                               → paso 4, siAcierta.explica («saber de un grupo y
                                                 llegar a él») y las tres cartas de «ventaja» del
                                                 paso 2 (experiencia, máquina, contacto)
     why     «Un gusto no es una ventaja…»     → paso 4, igual
     why     «Conocimiento profundo de un grupo…»
                                               → paso 4, el why de la buena, sin «profundo» ni «+»
     why     «Casi todos tienen una. No te diferencia.»
                                               → paso 4, reescrito hablando de la opción, sin «te»
     why     «Ayuda, pero por sí solo no crea diferencia…»
                                               → paso 4, reescrito hablando de la opción
     La consigna larga («Diego es maestro de secundaria…») se parte: la
     pregunta va en `q` y el oficio de Diego en el `sub`.

   Paso 2 de hoy (multi de lo que cuenta como ventaja) → paso 2, las cartas de desliza
     explain «Las ganas no son ventaja: todos las tienen…»
                                               → paso 1, siFalla.explica, en la voz de Chispa («todos
                                                 las tenemos»); y paso 2, siFalla.explica
     Sus cinco opciones: el gremio, la impresora 3D, la tía de los restauranteros y
     «Quieres mucho tu proyecto» pasan a cartas, en tercera persona. «Eres muy
     trabajador» se quita: asumía el género de quien juega (plan, 4.6); su lugar
     lo toman «Tiene celular con internet» y «Sueña con tener su propio negocio».

   Paso 3 de hoy (sim de la máquina de coser) → paso 5, con Vale y su máquina
     explain «Primero monetiza la ventaja de la forma más directa…»
                                               → paso 5, siFalla.explica, de «nos», sin «monetiza»
                                                 (es palabra de manual); la idea va también en el `sub`
     why     «Tiraste tu ventaja a la basura…» → paso 5, reescrito hablando de la opción: se quita
                                                 «Tiraste», que regaña
     why     «Usas la habilidad que ya dominas…»
                                               → paso 5, el why de la buena, hablando de Vale
     why     «Usa tu habilidad, pero requiere…»
                                               → paso 5, reescrito sin «tu» ni «tienes», y con
                                                 «alumnos y anuncios» en lugar de «marketing»

   Paso 4 de hoy (write)
     write   «Nombra tu ventaja injusta»       → paso 3 (arma: Vale nombra la suya con la misma
                                                 plantilla, «me sale fácil… y a otros les cuesta…»)
                                                 y paso 8 (elige: cuál es la tuya, y se guarda). La
                                                 misión m1-03 pide justo después habilidades,
                                                 activos y acceso: no se le añade nada. Sus tres
                                                 pistas («¿Qué te piden de favor…?», «¿Qué sabes
                                                 hacer…?», «¿A qué grupo tienes acceso…?») se
                                                 quitan: son las tres opciones del paso 8 y los
                                                 tres renglones de la misión

   Lo heredado sin ejercicios (concepto, caso y misión) no asumía género:
   se copia tal cual.
*/
(function (w) {
  'use strict';

  w.addLessons([{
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
  }]);
})(window);


/* ==========================================================================
   SOLO PARA EL BANCO — los guiones de &auto=<nombre>

   ESTE BLOQUE SE QUITA cuando la lección entre en js/data/lessons-1.js: allá
   no puede haber nada más que datos (check-gratis.js ejecuta ese archivo con
   un `window` de mentira). Cómo se escribe un guion está al principio de
   lab/leccion.html.

       acierta   todo bien a la primera: «¡Perfecto!» y Vale ya nombró su ventaja
       falla     todo mal, también en el repaso: ni un logro, y la lección termina
       recupera  falla tres —entre ellos el «arma» de Vale— y los saca al regresar:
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

  /* Las fichas del «arma», por su texto exacto: un `texto` busca «que
     contenga», y «a otros» está dentro de «y a otros». */
  function fichas(lista) {
    return lista.map(function (t) { return { toca: '.jg-arma__banco .jg-ficha[data-t="' + t + '"]' }; });
  }

  /* «Desliza» no tiene botón en el pie: cada carta se manda a un lado con
     uno de sus dos botones, y al terminar la última llega el veredicto. La
     carta de encima sale barajada; el juego apunta cuál es en el mazo
     (`data-carta`, su lugar en `paso.cartas`), y el guion la busca en los
     datos del paso para saber a qué lado va. `bien` dice si se manda al lado
     que es o al otro. */
  function desliza(bien) {
    var una = { corre: function (w, d) {
      var l = w.Engine && w.Engine.lessonById('n1-03');
      var p = l && l.steps && l.steps[1];   /* el paso 2 */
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

  var VALE = ['Me sale fácil', 'bordar a mano', 'y a otros', 'les cuesta', 'semanas'];

  /* Cada ejercicio, bien y mal, en el orden de la lección. */
  var BIEN = [
    junta([frase('muchísimas ganas')], comprueba('Continuar')),
    junta(desliza(true), ['veredicto', { pie: 'Continuar' }]),
    junta(fichas(VALE), comprueba('Continuar')),
    junta([opcion('400 familias')], comprueba('Continuar')),
    junta([opcion('Arreglos y bordados')], comprueba('Continuar', 'Ver consecuencias')),
    junta([opcion('200 clientes')], comprueba('Continuar')),
    junta([opcion('Verdadero')], comprueba('Continuar')),
    [{ toca: '.jg-elige__opt', texto: 'Algo que sé hacer' }, { pie: 'Listo' }, 'veredicto', { pie: 'Continuar' }]
  ];
  var MAL = [
    junta([frase('máquina de bordar')], comprueba('Entendido')),
    junta(desliza(false), ['veredicto', { pie: 'Entendido' }]),
    junta(fichas(['Me sale fácil', 'echarle ganas']), comprueba('Entendido')),
    junta([opcion('laptop')], comprueba('Entendido')),
    junta([opcion('ropa importada')], comprueba('Entendido', 'Ver consecuencias')),
    junta([opcion('ganas de vender')], comprueba('Entendido')),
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

    /* Todo bien a la primera: nada regresa, «¡Perfecto!» y Vale ya nombró su
       ventaja.

       De paso mira que al dar el veredicto el globo de Vale se queda con lo
       que decía y su reacción sale una sola vez, en el pie; y que la consigna
       del «elige» trae la ficha detrás de dos puntos. */
    acierta: junta(
      [{ ve: '.lesson-intro__frase', texto: 'a ti te sale fácil' },
       { pie: 'Ver el encargo' }, { pie: 'Acepto el encargo' }],
      [frase('muchísimas ganas'), { pie: 'Comprobar' }, 'veredicto',
       { ve: '.lesson-cab .vj-dice', texto: 'Mi abuela me dijo que apuntara' },
       { ve: '.lesson-cab .vj-dice', texto: 'Ups, es cierto', falta: true },
       { ve: '.lesson-foot__cita', texto: 'ganas le echa todo el mundo' },
       { pie: 'Continuar' }],
      BIEN[1], BIEN[2], BIEN[3], BIEN[4], BIEN[5], BIEN[6],
      [{ ve: '.q-sub', texto: 'Piensa en lo tuyo: ' }],
      BIEN[7],
      ['final',
       { ve: '.finish .h1', texto: '¡Perfecto!' },
       { ve: '.finish', texto: '¡Vale ya nombró su ventaja!' },
       { ve: '.finish', texto: 'Nombraste la ventaja que Vale tenía escondida.' },
       { ve: '.lesson-aviso--nuez', falta: true }]
    ),

    /* Todo mal, también cuando regresa. Cinco vidas y siete que pueden
       fallar: a media lección se acaba la energía, se sigue, y el repaso ya
       no cobra. El «elige» no regresa. Al final, Vale solo dice su frase de
       `otra`: no hay logro que celebrar. */
    falla: {
      siempre: [SIN_ENERGIA],
      pasos: junta(
        [{ pie: 'Ver el encargo' }, { pie: 'Acepto el encargo' }],
        MAL[0], MAL[1], MAL[2], MAL[3], MAL[4], MAL[5], MAL[6], MAL[7],
        [{ nota: 'el repaso: los siete con nota regresan, en el orden en que se fallaron' },
         { ve: '.lesson-aviso--nuez' }],
        MAL[0], MAL[1], MAL[2], MAL[3], MAL[4], MAL[5], MAL[6],
        ['final',
         { ve: '.finish .h1', texto: '¡Encargo cumplido!' },
         { ve: '.finish', texto: 'A mí también me costó nombrarla' },
         { ve: '.finish', texto: 'Nombraste la ventaja', falta: true }]
      )
    },

    /* Falla el 1 (la lista de Vale), el «arma» y el caso, y los saca cuando
       regresan. Cuatro de siete a la primera; como el «arma» se recuperó, el
       cierre la celebra igual. */
    recupera: {
      siempre: [SIN_ENERGIA],
      pasos: junta(
        [{ pie: 'Ver el encargo' }, { pie: 'Acepto el encargo' }],
        MAL[0], BIEN[1], MAL[2], BIEN[3], BIEN[4], MAL[5], BIEN[6], BIEN[7],
        [{ nota: 'el repaso: regresan el 1, el 3 y el 6' },
         { ve: '.lesson-aviso--nuez' }],
        BIEN[0], BIEN[2], BIEN[5],
        ['final',
         { ve: '.finish .h1', texto: '¡Encargo cumplido!' },
         { ve: '.finish', texto: '¡Vale ya nombró su ventaja!' }]
      )
    }
  };
})(window);
