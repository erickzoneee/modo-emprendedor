(function (E) { 'use strict';
  var ELENCO = E.ELENCO, DETALLES = E.DETALLES, tono = E.tono, brazo = E.brazo, mano = E.mano,
      palma = E.palma, flor = E.flor, palomita = E.palomita, tache = E.tache, corazon = E.corazon,
      globo = E.globo, OSCURO = E.OSCURO, LINEA = E.LINEA;
  /* Don Ramiro — el callado de colmillo. Calvo, de bigotazo gris y lentes
     redondos a media nariz. El bigote es su semáforo: en reposo, horizontal;
     si le late, puntas arriba; si se va, puntas abajo; si se ríe, se lo tapa. */
  E.viste('ramiro', {
    piel: '#D79B70', pelo: '#B9BEC9', cejas: '#8F95A2', grosorCeja: 3.8,
    ropa: '#F2E8D5', chaleco: '#8A5A2B', cuerpo: 'ancho',
    ojosY: -5, sinBoca: true, rubor: .3,
    caras: { reposo: 'sereno', acierto: 'sereno', fallo: 'feliz', sorpresa: 'sorpresa', seva: 'sereno' },
    extras: ['seva']
  });

  DETALLES.ramiro = function (p, momento) {
    var ARMAZON = '#23232E', GRIS = '#9AA3B2', GRIS_OSC = '#5B6474';

    /* Bigote: dos mitades que giran desde el centro (60, 72).
       ang < 0 sube las puntas, ang > 0 las baja. */
    function bigote(ang) {
      var borde = '" fill="' + p.pelo + '" stroke="' + tono(p.pelo, -.26) + '" stroke-width="1.1" stroke-linejoin="round"/>';
      var hebra = '" stroke="' + tono(p.pelo, -.16) + '" stroke-width="1.6" fill="none" stroke-linecap="round"/>';
      return '<g transform="rotate(' + (-ang) + ' 60 72)"><g class="bigote-i">' +
          '<path d="M60.5 68.6 C55 66.2 44 67 33.5 71 C40 76 52 79.2 60.5 76.8Z' + borde +
          '<path d="M55 72 Q48 71 41 72.4' + hebra + '</g></g>' +
        '<g transform="rotate(' + ang + ' 60 72)"><g class="bigote-d">' +
          '<path d="M59.5 68.6 C65 66.2 76 67 86.5 71 C80 76 68 79.2 59.5 76.8Z' + borde +
          '<path d="M65 72 Q72 71 79 72.4' + hebra + '</g></g>' +
        '<ellipse cx="60" cy="72.5" rx="4.2" ry="4.3" fill="' + p.pelo + '"/>';
    }

    /* Calculadora de 23 x 25 (más cuadrada que un celular) centrada en (cx, cy)
       y girada `ang` grados. lado: 'lomo' (la espalda, hacia ti: tapa de pilas
       con su tornillo, dos patitas de goma y la pantalla verde asomando por el
       canto de arriba), 'frente' (teclas y pantalla) o 'ambos' (se ve el lomo y
       el frente espera escondido para el tic). */
    function calcu(cx, cy, ang, lado) {
      var x = cx - 11.5, y = cy - 12.5, teclas = '';
      function n(v) { return Math.round(v * 10) / 10; }
      [0, 1].forEach(function (f) {
        [0, 1, 2].forEach(function (c) {
          if (f + c < 3) teclas += 'M' + n(x + 2.9 + c * 6.4) + ' ' + n(y + 11.9 + f * 6.2) + 'h4.4v4.2h-4.4Z';
        });
      });
      var lomo = '<g class="calcu-lomo">' +
        '<path d="M' + n(x + 4.5) + ' ' + n(y - .5) + ' h14" stroke="#8FE39A" stroke-width="2" stroke-linecap="round"/>' +
        '<rect x="' + n(x + 4.5) + '" y="' + n(y + 6.4) + '" width="14" height="11.2" rx="1.6" fill="#838C9C"/>' +
        '<path d="M' + n(x + 8.6) + ' ' + n(y + 9.6) + ' h5.8" stroke="' + GRIS_OSC + '" stroke-width="1.7" stroke-linecap="round"/>' +
        '<circle cx="' + n(x + 11.5) + '" cy="' + n(y + 14.2) + '" r="1.9" fill="#D5DAE3" stroke="' + GRIS_OSC + '" stroke-width="1"/>' +
        '<path d="M' + n(x + 4.4) + ' ' + n(y + 21.5) + ' h3.4 M' + n(x + 15.2) + ' ' + n(y + 21.5) + ' h3.4" stroke="' + GRIS_OSC + '" stroke-width="2.4" stroke-linecap="round"/></g>';
      var frente = '<g class="calcu-frente"' + (lado === 'ambos' ? ' opacity="0"' : '') + '>' +
        '<rect x="' + n(x + 2.5) + '" y="' + n(y + 3) + '" width="18" height="6.5" rx="1.4" fill="#8FE39A" stroke="#3E8F55" stroke-width="1"/>' +
        '<path d="' + teclas + '" fill="#EEF1F6" stroke="#EEF1F6" stroke-width=".9" stroke-linejoin="round"/>' +
        '<rect x="' + n(x + 15.3) + '" y="' + n(y + 17.6) + '" width="5.2" height="5.2" rx="1" fill="#FF9A3C"/></g>';
      return '<g transform="rotate(' + ang + ' ' + cx + ' ' + cy + ')"><g class="calcu"><g class="calcu-giro">' +
        '<rect x="' + x + '" y="' + y + '" width="23" height="25" rx="3.2" fill="' + GRIS + '" stroke="' + GRIS_OSC + '" stroke-width="1.4"/>' +
        (lado === 'frente' ? frente : lado === 'lomo' ? lomo : lomo + frente) + '</g></g></g>';
    }

    /* ---- lo que no cambia ---- */
    var chaleco =
      '<g class="hombros">' +
        '<path d="M19 141 C18 99 36 88 51 87 L58 114 L56 141Z M101 141 C102 99 84 88 69 87 L62 114 L64 141Z" fill="' + p.chaleco + '" stroke="' + LINEA + '" stroke-width="1.2"/>' +
        '<path d="M52 87 L58 97 L60 88Z M68 87 L62 97 L60 88Z" fill="#FFFDF7" stroke="' + LINEA + '" stroke-width="1"/>' +
        /* la nota de remisión rosa asoma de la bolsa del pecho */
        '<g transform="rotate(7 75 105)"><rect x="70.5" y="99.5" width="9.5" height="11" rx="1" fill="#FF8DB8" stroke="#D4588B" stroke-width="1"/>' +
        '<path d="M72.6 103.4 h5.3" stroke="#D4588B" stroke-width="1.6" stroke-linecap="round"/></g>' +
        '<rect x="67" y="108" width="16.5" height="12" rx="2" fill="' + tono(p.chaleco, -.16) + '"/>' +
        '<path d="M67 108 h16.5" stroke="' + tono(p.chaleco, -.36) + '" stroke-width="1.8" stroke-linecap="round"/>' +
      '</g>';

    var mechones =
      '<g fill="' + p.pelo + '">' +
        '<circle cx="31" cy="43" r="5.5"/><circle cx="28.5" cy="50" r="6"/><circle cx="29.5" cy="57.5" r="5.5"/>' +
        '<circle cx="89" cy="43" r="5.5"/><circle cx="91.5" cy="50" r="6"/><circle cx="90.5" cy="57.5" r="5.5"/>' +
      '</g>' +
      /* lápiz rojo detrás de la oreja: la punta asoma junto a la calva */
      '<path d="M28.5 61 L32.2 35" stroke="#E23B3B" stroke-width="3.8"/>' +
      '<path d="M32.2 35 L32.75 31.2" stroke="#E8C98A" stroke-width="3.8"/>' +
      '<path d="M32.8 30.8 L33.05 29.2" stroke="#3A2A20" stroke-width="2.2" stroke-linecap="round"/>';

    var patillas =
      '<g fill="' + p.pelo + '"><circle cx="35" cy="44.5" r="3.6"/><circle cx="33.8" cy="51" r="3.8"/><circle cx="85" cy="44.5" r="3.6"/><circle cx="86.2" cy="51" r="3.8"/></g>';

    var lentes =
      '<ellipse cx="49" cy="31" rx="6.5" ry="2.8" fill="#FFFFFF" opacity=".28" transform="rotate(-24 49 31)"/>' +
      '<path d="M56.8 63 Q60 67.4 63.2 63" stroke="' + tono(p.piel, -.22) + '" stroke-width="2" fill="none" stroke-linecap="round"/>' +
      '<circle cx="49" cy="59.5" r="6.3" fill="rgba(214,236,255,.36)" stroke="' + ARMAZON + '" stroke-width="2.3"/>' +
      '<circle cx="71" cy="59.5" r="6.3" fill="rgba(214,236,255,.36)" stroke="' + ARMAZON + '" stroke-width="2.3"/>' +
      '<path d="M55.3 58.6 Q60 56.4 64.7 58.6 M42.8 58.4 L34 56.2 M77.2 58.4 L86 56.2" stroke="' + ARMAZON + '" stroke-width="2.1" fill="none" stroke-linecap="round"/>' +
      '<path class="brillo" d="M47 63.3 L50.4 56.2 M69 63.3 L72.4 56.2" stroke="#FFFFFF" stroke-width="2.2" stroke-linecap="round" opacity="0"/>';

    /* brazo del lado izquierdo del cuadro: sostiene la calculadora contra el pecho */
    var zurdaPecho = brazo('M29 104 L20 123 L33 118', p.ropa, 12.5);
    /* en el tic es esta mano la que toca la tecla: se aprieta contra la calculadora */
    var manoPecho = '<g class="mano-tecla">' + mano(35.5, 116, p.piel, 6.2) + '</g>';

    var d = { atras: mechones, cuerpo: chaleco, pelo: patillas };

    if (momento === 'acierto') {
      /* trato: puntas arriba, baja la calculadora y tiende la mano al frente */
      d.rostro = ['chicos', 'neutras', 'leve'];
      d.cara = lentes + bigote(-19);
      d.brazos =
        brazo('M29 104 Q18 112 21 121', p.ropa, 12.5) + calcu(33, 125.5, 10, 'frente') + mano(22.5, 121, p.piel, 6) +
        brazo('M91 104 L98 119 L73 121', p.ropa, 13) +
        '<g class="mano-trato">' + palma(64, 120, p.piel, 10.5) + '</g>';
    } else if (momento === 'fallo') {
      /* le regalaron de más: se tapa el bigote porque se está riendo (cara 'feliz') */
      d.cara = lentes + bigote(-12);
      d.brazos = '<g class="risa">' +
        zurdaPecho + calcu(42, 104, -14, 'lomo') + manoPecho +
        brazo('M91 104 L100 93 L68 77', p.ropa, 13) + mano(61, 73.5, p.piel, 8.6) +
        '<path d="M16 97 q-3.4 -4 -1.2 -8.5 M10 101 q-2.6 -3 -1 -6.5 M107.5 85 q3.4 -4 1.2 -8.5 M112.5 90 q2.6 -3 1 -6.5" stroke="' + GRIS + '" stroke-width="2.2" fill="none" stroke-linecap="round"/>' +
        '</g>';
    } else if (momento === 'sorpresa') {
      /* ¡épale!: cejas arriba y suelta el bigote; las puntas apenas respingan
         (arriba del todo solo en el trato) */
      d.rostro = ['abiertos', 'arriba', 'o'];
      d.cara = lentes + bigote(-8);
      d.brazos =
        zurdaPecho + calcu(42, 101, -17, 'lomo') + manoPecho +
        brazo('M91 104 L102 112 L99 87', p.ropa, 13) + mano(98.5, 81.5, p.piel, 6.6);
    } else if (momento === 'seva') {
      /* no le cedieron nada: calculadora boca abajo, puntas abajo y se va de lado */
      d.rostro = ['chicos', 'una', 'plana'];
      d.mirada = [-2.6, -1];
      d.desliza = 12;
      d.cara = lentes + bigote(16);
      d.brazos =
        brazo('M29 104 L20 119 L29 124', p.ropa, 12.5) + calcu(39, 127, 96, 'lomo') + mano(31, 124, p.piel, 6.2) +
        brazo('M91 104 Q97 116 93 127', p.ropa, 12.5) + mano(92.5, 129, p.piel, 6);
    } else {
      /* reposo: calculadora contra el pecho, volteada hacia él; la otra mano alisa el bigote */
      d.cara = lentes + bigote(0);
      d.brazos =
        zurdaPecho +
        '<g class="diestra">' + brazo('M91 104 L100 115 L85 80', p.ropa, 13) + mano(83, 74.5, p.piel, 6.2) + '</g>' +
        calcu(42, 102, -8, 'ambos') + manoPecho;
    }
    return d;
  };
})(window.Elenco);
