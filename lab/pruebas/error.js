/* ==========================================================================
   LECCIÓN DE PRUEBA — «error» (encuentra el error)

   No es de la app: lleva `level: 0`, la ruta no la ve y solo la carga el
   banco de pruebas.

       http://localhost:4321/lab/leccion.html?juego=error
       http://localhost:4321/lab/leccion.html?juego=error&auto=falla

   Trae el juego en sus tres formas: con vecino y sin foto, sin vecino y con
   foto y aviso de «difícil», y entre los dos un ejercicio de los de siempre,
   para ver que conviven. Es también el molde de las lecciones de prueba de
   los otros juegos: la lección arriba y sus guiones abajo (cómo se escribe
   un guion está al principio de lab/leccion.html).

   Se revisa con:
       node tools/check-lecciones.js --archivo lab/pruebas/error.js
   ========================================================================== */
(function (w) {
  'use strict';

  w.addLessons([{
    id: 'prueba-error', level: 0, icon: '🔎', title: 'Prueba: encuentra el error', xp: 20, min: 2,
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
    intro: { frase: 'Una apuesta sin número no se puede comprobar: hay que poder contarla.', con: 'vale' },
    steps: [
      /* 1 — con vecino y sin foto: el ejemplo del plan (4.4) */
      { type: 'error', q: '¿Qué frase hace que la apuesta de Vale no se pueda comprobar?', clave: 2,
        quien: 'vale',
        dice: 'Literal ya escribí mi apuesta. ¿Tú le ves algo raro?',
        frases: [
          { t: 'Creo que quienes buscan regalo para el 10 de mayo' },
          { t: 'pagarán $450 por una blusa bordada a mano,' },
          { t: 'y lo sabré cuando les guste mucho', mal: true },
          { t: 'antes del 30 de abril.' }
        ],
        siAcierta: { dice: '¡No manches! Tienes ojo. Ya puse «cuando 5 me dejen anticipo».',
                     explica: 'Viste lo que no se puede contar: «que les guste» no es señal; un anticipo, sí.' },
        siFalla:   { dice: 'Me muero… yo también me iba con esa.',
                     explica: 'Era «cuando les guste mucho»: sin un número no sabemos si acertamos.' } },

      /* 2 — uno de los de siempre, en medio */
      { type: 'tf', q: '¿Verdadero o falso?', clave: 0,
        statement: 'Un «me encanta» cuenta como señal de compra.',
        ok: false,
        siAcierta: { explica: 'Lo viste: un «me encanta» sale gratis; un anticipo cuesta.' },
        siFalla:   { explica: 'Era falso: un «me encanta» sale gratis. Contemos solo lo que cuesta dinero o compromiso.' } },

      /* 3 — sin vecino, con foto y con aviso: la publicación de la maqueta */
      { type: 'error', q: '¿Qué frase le quita ventas a esta publicación?', dificil: true,
        emoji: '👚',
        frases: [
          { t: '✨ Nueva colección de blusas bordadas' },
          { t: 'Hechas a mano en Oaxaca 🌺' },
          { t: 'Tallas de la CH a la XG' },
          { t: 'Precio por inbox 📩', mal: true },
          { t: 'Envíos a todo México 🚚' }
        ],
        siAcierta: { explica: 'Viste lo que espanta: sin precio a la vista, mucha gente se va sin preguntar.' },
        siFalla:   { explica: 'Era «Precio por inbox»: si escondemos el precio, la mayoría se va sin preguntar.' } }
    ],
    mission: { id: 'mp-error', title: 'La apuesta escrita', dossier: null, brief: 'Escribe tu apuesta con cliente, precio, señal y plazo.',
               fields: [], rubric: [], reward: { xp: 30, coins: 15 } }
  }]);

  /* ------------------------------------------------------------------
     LOS GUIONES — lo que el banco juega solo con &auto=<nombre>
     ------------------------------------------------------------------ */

  var MALA_1 = 'cuando les guste mucho';       // la que estorba en el paso 1
  var MALA_3 = 'Precio por inbox';             // y en el paso 3

  /** Tocar una frase, comprobar y seguir. */
  function frase(texto, sigue) {
    return [{ toca: '.jg-frase', texto: texto }, { pie: 'Comprobar' }, 'veredicto', { pie: sigue }];
  }
  function junta() {
    return Array.prototype.concat.apply([], arguments);
  }

  w.PRUEBA = {

    /* Todo bien: tres aciertos, «¡Perfecto!» y nada regresa. */
    acierta: junta(
      [{ pie: 'Ver el encargo' }, { pie: 'Acepto el encargo' },
       { ve: '.jg-frase', cuantos: 4 },
       { ve: '#foot-primary[disabled]' },                              // sin tocar nada no se puede comprobar
       { toca: '.jg-frase', texto: MALA_1 },
       { ve: '.jg-frase.is-sel[aria-pressed="true"]', cuantos: 1 },
       { toca: '.jg-frase', texto: 'antes del 30 de abril' },          // cambiar de opinión: solo una queda elegida
       { ve: '.jg-frase[aria-pressed="true"]', cuantos: 1 },
       { toca: '.jg-frase', texto: MALA_1 },
       { pie: 'Comprobar' }, 'veredicto',
       { ve: '#lesson-foot.is-ok' },
       { ve: '.jg-frase.is-ok', texto: MALA_1 },
       { ve: '.jg-frase.is-ko', falta: true },
       { ve: '.jg-frase:not([disabled])', falta: true },               // corregido, ya no se toca
       { ve: '.lesson-foot__cita', texto: 'Vale' },
       { pie: 'Continuar' }],
      [{ toca: '.opt', texto: 'Falso' }, { pie: 'Comprobar' }, 'veredicto', { pie: 'Continuar' }],
      [{ ve: '.jg-post__foto' }, { ve: '.lesson-aviso--dificil' }],
      frase(MALA_3, 'Continuar'),
      ['final', { ve: '.finish .h1', texto: '¡Perfecto!' }]
    ),

    /* Todo mal, también cuando regresa: tres vidas menos y ni una más. */
    falla: junta(
      [{ pie: 'Ver el encargo' }, { pie: 'Acepto el encargo' },
       { toca: '.jg-frase', texto: 'antes del 30 de abril' }, { pie: 'Comprobar' }, 'veredicto',
       { ve: '#lesson-foot.is-ko' },
       { ve: '.jg-frase.is-ko', texto: 'antes del 30 de abril' },      // la que tocó, en rojo
       { ve: '.jg-frase.is-ok', texto: MALA_1 },                       // y la que era, en verde
       { ve: '.jg-frase__marca', texto: '✕' },
       { pie: 'Entendido' }],
      [{ toca: '.opt', texto: 'Verdadero' }, { pie: 'Comprobar' }, 'veredicto', { pie: 'Entendido' }],
      frase('Tallas de la CH', 'Entendido'),
      [{ nota: 'el repaso: los tres regresan, en el orden en que se fallaron' },
       { ve: '.lesson-aviso--nuez' },
       { ve: '.q-title', texto: 'la apuesta de Vale' }],
      frase('Creo que quienes buscan', 'Entendido'),
      [{ toca: '.opt', texto: 'Verdadero' }, { pie: 'Comprobar' }, 'veredicto', { pie: 'Entendido' }],
      [{ ve: '.lesson-aviso--nuez' }, { ve: '.lesson-aviso--dificil' }],
      frase('Envíos a todo México', 'Entendido'),
      ['final', { ve: '.finish .h1', texto: '¡Encargo cumplido!' }]
    ),

    /* Falla los dos del juego y los saca cuando regresan. */
    recupera: junta(
      [{ pie: 'Ver el encargo' }, { pie: 'Acepto el encargo' }],
      frase('pagarán $450', 'Entendido'),
      [{ toca: '.opt', texto: 'Falso' }, { pie: 'Comprobar' }, 'veredicto', { pie: 'Continuar' }],
      frase('Hechas a mano', 'Entendido'),
      [{ ve: '.lesson-aviso--nuez' }],
      frase(MALA_1, 'Continuar'),
      [{ ve: '.lesson-aviso--nuez' }],
      frase(MALA_3, 'Continuar'),
      ['final']
    ),

    /* La pista apaga una frase que no era, mientras queden más de dos. Con
       cuatro frases apaga dos; la tercera vez ya no descarta nada ni se cobra. */
    pista: {
      pide: { pistas: 3 },
      pasos: junta(
        [{ pie: 'Ver el encargo' }, { pie: 'Acepto el encargo' },
         { ve: '#hint-count', texto: '3' },
         { toca: '#hint-btn' }, { ve: '.jg-frase.is-dim[disabled]', cuantos: 1 },
         { toca: '#hint-btn' }, { ve: '.jg-frase.is-dim[disabled]', cuantos: 2 },
         { ve: '.jg-frase:not([disabled])', texto: MALA_1 },             // la que estorba nunca se apaga
         { toca: '#hint-btn' }, { ve: '.jg-frase.is-dim', cuantos: 2 },
         { ve: '#hint-count', texto: '1' }],
        frase(MALA_1, 'Continuar')
      )
    },

    /* Contestar uno, salir a medias (la primera vez decir que no) y volver:
       la lección empieza de cero. */
    sale: junta(
      [{ pie: 'Ver el encargo' }, { pie: 'Acepto el encargo' }],
      frase('pagarán $450', 'Entendido'),
      ['salir',
       { toca: '#modal-layer .btn', texto: 'Seguir aprendiendo' },
       { espera: 500 },                                                // el aviso tarda un cuarto de segundo en irse
       { ve: '.opt' },                                                 // sigue en la lección
       'salir',
       { toca: '#modal-layer .btn', texto: 'Sí, salir' },
       { espera: 400 },
       { ve: '#lesson-body', falta: true },
       'entra',
       { ve: '.lesson-intro__frase' }]
    )
  };
})(window);
