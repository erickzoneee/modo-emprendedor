(function (E) { 'use strict';
  var ELENCO = E.ELENCO, DETALLES = E.DETALLES, tono = E.tono, brazo = E.brazo, mano = E.mano,
      palma = E.palma, flor = E.flor, palomita = E.palomita, tache = E.tache, corazon = E.corazon,
      globo = E.globo, OSCURO = E.OSCURO, LINEA = E.LINEA;
  /* Vale — la artista de los mil likes (24 años). Sigue la biblia del taller. */
  E.viste('vale', {
    piel: '#F1C09A', pelo: '#7A4528', cejas: '#4E2C17', ropa: '#A855F7', cuerpo: 'flaco',
    caras: { reposo: 'ilusion', acierto: 'emocionada', fallo: 'apenada', sorpresa: 'sorpresa' },
    extras: []
  });

  /* Vale: melena castaña suelta con raya de lado, aro de luz en su tripié
     detrás de ella (su semáforo), el celular de funda rosa mexicano junto a la
     mejilla, la cinta métrica al cuello y su flor bordada en el pecho.
       reposo    aro encendido suave; del celular sube un corazoncito (un like)
       acierto   aro prendido fuerte (con su segundo aro cálido), celular en alto y globito verde
       fallo     aro apagado; se tapa media cara con el celular y espía con un ojo
       sorpresa  baja el celular a la cadera, se lleva la otra mano al cachete y los foquitos crecen */
  DETALLES.vale = function (p, momento) {
    var ROSA = '#E4007C', VERDE = '#43C95E', TURQUESA = '#1FC8C0';
    var acierto = momento === 'acierto', fallo = momento === 'fallo', sorpresa = momento === 'sorpresa';

    /* ---- aro de luz: blanco con contorno gris y seis foquitos ----
       Va corrido a la derecha de la cabeza y abierto por abajo: es un aparato
       parado en su tripié, no un círculo detrás de la cabeza. El arco empieza
       escondido tras la melena (138°) y acaba en la mordaza del tripié (401°). */
    var AX = 65, AY = 55, AR = 42, A0 = 138, A1 = 401, GRIS = '#8A94A4', GRIS_OSC = '#5A6474';
    var luz = acierto  ? { aro: '#FFF8D6', orilla: '#F2A900', foco: '#FFC800', focoOrilla: '#E08A00', r: 4.2 }
            : fallo    ? { aro: GRIS,      orilla: GRIS_OSC,  foco: '#4B5463', focoOrilla: '#3A424F', r: 3.3 }
            : sorpresa ? { aro: '#FFFFFF', orilla: '#9AA5B5', foco: '#FFE08A', focoOrilla: '#C9A23A', r: 4.2 }
            :            { aro: '#FFFFFF', orilla: '#9AA5B5', foco: '#FFE08A', focoOrilla: '#C9A23A', r: 3.6 };
    function polar(r, g) {
      var a = g * Math.PI / 180;
      return (AX + Math.cos(a) * r).toFixed(1) + ' ' + (AY + Math.sin(a) * r).toFixed(1);
    }
    /* un arco del aro, de g0 a g1 grados pasando por arriba */
    function arco(r, g0, g1, color, ancho, punta) {
      return '<path d="M' + polar(r, g0) + ' A' + r + ' ' + r + ' 0 1 1 ' + polar(r, g1) + '" fill="none" stroke="' + color + '" stroke-width="' + ancho + '"' +
             (punta ? ' stroke-linecap="round"' : '') + '/>';
    }
    /* los seis foquitos en un solo trazo: un circulito de radio r por foco.
       Van en la mitad de fuera del aro, para que la melena no los tape. */
    function focos(r) {
      return [-160, -132, -104, -76, -48, -20].map(function (g) {
        var a = g * Math.PI / 180, R = AR + 1.5;
        return 'M' + (AX + Math.cos(a) * R - r).toFixed(1) + ' ' + (AY + Math.sin(a) * R).toFixed(1) +
               'a' + r + ' ' + r + ' 0 1 0 ' + (2 * r).toFixed(1) + ' 0a' + r + ' ' + r + ' 0 1 0 ' + (-2 * r).toFixed(1) + ' 0Z';
      }).join('');
    }
    var aro =
      /* la pata del tripié baja hasta el piso, a la derecha del torso */
      '<path d="M102.5 89 L106 140" stroke="' + GRIS_OSC + '" stroke-width="5.1" stroke-linecap="round"/>' +
      '<path d="M102.5 89 L106 140" stroke="' + GRIS + '" stroke-width="3.5" stroke-linecap="round"/>' +
      /* el pie del tripié: se ve en todos los momentos y dice «aparato» */
      '<path d="M99.5 140.5 H112.5" stroke="' + GRIS_OSC + '" stroke-width="3.5" stroke-linecap="round"/>' +
      '<g class="vale-aro">' +
      arco(AR, A0, A1, luz.orilla, 12) +
      arco(AR, A0, A1, luz.aro, 9) +
      /* En acierto el aro se prende con su propio color cálido y sus foquitos.
         No lleva un segundo aro dorado por fuera: eso se leía como aureola. */
      '<path d="' + focos(luz.r) + '" fill="' + luz.foco + '" stroke="' + luz.focoOrilla + '" stroke-width="1.2"/>' +
      (acierto ? '<path d="' + focos(1.7) + '" fill="#FFFFFF"/>' : '') +
      '</g>' +
      /* la mordaza que sujeta el aro al tripié y tapa la punta del arco */
      '<path d="M' + polar(38, 42) + ' L' + polar(50.5, 42) + '" stroke="' + GRIS_OSC + '" stroke-width="5" stroke-linecap="round"/>';

    /* ---- celular visto por la funda: rosa mexicano, corazón blanco y su camarita ---- */
    function celular(x, y, giro, s) {
      s = s || 1;
      var w = 16 * s, h = 27 * s;
      return '<g transform="rotate(' + giro + ' ' + x + ' ' + y + ')">' +
        '<rect x="' + (x - w / 2) + '" y="' + (y - h / 2) + '" width="' + w + '" height="' + h + '" rx="' + 3.6 * s + '" fill="' + ROSA + '" stroke="' + tono(ROSA, -.3) + '" stroke-width="1.4"/>' +
        '<circle cx="' + (x - w / 2 + 4.3 * s) + '" cy="' + (y - h / 2 + 4.5 * s) + '" r="' + 2 * s + '" fill="#3A2440"/>' +
        corazon(x + .4 * s, y + 2.4 * s, 1.15 * s, '#FFFFFF') + '</g>';
    }

    /* ---- brazos: el del celular (izquierda del cuadro) y el suelto ---- */
    var suelto = brazo('M81 103 Q90 114 86 127', p.ropa, 11.5) + mano(86, 129, p.piel, 5.5);
    var brazos, encima = '';
    if (acierto) {
      brazos =
        brazo('M81 103 L97 101 L99 84', p.ropa, 11.5) + mano(99, 80, p.piel, 5.6) +
        '<g class="vale-cel">' + brazo('M39 103 L21 95 L18 67', p.ropa, 11.5) + celular(17, 45, -8) + mano(18, 61, p.piel, 5.5) + '</g>';
      encima =
        '<g class="vale-globo">' + globo(4, 6, 23, 16, VERDE, 'izq') +
          '<path d="M9.5 11.5 H21.5 M9.5 16.5 H17" stroke="#FFFFFF" stroke-width="2.2" stroke-linecap="round"/></g>' +
        '<g class="vale-brillos"><circle cx="109" cy="16" r="2.4" fill="' + TURQUESA + '"/><circle cx="114" cy="31" r="1.9" fill="#FF5FA2"/><circle cx="100" cy="9" r="1.9" fill="#FF5FA2"/></g>';
    } else if (fallo) {
      brazos = suelto +
        '<g class="vale-cel">' + brazo('M39 103 L27 110 L42 80', p.ropa, 11.5) + celular(46, 55, 5, 1.25) + mano(44, 73, p.piel, 5.8) + '</g>';
      encima = '<g class="vale-pop">' + corazon(12, 24, 1.3, ROSA) + '</g>';
    } else if (sorpresa) {
      brazos =
        brazo('M81 103 L95 101 L89 80', p.ropa, 11.5) + mano(87, 74, p.piel, 5.8) +
        '<g class="vale-cel">' + brazo('M39 103 Q33 117 19 116', p.ropa, 11.5) + celular(15, 100, -12) + mano(18, 114.5, p.piel, 5.5) + '</g>';
    } else {
      brazos = suelto +
        '<g class="vale-cel">' + brazo('M39 103 L20 108 L20.5 87', p.ropa, 11.5) + celular(18, 66, -6) + mano(20.5, 81, p.piel, 5.5) + '</g>';
      encima = '<g class="vale-like">' + corazon(11.5, 22, 1.2, ROSA) + '</g>';
    }

    /* ---- pestañas: dos por ojo con los ojos grandes, una con los normales ---- */
    var pestanas = '<g class="vale-pestanas"><path d="' + (fallo
        ? 'M44.4 50 l-3 -2 M75.6 50 l3 -2'
        : 'M44.4 49.2 l-3 -2.1 M46.6 47 l-1.3 -3 M75.6 49.2 l3 -2.1 M73.4 47 l1.3 -3') +
      '" stroke="' + OSCURO + '" stroke-width="1.7" stroke-linecap="round"/></g>';

    return {
      mirada: momento === 'reposo' ? [-2.6, .8] : acierto ? [-1.2, -1.6] : null,
      fondo: aro,
      atras: '<path d="M28 56 C22 7 98 7 92 56 L95 90 C95 99 84 101 80 95 L40 95 C36 101 25 99 25 90Z" fill="' + p.pelo + '"/>',
      cuerpo:
        /* cinta métrica: dos tiras amarillas con sus rayitas */
        '<path d="M52 89 C49 100 47 112 46 126 M68 89 C71 99 73 109 74 119" stroke="' + tono('#FFC800', -.3) + '" stroke-width="6.4" fill="none" stroke-linecap="round"/>' +
        '<path d="M52 89 C49 100 47 112 46 126 M68 89 C71 99 73 109 74 119" stroke="#FFC800" stroke-width="4.6" fill="none" stroke-linecap="round"/>' +
        '<path d="M51 94 C49 103 47.5 113 46.4 123 M69.4 94 C71.4 101 72.8 108 73.6 116" stroke="#7A5200" stroke-width="4.6" fill="none" stroke-dasharray="1.6 4.6"/>' +
        /* la flor bordada, la misma del mandil de Doña Lupe */
        flor(59.5, 112, 1.35),
      cara: pestanas,
      pelo:
        '<path d="M30 57 C24 9 96 9 90 57 C89 46 83 38 73 35.5 C63 33 54 34 47 30 C43 36 36 44 30 57Z" fill="' + p.pelo + '"/>' +
        '<path d="M55 25.5 C65 23.5 76 27 82.5 35" stroke="' + tono(p.pelo, .2) + '" stroke-width="1.9" fill="none" stroke-linecap="round"/>',
      brazos: brazos,
      encima: encima
    };
  };
})(window.Elenco);
