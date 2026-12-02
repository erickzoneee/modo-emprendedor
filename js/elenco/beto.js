(function (E) { 'use strict';
  var ELENCO = E.ELENCO, DETALLES = E.DETALLES, tono = E.tono, brazo = E.brazo, mano = E.mano,
      palma = E.palma, flor = E.flor, palomita = E.palomita, tache = E.tache, corazon = E.corazon,
      globo = E.globo, OSCURO = E.OSCURO, LINEA = E.LINEA;
  /* Beto — el panadero que ya la regó por ti.
     Silueta: un brazo arriba con el lápiz a la altura del gorro y la libreta
     contra la panza. El gorro es su termómetro (normal / esponjado / desinflado)
     y la libreta su semáforo (tapa con concha / palomita verde / su propio tache). */
  E.viste('beto', {
    piel: '#E0A679', pelo: '#3A2A20', ropa: '#F4F4F7', cuerpo: 'ancho', rubor: .6, bocaY: 1.5,
    caras: { reposo: 'contento', acierto: 'risa', fallo: 'apenada', sorpresa: 'sorpresa' },
    extras: []
  });

  DETALLES.beto = function (p, momento) {
    var ac = momento === 'acierto', fa = momento === 'fallo', so = momento === 'sorpresa';
    var re = !ac && !fa && !so;
    var GRIS = '#A9B0BE', BANDA = '#C4CAD6', ROJO = '#E0443A', CREMA = '#FFF1D2', TOSTADO = '#CFA468';
    var MEZCLILLA = '#2F6FB0', CORDON = '#E8743B';
    var NX = 57.5, NY = 106;                       /* donde el cordón se amarra a la libreta */

    /* ---- gorro de tres bombas: normal, esponjado (acierto) o desinflado (fallo) ---- */
    function gorro() {
      var b = ac ? [[42, 21, 12, 12], [60, 19.6, 11.6, 11.6], [78, 21, 12, 12]]
            : fa ? [[46.5, 22, 8.5, 8.2], [60, 20, 9.5, 9.2], [73.5, 22, 8.5, 8.2]]
            :      [[46.5, 20.5, 8.5, 8.5], [60, 18, 9.5, 9.5], [73.5, 20.5, 8.5, 8.5]];
      var techo = fa ? 20.5 : ac ? 21 : 19;
      function masa(mas, color) {
        return '<g fill="' + color + '">' + b.map(function (q) {
          return '<ellipse cx="' + q[0] + '" cy="' + q[1] + '" rx="' + (q[2] + mas) + '" ry="' + (q[3] + mas) + '"/>';
        }).join('') +
        '<rect x="' + (39 - mas) + '" y="' + (techo - mas) + '" width="' + (42 + 2 * mas) + '" height="' + (33 - techo + 2 * mas) + '" rx="3"/></g>';
      }
      var pliegues = ac ? 'M51.4 25 Q53 21 50.6 16.5 M68.6 25 Q67 21 69.4 16.5'
                   : fa ? 'M53.3 25 Q54.4 22 52.9 18.6 M66.7 25 Q65.6 22 67.1 18.6'
                   :      'M53.3 25 Q54.4 21.5 52.8 18 M66.7 25 Q65.6 21.5 67.2 18';
      return masa(1.4, GRIS) + masa(0, '#FFFFFF') +
        '<path d="' + pliegues + '" stroke="' + GRIS + '" stroke-width="1.7" fill="none" stroke-linecap="round"/>' +
        '<rect x="39" y="25.5" width="42" height="7.5" rx="2.5" fill="' + BANDA + '"/>';
    }
    var posGorro = ac ? 'rotate(3 60 30)'
                 : fa ? 'translate(16 21.5) rotate(48 60 29)'
                 : so ? 'translate(0 -2.2) rotate(-5 60 30)'
                 :      'rotate(8 60 30)';

    /* ---- lápiz amarillo mocho con goma rosa; (x, y) es el centro del puño ---- */
    function lapiz(x, y, ang) {
      return '<g transform="translate(' + x + ' ' + y + ') rotate(' + ang + ')">' +
        '<path d="M0 -15.5 V9" stroke="' + tono('#FFC800', -.28) + '" stroke-width="7.4" fill="none"/>' +
        '<path d="M0 -15.5 V8" stroke="#FFC800" stroke-width="6" fill="none"/>' +
        '<path d="M-3.4 -15.5 L-1.4 -20.4 Q0 -21.8 1.4 -20.4 L3.4 -15.5Z" fill="#F3D3A0" stroke="' + tono('#F3D3A0', -.3) + '" stroke-width=".8" stroke-linejoin="round"/>' +
        '<path d="M-1.9 -19.2 Q0 -22.6 1.9 -19.2Z" fill="#3A2A20"/>' +
        '<rect x="-3.4" y="5" width="6.8" height="2.8" fill="#9AA3B2"/>' +
        '<path d="M-3.4 7.8 H3.4 V9.6 Q3.4 12 0 12 Q-3.4 12 -3.4 9.6Z" fill="#FF8FB3" stroke="' + tono('#FF8FB3', -.3) + '" stroke-width=".8"/>' +
      '</g>';
    }
    function cordon(ex, ey) {
      return '<path class="cordon" d="M' + ex + ' ' + ey + ' C' + (ex + 1) + ' ' + Math.min(ey + 40, 132) + ' 40 134 ' + NX + ' ' + NY +
             '" stroke="' + CORDON + '" stroke-width="1.8" fill="none" stroke-linecap="round"/>';
    }

    /* ---- libreta roja de espiral: tapa con concha, o la hoja con palomita o tache ---- */
    function libreta() {
      var hoja = ac || fa;
      var w = hoja ? 33 : 30, h = hoja ? 36 : 33, cx = 71, cy = hoja ? 119.5 : 120.5;
      var x = cx - w / 2, y = cy - h / 2, anillos = '';
      for (var i = 0; i < 5; i++) anillos += 'M' + (x + 4 + i * (w - 8) / 4) + ' ' + (y - 2.6) + ' v5.2 ';
      var dentro = hoja
        ? '<rect x="' + (x + 2.4) + '" y="' + (y + 3.4) + '" width="' + (w - 4.8) + '" height="' + (h - 5.8) + '" rx="1.6" fill="#FFF9EC"/>' +
          (ac ? palomita(cx - .6, cy + 2.6, 2.25, '#2FB84F') : tache(cx, cy + 1.6, 2.15, '#F03A3A'))
        : '<circle cx="' + cx + '" cy="' + (cy + 1.6) + '" r="9.4" fill="#E9B26C"/>' +
          '<circle cx="' + cx + '" cy="' + (cy + .6) + '" r="7.8" fill="#FF9CC2"/>' +
          '<path d="M' + cx + ' ' + (cy + 7.4) + ' V' + (cy - 5.6) + ' M' + cx + ' ' + (cy + 7.4) + ' Q' + (cx - 5.4) + ' ' + (cy + 2) + ' ' + (cx - 5.8) + ' ' + (cy - 3.2) +
          ' M' + cx + ' ' + (cy + 7.4) + ' Q' + (cx + 5.4) + ' ' + (cy + 2) + ' ' + (cx + 5.8) + ' ' + (cy - 3.2) + '" stroke="#E0528B" stroke-width="1.7" fill="none" stroke-linecap="round"/>' +
          '<g fill="' + CREMA + '"><circle cx="' + (cx + 9) + '" cy="' + (cy - 11.5) + '" r="1.7"/><circle cx="' + (cx + 11.6) + '" cy="' + (cy - 6.5) + '" r="1.3"/><circle cx="' + (cx + 4.6) + '" cy="' + (cy - 13) + '" r="1.2"/></g>';
      return '<g transform="rotate(' + (fa ? -9 : -5) + ' ' + cx + ' ' + cy + ')"><g class="libreta">' +
        '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="3" fill="' + ROJO + '" stroke="' + tono(ROJO, -.3) + '" stroke-width="1.3"/>' +
        dentro +
        '<path d="' + anillos + '" stroke="#8F97A7" stroke-width="2" fill="none" stroke-linecap="round"/>' +
      '</g></g>';
    }

    /* ---- brazo del lápiz (izquierda del cuadro) ---- */
    var brazoLapiz;
    if (fa) {            /* encoge los hombros: codo abajo, mano hacia fuera */
      brazoLapiz = brazo('M28 98 L15 111 L15.5 95', p.ropa, 13) + lapiz(15.5, 89.5, 30) + mano(15.5, 89.5, p.piel, 6.5) + cordon(9.8, 99.5);
    } else if (so) {     /* del susto se le bota el lápiz de la mano */
      brazoLapiz = brazo('M29 103 Q9 100 14.5 58', p.ropa, 13) + cordon(8.3, 34.2) + mano(15, 52, p.piel, 6.5) + lapiz(16, 25, 40) +
        '<path d="M11.6 39.2 L12.8 43 M16 36.6 L17.4 40.6" stroke="' + GRIS + '" stroke-width="1.9" fill="none" stroke-linecap="round"/>';
    } else if (ac) {     /* lápiz en alto, de festejo */
      brazoLapiz = '<g class="lapicero">' + brazo('M29 103 Q8 99 13 50', p.ropa, 13) + lapiz(13.5, 44, -6) + mano(13.5, 44, p.piel, 6.5) + '</g>' + cordon(14.7, 55.4);
    } else {             /* contando en el aire, a la altura del gorro */
      brazoLapiz = '<g class="lapicero">' + brazo('M29 103 Q9 100 14.5 54', p.ropa, 13) + lapiz(15, 48, 10) + mano(15, 48, p.piel, 6.5) + '</g>' + cordon(13, 59.3);
    }

    /* el pelo vive debajo del gorro: solo se le ve entero cuando el gorro se le resbala */
    var raya = fa ? 35 : so ? 32.5 : 31;

    var hombroY = fa ? 98 : 103;
    var brazoLibreta = brazo('M91 ' + hombroY + ' Q104 ' + (hombroY + 16) + ' 90 126', p.ropa, 13) + mano(87.5, 126, p.piel, 6.5);

    /* harina: el polvito que cae del gorro sobre la libreta (tic) y la nubecita del golpe (acierto) */
    var harina = '';
    if (ac) {
      harina = '<g class="nube" fill="' + CREMA + '" stroke="' + TOSTADO + '" stroke-width="1"><circle cx="49" cy="131" r="4"/><circle cx="43.5" cy="125.5" r="2.8"/><circle cx="41" cy="132.5" r="2"/></g>';
    } else if (re) {
      harina = '<g class="polvo" fill="' + CREMA + '" stroke="' + TOSTADO + '" stroke-width=".8" opacity="0"><circle cx="85" cy="39" r="1.9"/><circle cx="89" cy="44" r="1.5"/><circle cx="83.5" cy="46" r="1.4"/></g>';
    }

    return {
      mirada: fa ? [.6, 1.3] : null,
      cuerpo:
        (fa ? '<ellipse cx="30" cy="98" rx="10" ry="8" fill="' + p.ropa + '" stroke="' + LINEA + '" stroke-width="1.5"/><ellipse cx="90" cy="98" rx="10" ry="8" fill="' + p.ropa + '" stroke="' + LINEA + '" stroke-width="1.5"/>' : '') +
        '<path d="M39 106 L49 90 M81 106 L71 90" stroke="' + MEZCLILLA + '" stroke-width="4.5" fill="none" stroke-linecap="round"/>' +
        '<path d="M50 87 L70 87 L60 101Z" fill="#E2574C"/>' +
        '<path d="M37 105 L83 105 L88 141 L32 141Z" fill="' + MEZCLILLA + '" stroke="' + LINEA + '" stroke-width="1.2"/>',
      cara:
        /* manchón de harina en el cachete */
        '<path d="M36 66.2 C35.4 62.6 39 61.4 41.2 62.8 C43.6 61 47.4 63 46.4 66 C48 68.6 45 71.2 42.4 70 C40 72 35.4 70 36 66.2Z" fill="' + CREMA + '" stroke="' + TOSTADO + '" stroke-width="1.3" stroke-linejoin="round"/>' +
        /* hoyuelo, del lado donde la sonrisa sube */
        (re ? '<path d="M75.4 62.4 Q77.6 65.4 75.8 68.4" stroke="' + tono(p.piel, -.3) + '" stroke-width="1.8" fill="none" stroke-linecap="round"/>' : ''),
      pelo:
        '<path d="M30.65 50 A29.5 29.5 0 0 1 89.35 50 L84.5 50 C84.5 41 80 ' + (raya + 5) + ' 76 ' + (raya + 3) + ' C70 ' + raya + ' 50 ' + raya + ' 44 ' + (raya + 3) + ' C40 ' + (raya + 5) + ' 35.5 41 35.5 50Z" fill="' + p.pelo + '"/>',
      frente:
        /* las cejas las pinta la base, debajo del gorro: en fallo el gorro caído le tapa una */
        '<g transform="' + posGorro + '"><g class="gorro">' + gorro() + '</g></g>',
      brazos: brazoLapiz + libreta() + brazoLibreta + harina,
      encima: re
        ? '<text class="duda" x="28" y="17" text-anchor="middle" font-family="Nunito, sans-serif" font-weight="900" font-size="15" fill="#FF8A1F" opacity="0">?</text>'
        : ''
    };
  };
})(window.Elenco);
