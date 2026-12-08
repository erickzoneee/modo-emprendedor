/* ==========================================================================
   LECCIÓN DE PRUEBA — «elige» (el ejercicio que habla de tu negocio)

   No es de la app: lleva `level: 0`, la ruta no la ve y solo la carga el
   banco de pruebas.

       http://localhost:4321/lab/leccion.html?juego=elige
       http://localhost:4321/lab/leccion.html?juego=elige&negocio=plural
       http://localhost:4321/lab/leccion.html?juego=elige&negocio=singular
       http://localhost:4321/lab/leccion.html?juego=elige&auto=falla

   Trae el juego en sus dos formas, con un ejercicio de los de siempre en
   medio para que haya algo que se pueda fallar:

     1. con Doña Lupe y fichas del negocio en la aclaración y en una opción,
        sin `siAcierta.titulo` (sale el título de reserva del juego) y con un
        `siAcierta.explica` que el eco de la opción tiene que tapar;
     2. un verdadero o falso con Vale: el único que cuesta vida y regresa;
     3. el `elige` de n1-06 tal como lo escribe el plan (4.5), sin vecino.

   Los dos `elige` se apuntan con la misma clave («leccion:prueba-elige»):
   el segundo pisa al primero, salvo que se elija «Todavía no lo sé», que no
   apunta nada. Los guiones lo aprovechan para comprobarlo.

   Las fichas cambian con el negocio de la copia: sin negocio se lee «Piensa
   en tu cliente.»; con &negocio=plural, «Piensa en personas que buscan un
   regalo distinto.»; con &negocio=singular, «…en dueños de oficinas
   pequeñas.». El guion «fichas» lo comprueba con el negocio que haya.

   Se revisa con:
       node tools/check-lecciones.js --archivo lab/pruebas/elige.js
   ========================================================================== */
(function (w) {
  'use strict';

  w.addLessons([{
    id: 'prueba-elige', level: 0, icon: '🧭', title: 'Prueba: elige', xp: 20, min: 2,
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
    intro: { frase: 'Una diferencia de verdad es la que tu cliente puede notar y nombrar.', con: 'lupe' },
    steps: [
      /* 1 — con Doña Lupe, fichas en `sub` y en una opción, sin título propio */
      { type: 'elige', aplica: true, clave: 1,
        quien: 'lupe',
        dice: 'Ay, corazón, yo compro donde me hacen caso. ¿Y tu clientela, qué busca primero?',
        q: '¿Qué busca primero tu cliente?',
        sub: 'Piensa en {clienteCorto}. Aquí no hay respuesta mala.',
        opts: [
          { t: 'Que le salga barato',
            eco: 'Precio. Ojo: siempre habrá alguien más barato; cuida tu margen.' },
          { t: 'Confianza en la calidad de {productoCorto}',
            eco: 'Confianza. Enseña el proceso de {productoCorto}: eso se nota y se cree.' },
          { t: 'Que le resuelvan rápido',
            eco: 'Rapidez. Ponle número: ¿en cuántas horas o días cumples?' },
          { t: 'Todavía no lo sé',
            eco: 'Se vale. Pregúntale a tres clientes qué buscan antes de decidir.', guarda: false }
        ],
        guarda: 'Lo que busca mi cliente',
        siAcierta: { dice: 'Ándale pues. Yo aquí sigo, con el monedero en la mano.',
                     explica: 'Lo apuntaste: saber qué busca tu cliente ordena todo lo demás.' } },

      /* 2 — uno de los de siempre, en medio: el único que se puede fallar */
      { type: 'tf', q: '¿Verdadero o falso?', clave: 2,
        quien: 'vale',
        dice: 'Literal puse «excelente calidad» en mi anuncio. Como todos.',
        statement: '«Excelente calidad» es una diferencia que el cliente puede comprobar.',
        ok: false,
        siAcierta: { dice: '¡No manches! Entonces tengo que cambiar mi anuncio.',
                     explica: 'Lo viste: «calidad» la promete todo mundo; un plazo o una garantía se comprueban.' },
        siFalla:   { dice: 'Me muero… yo también lo creía.',
                     explica: 'Era falso: «calidad» la promete todo mundo. Busquemos algo que se pueda contar, como un plazo.' } },

      /* 3 — el `elige` de n1-06, tal como lo escribe el plan (4.5) */
      { type: 'elige', aplica: true, caso: true,
        q: '¿Con qué te vas a distinguir?',
        sub: 'Piensa en {productoCorto}. Aquí no hay respuesta mala.',
        opts: [
          { t: 'Entrego más rápido',                eco: 'Rapidez. Ahora ponle número: ¿en cuántas horas o días?' },
          { t: 'Doy una garantía clara',            eco: 'Garantía. Dila con plazo, para que se pueda comprobar.' },
          { t: 'Atiendo a un solo tipo de cliente', eco: 'Especialización. Mientras más preciso el cliente, más se nota.' },
          { t: 'Todavía no lo sé',                  eco: 'Se vale. La misión de hoy es para encontrarlo.', guarda: false }
        ],
        guarda: 'Mi diferencia',
        siAcierta: { titulo: 'Anotado' } }
    ],
    mission: { id: 'mp-elige', title: 'Radiografía de la competencia', dossier: null,
               brief: 'Investiga 3 competidores reales. Anota qué prometen, qué cobran y qué NO están haciendo.',
               fields: [], rubric: [], reward: { xp: 30, coins: 15 } }
  }]);

  /* ------------------------------------------------------------------
     LOS GUIONES — lo que el banco juega solo con &auto=<nombre>
     (cómo se escribe un guion está al principio de lab/leccion.html)
     ------------------------------------------------------------------ */

  var CLAVE = 'leccion:prueba-elige';

  function junta() { return Array.prototype.concat.apply([], arguments); }

  /** Elegir una opción, tocar «Listo» y esperar el pie. No se sigue: cada
      guion mira lo suyo antes de «Continuar». */
  function elige(texto) {
    return [{ toca: '.jg-elige__opt', texto: texto }, { pie: 'Listo' }, 'veredicto'];
  }

  /** Lo que tiene que verse después de CUALQUIER elección: el pie verde, la
      elegida en verde con su ✓, las demás apagadas y ninguna en rojo. */
  function comoQuedo(texto) {
    return [
      { ve: '#lesson-foot.is-ok' },
      { ve: '#lesson-foot.is-ko', falta: true },
      { ve: '.jg-elige__opt.is-ok', cuantos: 1, texto: texto },
      { ve: '.jg-elige__opt.is-ok .jg-elige__punto', texto: '✓' },
      { ve: '.jg-elige__opt.is-ko', falta: true },
      { ve: '.jg-elige__opt:not([disabled])', falta: true },          // ya elegido, no se toca
      { ve: '.lesson-foot__mas .btn', falta: true }                   // ni «Ver la idea» ni «Explicar mi error»: no se falló
    ];
  }

  /** Lo que quedó apuntado en el emprendimiento con la clave de esta lección. */
  function apuntado(valor, etiqueta) {
    return { corre: function (w) {
      var d = w.Venture && w.Venture.decision ? w.Venture.decision(CLAVE) : null;
      if (valor === null) return d ? 'no tenía que haber nada apuntado y hay «' + d.value + '»' : null;
      if (!d) return 'no se apuntó nada en ' + CLAVE;
      if (String(d.value).indexOf(valor) < 0) return 'se apuntó «' + d.value + '» y tenía que decir «' + valor + '»';
      if (etiqueta && d.label !== etiqueta) return 'se apuntó con la etiqueta «' + d.label + '» y no «' + etiqueta + '»';
      if (d.from !== 'leccion') return 'se apuntó desde «' + d.from + '» y no desde «leccion»';
      return null;
    } };
  }

  /** Las vidas, contra las del principio del guion. */
  function vidas(menos) {
    return { corre: function (w, d, R) {
      var antes = R.antes ? R.antes.vidas : null, ahora = w.Store.state.hearts;
      if (antes == null) return 'no sé con cuántas vidas empezó';
      return ahora === antes - menos ? null : 'tenía que quedar con ' + (antes - menos) + ' vidas y tiene ' + ahora;
    } };
  }

  var TF_BIEN = [{ toca: '.opt', texto: 'Falso' }, { pie: 'Comprobar' }, 'veredicto', { pie: 'Continuar' }];
  var TF_MAL  = [{ toca: '.opt', texto: 'Verdadero' }, { pie: 'Comprobar' }, 'veredicto',
                 { ve: '#lesson-foot.is-ko' }, { pie: 'Entendido' }];

  w.PRUEBA = {

    /* Las dos elecciones que se apuntan y el verdadero o falso bien: «¡Perfecto!». */
    acierta: junta(
      [{ pie: 'Ver el encargo' }, { pie: 'Acepto el encargo' },
       { ve: '.jg-elige__opt', cuantos: 4 },
       { ve: '.jg-elige__opt--nose', cuantos: 1, texto: 'Todavía no lo sé' },
       { ve: '#foot-primary[disabled]', texto: 'Listo' },             // sin elegir no se puede seguir
       { ve: '#hint-btn', falta: true },                              // aquí no hay nada que descartar
       { ve: '.lesson-cab .q-title', texto: '¿Qué busca primero' },
       { toca: '.jg-elige__opt', texto: 'barato' },
       { ve: '.jg-elige__opt.is-sel[aria-pressed="true"]', cuantos: 1, texto: 'barato' },
       { toca: '.jg-elige__opt', texto: 'Confianza' },                // cambiar de opinión: solo una queda elegida
       { ve: '.jg-elige__opt[aria-pressed="true"]', cuantos: 1, texto: 'Confianza' },
       { pie: 'Listo' }, 'veredicto'],
      comoQuedo('Confianza'),
      [{ ve: '.lesson-foot__t', texto: 'Anotado' },                   // el título de reserva del juego
       { ve: '.lesson-foot__p', texto: 'Enseña el proceso de' },      // el eco de la opción…
       { ve: '.lesson-foot__p', texto: 'Lo apuntaste', falta: true }, // …manda sobre siAcierta.explica
       { ve: '.lesson-foot__guardado', texto: 'Guardado en tu emprendimiento' },
       { ve: '.lesson-foot__cita', texto: 'Doña Lupe' },
       { ve: '.lesson-foot__cita', texto: 'monedero en la mano' },
       { ve: '.lesson-foot__p', texto: '{', falta: true }],             // ninguna ficha sin poner
      [apuntado('Confianza en la calidad de', 'Lo que busca mi cliente'),
       vidas(0),
       { pie: 'Continuar' }],
      TF_BIEN,
      [{ ve: '.jg-elige__opt', cuantos: 4 },
       { ve: '.lesson-cab', falta: true }],                          // sin vecino ni avisos: la cabecera de siempre
      elige('Entrego más rápido'),
      comoQuedo('Entrego más rápido'),
      [{ ve: '.lesson-foot__t', texto: 'Anotado' },                   // el del paso
       { ve: '.lesson-foot__p', texto: 'Rapidez. Ahora ponle número' },
       { ve: '.lesson-foot__guardado' },
       { ve: '.lesson-foot__cita', falta: true },
       apuntado('Entrego más rápido', 'Mi diferencia'),              // pisa al primero: misma clave
       { pie: 'Continuar' }],
      ['final',
       { ve: '.finish .h1', texto: '¡Perfecto!' },
       vidas(0)]
    ),

    /* Falla el verdadero o falso, también cuando regresa: una vida menos y
       ni una más. Los dos `elige` no fallan, no cuestan y no regresan. */
    falla: junta(
      [{ pie: 'Ver el encargo' }, { pie: 'Acepto el encargo' }],
      elige('Que le resuelvan rápido'),
      comoQuedo('resuelvan rápido'),
      [{ ve: '.lesson-foot__t', texto: 'Anotado' },
       { ve: '.lesson-foot__t', texto: 'Va de nuez', falta: true },
       vidas(0),
       { pie: 'Continuar' }],
      TF_MAL,
      [vidas(1)],
      elige('Todavía no lo sé'),
      comoQuedo('Todavía no lo sé'),
      [{ ve: '.lesson-foot__t', texto: 'Anotado' },                   // el del paso: lo decide quien la escribe
       { ve: '.lesson-foot__p', texto: 'Se vale. La misión de hoy' },
       { ve: '.lesson-foot__guardado', falta: true },                // «Todavía no lo sé» no se apunta
       apuntado('Que le resuelvan rápido'),                         // y no pisa lo de antes
       vidas(1),
       { pie: 'Continuar' }],
      [{ nota: 'el repaso: solo regresa el verdadero o falso' },
       { ve: '.lesson-aviso--nuez' },
       { ve: '.jg-elige__opt', falta: true },
       { ve: '.finish', falta: true }],
      TF_MAL,
      [vidas(1),                                                     // el repaso no cobra
       'final',
       { ve: '.finish .h1', texto: '¡Encargo cumplido!' },
       vidas(1)]
    ),

    /* «Todavía no lo sé» en el primero, y sin título en el paso: el título de
       reserva no dice «Anotado», porque no se anotó nada. */
    nose: junta(
      [{ pie: 'Ver el encargo' }, { pie: 'Acepto el encargo' }],
      elige('Todavía no lo sé'),
      comoQuedo('Todavía no lo sé'),
      [{ ve: '.lesson-foot__t', texto: 'Sin prisa' },
       { ve: '.lesson-foot__p', texto: 'Se vale. Pregúntale' },
       { ve: '.lesson-foot__guardado', falta: true },
       { ve: '.lesson-foot__cita', texto: 'Doña Lupe' },
       apuntado(null),
       { pie: 'Continuar' }],
      TF_BIEN,
      elige('Doy una garantía clara'),
      [apuntado('Doy una garantía clara', 'Mi diferencia'),
       { pie: 'Continuar' },
       'final',
       { ve: '.finish .h1', texto: '¡Perfecto!' }]
    ),

    /* Las fichas del negocio, con el negocio que tenga la copia (sin negocio,
       &negocio=plural o &negocio=singular): ninguna llave a la vista, y cada
       una puesta con las palabras de Venture.terms(). */
    fichas: junta(
      [{ pie: 'Ver el encargo' }, { pie: 'Acepto el encargo' },
       { espera: '.jg-elige__opt' },
       { corre: function (w, d) {
         var t = w.Venture.terms();
         var sub = (d.querySelector('.q-sub') || {}).textContent || '';
         var opts = Array.prototype.map.call(d.querySelectorAll('.jg-elige__opt'), function (b) { return b.textContent; });
         var todo = sub + ' | ' + opts.join(' | ');
         if (todo.indexOf('{') >= 0 || todo.indexOf('}') >= 0) return 'quedó una llave a la vista: ' + todo;
         if (sub !== 'Piensa en ' + t.clienteCorto + '. Aquí no hay respuesta mala.') return 'la aclaración dice «' + sub + '»';
         if (opts[1] !== 'Confianza en la calidad de ' + t.productoCorto) return 'la opción 2 dice «' + opts[1] + '»';
         return null;
       } },
       { toca: '.jg-elige__opt', texto: 'Confianza' }, { pie: 'Listo' }, 'veredicto',
       { corre: function (w, d) {
         var t = w.Venture.terms();
         var p = (d.querySelector('.lesson-foot__p') || {}).textContent || '';
         return p.indexOf('Enseña el proceso de ' + t.productoCorto + ':') >= 0 ? null : 'el eco dice «' + p + '»';
       } },
       apuntado('Confianza en la calidad de '),
       { corre: function (w) {
         var d = w.Venture.decision(CLAVE), t = w.Venture.terms();
         return d && d.value === 'Confianza en la calidad de ' + t.productoCorto ? null : 'se apuntó «' + (d && d.value) + '»';
       } },
       { pie: 'Continuar' }],
      TF_BIEN,
      [{ espera: '.jg-elige__opt' },
       { corre: function (w, d) {
         var t = w.Venture.terms();
         var sub = (d.querySelector('.q-sub') || {}).textContent || '';
         return sub === 'Piensa en ' + t.productoCorto + '. Aquí no hay respuesta mala.' ? null : 'la aclaración dice «' + sub + '»';
       } },
       { corre: function (w) {
         // El paso de LESSONS se queda con sus llaves: la próxima vez puede ser con otro negocio.
         var l = (w.LESSONS || []).filter(function (x) { return x.id === 'prueba-elige'; })[0];
         return l && l.steps[2].sub.indexOf('{productoCorto}') >= 0 && l.steps[0].opts[1].t.indexOf('{productoCorto}') >= 0
           ? null : 'el paso original perdió sus llaves';
       } }]
    ),

    /* Elegir, salir (pregunta, porque ya hay algo contestado) y volver: la
       lección empieza de cero, sin nada elegido. */
    sale: junta(
      [{ pie: 'Ver el encargo' }, { pie: 'Acepto el encargo' }],
      elige('barato'),
      [{ pie: 'Continuar' },
       'salir',
       { ve: '#modal-layer .modal', texto: '¿Salir de la lección?' },
       { toca: '#modal-layer .btn', texto: 'Sí, salir' }, { espera: 500 },
       { ve: '#lesson-body', falta: true },
       'entra',
       { ve: '.lesson-intro__frase' },
       { pie: 'Ver el encargo' }, { pie: 'Acepto el encargo' },
       { ve: '.jg-elige__opt', cuantos: 4 },
       { ve: '.jg-elige__opt[aria-pressed="true"]', falta: true },
       { ve: '.jg-elige__opt:not([disabled])', cuantos: 4 },
       { ve: '#foot-primary[disabled]', texto: 'Listo' },
       { ve: '.lesson-aviso--nuez', falta: true }]
    )
  };
})(window);
