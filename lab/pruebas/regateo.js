/* ==========================================================================
   LECCIÓN DE PRUEBA — «regateo» (el deslizador con vecino)

   No es de la app: lleva `level: 0`, la ruta no la ve y solo la carga el
   banco de pruebas.

       http://localhost:4321/lab/leccion.html?juego=regateo
       http://localhost:4321/lab/leccion.html?juego=regateo&auto=falla

   Trae el juego en sus dos formas, con un ejercicio de los de siempre en
   medio para ver que conviven:

     1. El anticipo de Don Ramiro: el ejemplo del plan (4.4), el que sale en
        n1-07. `cuenta: { de, etiqueta }`.
     2. Un verdadero o falso, sin vecino.
     3. El regateo de precio de la maqueta aprobada (lab/juegos.html, el
        teléfono 7): Don Ramiro pide descuento por 50 frascos. `cuenta:
        { precio, costo, piezas, pieza }`. No sale en el nivel 1; aquí está
        para que esa forma también se pruebe.

   En los dos, la risa de Don Ramiro (`fallo`) es la banda en la que quien
   juega le regala de más, y `seva` la banda en la que no cede nada.

   Se revisa con:
       node tools/check-lecciones.js --archivo lab/pruebas/regateo.js
   ========================================================================== */
(function (w) {
  'use strict';

  w.addLessons([{
    id: 'prueba-regateo', level: 0, icon: '🤝', title: 'Prueba: el regateo', xp: 20, min: 2,
    concept: {
      tag: 'Concepto', title: 'Una señal que sirve es una señal que cuesta',
      body: [
        'Un «me encanta» sale gratis. Un **anticipo** no: quien lo deja ya puso algo de su bolsillo.',
        'Y cuando te piden descuento, no se regala: se cambia por algo, como un pedido grande o un pago por adelantado.'
      ],
      keys: [
        'Un anticipo de 30 a 50% es una señal de verdad.',
        'Pedir casi todo por delante espanta a quien compra por primera vez.',
        'Un descuento se cambia por algo; no se regala.'
      ]
    },
    cas: {
      emoji: '📦', title: 'Las diez docenas',
      text: 'Don Ramiro encargó diez docenas para el viernes y dejó $2,400 de anticipo. Si cancela, pierde algo; por eso su pedido sí cuenta como señal.'
    },
    intro: { frase: 'Una señal que sirve es la que cuesta algo: un anticipo, no un «qué bonito».', con: 'ramiro' },
    steps: [
      /* 1 — el anticipo: el ejemplo del plan (4.4), tal cual */
      { type: 'regateo', q: '¿Cuánto anticipo le pides a Don Ramiro?', clave: 0, caso: true,
        sub: 'El pedido completo son $6,000.',
        quien: 'ramiro',
        dice: 'A ver, a ver… le encargo diez docenas para el viernes. ¿Cuánto quiere que le deje hoy?',
        min: 0, max: 100, step: 10, value: 0, unit: '%', best: [30, 50],
        cuenta: { de: 6000, etiqueta: 'Te deja hoy' },
        boton: 'Proponer',
        bands: [
          { max: 20, label: 'Pura palabra', tone: 'bad', momento: 'fallo',
            dice: 'Je. Y eso que yo no dije nada.',
            cita: 'Je, je… hasta me dio pena. Pídame algo que me duela soltar.',
            msg:  'Con {valor} de anticipo, si cancela no pierde casi nada. Pidamos entre 30 y 50%: eso sí es señal.' },
          { max: 50, label: 'Señal de verdad', tone: 'ok', momento: 'sorpresa',
            dice: 'Ni usted ni yo: una parte hoy y el resto al entregar.',
            cita: 'Trato hecho: una parte hoy y el resto el viernes. Palabra es palabra.',
            msg:  'Pediste {valor}: te deja {cuenta} hoy. Un anticipo le cuesta algo; por eso cuenta como señal.' },
          { max: 100, label: 'Demasiado por delante', tone: 'warn', momento: 'seva',
            dice: 'Casi todo por delante, y apenas nos conocemos…',
            cita: 'Así mejor lo dejamos. Ahí nos vemos.',
            msg:  'Quien compra por primera vez se espanta si le pedimos más de la mitad. Con 30 a 50% ya tenemos señal.' }
        ] },

      /* 2 — uno de los de siempre, en medio */
      { type: 'tf', q: '¿Verdadero o falso?', clave: 1,
        statement: 'Pedir todo por adelantado da más confianza a quien compra por primera vez.',
        ok: false,
        siAcierta: { explica: 'Lo viste: pedir casi todo por delante espanta; una parte basta como señal.' },
        siFalla:   { explica: 'Era falso: pedir todo por delante espanta. Con una parte ya tenemos señal.' } },

      /* 3 — el regateo de precio de la maqueta, con aviso de «difícil» */
      { type: 'regateo', q: 'Don Ramiro quiere descuento', clave: 2, dificil: true,
        quien: 'ramiro',
        dice: 'A ver, a ver… le llevo 50 frascos. Hagamos números: ¿cuánto me deja?',
        min: 0, max: 15, step: 1, value: 0, unit: '$', best: [5, 8],
        cuenta: { precio: 50, costo: 30, piezas: 50, pieza: 'frasco' },
        boton: 'Ofrecer',
        bands: [
          { max: 4, label: 'No cediste nada', tone: 'bad', momento: 'seva',
            dice: 'Con eso no sale. ¿Y por docena?',
            cita: 'Así no hacemos trato. Ahí nos vemos.',
            msg:  'Con {valor} de descuento se nos fue el pedido. Por mayoreo, un descuento chico es normal.' },
          { max: 8, label: 'Punto justo', tone: 'ok', momento: 'sorpresa',
            dice: 'Ni usted ni yo: ese precio me late.',
            cita: 'Trato hecho: usted cede, yo cedo. Palabra es palabra.',
            msg:  'Bajaste {valor} y cerraste 50 frascos: te quedan {cuenta}. Cediste poco a cambio de un pedido grande.' },
          { max: 15, label: 'Casi regalas', tone: 'bad', momento: 'fallo',
            dice: '¡Épale! Je, je… y eso que yo no dije nada.',
            cita: 'Je, je… hasta me dio pena. Cuide su trabajo.',
            msg:  'Con {valor} menos nos quedan {cuenta} por 50 frascos. Antes de bajar tanto, pidamos algo a cambio.' }
        ] }
    ],
    mission: { id: 'mp-regateo', title: 'Pide tu anticipo', dossier: null, brief: 'Decide cuánto anticipo vas a pedir en tu próximo pedido.',
               fields: [], rubric: [], reward: { xp: 30, coins: 15 } }
  }]);

  /* ------------------------------------------------------------------
     LOS GUIONES — lo que el banco juega solo con &auto=<nombre>
     ------------------------------------------------------------------ */

  // Los botones del deslizador se buscan por su nombre: «Subir 10%», «Bajar $1».
  var SUBE_1 = '.jg-regateo__paso[aria-label="Subir 10%"]';
  var BAJA_1 = '.jg-regateo__paso[aria-label="Bajar 10%"]';
  var SUBE_3 = '.jg-regateo__paso[aria-label="Subir $1"]';
  var VECINO = '.vj-fig__vecino svg';

  function junta() {
    return Array.prototype.concat.apply([], arguments);
  }
  /** Tocar un botón n veces. */
  function veces(n, sel) {
    var l = [];
    for (var i = 0; i < n; i++) l.push({ toca: sel });
    return l;
  }
  /** El vecino está en ese momento. */
  function cara(m) { return { ve: VECINO + '.momento--' + m }; }

  /* Marca el dibujo del vecino que hay ahora. Si después sigue ahí, nadie
     lo repintó: el vecino no cambió de momento. */
  var marca = { corre: function (w, d) {
    var s = d.querySelector(VECINO);
    if (!s) return 'no hay vecino que marcar';
    s.setAttribute('data-prueba', 'quieto');
  } };
  var sigueMarcado = { ve: VECINO + '[data-prueba="quieto"]' };
  var noSigue = { ve: VECINO + '[data-prueba="quieto"]', falta: true };

  var VF = function (cual, sigue) {
    return [{ toca: '.opt', texto: cual }, { pie: 'Comprobar' }, 'veredicto', { pie: sigue }];
  };

  w.PRUEBA = {

    /* Todo bien: el anticipo en 30%, el verdadero o falso y el descuento en
       $6. «¡Perfecto!» y nada regresa. */
    acierta: junta(
      [{ pie: 'Ver el encargo' }, { pie: 'Acepto el encargo' },
       { ve: '#foot-primary', texto: 'Proponer' },                     // nace encendido, con su texto
       { ve: '.jg-regateo__cifra', texto: '0%' },
       { ve: '.jg-regateo__cifra', texto: '$0' },
       cara('reposo'),                                                  // hasta que se mueve, en reposo
       { ve: '.vj-dice', texto: '¿Cuánto quiere que le deje hoy?' },
       { ve: BAJA_1 + '[aria-disabled="true"]' }],                     // en el tope de abajo
      veces(3, SUBE_1),
      [{ ve: '.jg-regateo__cifra', texto: '30%' },
       { ve: '.jg-regateo__cifra', texto: '$1,800' },
       { ve: '.jg-regateo__banda', texto: 'Señal de verdad' },
       cara('sorpresa'),
       { ve: '.vj-dice', texto: 'Ni usted ni yo' },
       { ve: '.jg-regateo__rango[aria-valuetext*="30%"]' },
       { pie: 'Proponer' }, 'veredicto',
       { ve: '#lesson-foot.is-ok' },
       { ve: '.lesson-foot__p', texto: 'te deja $1,800 hoy' },          // {valor} y {cuenta}, puestos
       { ve: '.lesson-foot__cita', texto: 'Palabra es palabra' },
       cara('acierto'),                                                 // al proponer bien, pasa a acierto
       { ve: '.jg-regateo__banda.is-ok', texto: '✓' },
       { ve: '.jg-regateo__rango[aria-disabled="true"]' },             // juzgado, ya no se mueve
       { ve: '.jg-regateo__paso[aria-disabled="false"]', falta: true },
       { toca: BAJA_1 }, { ve: '.jg-regateo__cifra', texto: '30%' },   // y tocar «−» ya no hace nada
       { pie: 'Continuar' }],
      VF('Falso', 'Continuar'),
      [{ ve: '.lesson-aviso--dificil' },
       { ve: '#foot-primary', texto: 'Ofrecer' },
       { ve: '.jg-regateo__cifra', texto: '$50' },
       { ve: '.jg-regateo__cifra', texto: '$20' },
       { ve: '.jg-regateo__pista', texto: 'Cada frasco te cuesta $30' },
       { ve: '.jg-regateo__termo-i[style*="100%"]' }],
      veces(6, SUBE_3),
      [{ ve: '.jg-regateo__cifra', texto: '$44' },
       { ve: '.jg-regateo__cifra', texto: '$14' },
       { ve: '.jg-regateo__banda', texto: 'Punto justo' },
       { pie: 'Ofrecer' }, 'veredicto',
       { ve: '#lesson-foot.is-ok' },
       { ve: '.lesson-foot__p', texto: 'te quedan $700' },
       { pie: 'Continuar' },
       'final', { ve: '.finish .h1', texto: '¡Perfecto!' }]
    ),

    /* Todo mal, también cuando regresa: tres vidas menos y ni una más. En
       la primera vuelta se propone en la risa de Don Ramiro; en el repaso,
       en la banda en la que se va. */
    falla: junta(
      [{ pie: 'Ver el encargo' }, { pie: 'Acepto el encargo' },
       { pie: 'Proponer' }, 'veredicto',                                 // 0%: pura palabra, sin mover nada
       { ve: '#lesson-foot.is-ko' },
       cara('fallo'),                                                   // se ríe: le regalaste de más
       { ve: '.lesson-foot__cita', texto: 'hasta me dio pena' },
       { ve: '.lesson-foot__p', texto: 'Con 0% de anticipo' },
       { ve: '.lesson-foot__p', texto: 'Rango ideal: 30% a 50%' },
       { ve: '.jg-regateo__banda.is-ko', texto: '✕' },
       { pie: 'Entendido' }],
      VF('Verdadero', 'Entendido'),
      veces(12, SUBE_3),
      [{ ve: '.jg-regateo__banda', texto: 'Casi regalas' },
       { ve: '.jg-regateo__cifra', texto: '$8' },
       { ve: '.jg-regateo__termo-i.jg-tono--bad' },
       { pie: 'Ofrecer' }, 'veredicto',
       { ve: '#lesson-foot.is-ko' },
       cara('fallo'),
       { ve: '.lesson-foot__p', texto: 'nos quedan $400' },
       { pie: 'Entendido' }],
      [{ nota: 'el repaso: los tres regresan, en el orden en que se fallaron, y ya no cuestan vida' },
       { ve: '.lesson-aviso--nuez' },
       cara('reposo')],                                                 // vuelve a empezar de cero
      veces(8, SUBE_1),
      [{ ve: '.jg-regateo__banda', texto: 'Demasiado por delante' },
       cara('seva'),
       { pie: 'Proponer' }, 'veredicto',
       { ve: '#lesson-foot.is-ko' },
       cara('seva'),                                                    // se queda en su banda: se va
       { ve: '.lesson-foot__cita', texto: 'Ahí nos vemos' },
       { ve: '.lesson-foot__t', texto: 'Va de nuez', falta: true },     // el título ya no promete otra vuelta
       { pie: 'Entendido' }],
      VF('Verdadero', 'Entendido'),
      [{ ve: '.lesson-aviso--nuez' },
       { pie: 'Ofrecer' }, 'veredicto',                                  // $0: no cedió nada
       cara('seva'),
       { ve: '.lesson-foot__cita', texto: 'Así no hacemos trato' },
       { ve: '.lesson-foot__p', texto: 'se nos fue el pedido' },
       { pie: 'Entendido' }],
      ['final', { ve: '.finish .h1', texto: '¡Encargo cumplido!' }]
    ),

    /* Cada banda del anticipo, de ida y de vuelta: el vecino cambia de
       momento al cambiar de banda, y solo entonces, y lo anuncia. */
    bandas: junta(
      [{ pie: 'Ver el encargo' }, { pie: 'Acepto el encargo' }, cara('reposo'), marca,
       { toca: BAJA_1 }, sigueMarcado,                                  // en el tope: no se mueve nada
       { ve: '.jg-regateo__cifra', texto: '0%' },
       { toca: SUBE_1 },                                                // 10%: primera banda, se ríe
       cara('fallo'), noSigue,
       { ve: '.vj-dice', texto: 'Y eso que yo no dije nada' },
       { ve: '#lesson-anuncio', texto: 'Don Ramiro: Je. Y eso que yo no dije nada.' },
       { ve: '#lesson-anuncio', texto: '10%. Pura palabra. Te deja hoy: $600' },
       marca,
       { toca: SUBE_1 },                                                // 20%: la misma banda
       sigueMarcado,
       { ve: '#lesson-anuncio', texto: 'Don Ramiro', falta: true },     // y no se anuncia otra vez
       { toca: SUBE_1 },                                                // 30%: la buena
       cara('sorpresa'), { ve: '#lesson-anuncio', texto: 'Ni usted ni yo' }],
      veces(3, SUBE_1),                                                 // 60%: demasiado
      [cara('seva'), { ve: '.vj-dice', texto: 'apenas nos conocemos' },
       { ve: '#lesson-anuncio', texto: 'Casi todo por delante' }],
      veces(4, SUBE_1),                                                 // 100%: el tope
      [{ ve: SUBE_1 + '[aria-disabled="true"]' },
       { toca: SUBE_1 }, { ve: '.jg-regateo__cifra', texto: '100%' }],
      veces(5, BAJA_1),                                                 // de vuelta a 50%: el borde de la buena
      [cara('sorpresa'),
       { pie: 'Proponer' }, 'veredicto', { ve: '#lesson-foot.is-ok' },
       { ve: '.lesson-foot__p', texto: 'Pediste 50%: te deja $3,000 hoy' },
       { pie: 'Continuar' }],
      VF('Falso', 'Continuar'),
      [{ nota: 'el de precio: el termómetro baja con el descuento' },
       { toca: SUBE_3 }, cara('seva'), { ve: '.vj-dice', texto: '¿Y por docena?' }],
      veces(4, SUBE_3),
      [cara('sorpresa'), { ve: '.jg-regateo__termo-i.jg-tono--ok' }],
      veces(4, SUBE_3),
      [cara('fallo'), { ve: '.vj-dice', texto: '¡Épale!' }, { ve: '.jg-regateo__termo-i.jg-tono--bad' },
       { pie: 'Ofrecer' }, 'veredicto', { ve: '#lesson-foot.is-ko' }, { pie: 'Entendido' },
       { nota: 'regresa el de precio' }, { pie: 'Ofrecer' }, 'veredicto', { pie: 'Entendido' },
       'final']
    ),

    /* Sin ratón: Intro con el foco en el deslizador es «Proponer», y deja el
       foco en «Continuar». */
    teclado: junta(
      [{ pie: 'Ver el encargo' }, { pie: 'Acepto el encargo' }],
      veces(4, SUBE_1),
      [{ corre: function (w, d) { d.querySelector('.jg-regateo__rango').focus(); } },
       { tecla: 'Enter', en: '.jg-regateo__rango' },
       'veredicto',
       { ve: '#lesson-foot.is-ok' },
       /* Juzgado, el foco pasa al botón del pie, que ahora dice «Continuar»:
          es donde acabaría tocándolo, y el siguiente Intro sigue (plan, 3.2,
          L.comprobar). En el deslizador, ya cerrado, un Intro no haría nada. */
       { corre: function (w, d) {
         if (d.activeElement !== d.getElementById('foot-primary')) {
           return 'el foco no pasó al botón del pie: está en ' + (d.activeElement && (d.activeElement.tagName + '.' + d.activeElement.className));
         }
       } },
       { ve: '.lesson-foot__p', texto: 'Pediste 40%' },
       { pie: 'Continuar' }]
    )
  };
})(window);
