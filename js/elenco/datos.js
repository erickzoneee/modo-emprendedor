/* ==========================================================================
   EL ELENCO — los datos

   Los cinco vecinos del barrio y Chispa: lo que se lee de cada quien y cómo
   reaccionan. Es el primer archivo del módulo y el que publica su único
   nombre global, `window.Elenco`; los demás (dibujo.js, un archivo por
   personaje y escena.js) le cuelgan lo suyo, en ese orden.

   Aquí no hay nada que necesite navegador: `tools/check-elenco.js` y el
   verificador de lecciones lo cargan con un `window` de mentira.
   Las reglas de dibujo están en js/elenco/LEEME.md.
   ========================================================================== */
(function (w) {
  'use strict';

  /* =================================================================
     EL ELENCO — quién es cada quien
     Aquí va lo que se lee (edad, historia, muletillas, frases). Lo que se ve
     (colores, complexión, caras) lo pone el archivo de cada personaje.

     La idea que los une: aquí nadie es villano. Cada vecino cuida su peso y
     cuenta en su propia moneda (pilones, conchas, likes, «ahoritas»,
     docenas). Esa manía es la lección, y un objeto suyo te avisa al instante
     si la manejaste. Chispa lo regresa a pesos con «¿y cuánto te queda?».

     Los cuatro momentos: reposo, acierto, fallo y sorpresa.
     ================================================================= */
  var ELENCO = {
    lupe: {
      nombre: 'Doña Lupe', edad: 61, rol: 'La reina del pilón',
      lema: 'La más difícil de convencer del barrio. Regatea por deporte y respeta a quien defiende su precio.',
      bio: 'Lleva 30 años con su fonda, donde cuelga un letrero: «Aquí no se regatea». Afuera regatea hasta el cilantro, pero le fía el almuerzo a quien anda corto.',
      habla: ['Ay, corazón', '¿Cuánto es lo menos?', '¿Y mi pilón?'],
      encanta: 'un buen argumento… y su pilón',
      choca: 'que le bajen el precio sin pelear',
      moneda: 'pilones',
      senal: 'Su monedero: cerrado, duda; abierto, compra.',
      chiste: 'Vendas lo que vendas, pide seis… «y el pilón, que sean siete».',
      relacion: 'Lleva 20 años regateándole el frijol a Don Ramiro. Los dos lo disfrutan como partida de dominó.',
      ensena: 'contestar «está caro» con lo que te hace distinto, sin bajar el precio',
      frases: {
        reposo: '«Ay, corazón… ¿y por qué tan caro? Convénceme.»',
        acierto: '«Ándale pues, así sí. Apúntame seis… ¿y mi pilón?»',
        fallo: '«¡Ay, no! Con eso no abro el monedero.»',
        sorpresa: '«¡Ah, caray! Me dejaste sin nada que regatear.»'
      }
    },
    beto: {
      nombre: 'Beto', edad: 39, rol: 'El panadero que ya la regó por ti',
      lema: 'Todo lo cuenta en conchas, y sus tropiezos traen número.',
      bio: 'Abrió su panadería hace seis años vendiendo al tanteo, y el primero quemó 200 conchas. Guarda la número 200 en un frasco junto a la caja, y hoy apunta en su libreta hasta el pilón.',
      habla: ['¿Qué crees?', 'En conchas son…', '¡De rechupete!'],
      encanta: 'cerrar el día y que la caja cuadre',
      choca: 'tirar pan frío al final del día',
      moneda: 'conchas',
      senal: 'Su gorro se esponja o se desinfla, y su libreta enseña palomita o tache.',
      chiste: 'Todo lo convierte a conchas: «eso me costó cuarenta conchas».',
      relacion: 'Doña Lupe le sacaba dos bolillos de pilón al día: 730 al año. Se los sigue dando, pero ya van en el precio.',
      ensena: 'sacar el costo completo de cada pieza y ver cuánto te queda',
      frases: {
        reposo: '«Te cuento cómo la regué, para que tú no.»',
        acierto: '«¡De rechupete! Esa cuenta a mí me costó un año.»',
        fallo: '«No pasa nada: yo quemé doscientas conchas así.»',
        sorpresa: '«¡Órale! Eso ni en mi libreta venía apuntado.»'
      }
    },
    vale: {
      nombre: 'Vale', edad: 24, rol: 'La artista de los mil likes',
      lema: 'Borda precioso, cuenta corazones y esconde el precio por pena.',
      bio: 'Borda como le enseñó su abuela en Oaxaca: cada blusa le lleva tres tardes. Vende por Instagram desde su cuarto; su mejor foto juntó mil likes y ni un pedido.',
      habla: ['Literal', 'Me muero', '¡No manches!'],
      encanta: 'que le pregunten «¿tienes en mi talla?»',
      choca: 'que le digan «qué bonito» y se vayan',
      moneda: 'likes',
      senal: 'Su aro de luz: se prende si aciertas y se apaga si fallas.',
      chiste: 'Canta sus likes como si fueran ventas: «¡mil, literal!».',
      relacion: 'Mau le da like a todas sus fotos y nunca le ha comprado: un like no es un pedido.',
      ensena: 'ver tu anuncio con ojos de cliente: precio a la vista y foto clara',
      frases: {
        reposo: '«Oye, ¿tú lo comprarías? Literal mil likes y nada.»',
        acierto: '«¡No manches! Tienes ojo de cliente. Ya lo cambié.»',
        fallo: '«Me muero… yo también me iba con esa.»',
        sorpresa: '«¿O sea que el precio sí va en la foto?»'
      }
    },
    mau: {
      nombre: 'Mau', edad: 19, rol: 'El fantasma del «info?»',
      lema: 'Pregunta el precio, dice «ahorita» y se hace humo de pura pena.',
      bio: 'Estudia por las tardes y reparte en moto los fines de semana. Trae 4% de pila y cinco chats preguntando el mismo precio. No es grosero: le da pena decir «no me alcanza».',
      habla: ['info?', 'ahorita te aviso', 'va va'],
      encanta: 'que le pregunten para qué lo quiere',
      choca: 'los catálogos de cuarenta fotos y los audios largos',
      moneda: '«ahoritas»',
      senal: 'Sus audífonos: puestos, no te oye; al cuello, te está escuchando.',
      chiste: 'Su «ahorita» no tiene hora: puede ser en cinco minutos o el jueves.',
      relacion: 'Come diario en la fonda de Doña Lupe. Ahí nunca dice «deja lo pienso»: a las cuatro se acaba el guisado.',
      ensena: 'cerrar por chat: preguntar primero y apartar con anticipo y fecha',
      frases: {
        reposo: '«q onda, info? nomas ando viendo jaja»',
        acierto: '«va va, ya te transferi, te mando captura»',
        fallo: '«mmm deja lo pienso y ahorita te aviso»',
        sorpresa: '«a poco se puede apartar con cien??»'
      }
    },
    ramiro: {
      nombre: 'Don Ramiro', edad: 64, rol: 'El callado de colmillo',
      lema: 'Aprieta con puro silencio, hace números y cumple lo que pacta con la mano.',
      bio: 'Llegó a la central de abasto a los catorce, cargando bultos, y hoy tiene su propia bodega. Usa la misma calculadora desde 1994 y nunca ha roto un trato cerrado de mano.',
      habla: ['A ver, a ver…', '¿Y por docena?', 'Ni usted ni yo'],
      encanta: 'un trato donde ganan los dos',
      choca: 'que le digan «póngale usted el precio»',
      moneda: 'docenas',
      senal: 'Su bigote: puntas arriba, le late; puntas abajo, no.',
      chiste: 'Se queda callado tres segundos. Si bajas más: «Je. Y eso que yo no dije nada».',
      relacion: 'Le surte la harina a Beto desde que abrió: le fió sus primeros tres bultos «a la palabra».',
      ensena: 'negociar por mayoreo: bajar solo a cambio de algo',
      frases: {
        reposo: '«A ver, a ver… hagamos números: ¿cuánto me deja?»',
        acierto: '«Así sí: usted cede, yo cedo. Trato hecho.»',
        fallo: '«Je, je… hasta me dio pena. Cuide su trabajo.»',
        sorpresa: '«¡Épale! Ya se sabe sus números, ¿eh?»'
      }
    }
  };

  /* Chispa es una foto 3D por pose y no se puede redibujar: su personalidad
     vive en lo que dice y en qué foto sale en cada momento. Nunca regaña: al
     fallar se pone triste medio segundo y enseguida te explica. La foto
     «sorpresa» nunca premia; se guarda para los giros. */
  var CHISPA = {
    nombre: 'Chispa', edad: null, rol: 'Tu cómplice de bolsillo',
    lema: 'Te echa porras, festeja antes de hacer la cuenta y jamás regaña.',
    bio: 'Brotó de la primera idea que alguien del barrio apuntó en una servilleta. Se sabe a cómo da Beto la concha, y lleva la cuenta de tus intentos, nunca de tus errores.',
    habla: ['¡Chispas!', 'Va de nuez', '¿Y cuánto te queda?'],
    encanta: 'que lo intentes otra vez',
    choca: 'que regales tu trabajo por pena',
    moneda: 'pesos: «¿y cuánto te queda?»',
    senal: 'Si aciertas dice «tú»; si fallas, dice «nos».',
    chiste: 'Ve una moneda y festeja antes de hacer la cuenta.',
    relacion: 'Beto fue el primero que le hizo caso. De esa cuenta nació su libreta.',
    ensena: 'parar un segundo antes de festejar: apalabrado no es cobrado',
    fotos: { reposo: 'feliz', acierto: 'celebrando', fallo: 'triste', sorpresa: 'sorpresa' },
    /* Dentro de la lección Chispa no es la foto: es la dibujada, la misma del
       mapa (Mascot). Esta es la cara que le toca en cada momento del pie: al
       fallar, `fallo` y enseguida `explica`. La de sorpresa no está a
       propósito: dibujada se confunde con la de celebrar, así que un giro se
       pinta como cualquier fallo y lo cuenta el vecino. */
    caras: { reposo: 'happy', acierto: 'party', dinero: 'money', fallo: 'sad', explica: 'think' },
    /* Los títulos del pie, tal como los aprobó el panel (lab/elenco/biblia.json,
       final.guion). Rotan. Si aciertas habla de «tú»; si fallas, de «nos».
       «Va de nuez» va primero porque promete otra vuelta: en el repaso, donde
       ya no la hay, solo rotan los otros dos. */
    hoja: {
      acierto: ['¡Esa la sacaste tú!', '¡Ya prendió!', '¡Así se hace!'],
      fallo: ['Va de nuez', 'Nos agarró en curva', 'Casi la sacamos']
    },
    frases: {
      reposo: '«Tú dale sin prisa; yo aquí te echo porras.»',
      acierto: '«¡Esa la sacaste tú! Yo nomás brinqué.»',
      fallo: '«Esa nos agarró en curva. Va de nuez.»',
      sorpresa: '«¡Chispas! Esa ni yo la vi venir.»'
    }
  };

  /* -----------------------------------------------------------------
     CÓMO REACCIONA CADA QUIEN
     `acierta` y `falla` son el momento que pone el vecino cuando la lección
     no le pide otro; `gesto` es el movimiento que acompaña a cada momento
     ('brinca' o 'niega'; si no está, ninguno).

     Don Ramiro es la excepción a propósito. Su `fallo` es una risa («Je,
     je… hasta me dio pena») pensada para el regateo en el que le regalaste
     el precio; en cualquier otro ejercicio se leería como burla, y aquí
     nadie se burla. Por eso, por defecto, cuando fallas pone `seva`: la
     calculadora boca abajo y se hace a un lado. Su `fallo` solo sale si un
     regateo lo pide, y entonces sí brinca: es la risa.
     ----------------------------------------------------------------- */
  var GESTOS = {
    lupe:   { acierta: 'acierto', falla: 'fallo', gesto: { acierto: 'brinca', fallo: 'niega' } },
    beto:   { acierta: 'acierto', falla: 'fallo', gesto: { acierto: 'brinca' } },
    vale:   { acierta: 'acierto', falla: 'fallo', gesto: { acierto: 'brinca' } },
    mau:    { acierta: 'acierto', falla: 'fallo', gesto: { acierto: 'brinca' } },
    ramiro: { acierta: 'acierto', falla: 'seva',  gesto: { acierto: 'brinca', fallo: 'brinca' } }
  };

  /* Los cuatro momentos que tiene todo el mundo. Los propios de cada quien
     (`pilon`, `seva`) los declara su archivo de dibujo en `extras`. */
  var MOMENTOS = ['reposo', 'acierto', 'fallo', 'sorpresa'];

  /* Con hasOwnProperty y no con `ELENCO[id]`: «constructor» o «toString»
     también dan algo en un objeto cualquiera, y no son vecinos. */
  function existe(id) {
    return typeof id === 'string' && Object.prototype.hasOwnProperty.call(ELENCO, id);
  }

  function ids() { return Object.keys(ELENCO); }

  /** El nombre con el que se le presenta: «Doña Lupe». Vacío si no existe. */
  function nombre(id) { return existe(id) ? ELENCO[id].nombre : ''; }

  /** Los momentos en los que se le puede pintar. Vacío si no existe. */
  function momentos(id) {
    return existe(id) ? MOMENTOS.concat(ELENCO[id].extras || []) : [];
  }

  /** El gesto que acompaña a un momento: 'brinca', 'niega' o '' (ninguno). */
  function gesto(id, momento) {
    var g = existe(id) && GESTOS[id] ? GESTOS[id].gesto : null;
    return (g && Object.prototype.hasOwnProperty.call(g, momento) && g[momento]) || '';
  }

  /** Cómo reacciona por defecto al acertar o al fallar: { momento, gesto }. */
  function reaccion(id, acerto) {
    var g = existe(id) ? GESTOS[id] : null;
    var m = acerto ? (g ? g.acierta : 'acierto') : (g ? g.falla : 'fallo');
    return { momento: m, gesto: gesto(id, m) };
  }

  w.Elenco = {
    ELENCO: ELENCO, CHISPA: CHISPA,
    ids: ids, existe: existe, nombre: nombre, momentos: momentos,
    reaccion: reaccion, gesto: gesto
  };
})(window);
