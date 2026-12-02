(function (E) { 'use strict';
  var ELENCO = E.ELENCO, DETALLES = E.DETALLES, tono = E.tono, brazo = E.brazo, mano = E.mano,
      palma = E.palma, flor = E.flor, palomita = E.palomita, tache = E.tache, corazon = E.corazon,
      globo = E.globo, OSCURO = E.OSCURO, LINEA = E.LINEA;
  /* Doña Lupe, la reina del pilón.
     Silueta: un jarrito con dos asas (brazos en jarra) y una bolita arriba (el chongo).
     Semáforo: su monedero verde botella. Cerrado contra la cadera, duda; arriba y
     abierto con una moneda que brinca, compra; apretado contra el pecho, no la convenciste. */
  E.viste('lupe', {
    piel: '#C98A5E', pelo: '#C3C7D0', cejas: '#8E929C', ropa: '#C8433A', cuerpo: 'normal',
    caras: { reposo: 'sospecha', acierto: 'feliz', fallo: 'aburrido', sorpresa: 'sorpresa', pilon: 'astuto' },
    extras: ['pilon']   /* le bajaste el precio sin pelear: sonríe de lado y estira la mano por su pilón */
  });

  DETALLES.lupe = function (p, momento) {
    var VERDE = '#1F7A55', VERDE_OSC = '#0F4A33', ORO = '#F7BE2A', ORO_OSC = '#B57C0C',
        CREMA = '#FFF1D6', PASADOR = '#E4372F', G = 11.5;

    /* ---- el monedero (semáforo), dibujado alrededor de 0,0 ---- */
    function monedero(x, y, giro, abierto, escala) {
      var bolita = function (bx, by) {
        return '<circle cx="' + bx + '" cy="' + by + '" r="2.2" fill="' + ORO + '" stroke="' + ORO_OSC + '" stroke-width=".9"/>';
      };
      /* la boquilla dorada: un trazo con su contorno */
      var aro = function (d, w) {
        return '<path d="' + d + '" stroke="' + ORO_OSC + '" stroke-width="' + (w + 1.5) + '" fill="none" stroke-linecap="round"/>' +
               '<path d="' + d + '" stroke="' + ORO + '" stroke-width="' + w + '" fill="none" stroke-linecap="round"/>';
      };
      var panza = ' C11.2 5 6 10 0 10 C-6 10 -11.2 5 -9.5 -3Z" fill="' + VERDE + '" stroke="' + VERDE_OSC + '" stroke-width="1.4" stroke-linejoin="round"/>';
      var brillo = '<path d="M-5.6 2.4 Q-4.8 6 -1.2 6.9" stroke="' + tono(VERDE, .38) + '" stroke-width="1.8" fill="none" stroke-linecap="round"/>';
      return '<g transform="translate(' + x + ' ' + y + ') rotate(' + giro + ') scale(' + (escala || 1) + ')"><g class="monedero">' +
        (abierto
          /* abierto: el aro de atrás se levanta, el de delante se queda casi recto; una bolita en cada aro */
          ? '<path d="M-9.5 -3 Q0 -15.5 9.5 -3Z" fill="' + VERDE_OSC + '"/>' + aro('M-9.5 -3 Q0 -15.5 9.5 -3', 2.3) + bolita(-3.2, -9.3) +
            '<path d="M-9.5 -3 H9.5' + panza + brillo + aro('M-9.5 -3 Q0 0 9.5 -3', 2.3) + bolita(3.4, -1)
          /* cerrado: boquilla curva con las dos bolitas juntas al centro */
          : '<path d="M-9.5 -3 Q0 -7 9.5 -3' + panza + brillo + aro('M-9.6 -3 Q0 -7 9.6 -3', 3) + bolita(-1.9, -7.7) + bolita(1.9, -7.7)) +
      '</g></g>';
    }

    /* ---- la bolsa del mandado: cuelga del codo y se mece ---- */
    function bolsa(dx, dy) {
      return '<g transform="translate(' + dx + ' ' + dy + ')"><g class="bolsa">' +
        '<path d="M101.5 129 C101 113.5 110 113 110.8 129 M104 129 C103.6 115.5 112.6 115 113 129" stroke="' + VERDE + '" stroke-width="2.2" fill="none" stroke-linecap="round"/>' +
        '<path d="M98 126.5 H114.5 L113.6 140 Q113.4 142 111.4 142 H101.1 Q99.1 142 98.9 140Z" fill="#2FA36B" stroke="' + LINEA + '" stroke-width="1.2" stroke-linejoin="round"/>' +
        '<path d="M101.4 127.5 H104.6 V141 H101.4Z M107.9 127.5 H111.1 V141 H107.9Z" fill="#F46BA6"/>' +
        '<path d="M98.7 128 H113.8" stroke="' + VERDE + '" stroke-width="2.4" stroke-linecap="round"/>' +
      '</g></g>';
    }

    /* ---- brazos ---- */
    var ASA_I = 'M35 103 C17 99 10 109 13 117 C15.5 125 21 131 29 132.5';
    var ASA_D = 'M85 103 C103 99 110 109 107 117 C104.5 125 99 131 91 132.5';
    var jarraI = brazo(ASA_I, p.ropa, G) + monedero(37.5, 128, -10, false, 1.15) + mano(28, 134, p.piel, 6);
    var jarraD = brazo(ASA_D, p.ropa, G) + mano(91.5, 133, p.piel, 6) + bolsa(-2, 0);

    var brazos, extra = {};
    if (momento === 'acierto') {
      /* deshace la jarra: levanta el monedero abierto y brinca la moneda */
      brazos = jarraD +
        brazo('M35 104 Q12 108 18 90', p.ropa, G) +
        '<g class="moneda"><path d="M13.5 59.8 v2.2 M22.5 59.8 v2.8" stroke="' + ORO + '" stroke-width="1.9" stroke-linecap="round"/>' +
          '<circle cx="18" cy="51.5" r="5.8" fill="#FFC800" stroke="' + ORO_OSC + '" stroke-width="1.5"/>' +
          '<circle cx="18" cy="51.5" r="2.5" fill="none" stroke="#FFE58A" stroke-width="1.7"/></g>' +
        monedero(18, 78, 0, true, 1.2) + mano(18, 90.5, p.piel, 6);
    } else if (momento === 'fallo') {
      /* lo aprieta contra el pecho con las dos manos; se le van los ojos a la esquina */
      brazos = brazo('M85 104 L104 121 L71 115', p.ropa, G) + bolsa(-5, -3) +
        brazo('M35 104 L16.5 121 L49 115', p.ropa, G) +
        monedero(60, 108.5, 0, false, 1.12) +
        mano(47.5, 115, p.piel, 6) + mano(72.5, 115, p.piel, 6);
      extra = { mirada: [-2.4, -.8] };
    } else if (momento === 'sorpresa') {
      /* mano al pecho; el monedero sigue cerrado en la cadera */
      brazos = jarraI + brazo('M85 104 L104 121 L77 111', p.ropa, G) + bolsa(-5, -3) + mano(74.5, 110, p.piel, 6.5);
    } else if (momento === 'pilon') {
      /* estira la mano abierta: «¿y mi pilón?» */
      brazos = jarraI + brazo('M85 104 Q95 121 104 110', p.ropa, G) + bolsa(-13, -3) +
        '<g class="palma">' + palma(105.5, 107.5, p.piel, 8) + '</g>';
      extra = { mirada: [.9, .4] };
    } else {
      brazos = jarraD + jarraI;
    }

    var d = {
      atras:
        '<g class="chongo">' +
          '<path d="M40 10.5 L80 22.5" stroke="' + PASADOR + '" stroke-width="3.4" stroke-linecap="round"/>' +
          '<circle cx="40" cy="10.5" r="3" fill="' + PASADOR + '"/>' +
          '<circle cx="60" cy="17.5" r="12.5" fill="' + p.pelo + '"/>' +
          '<path d="M52.5 12.5 Q59 8.5 66.5 11.5" stroke="' + tono(p.pelo, -.15) + '" stroke-width="1.7" fill="none" stroke-linecap="round"/>' +
        '</g>',
      cuerpo:
        /* mandil crema: tirantes, peto, falda y la bolsa con la flor que le bordó Vale */
        '<path d="M50.5 89 L47 97 M69.5 89 L73 97" stroke="' + CREMA + '" stroke-width="4.6" stroke-linecap="round"/>' +
        '<path d="M46 96 H74 L76 111 L87 115 L89 141 H31 L33 115 L44 111Z" fill="' + CREMA + '" stroke="' + LINEA + '" stroke-width="1.2" stroke-linejoin="round"/>' +
        '<path d="M53 120 H79 V132 Q79 139 72 139 H60 Q53 139 53 132Z" fill="' + tono(CREMA, -.06) + '" stroke="#D8B886" stroke-width="1.6" stroke-linejoin="round"/>' +
        flor(64.5, 129.5, 1.15),
      oreja:
        '<circle cx="31" cy="64.5" r="2.6" fill="#FFF8E7" stroke="#BFA77A" stroke-width="1"/>' +
        '<circle cx="89" cy="64.5" r="2.6" fill="#FFF8E7" stroke="#BFA77A" stroke-width="1"/>',
      cara:
        '<path d="M38 53 l-4 -1.8 M38 57 l-4 1.2 M82 53 l4 -1.8 M82 57 l4 1.2" stroke="' + tono(p.piel, -.28) + '" stroke-width="1.6" stroke-linecap="round"/>' +
        '<circle cx="73" cy="71.5" r="1.4" fill="#5A3A2A"/>',
      pelo:
        '<path d="M31.5 54 C28 12.7 92 12.7 88.5 54 C86 40 74 31 60 33 C46 31 34 40 31.5 54Z" fill="' + p.pelo + '"/>' +
        '<path d="M42 37 C47 31.5 54 30 59.5 31" stroke="' + tono(p.pelo, -.15) + '" stroke-width="1.7" fill="none" stroke-linecap="round"/>',
      brazos: brazos
    };
    for (var k in extra) d[k] = extra[k];
    return d;
  };
})(window.Elenco);
