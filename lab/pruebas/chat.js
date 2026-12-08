/* ==========================================================================
   LECCIÓN DE PRUEBA — «chat» (el chat con el cliente)

   No es de la app: lleva `level: 0`, la ruta no la ve y solo la carga el
   banco de pruebas.

       http://localhost:4321/lab/leccion.html?juego=chat
       http://localhost:4321/lab/leccion.html?juego=chat&auto=falla

   Trae el juego dos veces, con un ejercicio de los de siempre en medio:

     1. El chat del plan (4.4), n1-02 con Mau: averiguar qué le duele. Dos
        nodos a los que se llega por dos caminos, y dos formas de perder que
        no se parecen, cada una con su `fin`. Una de ellas trae además su
        propio sello.
     2. El chat de la maqueta (el teléfono 6), con Mau: venderle el pastel.
        Tres opciones en un nodo, cuatro formas de perder, un `fin` también
        en la salida que gana (manda sobre `siAcierta`, con su sello de venta
        y la cara de dinero), aclaración propia y el aviso de «difícil».

   Entre los dos hay once pláticas posibles, de `inicio` a su final. Los
   guiones de abajo las recorren todas: cada una está apuntada en el guion
   que la juega (R1…R5 el primer chat, S1…S6 el segundo).

   Se revisa con:
       node tools/check-lecciones.js --archivo lab/pruebas/chat.js
       node tools/check-lecciones.js --muestra lab/pruebas/chat.js   (las once pláticas, enteras)
   ========================================================================== */
(function (w) {
  'use strict';

  w.addLessons([{
    id: 'prueba-chat', level: 0, icon: '💬', title: 'Prueba: el chat con el cliente', xp: 20, min: 3,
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
      text: 'Un negocio de impresión 3D vendía figuras decorativas: pocas ventas. Un día un cliente pidió una pieza para reparar su lavadora porque la refacción original ya no se fabricaba. En dos meses, las piezas de repuesto eran el 70% de sus ingresos.'
    },
    intro: { frase: 'Antes de contar la idea, pregunta qué le duele y cuánto le cuesta.', con: 'mau' },
    steps: [
      /* 1 — el chat del plan (4.4): cinco pláticas, dos formas de perder */
      { type: 'chat', q: 'Averigua qué le duele a Mau', clave: 1,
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
            { yo: 'Oye, ¿y hoy qué haces cuando te quedas sin comer?',
              el: 'me compro unas papas en la tienda y ya', va: 'apano' }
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

      /* 2 — uno de los de siempre, en medio */
      { type: 'tf', q: '¿Verdadero o falso?', clave: 0,
        statement: 'Si alguien dice «suena bien», ya tienes un cliente.',
        ok: false,
        siAcierta: { explica: 'Lo viste: «suena bien» sale gratis; un cliente paga.' },
        siFalla:   { explica: 'Era falso: «suena bien» sale gratis. Contemos solo lo que cuesta dinero o compromiso.' } },

      /* 3 — el chat de la maqueta: seis pláticas, cuatro formas de perder */
      { type: 'chat', q: 'Véndele el pastel a Mau', clave: 2, dificil: true,
        sub: 'Te escribe por WhatsApp. Elige qué contestarle.',
        quien: 'mau',
        abre: 'q onda, info? cuanto el pastel de chocolate',
        nodos: {
          inicio: [
            { yo: '$350',
              el: 'uy ta caro jaja, nomas andaba viendo', va: 'caro' },
            { yo: '¡Hola, Mau! Depende: ¿para cuántas personas y para cuándo lo ocupas?',
              el: 'para 12. es el cumple de mi hermana el sabado', va: 'oferta' },
            { yo: 'Precio por inbox 📩',
              el: 'pues… ya estoy en inbox jaja', va: 'pierde',
              fin: { explica: 'Escondimos el precio en el mismo chat donde lo pidió: se cansó antes de empezar.',
                     dice: 'q onda, todavia sigue disponible? 👀' } }
          ],
          caro: [
            { yo: '¿Para cuántas personas y para cuándo? Así te digo cuál te conviene.',
              el: 'para 12. es el cumple de mi hermana el sabado', va: 'oferta' },
            { yo: 'Te lo dejo en $300',
              el: 'mmm deja lo pienso y ahorita te aviso 👀', va: 'pierde',
              fin: { explica: 'Bajamos el precio sin saber para qué lo quería, y aun así se fue a pensarlo.' } }
          ],
          oferta: [
            { yo: 'Para 12 te queda el mediano: $350 con letrero. ¿Te lo aparto con $100 para el sábado?',
              el: 'va va, ya te transferi los 100, te mando captura', va: 'gana',
              fin: { explica: 'Preguntaste primero, le recomendaste uno y lo apartaste con anticipo y fecha.',
                     sello: 'Venta cerrada · anticipo de $100' } },
            { yo: '$350. ¿Te mando el catálogo?',
              el: 'si mandalo, ahorita lo veo', va: 'pierde',
              fin: { explica: 'Le mandamos el catálogo en vez de recomendarle uno: se quedó viendo y no apartó.' } }
          ]
        },
        siAcierta: { explica: 'Preguntaste para qué lo quería y cerraste con anticipo. Así no se hace humo.',
                     dice: 'oye y tambien haces cupcakes? info? 👀', chispa: 'dinero' },
        siFalla:   { sello: 'Visto · Mau dejó de contestar',
                     explica: 'Sin preguntar para qué lo quiere ni apartar con anticipo, la venta se nos fue.' } }
    ],
    mission: { id: 'mp-chat', title: 'Caza 5 problemas', dossier: null, brief: 'Pregunta a cinco personas qué les duele y cuánto les cuesta.',
               fields: [], rubric: [], reward: { xp: 30, coins: 15 } }
  }]);

  /* ------------------------------------------------------------------
     LOS GUIONES — lo que el banco juega solo con &auto=<nombre>
     ------------------------------------------------------------------ */

  /* Lo que se toca, por un pedazo de su texto (las opciones salen barajadas). */
  var IDEA = 'Tengo una idea', QUE = 'qué haces cuando te pasa eso', COMPRAS = 'me comprarías',
      HOY = 'hoy qué haces', CUANTO = 'cuánto se te va', LUEGO = 'luego platicamos';
  var PRECIO = '$350', DEPENDE = 'Depende', INBOX = 'Precio por inbox', PREGUNTA = 'Así te digo',
      REBAJA = 'Te lo dejo en $300', APARTA = 'Te lo aparto', CATALOGO = 'catálogo';

  var SELLO_VISTO = 'Visto · Mau dejó de contestar';

  function dile(texto) { return { toca: '.jg-chat__op', texto: texto }; }
  /** Una plática entera: lo que se contesta, turno por turno, y el veredicto. */
  function platica() {
    return Array.prototype.slice.call(arguments).map(dile).concat(['veredicto']);
  }
  function junta() {
    return Array.prototype.concat.apply([], arguments);
  }
  /** Lo que dice el pie al terminar una plática que se pierde: su sello y su explicación. */
  function pierde(sello, explica) {
    return [{ ve: '#lesson-foot.is-ko' },
            { ve: '.jg-chat__sello--visto .jg-chat__palomitas', texto: '✓✓' },
            { ve: '.jg-chat__sello--visto', texto: sello },
            { ve: '.jg-chat__globito', falta: true },
            { ve: '.lesson-foot__p', texto: explica },
            { ve: '.jg-chat__op', falta: true }];                       // terminada, ya no se contesta
  }
  function gana(sello, explica) {
    return [{ ve: '#lesson-foot.is-ok' },
            { ve: '.jg-chat__sello--gana .jg-chat__globito' },
            { ve: '.jg-chat__sello--gana', texto: sello },
            { ve: '.jg-chat__palomitas', falta: true },
            { ve: '.lesson-foot__p', texto: explica },
            { ve: '.jg-chat__op', falta: true }];
  }
  function tf(cual, sigue) {
    return [{ toca: '.opt', texto: cual }, { pie: 'Comprobar' }, 'veredicto', { pie: sigue }];
  }
  function quieto(w) {
    return !!(w.matchMedia && w.matchMedia('(prefers-reduced-motion: reduce)').matches);
  }
  function vidas(n) {
    return { corre: function (w) {
      if (w.Store.state.hearts !== n) return 'quedaban ' + w.Store.state.hearts + ' vidas y tenían que ser ' + n;
    } };
  }

  w.PRUEBA = {

    /* Todo bien: R1 y S1. «¡Perfecto!» y nada regresa. */
    acierta: junta(
      [{ pie: 'Ver el encargo' }, { pie: 'Acepto el encargo' },
       { ve: '.jg-chat[class~="sin-iconos"]' },
       { ve: '.jg-chat__hilo[role="log"]' },
       { ve: '.jg-msj--el', cuantos: 1, texto: 'me quede sin comer' },   // abre ya está escrito
       { ve: '.jg-chat__op', cuantos: 2 },
       { ve: '#lesson-foot', falta: true },                             // sin botón: no hay pie mientras se juega
       { ve: '.jg-chat__nombre', texto: 'Mau' },
       { ve: '.jg-chat__cab .pj-avatar svg' },
       { nota: 'R1: preguntar qué hace → cuánto le cuesta' },
       dile(QUE),
       { ve: '.jg-msj--yo', texto: 'qué haces' },
       /* Mientras contesta no hay nada que elegir, y antes se pone a
          escribir. Con «reducir movimiento», ni lo uno ni lo otro: contesta
          en el acto. Así este guion vale en las dos. */
       { corre: function (w, d) {
         var n = d.querySelectorAll('.jg-chat__op').length;
         if (!quieto(w) && n) return 'mientras Mau contesta ya había ' + n + ' respuestas para elegir';
         if (quieto(w) && n !== 2) return 'con «reducir movimiento» las respuestas tenían que salir en el acto';
       } },
       { si: '.jg-chat__escribe', aguanta: 1500,
         haz: [{ ve: '.jg-chat__estado', texto: 'escribiendo' }],
         sino: [{ corre: function (w) { if (!quieto(w)) return 'Mau no se puso a escribir'; } }] },
       dile(CUANTO), 'veredicto'],
      gana('PROBLEMA CON NÚMERO', 'Ya tienes un problema con número'),
      [{ ve: '.lesson-foot__t', texto: '¡Lo cazaste!' },               // el título del paso, no el del juego
       { ve: '.lesson-foot__cita', texto: 'vendes comida' },
       { ve: '.lesson-foot__msg:focus' },                                // sin botón, el foco va al veredicto
       { ve: '.jg-msj', cuantos: 5 },
       { pie: 'Continuar' }],
      tf('Falso', 'Continuar'),
      [{ ve: '.lesson-aviso--dificil' },
       { ve: '.q-sub', texto: 'Te escribe por WhatsApp' },
       { ve: '.jg-chat__op', cuantos: 3 },
       { nota: 'S1: depende → apartar' }],
      platica(DEPENDE, APARTA),
      gana('Venta cerrada · anticipo de $100', 'lo apartaste con anticipo y fecha'),   // el `fin` manda sobre siAcierta
      [{ ve: '.vj-fig__chispa .mascot.is-money' },                         // chispa: 'dinero' en siAcierta
       { ve: '.lesson-foot__cita', texto: 'cupcakes' },
       { pie: 'Continuar' },
       'final', { ve: '.finish .h1', texto: '¡Perfecto!' }, vidas(5)]
    ),

    /* Todo mal, también cuando regresa: R2 y S6, y en el repaso R4 y S5.
       Tres vidas menos y ni una más. */
    falla: junta(
      [{ pie: 'Ver el encargo' }, { pie: 'Acepto el encargo' }, { nota: 'R2: contar la idea → pedir la compra' }],
      platica(IDEA, COMPRAS),
      pierde(SELLO_VISTO, 'Le contamos la idea antes de oír su problema'),
      [{ ve: '.lesson-foot__cita', texto: 'todavia andas con lo de la comida' },   // fin.dice manda sobre siFalla.dice
       { ve: '.lesson-foot__t', texto: 'Nos quedamos sin el dato' },
       { ve: '.jg-chat__estado', texto: 'últ. vez' },
       { ve: '.lesson-foot__msg:focus' },
       { pie: 'Entendido' }],
      tf('Verdadero', 'Entendido'),
      [{ nota: 'S6: precio por inbox' }],
      platica(INBOX),
      pierde(SELLO_VISTO, 'Escondimos el precio'),
      [{ ve: '.lesson-foot__cita', texto: 'todavia sigue disponible' },
       { ve: '.lesson-foot__t', texto: 'Nos agarró en curva' },        // sin título propio: rotan los de Chispa
       { pie: 'Entendido' },
       vidas(2),
       { nota: 'el repaso: los tres regresan, en el orden en que se fallaron' },
       { ve: '.lesson-aviso--nuez' },
       { ve: '.q-title', texto: 'qué le duele a Mau' },
       { ve: '.jg-msj', cuantos: 1 },                                    // la plática empieza de cero
       { nota: 'R4: contar la idea → preguntar qué hace → soltar la plática' }],
      platica(IDEA, HOY, LUEGO),
      pierde('la plática se quedó ahí', 'Nos faltó el número'),
      [{ ve: '.lesson-foot__cita', texto: 'sigues por ahi' },          // sin fin.dice: el de siFalla
       { pie: 'Entendido' }],
      tf('Verdadero', 'Entendido'),
      [{ ve: '.lesson-aviso--nuez' }, { ve: '.lesson-aviso--dificil' }, { nota: 'S5: dar el precio → rebajarlo' }],
      platica(PRECIO, REBAJA),
      pierde(SELLO_VISTO, 'Bajamos el precio sin saber para qué lo quería'),
      [{ ve: '.lesson-foot__t', texto: 'Va de nuez', falta: true },   // ya no hay otra vuelta
       { pie: 'Entendido' },
       'final', { ve: '.finish .h1', texto: '¡Encargo cumplido!' }, vidas(2)]
    ),

    /* Las pláticas largas: R5 y S4 se pierden, y en el repaso R3 y S3 se ganan. */
    recupera: junta(
      [{ pie: 'Ver el encargo' }, { pie: 'Acepto el encargo' }, { nota: 'R5: preguntar qué hace → soltar la plática' }],
      platica(QUE, LUEGO),
      pierde('la plática se quedó ahí', 'Nos faltó el número'),
      [{ pie: 'Entendido' }],
      tf('Falso', 'Continuar'),
      [{ nota: 'S4: dar el precio → preguntar → mandar el catálogo' }],
      platica(PRECIO, PREGUNTA, CATALOGO),
      pierde(SELLO_VISTO, 'Le mandamos el catálogo'),
      [{ ve: '.jg-msj', cuantos: 7 },
       { pie: 'Entendido' },
       { nota: 'R3: contar la idea → preguntar qué hace → cuánto le cuesta' },
       { ve: '.lesson-aviso--nuez' }],
      platica(IDEA, HOY, CUANTO),
      gana('PROBLEMA CON NÚMERO', 'Ya tienes un problema con número'),
      [{ pie: 'Continuar' }, { nota: 'S3: dar el precio → preguntar → apartar' }],
      platica(PRECIO, PREGUNTA, APARTA),
      gana('Venta cerrada', 'lo apartaste con anticipo y fecha'),
      [{ pie: 'Continuar' }, 'final', vidas(3)]
    ),

    /* La que falta: S2 (preguntar → mandar el catálogo), y en el repaso S1. */
    catalogo: junta(
      [{ pie: 'Ver el encargo' }, { pie: 'Acepto el encargo' }],
      platica(QUE, CUANTO),
      [{ pie: 'Continuar' }],
      tf('Falso', 'Continuar'),
      [{ nota: 'S2: preguntar → mandar el catálogo' }],
      platica(DEPENDE, CATALOGO),
      pierde(SELLO_VISTO, 'Le mandamos el catálogo'),
      [{ pie: 'Entendido' }],
      platica(DEPENDE, APARTA),
      [{ pie: 'Continuar' }, 'final', vidas(4)]
    ),

    /* Salir mientras Mau escribe: lo que tenía pendiente no llega a ningún
       sitio, y al volver la plática empieza de cero.

       Antes de tocar nada la ✕ sale sin preguntar. Con un mensaje mandado
       ya no: el chat no tiene botón que diga que se empezó, así que la
       lección pregunta en cuanto se toca una respuesta. */
    sale: junta(
      [{ pie: 'Ver el encargo' }, { pie: 'Acepto el encargo' },
       { ve: '.jg-chat__op', cuantos: 2 },
       'salir', { espera: 300 },
       { ve: '#modal-layer .modal', falta: true },                       // sin tocar nada: sale directo
       { ve: '#lesson-body', falta: true },
       'entra',
       { pie: 'Ver el encargo' }, { pie: 'Acepto el encargo' },
       dile(QUE),
       { espera: '.jg-chat__escribe' },
       'salir',
       { ve: '#modal-layer .modal', texto: '¿Salir de la lección?' },    // con un mensaje mandado, pregunta
       { toca: '#modal-layer .btn', texto: 'Sí, salir' },
       { espera: 2500 },                                                 // más de lo que tardaba en contestar
       { ve: '#lesson-body', falta: true },
       { ve: '.jg-msj', falta: true },
       'entra',
       { pie: 'Ver el encargo' }, { pie: 'Acepto el encargo' },
       { ve: '.jg-msj', cuantos: 1 },
       { ve: '.jg-chat__op', cuantos: 2 },
       { ve: '.jg-chat__escribe', falta: true }]
    ),

    /* La hoja «La idea completa» tapa el juego mientras Mau escribe: su
       respuesta espera a que se cierre, y entonces llega. */
    tapa: junta(
      [{ pie: 'Ver el encargo' }, { pie: 'Acepto el encargo' },
       dile(QUE),
       { espera: '.jg-chat__escribe' },
       { toca: '.lesson-idea-btn' },
       { espera: '#sheet-layer .sheet' },
       { espera: 2500 },
       { ve: '.jg-msj--el', cuantos: 1 },                                 // tapado, no contestó
       { ve: '.jg-chat__op', falta: true },
       { toca: '#sheet-layer .scrim' },
       { espera: 600 },
       { ve: '.jg-msj--el', cuantos: 2, tope: 3000 },                     // destapado, sí
       { ve: '.jg-chat__op', cuantos: 2, tope: 3000 }],
      platica(CUANTO),
      [{ ve: '#lesson-foot.is-ok' }]
    ),

    /* Con «reducir movimiento» (Edge con --force-prefers-reduced-motion):
       sin «escribiendo…» y sin esperas, la respuesta llega en el acto. */
    quieto: junta(
      [{ corre: function (w) {
         if (!w.matchMedia('(prefers-reduced-motion: reduce)').matches) return 'este guion se juega con «reducir movimiento»';
       } },
       { pie: 'Ver el encargo' }, { pie: 'Acepto el encargo' },
       dile(IDEA),
       { ve: '.jg-msj--el', cuantos: 2, tope: 0 },
       { ve: '.jg-chat__op', cuantos: 2, tope: 0 },
       { ve: '.jg-chat__escribe', falta: true, tope: 0 },
       dile(COMPRAS),
       { ve: '#lesson-foot.is-ko', tope: 0 },
       { ve: '.jg-chat__sello--visto', tope: 0 }]
    ),

    /* El foco con teclado: al elegir, la opción se va y el foco no se cae:
       se queda en el grupo de respuestas, y desde ahí el tabulador entra en
       las siguientes. (Las teclas de verdad se prueban a mano: el banco no
       pulsa botones con el teclado.) */
    foco: junta(
      [{ pie: 'Ver el encargo' }, { pie: 'Acepto el encargo' },
       /* De paso, que todo lo que se toca mida 44 px como poco. Con el
          tamaño de la caja y no con el que se ve: la entrada del paso lo
          encoge un instante, y eso no es lo que mide un dedo. */
       { corre: function (w, d) {
         var chicos = Array.prototype.filter.call(d.querySelectorAll('.jg-chat button'), function (b) {
           return b.offsetHeight < 44 || b.offsetWidth < 44;
         });
         if (chicos.length) {
           return chicos.length + ' botones del chat miden menos de 44 px: ' + chicos.map(function (b) {
             return '«' + b.textContent + '» ' + b.offsetWidth + '×' + b.offsetHeight;
           }).join(', ');
         }
       } },
       { corre: function (w, d) {
         var b = d.querySelector('.jg-chat__op');
         b.focus();
         b.click();
         var a = d.activeElement;
         if (!a || !a.classList.contains('jg-chat__ops')) return 'el foco se fue a ' + (a ? a.tagName + '.' + a.className : 'ningún sitio');
       } },
       { espera: '.jg-chat__op' },
       { corre: function (w, d) {
         var a = d.activeElement, ops = d.querySelector('.jg-chat__ops');
         if (a !== ops) return 'con las respuestas nuevas, el foco ya no estaba en su grupo';
         if (ops.firstElementChild.tagName !== 'BUTTON') return 'lo primero del grupo no es un botón';
       } }]
    )
  };
})(window);
